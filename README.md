# Pocket Foyer — Interactive Microsite Platform Prototype

**One link. A world of experiences.**

Pocket Foyer is a web platform prototype for creating, personalising, publishing, and managing interactive digital microsites across celebrations, product launches, music releases, conferences, portfolios, hospitality menus, and custom studio commissions.

## Key Implemented Flows

- **Public Marketing & Discovery**: 17-section editorial landing experience (`/`) with session splash intro choreography, interactive 8-demo Experience Lab, split Live Demo Studio, 24-template library (`/templates`), isolated full-page live previews (`/templates/:slug/preview`), use case guides, showcase, pricing, custom design brief submission, blog resources, help centre, FAQs, and contact forms.
- **Public Microsites (`/m/:slug`)**: Live interactive destinations featuring opening envelope/portal sequences, 360° product angle rotation, Web Audio track previews, scratch-to-reveal coupons, digital zine pagination, and real-time guest RSVP/ticket submissions with generated QR passes.
- **Authentication & Demo Email Inbox (`/auth/*`)**: Sign In with 1-click Demo Access Panel (`amara@demo.pocketfoyer.app`, `kwame@demo.pocketfoyer.app`, `admin@demo.pocketfoyer.app`), Sign Up with password strength validation, onboarding, forgot/reset password, and an in-app **Demo Email Inbox** drawer simulating all 6 verification/recovery/magic-link workflows.
- **9-Step Guided Creation Wizard (`/create`)**: Purpose selection, template choice, schema-driven copy editing, drag-and-drop image/media uploads, palette & intro personalisation, registration & QR settings, responsive device preview, slug uniqueness check, auto-saved local drafts, and publish celebration with shareable QR code.
- **Optional Pro Visual Builder (`/builder`)**: 3-panel canvas editor with layer reordering, section & interactive element libraries, theme inspector, undo/redo history, and responsive viewport switching.
- **Customer Dashboard (`/dashboard/*`)**: Overview, My Experiences (filter/sort/duplicate/archive/delete), nested per-project workspace (Overview, Preview, Guests & CSV export/import, Form Configurator, QR Check-in validator, Analytics charts), Saved Templates, Notifications, Billing & Upgrade submission, Settings (with **Reset Demonstration Data**), and Support Tickets.
- **Administration Console (`/admin/*`)**: Platform KPIs, User Management, Template Metadata Management, **JSZip Template Package Importer** (inspects uploaded `.zip` manifests/configs/schemas and generates downloadable valid/invalid sample packages), Categories, Project Moderation, Payment Verification Queue, Custom Orders, Enquiries, Content Management, Settings, and Audit Logs.

## Local Development

```bash
npm install
npm run dev
```

Build and type-check:

```bash
npm run lint
npm run build
```

All prototype persistence uses browser IndexedDB (with `localStorage` fallback). See `IMPLEMENTATION_STATUS.md` for explicit prototype simulation boundaries.
