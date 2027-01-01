---
name: review-pr
description: Read-only review of a V95 PR for correctness, security, regression, test evidence and release safety.
disable-model-invocation: true
---
# Review PR
Given a PR URL:
1. Verify base branch is v95-development and inspect all changed files plus relevant context/tests.
2. Check abuse cases: unauthorized roles/tenants, guest booking access, cancelled/stale transactions, Sham Cash manually-reviewed funds, privacy, upload/HTML escaping, runtime errors.
3. Compare claimed CI results with live checks and identify missing Android/iOS/browser validation.
4. Report blocking issues, specific files/lines, minimal reproduction, suggestions and whether a new security issue is required. Do not modify code, merge or deploy.
