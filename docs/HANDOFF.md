# Handoff (`th-bts-mrt-pass`)

- **App**: `th-bts-mrt-pass` — Bangkok BTS Xtreme Savings Long-Journey 15/25/35-Trip Packages vs. Pay-As-You-Go Calculator (`TH`)
- **Version**: `v003 · Beta`
- **Class / Region**: `(A)`-class (`data-region="TH"`, `TH-10`, `Asia/Bangkok`, `THB`, UI `[th, en]`, 18-language `tools/directory-names.json`)
- **Test Profile**: [tools/test-profile.json](../tools/test-profile.json) (`status: "confirmed"`, `checkedVersion: "v003"`)
- **Law Spec**: [docs/LAW-SPEC.md](./LAW-SPEC.md) (`R0-VERIFIED`, Checked At `2027-01-01`, `reviewDue: "2027-01-01"`)
- **Publish Status**: Published on `origin/main` (`v003` T3-LOW statutory remediation + `R0-VERIFIED` promotion).

## Verified Official 2026 Tariff Sources

1. **BTS Xtreme Savings Long-Journey 30-Day Packages** (`https://btsapp1.bts.co.th/website/XtremeSavings/index.html`, promo period `2026-04-01` to `2027-03-31`):
   - Core 26 stations (Mo Chit–On Nut & National Stadium–Wongwian Yai):
   - Adult: 15-Trip = `570 THB` (38/trip), 25-Trip = `900 THB` (36/trip), 35-Trip = `1,190 THB` (34/trip).
   - Student: 15-Trip = `465 THB` (31/trip), 25-Trip = `725 THB` (29/trip), 35-Trip = `945 THB` (27/trip).
   - Disclosed exclusion: BTS Short-Journey (≤4 stations) packages (`405 / 650 / 875 THB`).
2. **BTS Green Line Core & Extension Revision** (`https://www.bts.co.th/eng/routemap.html`, effective `2025-11-01`):
   - Core single-journey: `17 / 25 / 28 / 32 / 35 / 40 / 43 / 47 THB`.
   - Extensions (Mo Chit–Khu Khot, On Nut–Kheha, Wongwian Yai–Bang Wa): old 15 THB flat fee abolished `2025-11-01`, replaced by distance-based `17–45 THB` (combined max `65 THB` Adult / `49 THB` Student; Xtreme Savings 5+ ext station promo add-on capped at `25 THB` Adult / `17 THB` Student).
3. **MRT & SRT Red Line Policy Status** (`https://www.mrta.co.th`, `https://metro.bemplc.co.th`, `https://www.thaigov.go.th/th/news/171786`):
   - Purple + Red Line original 20 THB flat pilot transitioned from `2025-12-01` to `40 THB/day` Adult (`30 THB/day` Student) EMV contactless cap (extended through `2027-12-31`).
   - MRT Blue Line CPI revision: `17–44 THB` effective `2026-07-03`.
   - Starting `2027-01-01`, multi-line `17–45 THB/trip` cap for registered Thai nationals via Paotang (`reviewDue: "2027-01-01"`); per `thaigov.go.th/th/news/171786`, the `40 THB` Red/Purple daily cap and `17–45 THB` cross-line cap are mutually exclusive (choose one).

## Architecture & Codex R1 Fixes Applied

- **P0-01**: Updated all 6 official `2026-04-01` BTS Xtreme Savings Long-Journey prices (`570/900/1,190` Adult; `465/725/945` Student) and `effectiveFrom: "2026-04-01"`.
- **P1-01**: Added unreachable break-even guard (`> allowance` returns `-1` in descriptor, renders localized `"None (> 15)"` / `"ไม่คุ้มทุน (> 15)"` and `"None (> 35)"` / `"ไม่คุ้มทุน (> 35)"`).
- **P1-02**: Neutral dynamic tie-state insight copy naming `{winner}` and `{next}` at `{cost}` (never hardcoding PAYG), backed by package-vs-package tie Oracle (`TH-BTS-15-EXACT-TIE-PKG-VS-PKG-STUDENT-30TRIPS-44THB`).
- **P2-01 & P2-02**: Disclosed Short-Journey (≤4 stations, `405/650/875 THB`) exclusion and `2027-01-01` mutually exclusive 40 THB vs 17–45 THB rule (`thaigov.go.th/th/news/171786`).
- 22 independent hand-calculated Oracles (incl. all 5 LAW-SPEC §4 spot checks) + 8 R230 probes.
- **2027-01-01 T3-LOW Statutory Remediation (`v003`)**:
  - Enforced `CK.resolveEvaluationDateStrict` in `calc.js` `computeBtsPass` so conflicting explicit `input.evaluationDate` vs `options.evaluationDate` reject cleanly with `ok: false, actionsAllowed: false, reason: 'conflicting-evaluation-dates'`.
  - Clarified in `locales.js` (`th`/`en`) and `descriptor.json` that the `65 THB Adult / 49 THB Student` combined Core+Extension cap applies specifically under Xtreme Savings package terms (not universally to all Student Rabbit stored-value journeys).
  - Aligned `LAW_META.officialUrl` to S1 (`https://www.bts.co.th/eng/xtremesavings/index.html`) and promoted `docs/LAW-SPEC.md` to `R0-VERIFIED`.
