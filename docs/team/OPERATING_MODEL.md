# فريق التطوير والإشراف — عقارتكم V95

## واقع التشغيل
هذا **هيكل أدوار افتراضي ومهام قابلة للتكليف** داخل GitHub/Claude Code، وليس توظيف أشخاص أو تشغيل حساب Claude دون توصيله. ChatGPT يراجع عند الطلب وعبر مهمة المتابعة المجدولة إن فُعلت. لا يمكنه الاطلاع على جلسات Claude غير المرتبطة أو الإشراف اللحظي من تلقاء نفسه.

| Role | Who/agent | Deliverables | Cannot approve |
| --- | --- | --- | --- |
| Owner / product decision | مالك عقارتكم | requirements, budget, final acceptance, production approval | — |
| Technical coordinator/reviewer | ChatGPT (on demand or scheduled audit) | issues, code reviews, risks, quality/release recommendation | production deploy without owner decision |
| Architecture and DevOps | `.claude/agents/architecture-devops.md` | design, migrations, CI, observability, rollback | unreviewed infra changes |
| Backend and hotels | `.claude/agents/backend-hotels.md` | secure APIs, hotel inventory/booking/payment logic | financial policy changes |
| Web and UX | `.claude/agents/web-ux.md` | RTL web UI, maps, media, accessible flows | backend permissions |
| Mobile Android/iOS | `.claude/agents/mobile-apps.md` | Kotlin/Swift builds, device evidence, release artifacts | store submissions |
| QA and security | `.claude/agents/security-qa.md` | threats, test matrices, security audit, reproduction and retest | waiving P0 issues |

## Ticket -> PR -> release
1. Owner/ChatGPT creates an issue with scenario, severity, scope, dependencies and acceptance checklist.
2. One Claude Code role implements it on isolated branch, without editing production.
3. Claude posts PR to `v95-development` with tests, screenshots (if applicable), risk/rollback and links to issue. Other roles may comment but must not merge.
4. QA/security role tests denied-access cases and identifies vulnerable dependencies; ChatGPT reviews the PR evidence when asked or on the scheduled review.
5. Owner decides priority and accepts risky business changes. Only a reviewed release PR advances to `v93-render`; required checks must be successful.
6. Deploy through Render after approval; validate health, navigation, booking, email/PDF and real device tests; rollback on a critical regression.

## Communication protocol
Each PR comment follows: **Current state | Evidence | Change | Test command/result | Risk | Next decision**. No fabricated green checks, no “done” without commit.
Every P0 issue is escalated immediately to owner; security/privacy/financial blockers are not overridable by contributor agents.
Independent role agents may run in parallel only on distinct files or branches; merge conflicts go to architecture reviewer.
