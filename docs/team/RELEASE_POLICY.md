# Versioning, branching and safe release policy

- Integration: `v95-development`; task branches: `feature/v95-<issue>-name`, `fix/v95-<issue>-name`, `security/v95-<issue>-name`.
- PRs target `v95-development`, not `main` nor `v93-render`. `main` is GitHub's default branch but **not the Render production branch**.
- Human-readable versioning: release train V95; build tags `v95.0.0-rc.1`, `v95.0.0`, hotfix `v95.0.1`. Update `package.json`, mobile versionCode/versionName, iOS marketing/build version, docs and change log **only when preparing an actual release**.
- Backwards compatibility: API route behavior and SQL schema must support currently deployed Android/web clients. Additive DB migrations, safe rollback and backups; never reset live database.
- Required evidence: GitHub quality CI, security dependency audit without high/moderate findings (or explicitly approved documented exception), auth/tenant isolation, payment/booking idempotency, accessibility, browser and native smoke, production health and metrics.
- Staging: use a separate Render service and database before risky migrations/payments; avoid paid infrastructure until owner approves costs. Current production is not staging.
- Release PR should list exact commit SHA, changed files, risk assessment, schema changes, backup verification, flags, user-visible differences, rollback target and designated approver.
- Publication is explicit owner approval and a separate audited action. Do not auto-merge or auto-deploy from Claude.
- Failure response: halt rollout, compare last-known-good release, restore code via proper rollback and data via verified backup only if absolutely needed. Verify booking integrity after rollback.
