# Pocket Foyer Changelog

## 2026-11-28 — Creative Editorial & Mobile-First UX Audit

### Editorial & Composition Differentiation
- **`/src/pages/public/HomePage.tsx`**:
  - Rewrote Hero (`Section 01`) and Philosophy pillar `02` (`Section 02`) copy to remove repeated "no coding / layout guesswork" phrasing and give each block a distinct editorial point of view.
  - Reframed `Section 06` (`WORKFLOW_STEPS`) around **Oba & Olive Autumn Menu** (`Hearth Tasting`) with culinary imagery instead of repeating the fragrance story.
  - Re-anchored `Section 09` (`The Sharing Experience`) on **Designing Futures Forum** (`/m/lagos-design-forum`) and built genuinely distinct channel frames for WhatsApp chat bubble, Social OG card, Email dispatch, Lanyard QR badge, and Browser frame.
  - Replaced the uniform 6-card grid in `Section 11` (`Creative Showcase Exhibition`) with a dark **Featured Commission Split Spread** (`01`) followed by a **Numbered Exhibition Index Ledger** (`02`–`06`).
  - Redesigned `Section 13` (`Made For Your World`) into a **Regional Corridors Architectural Matrix** covering Lagos, London, Accra, and Nairobi alongside fresh maker/supper photography.
- **`/src/components/layout/PublicLayout.tsx` & `/src/components/home/LiveDemoStudio.tsx`**:
  - Replaced repeated "no blank canvas / no CSS tweaks" slogans with fresh copy focused on readiness and live wide-vs-phone composition.
- **`/src/pages/public/UseCasesPages.tsx`**:
  - Refactored the `/use-cases` index from a generic 6-card grid into alternating **Moment Journey Dossier Rows** (`01`–`06`) surfacing interactive capabilities and featured format examples.
- **`/src/pages/public/ResourcesAndCompanyPages.tsx` & `/src/pages/public/PlatformInfoPages.tsx`**:
  - Expanded `AboutPage` with **The Three Spatial Commitments** and a **Prototype Architecture Ledger**.
  - Updated `HowItWorksPage` masthead to focus specifically on the anatomy of the 9-step guided pipeline.
- **`/src/pages/dashboard/DashboardOverviewPage.tsx`**:
  - Differentiated the Overview projects block from `MyExperiencesPage` into an **Active Momentum & Door Operations Ledger** with RSVP progress bars and direct `Door Gate` check-in links.

### Mobile-First UX, Touch & Contrast Hardening
- **`/src/components/ui/CustomSelect.tsx`**:
  - Switched dismissal listeners from `mousedown` to `pointerdown`, enforced `min-w-0` / `max-w-full`, enlarged triggers and option rows to `min-h-[44px]` on mobile with `text-base sm:text-sm` to prevent iOS zoom.
- **`/src/components/home/ExperienceLab.tsx`**:
  - Added `touch-none` + `onTouchMove` (`document.elementFromPoint`) swipe-scratching on Tile 03 (`Scratch Foil`), `setPointerCapture` + `movedRef` drag tracking and boosted coordinate contrast (`text-white/75`) on Tile 06 (`Draggable Pass`), enlarged optical slider height (`h-8`), and bumped tile selector / paginator controls to `min-h-[44px]`.
- **`/src/components/home/LiveDemoStudio.tsx` & `/src/components/templates/TemplateMicrositeRenderer.tsx`**:
  - Standardized mobile padding (`px-4 sm:px-8 md:px-10`), increased slider touch area (`h-8`), zine navigation (`w-11 h-11`), RSVP chips (`min-h-[44px]`), and form inputs (`min-w-0 max-w-full box-border min-h-[44px] text-base sm:text-sm`).
- **`/src/pages/public/HomePage.tsx` & `/src/components/ui/SplashIntro.tsx`**:
  - Converted Hero mobile sibling cards (`<sm`) into a compact horizontal swipe strip, made `Section 04` overlay actions touch-visible below `lg:` with `44px` buttons, and boosted muted text opacity to `white/75`.
- **`/src/pages/creation/CreateExperiencePage.tsx` & `/src/pages/builder/ProBuilderPage.tsx`**:
  - Slimmed mobile wizard header (`h-14 sm:h-16`) and bottom bar (`py-2.5 sm:py-3`), enlarged Step 4 media buttons (`w-10 h-10`) and Step 7 preview container (`overflow-x-hidden`), decluttered the Pro Builder `<sm` header by moving Undo/Redo into the mobile canvas bar, and enlarged mobile layer action buttons (`min-w-[40px] min-h-[40px]`) and inspector swatches (`w-11 h-11`).
- **`/src/pages/auth/AuthPages.tsx`, `/src/pages/public/TemplatesPage.tsx`, `/src/pages/public/PlatformInfoPages.tsx`, `/src/pages/dashboard/DashboardHubPages.tsx`, `/src/pages/dashboard/ProjectWorkspacePage.tsx`**:
  - Hardened `<input type="date">`, search, text, email, and number controls (`min-w-0 max-w-full box-border min-h-[44px] text-base sm:text-sm`), expanded password visibility toggles to `40×40px`, and raised template card action/bookmark touch targets to `44px`.
