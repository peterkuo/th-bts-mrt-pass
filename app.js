'use strict';

(() => {
const isNodeCjs = typeof module !== 'undefined' && typeof require === 'function';
const btsCalcMod = isNodeCjs
  ? require('./calc.js')
  : (typeof ThBtsMrtPassCalc !== 'undefined' ? ThBtsMrtPassCalc : null);

if (!btsCalcMod) {
  throw new Error('ThBtsMrtPassCalc (calc.js) must be loaded before app.js');
}

const {
  isLawReviewDue,
  FARE_TIERS,
  MIN_SINGLE_FARE,
  MAX_SINGLE_FARE,
  MAX_WEEKDAY_DAYS,
  MAX_WEEKEND_DAYS,
  MAX_EXTRA_TRIPS,
  DEFAULT_STATE,
  SCENARIO_PRESETS,
  fmtThb,
  parseWholeIntStrict,
  normalizeStateRuntime,
  encodeScenarioHash,
  parseScenarioHash,
  evaluateRuntimeWithDrafts
} = btsCalcMod;

if (typeof document !== 'undefined') {
  const el = id => document.getElementById(id);

  // R266 Guardrail: include traceRuleVal and all derived outputs for atomic retraction on invalid draft.
  const DERIVED_OUTPUT_IDS = Object.freeze([
    'bestCostOut',
    'savingsInlineOut',
    'barPaygVal',
    'barPkg15Val',
    'barPkg25Val',
    'barPkg35Val',
    'tripsOut',
    'tripsSub',
    'perTripOut',
    'perTripSub',
    'breakEvenOut',
    'breakEvenSub',
    'savingsPaygOut',
    'savingsPaygSub',
    'traceRuleVal'
  ]);

  const stateSchema = CalculatorKit.createStrictStateSchema({
    fareTier: { type: 'enum', options: [...FARE_TIERS], default: DEFAULT_STATE.fareTier },
    singleFareThb: { type: 'int', min: MIN_SINGLE_FARE, max: MAX_SINGLE_FARE, default: DEFAULT_STATE.singleFareThb },
    weekdayDays: { type: 'int', min: 0, max: MAX_WEEKDAY_DAYS, default: DEFAULT_STATE.weekdayDays },
    weekendDays: { type: 'int', min: 0, max: MAX_WEEKEND_DAYS, default: DEFAULT_STATE.weekendDays },
    extraTripsPer30d: { type: 'int', min: 0, max: MAX_EXTRA_TRIPS, default: DEFAULT_STATE.extraTripsPer30d }
  }, {
    normalizeState: normalizeStateRuntime
  });

  const PRESET_BTN_MAP = [
    ['payg', 'presetPaygBtn'],
    ['pkg15', 'presetPkg15Btn'],
    ['pkg25', 'presetPkg25Btn'],
    ['pkg35', 'presetPkg35Btn']
  ];

  function detectMatchingPreset(state) {
    for (const [key, preset] of Object.entries(SCENARIO_PRESETS)) {
      if (
        state.fareTier === preset.fareTier &&
        state.singleFareThb === preset.singleFareThb &&
        state.weekdayDays === preset.weekdayDays &&
        state.weekendDays === preset.weekendDays &&
        state.extraTripsPer30d === preset.extraTripsPer30d
      ) {
        return key;
      }
    }
    return null;
  }

  function optionNameForCode(code, t) {
    if (code === 0) return t.optNamePayg;
    if (code === 1) return t.optNamePkg15;
    if (code === 2) return t.optNamePkg25;
    return t.optNamePkg35;
  }

  function nextBestNameForResult(res, t) {
    const entries = [
      { code: 0, cost: res.paygTotalThb },
      { code: 1, cost: res.pkg15TotalThb },
      { code: 2, cost: res.pkg25TotalThb },
      { code: 3, cost: res.pkg35TotalThb }
    ].filter(e => e.code !== res.cheapestOptionCode);
    entries.sort((a, b) => a.cost - b.cost || a.code - b.code);
    return optionNameForCode(entries[0].code, t);
  }

  const workbench = CalculatorKit.mountCalculatorWorkbench({
    appId: 'th-bts-mrt-pass',
    release: typeof RELEASE === 'string' ? RELEASE : '',
    messages,
    matchLanguage,
    detectLanguage,
    stateSchema,
    normalizeState: normalizeStateRuntime,
    parseHashState: () => parseScenarioHash(location.hash),
    isLawReviewDue,
    inputs: [
      {
        id: 'singleFareInput',
        field: 'singleFareThb',
        parse: raw => parseWholeIntStrict(raw, { min: MIN_SINGLE_FARE, max: MAX_SINGLE_FARE }),
        formatDisplay: val => String(Math.round(Number(val) || MIN_SINGLE_FARE)),
        formatFocus: val => String(Math.round(Number(val) || MIN_SINGLE_FARE)),
        stepDownId: 'singleFareDown',
        stepUpId: 'singleFareUp',
        stepDelta: 1,
        stepMin: MIN_SINGLE_FARE,
        stepMax: MAX_SINGLE_FARE
      },
      {
        id: 'weekdayDaysInput',
        field: 'weekdayDays',
        parse: raw => parseWholeIntStrict(raw, { min: 0, max: MAX_WEEKDAY_DAYS }),
        formatDisplay: val => String(Math.round(Number(val) || 0)),
        formatFocus: val => String(Math.round(Number(val) || 0)),
        stepDownId: 'weekdayDaysDown',
        stepUpId: 'weekdayDaysUp',
        stepDelta: 1,
        stepMin: 0,
        stepMax: MAX_WEEKDAY_DAYS
      },
      {
        id: 'weekendDaysInput',
        field: 'weekendDays',
        parse: raw => parseWholeIntStrict(raw, { min: 0, max: MAX_WEEKEND_DAYS }),
        formatDisplay: val => String(Math.round(Number(val) || 0)),
        formatFocus: val => String(Math.round(Number(val) || 0)),
        stepDownId: 'weekendDaysDown',
        stepUpId: 'weekendDaysUp',
        stepDelta: 1,
        stepMin: 0,
        stepMax: MAX_WEEKEND_DAYS
      },
      {
        id: 'extraTripsInput',
        field: 'extraTripsPer30d',
        parse: raw => parseWholeIntStrict(raw, { min: 0, max: MAX_EXTRA_TRIPS }),
        formatDisplay: val => String(Math.round(Number(val) || 0)),
        formatFocus: val => String(Math.round(Number(val) || 0)),
        stepDownId: 'extraTripsDown',
        stepUpId: 'extraTripsUp',
        stepDelta: 1,
        stepMin: 0,
        stepMax: MAX_EXTRA_TRIPS
      }
    ],
    segmented: [
      {
        selector: '[data-fare-tier]',
        datasetKey: 'fareTier',
        field: 'fareTier'
      }
    ],
    renderView({ state, drafts, hasDraftError, lang, t }) {
      const tierHint = el('tierHint');
      if (tierHint) {
        tierHint.textContent = state.fareTier === 'student' ? t.tierHintStudent : t.tierHintAdult;
      }

      const activeDraftKeys = Object.keys(drafts);
      const matchedPreset = activeDraftKeys.length > 0 ? null : detectMatchingPreset(state);
      for (const [key, btnId] of PRESET_BTN_MAP) {
        const btn = el(btnId);
        if (btn) btn.setAttribute('aria-pressed', String(matchedPreset === key));
      }

      const previousInvalid = document.querySelector('input[aria-invalid]');
      if (previousInvalid) {
        previousInvalid.removeAttribute('aria-invalid');
        previousInvalid.removeAttribute('aria-describedby');
      }
      const existingErr = el('fieldError');

      const res = evaluateRuntimeWithDrafts(state, drafts);
      const lawBannerEl = el('lawReview');
      if (lawBannerEl) {
        lawBannerEl.hidden = !(
          isLawReviewDue() ||
          Boolean(res?.dateCtx?.staleRuleFallback) ||
          Boolean(res?.dateCtx?.reviewDue)
        );
      }

      const pill = el('statusPill');
      const banner = el('insightBanner');
      const heroOut = el('bestCostOut');

      if (!res.ok || (hasDraftError && activeDraftKeys.length > 0)) {
        const badInput = res.errorDomId ? el(res.errorDomId) : null;
        const minAttr = badInput?.dataset.min || '0';
        const maxAttr = badInput?.dataset.max || '';
        const errMsg = res.status === 'notApplicable'
          ? t.dateNotApplicableHint
          : t.invalidIntFmt.replaceAll('{min}', minAttr).replaceAll('{max}', maxAttr);

        if (badInput) {
          const errorNode = existingErr || document.createElement('small');
          errorNode.id = 'fieldError';
          errorNode.className = 'field-error';
          errorNode.setAttribute('role', 'alert');
          errorNode.textContent = errMsg;
          badInput.closest('.field').append(errorNode);
          badInput.setAttribute('aria-invalid', 'true');
          badInput.setAttribute('aria-describedby', errorNode.id);
        } else if (existingErr) {
          existingErr.remove();
        }

        // Retract all derived outputs + traceRuleVal + dynamic bar labels cleanly (R266).
        for (const id of DERIVED_OUTPUT_IDS) {
          const node = el(id);
          if (node) node.textContent = '—';
        }
        const b15Lbl = el('barPkg15Label');
        if (b15Lbl) b15Lbl.textContent = t.barPkg15Label;
        const b25Lbl = el('barPkg25Label');
        if (b25Lbl) b25Lbl.textContent = t.barPkg25Label;
        const b35Lbl = el('barPkg35Label');
        if (b35Lbl) b35Lbl.textContent = t.barPkg35Label;

        for (const fillId of ['barPaygFill', 'barPkg15Fill', 'barPkg25Fill', 'barPkg35Fill']) {
          const f = el(fillId);
          if (f) {
            f.style.width = '0%';
            f.classList.remove('is-winner');
          }
        }
        for (const valId of ['barPaygVal', 'barPkg15Val', 'barPkg25Val', 'barPkg35Val']) {
          el(valId)?.classList.remove('accent-text');
        }
        pill.dataset.status = 'warn';
        pill.textContent = t.statusPaused;
        banner.dataset.tone = 'warn';
        banner.textContent = errMsg;
        return { actionsAllowed: false, snapshot: null };
      }

      if (existingErr) existingErr.remove();

      const traceNode = el('traceRuleVal');
      if (traceNode && res.snapshot) {
        traceNode.textContent = `${res.snapshot.ruleSetId} · ${res.snapshot.evaluationDate}`;
      }

      const winnerName = optionNameForCode(res.cheapestOptionCode, t);
      const nextBestName = nextBestNameForResult(res, t);
      heroOut.textContent = `${winnerName} · ${fmtThb(res.bestCostThb, lang)}${t.per30dSuffix}`;
      el('savingsInlineOut').textContent = t.subMetricSavingsFmt
        .replaceAll('{savings}', fmtThb(res.savingsVsNextBestThb, lang))
        .replaceAll('{perTrip}', fmtThb(res.effectiveCostPerTripThb, lang))
        .replaceAll('{trips}', String(res.totalTripsPer30d));

      pill.dataset.status = 'ok';
      pill.textContent = res.savingsVsNextBestThb > 0
        ? t.statusWinnerSavingsFmt
            .replaceAll('{winner}', winnerName)
            .replaceAll('{savings}', fmtThb(res.savingsVsNextBestThb, lang))
        : t.statusWinnerTieFmt.replaceAll('{winner}', winnerName);

      // Dynamic excess-trip bar labels
      el('barPkg15Label').textContent = res.excess15Trips > 0
        ? t.barPkg15ExcessFmt.replaceAll('{excess}', String(res.excess15Trips))
        : t.barPkg15Label;
      el('barPkg25Label').textContent = res.excess25Trips > 0
        ? t.barPkg25ExcessFmt.replaceAll('{excess}', String(res.excess25Trips))
        : t.barPkg25Label;
      el('barPkg35Label').textContent = res.excess35Trips > 0
        ? t.barPkg35ExcessFmt.replaceAll('{excess}', String(res.excess35Trips))
        : t.barPkg35Label;

      // 4-way visual 30-day cost bars
      const maxCost = Math.max(
        res.paygTotalThb,
        res.pkg15TotalThb,
        res.pkg25TotalThb,
        res.pkg35TotalThb,
        1
      );
      const calcBarWidth = v => (v > 0 ? Math.min(100, Math.max(4, (v / maxCost) * 100)) : 0);

      const barSpecs = [
        [0, 'barPaygFill', 'barPaygVal', res.paygTotalThb],
        [1, 'barPkg15Fill', 'barPkg15Val', res.pkg15TotalThb],
        [2, 'barPkg25Fill', 'barPkg25Val', res.pkg25TotalThb],
        [3, 'barPkg35Fill', 'barPkg35Val', res.pkg35TotalThb]
      ];
      for (const [code, fillId, valId, amount] of barSpecs) {
        const isWin = res.cheapestOptionCode === code;
        const fNode = el(fillId);
        const vNode = el(valId);
        fNode.style.width = `${calcBarWidth(amount).toFixed(1)}%`;
        fNode.classList.toggle('is-winner', isWin);
        vNode.textContent = fmtThb(amount, lang);
        vNode.classList.toggle('accent-text', isWin);
      }

      // 4 KPI cells
      el('tripsOut').textContent = t.kpiTripsFmt.replaceAll('{trips}', String(res.totalTripsPer30d));
      el('tripsSub').textContent = t.kpiTripsSubFmt
        .replaceAll('{days}', String(res.weeklyCommuteDays))
        .replaceAll('{extra}', String(res.state.extraTripsPer30d));

      el('perTripOut').textContent = fmtThb(res.effectiveCostPerTripThb, lang);
      el('perTripSub').textContent = t.kpiPerTripSubFmt
        .replaceAll('{annual}', fmtThb(res.annualEstimateThb, lang));

      el('breakEvenOut').textContent = res.breakEven15Trips < 0
        ? t.kpiBreakEvenUnreachable15
        : t.kpiBreakEvenFmt.replaceAll('{trips}', String(res.breakEven15Trips));
      el('breakEvenSub').textContent = res.breakEven35Trips < 0
        ? t.kpiBreakEvenSubUnreachable35
        : t.kpiBreakEvenSubFmt.replaceAll('{trips35}', String(res.breakEven35Trips));

      el('savingsPaygOut').textContent = fmtThb(res.savingsVsPaygThb, lang);
      el('savingsPaygSub').textContent = t.kpiSavingsPaygSubFmt
        .replaceAll('{p15}', fmtThb(res.pkg15FareThb, lang))
        .replaceAll('{p25}', fmtThb(res.pkg25FareThb, lang))
        .replaceAll('{p35}', fmtThb(res.pkg35FareThb, lang));

      // Contextual insight banner (tie-aware & excess-trip-aware per R266)
      banner.dataset.tone = res.cheapestOptionCode === 0 ? 'info' : 'ok';
      const fareText = fmtThb(res.state.singleFareThb, lang);
      if (res.savingsVsNextBestThb === 0) {
        banner.textContent = t.insightTieFmt
          .replaceAll('{winner}', winnerName)
          .replaceAll('{next}', nextBestName)
          .replaceAll('{cost}', fmtThb(res.bestCostThb, lang))
          .replaceAll('{trips}', String(res.totalTripsPer30d));
      } else if (res.cheapestOptionCode === 0) {
        banner.textContent = t.insightPaygWinsFmt
          .replaceAll('{trips}', String(res.totalTripsPer30d))
          .replaceAll('{fare}', fareText)
          .replaceAll('{payg}', fmtThb(res.paygTotalThb, lang))
          .replaceAll('{next}', nextBestName)
          .replaceAll('{nextCost}', fmtThb(res.secondBestCostThb, lang))
          .replaceAll('{savings}', fmtThb(res.savingsVsNextBestThb, lang));
      } else {
        const excessCount = res.cheapestOptionCode === 1
          ? res.excess15Trips
          : (res.cheapestOptionCode === 2 ? res.excess25Trips : res.excess35Trips);
        const excessNote = excessCount > 0
          ? (excessCount === 1 ? t.excessNoteSingularFmt : t.excessNoteFmt)
              .replaceAll('{excess}', String(excessCount))
              .replaceAll('{fare}', fareText)
          : '';
        const tpl = res.cheapestOptionCode === 1
          ? t.insightPkg15WinsFmt
          : (res.cheapestOptionCode === 2 ? t.insightPkg25WinsFmt : t.insightPkg35WinsFmt);
        banner.textContent = tpl
          .replaceAll('{pkgCost}', fmtThb(res.bestCostThb, lang))
          .replaceAll('{excessNote}', excessNote)
          .replaceAll('{savings}', fmtThb(res.savingsVsNextBestThb, lang))
          .replaceAll('{next}', nextBestName)
          .replaceAll('{nextCost}', fmtThb(res.secondBestCostThb, lang))
          .replaceAll('{vsPayg}', fmtThb(res.savingsVsPaygThb, lang));
      }

      return res;
    },
    buildSharePayload({ evalResult: res, state, lang, t, includePrivateScenario, isShareAction }) {
      const isHttp = typeof location !== 'undefined' && /^https?:$/.test(location.protocol);
      const baseUrl = isHttp ? location.origin + location.pathname : '';

      // Default-deny Share privacy (privacy.share: "none")
      if (isShareAction && !includePrivateScenario) {
        const pubText = t.sharePublicText;
        const copyText = baseUrl ? `${pubText}\n${baseUrl}` : pubText;
        return {
          title: document.title,
          text: pubText,
          url: baseUrl,
          copyText,
          copiedMessage: t.shareCopied
        };
      }

      const tierLabel = state.fareTier === 'student' ? t.tierStudent : t.tierAdult;
      const winnerName = optionNameForCode(res.cheapestOptionCode, t);
      const summary = t.summaryTemplate
        .replaceAll('{tier}', tierLabel)
        .replaceAll('{fare}', fmtThb(state.singleFareThb, lang))
        .replaceAll('{days}', String(res.weeklyCommuteDays))
        .replaceAll('{extra}', String(state.extraTripsPer30d))
        .replaceAll('{trips}', String(res.totalTripsPer30d))
        .replaceAll('{winner}', winnerName)
        .replaceAll('{best}', fmtThb(res.bestCostThb, lang))
        .replaceAll('{perTrip}', fmtThb(res.effectiveCostPerTripThb, lang))
        .replaceAll('{savings}', fmtThb(res.savingsVsNextBestThb, lang))
        .replaceAll('{payg}', fmtThb(res.paygTotalThb, lang))
        .replaceAll('{p15}', fmtThb(res.pkg15TotalThb, lang))
        .replaceAll('{p25}', fmtThb(res.pkg25TotalThb, lang))
        .replaceAll('{p35}', fmtThb(res.pkg35TotalThb, lang));

      const shareUrl = isHttp && includePrivateScenario ? baseUrl + encodeScenarioHash(state) : '';
      const bodyWithDisclaimer = `${summary}\n${t.disclaimerShort}`;
      const copyText = shareUrl ? `${bodyWithDisclaimer}\n${shareUrl}` : bodyWithDisclaimer;

      return {
        title: document.title,
        text: bodyWithDisclaimer,
        url: shareUrl,
        copyText,
        copiedMessage: shareUrl ? t.copiedSuccess : t.copied
      };
    },
    buildCsvRows({ evalResult: res, state, t }) {
      const winnerName = optionNameForCode(res.cheapestOptionCode, t);
      const tierLabel = state.fareTier === 'student' ? t.tierStudent : t.tierAdult;
      return [
        [{ kind: 'text', value: t.csvColItem }, { kind: 'text', value: t.csvColValue }, { kind: 'text', value: t.csvColUnit }],
        [{ kind: 'text', value: t.fareTierLabel }, { kind: 'text', value: tierLabel }, { kind: 'text', value: t.csvUnitTier }],
        [{ kind: 'text', value: t.singleFareLabel }, { kind: 'validated-number', minor: BigInt(state.singleFareThb), digits: 0 }, { kind: 'text', value: t.csvUnitThbTrip }],
        [{ kind: 'text', value: t.weekdayDaysLabel }, { kind: 'validated-number', minor: BigInt(state.weekdayDays), digits: 0 }, { kind: 'text', value: t.csvUnitDaysWk }],
        [{ kind: 'text', value: t.weekendDaysLabel }, { kind: 'validated-number', minor: BigInt(state.weekendDays), digits: 0 }, { kind: 'text', value: t.csvUnitDaysWk }],
        [{ kind: 'text', value: t.extraTripsLabel }, { kind: 'validated-number', minor: BigInt(state.extraTripsPer30d), digits: 0 }, { kind: 'text', value: t.csvUnitTrips30d }],
        [{ kind: 'text', value: t.kpiTripsLabel }, { kind: 'validated-number', minor: BigInt(res.totalTripsPer30d), digits: 0 }, { kind: 'text', value: t.csvUnitTrips30d }],
        [{ kind: 'text', value: t.optNamePayg }, { kind: 'validated-number', minor: BigInt(res.paygTotalThb), digits: 0 }, { kind: 'text', value: t.csvUnitThb30d }],
        [{ kind: 'text', value: t.optNamePkg15 }, { kind: 'validated-number', minor: BigInt(res.pkg15TotalThb), digits: 0 }, { kind: 'text', value: t.csvUnitThb30d }],
        [{ kind: 'text', value: t.optNamePkg25 }, { kind: 'validated-number', minor: BigInt(res.pkg25TotalThb), digits: 0 }, { kind: 'text', value: t.csvUnitThb30d }],
        [{ kind: 'text', value: t.optNamePkg35 }, { kind: 'validated-number', minor: BigInt(res.pkg35TotalThb), digits: 0 }, { kind: 'text', value: t.csvUnitThb30d }],
        [{ kind: 'text', value: t.heroLabel }, { kind: 'text', value: winnerName }, { kind: 'text', value: t.csvUnitOption }],
        [{ kind: 'text', value: t.csvRowLowest }, { kind: 'validated-number', minor: BigInt(res.bestCostThb), digits: 0 }, { kind: 'text', value: t.csvUnitThb30d }],
        [{ kind: 'text', value: t.csvRowSavingsNext }, { kind: 'validated-number', minor: BigInt(res.savingsVsNextBestThb), digits: 0 }, { kind: 'text', value: t.csvUnitThb30d }],
        [{ kind: 'text', value: t.kpiPerTripLabel }, { kind: 'validated-number', minor: BigInt(res.effectiveCostPerTripThb), digits: 0 }, { kind: 'text', value: t.csvUnitThbTrip }]
      ];
    }
  });

  // Wire 4 scenario presets via applyMutation so invalid drafts are cleared cleanly
  for (const [key, btnId] of PRESET_BTN_MAP) {
    const btn = el(btnId);
    if (!btn) continue;
    const preset = SCENARIO_PRESETS[key];
    btn.onclick = () => {
      workbench.applyMutation({
        patch: { ...preset },
        clearFieldDrafts: ['singleFareThb', 'weekdayDays', 'weekendDays', 'extraTripsPer30d'],
        mergeKey: `preset-${key}`
      });
    };
  }

  globalThis.webAppCanReload = () => Object.keys(workbench.getDrafts()).length === 0;
}

if (typeof module !== 'undefined') {
  module.exports = btsCalcMod;
}
})();

/* taione-share-result-v1 */
;(function () {
  if (typeof document === 'undefined' || typeof window === 'undefined') return;
  function getFields() {
    var form = document.querySelector('main form') || document.querySelector('form') || document.querySelector('main') || document.body;
    if (!form) return [];
    var out = [];
    var nodes = form.querySelectorAll('input, select');
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      if (!el.id || el.id === 'langSelect' || el.id === 'manualCopyArea' || el.id === 'manualCopyInput') continue;
      if (el.type === 'hidden' || el.type === 'file' || el.type === 'button' || el.type === 'submit' || el.type === 'reset') continue;
      out.push(el);
    }
    return out;
  }
  function encodeState() {
    var fields = getFields();
    var obj = {};
    for (var i = 0; i < fields.length; i++) {
      var el = fields[i];
      if (el.type === 'checkbox') obj[el.id] = el.checked ? 1 : 0;
      else if (el.type === 'radio') { if (el.checked) obj[el.id] = 1; }
      else if (el.value !== '') obj[el.id] = el.value;
    }
    try { return encodeURIComponent(JSON.stringify(obj)); } catch (_) { return ''; }
  }
  function applyHashState() {
    var h = location.hash || '';
    if (h.indexOf('#s=') !== 0) return;
    var raw = h.slice(3);
    if (!raw || raw.length > 4096) return;
    var data;
    try { data = JSON.parse(decodeURIComponent(raw)); } catch (_) { return; }
    if (!data || typeof data !== 'object' || Array.isArray(data)) return;
    var fields = getFields();
    var changed = false;
    for (var i = 0; i < fields.length; i++) {
      var el = fields[i];
      if (!Object.prototype.hasOwnProperty.call(data, el.id)) continue;
      var val = data[el.id];
      if (el.type === 'checkbox') {
        el.checked = Boolean(val);
        el.dispatchEvent(new Event('change', { bubbles: true }));
        changed = true;
      } else if (el.type === 'radio') {
        if (val) { el.checked = true; el.dispatchEvent(new Event('change', { bubbles: true })); changed = true; }
      } else if (typeof val === 'string' || typeof val === 'number') {
        el.value = String(val);
        el.dispatchEvent(new Event(el.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }));
        changed = true;
      }
    }
    if (changed && typeof window.recalc === 'function') { try { window.recalc(); } catch (_) {} }
  }
  function buildSummary() {
    var lines = [document.title || 'TaiOne'];
    for (var i = 0; i < 4; i++) {
      var v = document.getElementById('kpi' + i + 'Val');
      if (!v) continue;
      var txt = (v.textContent || '').trim();
      if (!txt || txt === '—' || txt === '-') continue;
      var card = v.closest('.kpi, .kpi-card, .metric, div');
      var lblEl = card ? card.querySelector('.kpi-label, .label, dt, small, span') : null;
      var lbl = lblEl && lblEl !== v ? (lblEl.textContent || '').trim() : '';
      lines.push(lbl ? (lbl + ': ' + txt) : txt);
    }
    if (lines.length === 1) {
      var dts = document.querySelectorAll('main dt');
      for (var j = 0; j < Math.min(4, dts.length); j++) {
        var dd = dts[j].nextElementSibling;
        if (dd && dd.tagName === 'DD' && (dd.textContent || '').trim() && (dd.textContent || '').trim() !== '—') {
          lines.push((dts[j].textContent || '').trim() + ': ' + (dd.textContent || '').trim());
        }
      }
    }
    var isHttp = /^https?:$/.test(location.protocol);
    var url = '';
    if (isHttp) {
      var enc = encodeState();
      url = location.origin + location.pathname + (location.search || '') + (enc ? '#s=' + enc : '');
      lines.push(url);
    }
    return { title: document.title || 'TaiOne', text: lines.join('\n'), url: url };
  }
  function getMsg(key, fallback) {
    var lang = document.documentElement.lang || 'en';
    var M = (typeof messages === 'object' && messages) ? messages : (window.messages || null);
    if (M) {
      var d = M[lang] || M[lang.split('-')[0]] || M.en;
      if (d && d[key]) return d[key];
    }
    return fallback;
  }
  function initShareResult() {
    applyHashState();
    var btn = document.getElementById('shareResultBtn');
    if (!btn) return;
    var copyBtn = document.getElementById('copyBtn');
    if (copyBtn && typeof MutationObserver !== 'undefined') {
      btn.disabled = !!copyBtn.disabled;
      new MutationObserver(function () { btn.disabled = !!copyBtn.disabled; })
        .observe(copyBtn, { attributes: true, attributeFilter: ['disabled'] });
    }
    btn.addEventListener('click', function () {
      var payload = buildSummary();
      if (navigator.share) {
        var shareData = payload.url ? { title: payload.title, text: payload.text, url: payload.url } : { title: payload.title, text: payload.text };
        navigator.share(shareData).catch(function (err) {
          if (err && err.name === 'AbortError') return;
          fallbackCopy(payload.text, btn);
        });
        return;
      }
      fallbackCopy(payload.text, btn);
    });
  }
  function fallbackCopy(text, btn) {
    var orig = btn.textContent;
    var okMsg = getMsg('shareCopied', 'Copied');
    var showOk = function () {
      btn.textContent = okMsg;
      setTimeout(function () { btn.textContent = getMsg('shareResult', orig); }, 1800);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(showOk).catch(function () { showManual(text); });
    } else {
      showManual(text);
    }
  }
  function showManual(text) {
    var box = document.getElementById('manualCopyBox');
    var area = document.getElementById('manualCopyArea') || document.getElementById('manualCopyInput');
    if (box && area) {
      area.value = text;
      box.hidden = false;
      area.focus();
      area.select();
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(initShareResult, 0); });
  else setTimeout(initShareResult, 0);
})();
