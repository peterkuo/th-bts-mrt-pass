'use strict';

// Single-source-of-truth adapter delegating all Bangkok BTS Xtreme Savings
// (15 / 25 / 35-Trip 30-Day Packages vs Pay-As-You-Go) exact whole-THB BigInt
// calculations to calculator-kit + descriptor.
const ThBtsMrtPassCalc = (() => {
const isNodeCjs = typeof module !== 'undefined' && typeof require === 'function';
const CK = isNodeCjs
  ? require('./calc-kit.js')
  : (typeof CalculatorKit !== 'undefined' ? CalculatorKit : null);
const DESCRIPTOR = isNodeCjs
  ? require('./calc-descriptor.js')
  : (typeof CalculatorDescriptor !== 'undefined' ? CalculatorDescriptor : null);

if (!CK || !DESCRIPTOR) {
  throw new Error('CalculatorKit runtime and CalculatorDescriptor must be loaded before calc.js');
}

const kitEngine = CK.createCalculatorEngine(DESCRIPTOR);
const BTS_PARAMS = DESCRIPTOR.params.bts2026;
const ACTIVE_RULESET = DESCRIPTOR.ruleSets[0];

const LAW_META = Object.freeze({
  region: 'TH',
  jurisdiction: DESCRIPTOR.LAW_META.jurisdiction,
  taxYear: Number(DESCRIPTOR.LAW_META.taxYear),
  effectiveFrom: DESCRIPTOR.LAW_META.effectiveFrom,
  effectiveTo: DESCRIPTOR.LAW_META.effectiveTo,
  reviewDue: DESCRIPTOR.LAW_META.reviewDue,
  timeZone: DESCRIPTOR.LAW_META.timeZone,
  authority: DESCRIPTOR.LAW_META.authority,
  officialUrl: DESCRIPTOR.LAW_META.officialUrl
});

function isLawReviewDue(now = new Date()) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-CA', {
      timeZone: LAW_META.timeZone || 'Asia/Bangkok',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }).formatToParts(now).map(p => [p.type, p.value])
  );
  const localDay = Number(`${parts.year}${parts.month}${parts.day}`);
  return localDay >= Number(LAW_META.reviewDue.replaceAll('-', ''));
}

const FARE_TIERS = Object.freeze(['adult', 'student']);
const MIN_SINGLE_FARE = Number(BTS_PARAMS.minSingleFareThb);
const MAX_SINGLE_FARE = Number(BTS_PARAMS.maxSingleFareThb);
const MAX_WEEKDAY_DAYS = Number(BTS_PARAMS.maxWeekdayDays);
const MAX_WEEKEND_DAYS = Number(BTS_PARAMS.maxWeekendDays);
const MAX_EXTRA_TRIPS = Number(BTS_PARAMS.maxExtraTrips);

const BTS_TARIFFS = Object.freeze(
  Object.fromEntries(
    Object.entries(BTS_PARAMS.tariffs).map(([k, v]) => [
      k,
      Object.freeze({
        pkg15FareThb: Number(v.pkg15FareThb),
        pkg25FareThb: Number(v.pkg25FareThb),
        pkg35FareThb: Number(v.pkg35FareThb)
      })
    ])
  )
);

const DEFAULT_STATE = Object.freeze({
  fareTier: 'adult',
  singleFareThb: 47,
  weekdayDays: 4,
  weekendDays: 0,
  extraTripsPer30d: 2
});

const SCENARIO_PRESETS = Object.freeze({
  payg: Object.freeze({ fareTier: 'adult', singleFareThb: 28, weekdayDays: 3, weekendDays: 0, extraTripsPer30d: 0 }),
  pkg15: Object.freeze({ fareTier: 'adult', singleFareThb: 47, weekdayDays: 2, weekendDays: 0, extraTripsPer30d: 0 }),
  pkg25: Object.freeze({ fareTier: 'adult', singleFareThb: 47, weekdayDays: 3, weekendDays: 0, extraTripsPer30d: 0 }),
  pkg35: Object.freeze({ fareTier: 'adult', singleFareThb: 47, weekdayDays: 4, weekendDays: 0, extraTripsPer30d: 2 })
});

// Sign-after-rounding whole-THB formatter: -0.4 prints "฿0" / "0 บาท", -1 prints "−฿1" / "−1 บาท".
function fmtThb(n, lang = 'th') {
  const num = Number(n) || 0;
  const roundedMag = Math.round(Math.abs(num));
  const neg = num < 0 && roundedMag > 0 ? '−' : '';
  const formatted = new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(roundedMag);
  return lang === 'th' ? `${neg}฿${formatted}` : `${neg}THB\u00A0${formatted}`;
}

function fmtSignedThb(n, lang = 'th') {
  const num = Number(n) || 0;
  const roundedMag = Math.round(Math.abs(num));
  const sign = roundedMag === 0 ? '' : (num > 0 ? '+' : '−');
  const formatted = new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(roundedMag);
  return lang === 'th' ? `${sign}฿${formatted}` : `${sign}THB\u00A0${formatted}`;
}

// Strict whole-integer parser: rejects empty, negatives, decimals, grouping, or out-of-range.
function parseWholeIntStrict(raw, { min = 0, max = 100 } = {}) {
  if (typeof raw !== 'string') {
    return { ok: false, status: 'invalid', reason: 'not-string', value: null };
  }
  const trimmed = raw.trim();
  if (!trimmed) {
    return { ok: false, status: 'missing', reason: 'empty', value: null };
  }
  if (trimmed.includes(',') || trimmed.includes('.') || /\s/.test(trimmed)) {
    return { ok: false, status: 'invalid', reason: 'fractional-or-grouped', value: null };
  }
  const parsed = CK.parseStrictInputNumber(trimmed, {
    digits: 0,
    decimal: '.',
    allowGrouping: false,
    allowSpaceGrouping: false,
    signed: false,
    min: BigInt(min),
    max: BigInt(max)
  });
  if (parsed.status !== 'ok') {
    return { ok: false, status: parsed.status, reason: parsed.reason || parsed.status, value: null };
  }
  return {
    ok: true,
    status: 'ok',
    reason: null,
    value: CK.toSafeIntegerOrThrow(parsed.value)
  };
}

function clampInt(val, min, max, fallback) {
  if (typeof val !== 'number' || !Number.isFinite(val)) return fallback;
  return Math.min(max, Math.max(min, Math.round(val)));
}

function normalizeStateRuntime(raw) {
  const obj = raw && typeof raw === 'object' ? raw : {};
  const fareTier = FARE_TIERS.includes(obj.fareTier) ? obj.fareTier : DEFAULT_STATE.fareTier;
  const singleFareThb = clampInt(obj.singleFareThb, MIN_SINGLE_FARE, MAX_SINGLE_FARE, DEFAULT_STATE.singleFareThb);
  const weekdayDays = clampInt(obj.weekdayDays, 0, MAX_WEEKDAY_DAYS, DEFAULT_STATE.weekdayDays);
  const weekendDays = clampInt(obj.weekendDays, 0, MAX_WEEKEND_DAYS, DEFAULT_STATE.weekendDays);
  const extraTripsPer30d = clampInt(obj.extraTripsPer30d, 0, MAX_EXTRA_TRIPS, DEFAULT_STATE.extraTripsPer30d);
  return { fareTier, singleFareThb, weekdayDays, weekendDays, extraTripsPer30d };
}

function encodeScenarioHash(cleanState) {
  const s = normalizeStateRuntime(cleanState);
  const p = new URLSearchParams({
    ft: s.fareTier,
    sf: String(s.singleFareThb),
    wd: String(s.weekdayDays),
    we: String(s.weekendDays),
    ex: String(s.extraTripsPer30d)
  });
  return '#' + p.toString();
}

function parseScenarioHash(hashStr) {
  if (typeof hashStr !== 'string' || hashStr.length < 2) return null;
  try {
    const raw = hashStr.startsWith('#') ? hashStr.slice(1) : hashStr;
    const p = new URLSearchParams(raw);
    if (!p.has('ft') && !p.has('sf') && !p.has('wd')) return null;

    const ft = p.get('ft') ?? DEFAULT_STATE.fareTier;
    if (!FARE_TIERS.includes(ft)) return null;

    const parseBounded = (key, min, max, fallback) => {
      if (!p.has(key)) return fallback;
      const v = p.get(key);
      if (!/^\d+$/.test(v)) return null;
      const n = Number(v);
      if (!Number.isSafeInteger(n) || n < min || n > max) return null;
      return n;
    };

    const sf = parseBounded('sf', MIN_SINGLE_FARE, MAX_SINGLE_FARE, DEFAULT_STATE.singleFareThb);
    const wd = parseBounded('wd', 0, MAX_WEEKDAY_DAYS, DEFAULT_STATE.weekdayDays);
    const we = parseBounded('we', 0, MAX_WEEKEND_DAYS, DEFAULT_STATE.weekendDays);
    const ex = parseBounded('ex', 0, MAX_EXTRA_TRIPS, DEFAULT_STATE.extraTripsPer30d);
    if ([sf, wd, we, ex].some(x => x === null)) return null;

    return normalizeStateRuntime({ fareTier: ft, singleFareThb: sf, weekdayDays: wd, weekendDays: we, extraTripsPer30d: ex });
  } catch {
    return null;
  }
}

const RUNTIME_FIELD_SPECS = Object.freeze([
  { stateKey: 'singleFareThb', domId: 'singleFareInput', min: MIN_SINGLE_FARE, max: MAX_SINGLE_FARE },
  { stateKey: 'weekdayDays', domId: 'weekdayDaysInput', min: 0, max: MAX_WEEKDAY_DAYS },
  { stateKey: 'weekendDays', domId: 'weekendDaysInput', min: 0, max: MAX_WEEKEND_DAYS },
  { stateKey: 'extraTripsPer30d', domId: 'extraTripsInput', min: 0, max: MAX_EXTRA_TRIPS }
]);

function projectSnapshotToResult(cleanState, snapshot, dateCtx) {
  const out = snapshot.outputs;
  const intOut = k => CK.toSafeIntegerOrThrow(out[k]);
  return {
    ok: true,
    status: 'ok',
    actionsAllowed: true,
    state: cleanState,
    snapshot,
    dateCtx,
    pkg15FareThb: intOut('pkg15FareThb'),
    pkg25FareThb: intOut('pkg25FareThb'),
    pkg35FareThb: intOut('pkg35FareThb'),
    weeklyCommuteDays: intOut('weeklyCommuteDays'),
    commuteTripsPer30d: intOut('commuteTripsPer30d'),
    totalTripsPer30d: intOut('totalTripsPer30d'),
    excess15Trips: intOut('excess15Trips'),
    excess25Trips: intOut('excess25Trips'),
    excess35Trips: intOut('excess35Trips'),
    paygTotalThb: intOut('paygTotalThb'),
    pkg15TotalThb: intOut('pkg15TotalThb'),
    pkg25TotalThb: intOut('pkg25TotalThb'),
    pkg35TotalThb: intOut('pkg35TotalThb'),
    cheapestOptionCode: intOut('cheapestOptionCode'),
    bestCostThb: intOut('bestCostThb'),
    secondBestCostThb: intOut('secondBestCostThb'),
    savingsVsNextBestThb: intOut('savingsVsNextBestThb'),
    savingsVsPaygThb: intOut('savingsVsPaygThb'),
    effectiveCostPerTripThb: intOut('effectiveCostPerTripThb'),
    annualEstimateThb: intOut('annualEstimateThb'),
    breakEven15Trips: intOut('breakEven15Trips'),
    breakEven35Trips: intOut('breakEven35Trips')
  };
}

function evaluateRuntimeWithDrafts(state = DEFAULT_STATE, drafts = {}, options = {}) {
  const now = options.now instanceof Date ? options.now : new Date();
  const dateCtx = CK.resolveUiEvaluationDate(DESCRIPTOR, options.evaluationDate, now);
  if (dateCtx.status === 'notApplicable') {
    return {
      ok: false,
      status: 'notApplicable',
      errorDomId: null,
      errorKind: 'date',
      reason: dateCtx.reason,
      actionsAllowed: false,
      snapshot: null,
      dateCtx
    };
  }

  const fareTier = FARE_TIERS.includes(state.fareTier) ? state.fareTier : DEFAULT_STATE.fareTier;
  const cleanRuntime = { ...normalizeStateRuntime(state), fareTier };

  for (const fSpec of RUNTIME_FIELD_SPECS) {
    if (Object.hasOwn(drafts, fSpec.stateKey)) {
      const rawDraft = drafts[fSpec.stateKey] === '__BAD_INPUT__' ? '' : String(drafts[fSpec.stateKey]);
      const parsed = parseWholeIntStrict(rawDraft, { min: fSpec.min, max: fSpec.max });
      if (!parsed.ok) {
        return {
          ok: false,
          status: parsed.status,
          errorDomId: fSpec.domId,
          errorKind: 'int',
          reason: parsed.reason,
          actionsAllowed: false,
          snapshot: null,
          dateCtx
        };
      }
      cleanRuntime[fSpec.stateKey] = parsed.value;
    }
  }

  const engineInputs = {
    fareTier: cleanRuntime.fareTier,
    singleFareThb: String(cleanRuntime.singleFareThb),
    weekdayDays: String(cleanRuntime.weekdayDays),
    weekendDays: String(cleanRuntime.weekendDays),
    extraTripsPer30d: String(cleanRuntime.extraTripsPer30d)
  };

  const evalRes = kitEngine.evaluate(engineInputs, {
    evaluationDate: dateCtx.evaluationDate,
    now
  });
  if (!evalRes.actionsAllowed || !evalRes.snapshot) {
    return {
      ok: false,
      status: evalRes.status,
      errorDomId: null,
      errorKind: 'engine',
      reason: evalRes.reason,
      actionsAllowed: false,
      snapshot: null,
      dateCtx
    };
  }
  return projectSnapshotToResult(cleanRuntime, evalRes.snapshot, dateCtx);
}

function computeBtsPass(input = {}, options = {}) {
  const src = input && typeof input === 'object' ? input : {};
  const fareTier = src.fareTier !== undefined ? src.fareTier : DEFAULT_STATE.fareTier;
  if (!FARE_TIERS.includes(fareTier)) {
    return { ok: false, status: 'invalid', errorField: 'fareTier', actionsAllowed: false, snapshot: null };
  }

  const runtimePatch = { ...DEFAULT_STATE, fareTier };
  for (const fSpec of RUNTIME_FIELD_SPECS) {
    const rawVal = src[fSpec.stateKey];
    if (rawVal === undefined) continue;
    if (typeof rawVal === 'string') {
      const parsed = parseWholeIntStrict(rawVal, { min: fSpec.min, max: fSpec.max });
      if (!parsed.ok) {
        return { ok: false, status: parsed.status, errorField: fSpec.stateKey, reason: parsed.reason, actionsAllowed: false, snapshot: null };
      }
      runtimePatch[fSpec.stateKey] = parsed.value;
    } else if (typeof rawVal === 'number') {
      if (!Number.isSafeInteger(rawVal) || rawVal < fSpec.min || rawVal > fSpec.max) {
        return { ok: false, status: 'outOfRange', errorField: fSpec.stateKey, actionsAllowed: false, snapshot: null };
      }
      runtimePatch[fSpec.stateKey] = rawVal;
    } else {
      return { ok: false, status: 'invalid', errorField: fSpec.stateKey, actionsAllowed: false, snapshot: null };
    }
  }

  const hasInputDate = src.evaluationDate !== undefined;
  const hasOptionsDate = options.evaluationDate !== undefined;
  let resolvedEvaluationDate;
  if (hasInputDate || hasOptionsDate) {
    const dateCheck = CK.resolveEvaluationDateStrict(src.evaluationDate, options.evaluationDate, ACTIVE_RULESET.from);
    if (!dateCheck.ok) {
      return {
        ok: false,
        status: 'invalid',
        errorField: 'evaluationDate',
        reason: dateCheck.reason,
        actionsAllowed: false,
        snapshot: null
      };
    }
    resolvedEvaluationDate = dateCheck.date;
  } else {
    resolvedEvaluationDate = options.now !== undefined ? undefined : ACTIVE_RULESET.from;
  }

  return evaluateRuntimeWithDrafts(runtimePatch, {}, {
    evaluationDate: resolvedEvaluationDate,
    now: options.now
  });
}

return Object.freeze({
  LAW_META,
  isLawReviewDue,
  FARE_TIERS,
  MIN_SINGLE_FARE,
  MAX_SINGLE_FARE,
  MAX_WEEKDAY_DAYS,
  MAX_WEEKEND_DAYS,
  MAX_EXTRA_TRIPS,
  BTS_TARIFFS,
  DEFAULT_STATE,
  SCENARIO_PRESETS,
  fmtThb,
  fmtSignedThb,
  parseWholeIntStrict,
  normalizeStateRuntime,
  encodeScenarioHash,
  parseScenarioHash,
  evaluateRuntimeWithDrafts,
  computeBtsPass
});
})();

if (typeof module !== 'undefined') {
  module.exports = ThBtsMrtPassCalc;
}
