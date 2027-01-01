# Multi-agent contributor contract — Aqartkom V95

This repository is owned by the Aqartkom operator. See [CLAUDE.md](CLAUDE.md) and [team operating model](docs/team/OPERATING_MODEL.md).

Agents (Claude Code, human developers and other assistants) are **contributors**, not release operators. Treat `v95-development` as the integration branch. Work from assigned GitHub issues, make focused PRs into V95, write regression tests, and report evidence. Do not merge, deploy, alter production databases, bypass authorization, or commit credentials. The owner alone approves releases; ChatGPT can audit PRs when invoked with their URLs and has no continuous control of other agents.

Critical: protect customer bookings/PII, manual Sham Cash approval, hotel and office tenant isolation, owner admin rights, and platform commissions. CI success alone is not proof of safe deployment. See `docs/team/RELEASE_POLICY.md`.
