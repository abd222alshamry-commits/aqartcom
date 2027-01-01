# V95 incremental booking privacy patch

## Scope
Issue #16 – stage 1, registered reservations only. The guest recovery/token step is not done yet.

- On `GET /api/stays/booking/:code`, a booking with `user_id` requires the same signed-in account or an unrestricted site admin. Return 404 (including to restricted admins) instead of disclosing booking details.
- On the public booking HTML and PDF endpoints, apply the same check; partner-scoped document endpoints remain protected by hotel ownership.
- Existing guest bookings with `user_id IS NULL` deliberately retain code-only access as a compatibility measure until the authenticated guest access flow is implemented.
- No changes to schema, env vars, production, or booking/payment state.

## Verification
`npm run check`, `npm test` and security audit must run in GitHub Actions before merge; the audit is known to report separate vulnerable dependencies.

## Remaining P0
1. Add email/guest proof-of-access and token rotation to replace code-only access for legacy and new anonymous bookings.
2. Protect guest cancellation with the same verified proof, including receipt and link flows.
3. Remediate npm dependency findings under Issue #17.
