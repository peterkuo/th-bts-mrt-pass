# Bangkok BTS Xtreme Savings Calculator (`th-bts-mrt-pass`)

> **`v001 · Beta`** · `(A)`-class Thailand regional calculator (`data-region="TH"`, `TH-10`, `Asia/Bangkok`, `THB`, UI `[th, en]`).

Compare **Bangkok BTS Green Line Core (26 stations)** **Pay-As-You-Go** single-journey fares (THB 17–47) against **BTS Xtreme Savings Long-Journey** 30-day trip packages (**15 / 25 / 35 trips**) for **Adult** and **Student** Rabbit Cards — 100% local in the browser, exact whole-THB `BigInt` math, offline HTML ready, and privacy-first default-deny Share.

## Official 2026 Tariff Basis

- **Effective Period**: `2026-04-01` to `2026-12-31` (`reviewDue: 2027-01-01`, `Asia/Bangkok`; BTS Xtreme Savings promo period `2026-04-01` to `2027-03-31`, `https://btsapp1.bts.co.th/website/XtremeSavings/index.html`).
- **BTS Xtreme Savings Long-Journey 30-Day Packages** (Core 26 stations: Mo Chit N8–On Nut E9 & National Stadium W1–Wongwian Yai S8):
  - **Adult**: 15 Trips = **570 THB** (38/trip) · 25 Trips = **900 THB** (36/trip) · 35 Trips = **1,190 THB** (34/trip)
  - **Student**: 15 Trips = **465 THB** (31/trip) · 25 Trips = **725 THB** (29/trip) · 35 Trips = **945 THB** (27/trip)
  - *(Note: BTS also sells separate **Short-Journey** ≤4 stations packages at **405 / 650 / 875 THB**, excluded from this calculator.)*
- **BTS Core Single-Journey Fares**: 17 / 25 / 28 / 32 / 35 / 40 / 43 / 47 THB (1 to 8+ stations).
- **BMA Green Line Extensions (Effective 2025-11-01)**: Old 15 THB flat rate cancelled; distance-based 17–45 THB (combined cap 65 THB Adult / 49 THB Student; promotional Xtreme Savings extension add-on capped at 25 THB Adult / 17 THB Student for 5+ extension stations). Excluded from core calculation and disclosed in Help.
- **MRT Blue Line & 2026–2027 Policy Status**:
  - MRT Purple Line & SRT Red Line original 20 THB flat-fare pilot transitioned from `2025-12-01` to a **40 THB/day Adult** (**30 THB/day Student**) EMV contactless daily cap (extended through `2027-12-31`).
  - MRT Blue Line fares revised to **17–44 THB** effective `2026-07-03` (`metro.bemplc.co.th`).
  - Starting `2027-01-01`, the Thai Cabinet approved a multi-line **17–45 THB per-trip cap** for registered Thai nationals via Paotang (foreign nationals pay standard distance fares); per `https://www.thaigov.go.th/th/news/171786`, the 40 THB Red/Purple daily cap and the 17–45 THB cross-line cap are **mutually exclusive (choose one)**.

## Verification

```powershell
node --test tools/verify.mjs
node ../webapp-kit/tools/test-profile.mjs . --require-confirmed
node ../webapp-kit/tools/stability-lint.mjs . --strict
node ../webapp-kit/tools/stability-smoke.mjs .
```

## License

MIT License © 2026 TaiOne.
