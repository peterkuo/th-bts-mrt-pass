# `th-bts-mrt-pass` Workspace Rules

- `(A)`-class Thailand regional calculator (`data-region="TH"`, `TH-10`, `Asia/Bangkok`, `THB`, UI `[th, en]`).
- Single source of truth: `tools/calculator-kit/descriptor.json` compiled into `calc-descriptor.js` via `upgrade-fleet.mjs`.
- Keep all arithmetic exact whole-THB `BigInt` (`moneyDigits: 0`), default-deny Share (`privacy.share: "none"`), and `traceRuleVal` retracted on invalid drafts.
- Verify with `node --test tools/verify.mjs`, `node ../webapp-kit/tools/test-profile.mjs . --require-confirmed`, `node ../webapp-kit/tools/stability-lint.mjs . --strict`, and `node ../webapp-kit/tools/stability-smoke.mjs .`.
