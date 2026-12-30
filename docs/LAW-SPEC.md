# LAW-SPEC — `th-bts-mrt-pass` (`Bangkok, Thailand` `2026`)

> **Truth-First Constitution (R274 r3 #3431 生效)**：
> 1. **沒有經過查核的真實知識規格，不開發。**（寫任何 `descriptor.json`、`calc.js`、`app.js` 或 Oracle 之前，必須先完成本文件並通過 R0 獨立雙核。產品研發及法規驗收前須從共用庫以 `check-law-spec.mjs` 的 `--require-r0-verified` 模式檢查本案。舊案補證的一般格式檢查只供唯讀對帳。）
> 2. **沒有確認真實依據的變動，不修改既有計算規則。**（凡例行巡檢或外界回報異動，必先走「變更核實閘門」確認是否為已生效修法；只要確認本文件不合現況，即使舊自動化測試全綠，App 也必須連動修改。）
> 3. **Oracle 必須獨立推導自一次官方法源**，禁止從 `descriptor.json` 或程式執行結果反推標準答案。

---

## 1. Metadata & Effective Window

- **App Slug**: `th-bts-mrt-pass`
- **Primary Model / Region**: `M01` · `TH` (`timeZone`: `Asia/Bangkok`)
- **Active Law Window**: `2026-04-01` to `2026-12-31` (`reviewDue`: `2026-12-31`)
- **R0 Status**: `DRAFT` (Checked At: `2026-12-31`)
- **Rule pin**: TH.BTS.Xtreme@2026.04 (S1–S3), TH.BTS.Green.Core@2026 (S4–S7), TH.Rail.Exclusions@2026.12 (S8–S10). Offline evidence SHA-256 (sections 2–3, UTF-8 LF through final content line): `4b7049f606fbded3e292eb911700d5a57ce0a6661128e5d32d8624c44b2b020c`.
- **Review**: Second review confirmed the core fare calculations. Conflicting date handling prevents full sign-off.

---

## 2. Official Primary Sources（一次官方法源）

| # | Authority / Statute / Gazette | Effective Window | Status | Official URL |
|---|---|---|---|---|
| S1 | BTS, Xtreme Savings terms, Green Line | purchase 2026-04-01 to 2027-03-31 | `in-force` | https://www.bts.co.th/eng/xtremesavings/index.html |
| S2 | BTS, Long Distance package price table | 2026-04-01 to 2027-03-31 | `in-force` | https://www.bts.co.th/eng/xtremesavings/img/2026_XS_PackagePrice.png |
| S3 | BTS, Short Distance table and deduction rules | 2026-04-01 to 2027-03-31 | `in-force` | https://www.bts.co.th/eng/xtremesavings/img/2026_01_04_XS_Short_price_EN.png |
| S4 | BTS, single-journey matrix, concession and extensions | core from 2023-01-01, extensions from 2025-11-01 | `in-force` | https://www.bts.co.th/files/uploads/tickets/pdf/fare_matrix_Eff.1Nov25_SJC.pdf#page=1 |
| S5 | BTS, Student Rabbit station matrix, core rows only | 2026 core verification | `in-force` | https://www.bts.co.th/files/uploads/tickets/pdf/fare_matrix_Eff.1Nov25_Student.pdf#page=1 |
| S6 | BTS, Rabbit eligibility | 2026 | `in-force` | https://www.bts.co.th/eng/tickets/ticket-rabbit.html |
| S7 | BTS, conditions of use | 2026 | `in-force` | https://www.bts.co.th/eng/tickets/ticket-conditions.html |
| S8 | BEM, new Blue Line fare | 2026-07-03 to 2028-07-02 | `in-force` | https://metro.bemplc.co.th/Metro-News-Detail?id=40995&lang=th |
| S9 | Royal Thai Government, Red/Purple daily pass | December 2026 and extension through 2027-12-31 | `in-force` | https://www.thaigov.go.th/th/news/171786 |
| S10 | Royal Thai Government, integrated fare programme | 2027-01-01 to 2027-12-31 | `enacted-future-scheduled` | https://www.thaigov.go.th/th/government-policy/read/251 |

---

## 3. Statutory Parameters, Tables & Calculation Semantics

### 3.1 Parameters & Thresholds

Bangkok, THB. BTS Green Line core Mo Chit–On Nut and National Stadium–Wongwian Yai, including Krung Thon Buri. Use the origin/destination matrix for the actual pair. Single-journey core fare bands in baht are 17 / 25 / 28 / 32 / 35 / 40 / 43 / 47 for chargeable distances 1 / 2 / 3 / 4 / 5 / 6 / 7 / 8+ respectively (S4–S5). Do not count train stops mechanically. For example, BTS counts Saphan Khwai–Ari as two stations.

S1–S3, purchases April 1, 2026 to March 31, 2027. Price per package and, in parentheses, per included journey if fully used.

| Validity / trips | Adult long | Student long | Short, both |
|---|---:|---:|---:|
| 7 days / 10 | 340 (34) | 270 (27) | 250 (25) |
| 30 days / 15 | 570 (38) | 465 (31) | 405 (27) |
| 30 days / 25 | 900 (36) | 725 (29) | 650 (26) |
| 30 days / 35 | 1,190 (34) | 945 (27) | 875 (25) |
| 60 days / 10 | 400 (40) | 320 (32) | — |

S1 also advertises a separate Bangkok Bank Debit Rabbit promotion of 10 trips / 30 days at 290 baht. S3 short packages require a Rabbit linked to Rabbit Wallet or LINE Pay and cover up to four chargeable stations excluding the entry. At five or more core stations the short pass remains intact and the full fare applies. Tapping in and out at the same station deducts one short trip.

### 3.2 Formula, Calculation Order & Statutory Rounding

1. Let N be the actual number of one-way core journeys in the validity window and F their common single fare. A return commute counts twice. PAYG = N × F.
2. For a single eligible long package costing P and containing K trips, use min(N,K) and pay P + max(0,N − K) × F. Remaining trips at expiry have zero residual value. Savings against PAYG = min(N,K) × F − P. A positive saving is possible only when K × F > P.
3. With F > 0, the first count no dearer than PAYG is ceil(P/F) if it does not exceed K. Strict saving starts at floor(P/F) + 1 if within K. Ties should be identified separately. Amounts above use exact whole baht. The official package price is not prorated when partly used. Calculated per-ride averages are informational.
4. The first ride must occur within 7 days of purchase for weekly packs and within 30 days for 30/60-day packs. Use the remaining journeys during the respective validity period. The programme distinguishes coupon redemption and travel expiry. Trips are used before stored value, and top-up order matters if combining packs (S1).

### 3.3 Eligibility, Exceptions & Exclusions

S1, S6–S7. Link the eligible Rabbit to a Rabbit Rewards account and redeem the coupon. Student Rabbit requires current full-time study, age no more than 23, an eligible institution and proof of student status and identity. Other concession types have separate rules. Package holders entering the named extensions may pay additional stored value of 17–25 adult / 12–17 student with the stated combined package limits 65 / 49. Those limits apply to S1 package terms. Do not transfer them to every ordinary student journey.

S8–S10. MRT Blue Line adult fares 17–44 from July 3, 2026 and the Red/Purple EMV daily adult/student caps 40/30 in December 2026 are separate. The announced 17–45 integrated concession starts January 1, 2027 subject to eligibility and registration. It cannot be combined with the Red/Purple daily benefit. Neither changes 2026 core package prices.

**Statutory Rules vs Local Conventions / Product Assumptions**: Compare one 30-day long package with PAYG for identical eligible trips. This excludes short, weekly, 60-day, bank-specific, multiple-pack, extension and non-BTS choices. A fixed number of commutes per month is a planning assumption. Actual use must fit the validity window.

---

## 4. Independent Ground-Truth Spot Checks（3–5 筆獨立手算官方算例）

> Derived directly from Section 2–3 primary statutory text BEFORE coding:

S1–S5. One return commute each workday. Values are PAYG / long 15 / long 25 / long 35 in THB.

1. **Case 1 (5 days, adult, 17)**: 10 × 17 = 170. All packs have surplus trips → **170 / 570 / 900 / 1,190**. PAYG wins.
2. **Case 2 (7 days, adult, 47)**: 14 × 47 = 658. Long 15 leaves one unused and saves 658 − 570 = 88 → **658 / 570 / 900 / 1,190**.
3. **Case 3 (12 days, adult, 43)**: 24 × 43 = 1,032. Long 15 costs 570 + 9 × 43 = 957 → **1,032 / 957 / 900 / 1,190**. Long 25 saves 132.
4. **Case 4 (17 days, adult, 40)**: 34 × 40 = 1,360. Long 15 costs 570 + 19 × 40 and long 25 costs 900 + 9 × 40 → **1,360 / 1,330 / 1,260 / 1,190**.
5. **Case 5 (20 days, student, 47)**: 40 × 47 = 1,880. Packs cost 465 + 25 × 47, 725 + 15 × 47, 945 + 5 × 47 → **1,880 / 1,640 / 1,430 / 1,180**. Long 35 saves 700.

---

## 5. Uncertainties & Open Questions
- **MISMATCH — date guard only.** The core fare arithmetic for one long package matches. After initial validation, calc.js and tools/calculator-kit/descriptor.json returned the five §4 sets exactly (20 prices). Set weekdayDays and weekendDays to zero and extraTripsPer30d to 10, 14, 24, 34 and 40 to isolate actual rides from weekly extrapolation. At 17 baht the 15- and 35-trip thresholds were unavailable. At 47 baht they were 13 and 26 for adults. Zero trips returned 0 for PAYG. The explicit evaluation window accepted 2026-04-01 and 12-31 and rejected 2026-03-31 and 2027-01-01. This covers the requested year and does not imply the BTS offer ends in December.
- Input accepts any integer from 17 to 47 including 18. Treat a non-table input as a hypothetical fare only. No origin/destination or student status is checked. The displayed package comparison excludes short-distance packs. An eligible 15-trip short journey at 32 costs 405 with S3 versus 480 PAYG and 570 long. This is outside the declared long-only model.
- **Scope caution.** The help text gives a combined student limit of 49 without clearly tying it to package use. S1 gives 49 for package holders. S5’s separate Student Rabbit table contains values of 60 (e.g. N24 to CEN). The station matrix carries a legacy date line, so confirm the current non-package extension charge with BTS before generalising. No extension rate enters these core calculations. Second review compared 656 combinations (two tiers, eight fare bands, 0–40 rides) against S2 and S4–S5. All four costs and minimum cost agreed.
- With input.evaluationDate = 2026-06-01 and options.evaluationDate = 2027-05-01, computeBtsPass returns ok and actionsAllowed true for June 2026, even though the other explicit date is after the promotion ends. The wrapper resolves conflicting explicit dates by precedence, contrary to the calculator-kit guardrail. This is not a change to the 2026 tariff.

---

## 6. Change Verification Gate Log（既有 App 變更核實紀錄）

| Date | Reported Change | Classification | Primary Evidence | Action Taken |
|---|---|---|---|---|
| 2026-12-31 | Long and short package price schedules | `verified-enacted-in-force` | S1–S3 | Keep separate validity and coverage. |
| 2026-12-31 | Blue and Red/Purple programmes | `verified-enacted-in-force` | S8, S9 | Other services excluded. |
| 2026-12-31 | Integrated cap in 2027 | `enacted-future-scheduled` | S9, S10 | Does not replace 2026 BTS package costs. |
| 2026-12-31 | Short-distance or weekly options can cost less | `misread-or-false-alarm` | S1–S3 | Valid alternatives outside the explicitly compared set. |
| 2026-12-31 | Is 49 baht a universal student cap? | `insufficient-evidence` | S1, S5 | Confirmed only for package terms. Do not apply it to all stored-value journeys. |
| 2026-12-31 | Explicit dates conflict across promotion limits | `implementation-bug` | S1, S2 | Reject ambiguous dates before selecting a fare period. No fare adjustment indicated. |

> Allowed classifications: `verified-enacted-in-force`（更新規格→Oracle→程式）｜`enacted-future-scheduled`（建未來版本規則集，不動現行）｜`draft-or-announcement`（僅追蹤，不改現行）｜`misread-or-false-alarm`（記誤判原因，維持原程式）｜`implementation-bug`（依已確認規格修程式）｜`insufficient-evidence`（暫緩變更，交叉查核）。
