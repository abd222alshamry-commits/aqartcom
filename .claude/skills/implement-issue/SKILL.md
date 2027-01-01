---
name: implement-issue
description: Implement one Aqartkom GitHub issue in a reversible V95 PR with tests and evidence.
disable-model-invocation: true
---
# Implement issue
Given a GitHub issue number supplied by the owner:
1. Read the issue, CLAUDE.md, related code and recent Actions checks. Clarify acceptance criteria in a comment if essential information is absent.
2. Create isolated branch from v95-development. Show changed paths and test plan; do not edit production.
3. Implement only the issue with server-side protection, backwards compatibility and tests; never hard-code secrets.
4. Run check, tests and audit; capture actual output and known failures without suppressing them.
5. Open PR targeting v95-development, include issue link, verification, screenshots (UI), migrations, risks and rollback. Wait for review; never self-merge or deploy.
