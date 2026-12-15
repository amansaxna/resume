# `v7` Implementation & Verification Specification (`tasks.md`)

Detailed engineering log of all completed `v7` features/fixes, their technical specifications, verification status, and remaining open tasks. Every task conforms to [`v7/design.md`](./design.md), [`v7/imprvemts.md`](./imprvemts.md), and [`AGENTS.md`](../AGENTS.md).

---

## 1. Completed Specifications & Fixes (`main`)

### [x] T1 — `05 // Engineering Philosophy` Section (`57b9091`)
- **Files:** `v7/index.html`, `v7/src/styles/main.css`, `v7/design.md`
- **Specification:**
  - Placed `#philosophy` between `#stack` and `#about` as an unboxed 2-column editorial breather (`border-top: 1px solid var(--line)`, transparent background over the live Three.js cosmos).
  - **Left column** (`position: sticky; top: 96px` at `>= 900px`): `<h2>` label, *"Curiosity drives the architecture."* (`Instrument Serif` italic teal accent), lead paragraph, teal-bordered blockquote, and frosted `Agentic AI, RAG, Evals & MCP` callout card (`.philosophy-callout`).
  - **Right column:** `01`–`05` hairline ledger rows with `JetBrains Mono` `tabular-nums` indices.

### [x] T2 — Draco 3D Asset Viewer Fix (`0c8de7a`)
- **Files:** `v7/public/draco/*`, `v7/src/experience/AssetManager.ts`, `v7/src/experience/V7SceneManager.ts`
- **Root Cause:** `voyager_probe.glb`, `astronaut_cameo.glb`, and `juno_probe.glb` require `KHR_draco_mesh_compression`, and `GLTFLoader` lacked a configured `DRACOLoader`.
- **Specification:**
  - Bundled `draco_decoder.js`, `draco_decoder.wasm`, and `draco_wasm_wrapper.js` from `three/examples/jsm/libs/draco/gltf/` into `v7/public/draco/` (copied to `site/v7/draco/` on build).
  - Configured `DRACOLoader` (`setDecoderPath('./draco/')`) in `AssetManager`.
  - Added `creditsLoadSeq` race-condition guard and `model.updateMatrixWorld(true)` in `V7SceneManager.openCreditsViewer`.

### [x] T3 — Mobile Alternate UX (`< 960px`) & Mobile 3D Viewer (`0bca813`, `74a1129`)
- **Files:** `v7/index.html`, `v7/src/styles/main.css`, `v7/src/main.ts`, `v7/src/experience/V7SceneManager.ts`, `v7/design.md`
- **Specification:**
  - **`#work` (Work Experience):** Reordered `#work .w-rail-bar` above `.w-stage` on `< 960px` with a horizontally scrollable `#w-index` pill strip and horizontal touch-swipe on `.w-stage` text (ignoring `.w-frame-3d`, `#work-3d-slot`, buttons, and links so 3D orbit stays isolated).
  - **`#projects` (Part-Time Projects):** Added `#proj-mobile-stack` (`display: grid` on `< 960px`, `display: none` on `>= 960px`) rendering all 4 projects stacked vertically with `Know more →` (`openMonograph`) triggers. Scoped desktop hide rule with child combinator (`#proj-scroll-track .sticky-frame > .w-stage, #proj-scroll-track .sticky-frame > .w-rail-bar { display: none; }`) so mobile cards are never hidden.
  - **`#stack` (Technical Breadth & Stack):** Added `#stack-mobile-accordion` (`display: grid` on `< 960px`, `display: none` on `>= 960px`) rendering all 5 layers as native `<details>` accordions (Layer 01 open by default).
  - **Mobile 3D Viewer (`#credits-dialog`):** Set `touch-action: none` on `#credits-3d-canvas` and `#v7-lab-canvas`, `.credits-viewer-box { height: clamp(200px, 32vh, 270px); }`, `resize` listener while dialog is open, and aspect-aware default zoom (`aspect < 1.3 ? 4.9 : 4.2`).
  - **Device-Agnostic Copy:** Replaced `"left to right"` / `"scroll through all five..."` copy with device-agnostic wording in `#work`, `#stack`, and `#credits-dialog`.

### [x] T4 — Initial Load Layout Shift & Scroll Restoration Fix (`c8182f2`, `d8673e8`)
- **Files:** `v7/index.html`, `v7/src/styles/main.css`, `v7/src/main.ts`
- **Root Cause:** `<canvas id="v7-lab-canvas">` sat in `<body>` before `<main>` taking space until `V7SceneManager.init()` reparented it into `#work-3d-slot`; `renderWork(0)` also triggered `scrollIntoView()` on mobile load.
- **Specification:**
  - Placed `<canvas id="v7-lab-canvas">` directly inside `#work-3d-slot` in `v7/index.html` plus defensive `body > #v7-lab-canvas` CSS fallback.
  - Set `history.scrollRestoration = 'manual'` and `window.scrollTo({ top: 0, behavior: 'auto' })` when `!window.location.hash`.
  - Replaced `b.scrollIntoView(...)` with `wIndex.scrollTo({ left: ... })` guarded by `!isInitialRender`.

### [x] T5 — Mobile Infinite Scroll Loop & Desktop Scroll-Track Sync (`8e27241`, `1eefe4d`)
- **Files:** `v7/src/main.ts`, `v7/src/styles/main.css`
- **Specification:**
  - Added `touchstart`/`touchend` bottom-to-top wrap (`dy < -65px` at bottom of page, guarded by `isLoopBlocked()`) without interfering with native pull-to-refresh at `y = 0`.
  - Tuned desktop tracks (`>= 960px`): `.scroll-track { min-height: 260vh; }`, `#stack-scroll-track { min-height: 280vh; }`.
  - Added `@media (min-width: 960px) and (max-height: 820px)` compact rules so `.w-rail-bar` stays visible on `720p`/`768p` laptops.
  - Added `scrollToTrackStep` wired via `goToWork`, `goToPartTime`, and `goToLayer` so pill/arrow/tab clicks stay synchronized with `scrollY`.

### [x] T6 — Section 6 Typography & Cosmic `AMAN SAXENA` Wordmark (`efee359`)
- **Files:** `v7/index.html`, `v7/src/styles/main.css`, `v7/design.md`, `v7/imprvemts.md`
- **Specification:**
  - Added `.hero-wordmark` above `#hero-eyebrow` with dual-layer diagonal mask (`.wordmark-wire` `-webkit-text-stroke` → `.wordmark-solid` `#f4f7fb`) and inline SVG `.wordmark-constellation` node-and-edge overlay (`aria-hidden="true"`, `prefers-reduced-motion` safe).
  - Removed redundant `AMAN SAXENA ·` prefix from `#hero-eyebrow`.
  - Applied 5-role font taxonomy (`text-wrap: balance` on display/section headings, `text-wrap: pretty` on prose).

### [x] T7 — Textured Obsidian Glass & Backdrop Hover Glow (`c67ea4c`, `e3e5936`)
- **Files:** `v7/src/styles/main.css`, `v7/src/main.ts`, `v7/design.md`
- **Specification:**
  - Upgraded frosted tokens to `--glass-bg` (`rgba(16, 26, 48, 0.62) → rgba(7, 12, 24, 0.48)`), `--glass-blur: blur(20px) saturate(160%)`, `--glass-shadow` (`inset 0 1px 0 rgba(255, 255, 255, 0.09)`), and `--glass-grain` (inline SVG `feTurbulence`).
  - Scoped every glass card with `isolation: isolate; position: relative; overflow: hidden;` where `::before` (`z-index: 0`) renders the grain, `::after` (`z-index: 1`) renders the cursor-tracking radial glow (`--mx`, `--my` via delegated `pointermove` on `(hover: hover)` devices), and `> *` (`z-index: 2`) keeps all foreground content crisp above the glow.

### [x] T8 — EEDP / Awards Mobile Gutter & CSS Brace Integrity (`6bfc88a`)
- **Files:** `v7/index.html`, `v7/src/styles/main.css`
- **Specification:**
  - Wrapped `.eedp-block` and `.awards-block` inside `<div class="wrap">` so mobile (`<= 640px`) preserves the `20px` (`var(--edge)`) outer gutter matching `.w-stage`, `.exp-grid`, and `.foot-pool`, while desktop (`1360px` max width) remains unchanged.
  - Closed `@media (max-width: 640px)` cleanly and removed duplicate leftover rules (`brace_diff === 0`).

### [x] T9 — `/resume` Landing Page Timestamp (`e6b251c`)
- **Files:** `site/index.html`
- **Specification:** Added `<span id="last-updated">Last updated: 15 Dec 2026, 12:42 IST</span>` in the `<footer>` of `/resume/`.

---

## 2. Verification Matrix

| Check | Status | Notes |
|---|---|---|
| TypeScript + Vite production build (`npm --prefix v7 run build`) | `[x]` Passed | Exited `0` after final edit (`74a1129`); `site/v7/index.html 40.28 kB`, CSS `31.82 kB`, JS `1,325.54 kB`. |
| CSS brace balance (`v7/src/styles/main.css`) | `[x]` Passed | Verified `brace_diff === 0` and clean PostCSS build. |
| Breakpoint & duplicate-DOM static audit (`< 960px` vs `>= 960px`) | `[x]` Passed | Verified mutually exclusive visibility for `#projects` and `#stack` mobile/desktop views. |
| Live Chrome DevTools visual check (`1440×900`, `1280×720`, `390×844`) | `[ ]` Pending | Needs Chrome remote debugging enabled (or verification on deployed `https://amansaxna.github.io/resume/v7/`) to visually confirm `voyager_probe.glb`, `astronaut_cameo.glb`, `.hero-wordmark`, textured glass hover glow, and mobile sections. |

---

## 3. Remaining Backlog Tasks (from `v7/imprvemts.md`)

- [x] **B1 (`2.1`–`2.3`):** Unlock full `HealthcareImagingTrack` controls inside `#lab-modal` (per-modality continuous slider, secondary subsystem toggle, projected 3D hotspot pins + callout bar, direct raycasted MRI table drag).
- [x] **B2 (`3.1`–`3.2`):** Wire dynamic GE/SWE tenure into `#resume-dialog` (`v7/index.html`), add `<dl>` skills taxonomy + `Print / Save PDF` button, and add `@media print` rules in `v7/src/styles/main.css`.
- [x] **B3 (`1.3`):** Apply subtle `.ats`-style keyword/metric weight anchoring in `#about` and `#resume-dialog`.
- [x] **B4 (`4.1`):** Make `#stack` tech chips clickable to highlight `"Applied In Production"` items or jump directly to `#cs-modal` case studies.
- [x] **B5 (`3.3`):** Add workstream & project sub-links inside `#v7-mobile-drawer`.
- [x] **B6 (`1.1`, `5.1`–`5.3`):** *Context vs. My Contribution* framing in `#cs-modal`, manual 3D motion pause toggle, dedicated `aria-live` copy status + WebGPU/WebGL2 backend badge in `#credits-dialog`, and `1–4` modality hotkeys in `#lab-modal`. *(Note: `2.4` WebGL2 MRI brain volume viewer skipped because `head256x256x109.zip` is not bundled in `v7/public/`.)*
