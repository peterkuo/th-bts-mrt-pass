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
