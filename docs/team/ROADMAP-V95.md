# V95 roadmap (working, not released)

**Baseline**: V94 functionality is live in production on Render service `aqartcom-v93`; V95 development is separate. Numbers below are priorities, not promises of delivery dates.

## Sprint 0 — P0 security and integrity
- [ ] SEC-01: Eliminate public booking-detail disclosure and guest cancellation by booking code alone. Use a short-lived unguessable separate guest access token and/or authenticated ownership; migrate old links without breaking legitimate customers. Deny unauthenticated access, conceal PII, add HTTP and DB tests.
- [ ] SEC-02: Resolve production npm audit issues (body-parser, multer, nodemailer, ws, qs, ip-address, puppeteer-core/chromium-bidi/zod) using tested upgrades and accurate lockfile. Keep audit gate green; verify SMTP/PDF/video/upload still work. Document any temporary exceptions and owner approval.
- [ ] SEC-03: Audit full admin, moderator, agent, host, hotel and financial endpoints with positive/negative role and cross-tenant tests. Assert only full owner can edit commissions or review financial settlement.
- [ ] OPS-01: Add staging and safe database backup/restore drill; require release gates before changing `v93-render`.

## Sprint 1 — bookings and partner operations
- [ ] HOTEL-01: Booking state machine `requested → hotel approved → payment approved → confirmed`, expiry, cancellation/refund tracking, concurrency/oversell tests.
- [ ] HOTEL-02: Partner dashboard: rooms, rates, calendar, media, seasonality, cancellation, pending notifications and delivery diagnostics.
- [ ] HOTEL-03: Sham Cash alphanumeric recipient, manual transfer reference, auditable review, pending never paid; email to guest and hotel manager with Arabic PDF; test actual SMTP on staging.

## Sprint 2 — real estate and native apps
- [ ] WEB-01: Listing create/edit/delete/share, WhatsApp/call, media ordering video-first, thumbnail selection and R2-ready uploads, responsive RTL/night mode.
- [ ] MAP-01: Complete map and approximate pins/satellite toggle, proper location consent, region/locality coverage, performance.
- [ ] MOBILE-01: Pick **one** authoritative Android application module and signing identity; run debug/release builds and device checks (install, upload, hotel images, navigation, dark mode).
- [ ] MOBILE-02: iOS Xcode build/TestFlight readiness, native file/image access and navigation; validate configured HTTPS endpoint on device.
- [ ] QA-01: Browser end-to-end matrix + Android/iOS smoke and accessibility/performance; keep artifacts linked to PR.

## Release acceptance
Green `npm run check`, `npm test`, `npm audit --omit=dev`; no unresolved P0; independent review; staging smoke; real-device evidence for apps; reviewed change log and rollback; owner approval. An untested feature stays “in development” rather than “done”.
