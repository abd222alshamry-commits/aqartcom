# V95 partial security hardening – release note

Source: user supplied a corrected ZIP based on V95 commit 4c285b9dcac961fabb85055d47c17cc9922d6f17. This change includes booking access safeguards, commission input checks, HTML email escaping, cookie handling and capped rate-limiter buckets.

Local checks reported for source ZIP: syntax passed and seven new security tests passed. Complete npm test and audit require CI.
Remaining: guest cancellation can still be initiated by booking code alone for anonymous bookings; guest PDF/receipt access and vulnerable npm dependencies remain security work. No database migrations are included.
Do not claim security fully remediated. Final release requires owner authorization and Render health verification.
