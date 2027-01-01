# How to connect Claude Code to the team (owner action required)

## Current status
Project instructions and specialist agent definitions are committed to `v95-development`. Claude is **not connected** merely by writing these files. No credentials have been created or shared by ChatGPT.

## Option A — Claude Code web (simplest)
1. Visit https://claude.ai/code and sign into your Claude account.
2. Connect GitHub repository `abd222alshamry-commits/aqartcom` through Claude's authorized GitHub integration.
3. Select/create working branch `v95-development`; open `CLAUDE.md` and `docs/team/ROADMAP-V95.md`.
4. Assign one GitHub issue at a time. Require Claude to open a PR **to `v95-development`**, never the Render production branch.

## Option B — GitHub @claude action
Official guide: https://code.claude.com/docs/en/github-actions
1. Install the Claude GitHub App for **this repository only** and review its requested permissions.
2. Add a GitHub Actions repository secret `ANTHROPIC_API_KEY` (or adapt the workflow for `CLAUDE_CODE_OAUTH_TOKEN`) using GitHub Settings; never paste it into chat, issues or commits.
3. Create repository Actions variable `CLAUDE_TEAM_ENABLED` with value `true`. This explicit switch prevents accidental activation.
4. GitHub's issue-comment workflows only run when their workflow exists on the **default `main` branch**. The ready workflow is in `v95-development`; copy/merge **only `.github/workflows/claude-team.yml`** into `main` to activate owner-only `@claude` comments. Do not merge the entire V95 development branch into main just for this.
5. On issue comments written by repository owner `abd222alshamry-commits`, type `@claude implement this issue on a feature branch and open a PR into v95-development. Do not merge or deploy.`
6. Verify first workflow run, submitted PR target and CI. Stop and revoke workflow variable if behavior differs. Each run may incur GitHub and Anthropic usage costs.

## Supervisor handoff to ChatGPT
Share the GitHub issue or Claude PR link in ChatGPT (or use the dedicated daily oversight automation). ChatGPT reviews diffs/CI/risk, flags blockers and suggests changes. It does **not** continuously control an external Claude session.
