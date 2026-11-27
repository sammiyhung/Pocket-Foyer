# Implementation Status & Prototype Scope

This repository is a complete client-side interactive prototype of **Pocket Foyer**. No external backend server, production payment gateway, or remote database is connected; instead, state is persisted locally in the browser (`IndexedDB` / `localStorage`) through replaceable service interfaces in `src/services/platformService.ts`.

## Simulated / Prototype-Only Capabilities

1. **Authentication & Passwords (`src/context/PlatformContext.tsx`)**:
   - Demo accounts (`amara@demo.pocketfoyer.app`, `kwame@demo.pocketfoyer.app`, `admin@demo.pocketfoyer.app`) and newly registered users are stored locally in browser state.
   - Do not treat client-side password storage or session state as production security; replace `IAuthService` with server-side auth (e.g., Supabase/Firebase/OAuth) before production launch.

2. **Email Delivery (`src/components/ui/EmailInboxDrawer.tsx`)**:
   - All 6 workflows (`account_verification`, `account_invitation`, `magic_link`, `password_recovery`, `email_change`, `reauthentication`) are rendered directly inside the in-app **Demo Email Inbox** drawer with working one-time tokens.

3. **Bank Transfer Payments & Invoicing (`DashboardBillingPage`, `AdminPaymentsPage`)**:
   - Customers submit mock bank transfer reference codes; administrators approve or reject them in `/admin/payments` to test plan upgrades and notifications. Downloadable receipts are plain-text demonstration files.

4. **Template Package ZIP Importer (`AdminTemplateImporterPage`)**:
   - Uses `JSZip` to genuinely extract and validate `template.manifest.json`, `template.config.json`, `template.schema.json`, and archive structure in the browser.
   - Compilation and runtime execution of uploaded external TypeScript/React bundles is **explicitly simulated** (untrusted code is never `eval`'d or executed); validated imports map safely onto built-in renderer modes and require a future isolated build pipeline for arbitrary external bundles.

5. **Analytics & Camera QR Check-in**:
   - Live view counts and public guest registrations increment in real time; historical 7-day / 30-day trend curves incorporate simulated baseline series.
   - QR Check-in supports live webcam viewfinder permission when available alongside manual token validation and 1-click test pass simulation.
