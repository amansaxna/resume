# `v7` Inspirations & Improvements Backlog

Catalog of cross-version inspirations extracted from **v1–v6** (`prototypes/TRY1.html`–`TRY6.html` and `v5/`) for future iteration on **`v7/`**.

> **Design Rule:** Every item implemented from this list MUST conform to [`v7/design.md`](./design.md) and [`AGENTS.md`](../AGENTS.md) (no AI slop, no cluttered cards-inside-cards, preserve dark obsidian `#040711` + teal `#55d6d2` visual language, and verify all facts against `context/Aman_profile.md`).

---

## 1. Writing Style, Framing & Narrative Voice

### [ ] 1.1 Explicit *Context vs. My Contribution* Separation in Case Studies
- **Source:** `prototypes/TRY2.html` (v2)
- **What v2 did:** Separated `GENERAL TECHNOLOGY CONTEXT` from `MY ACTUAL PROJECT CONTRIBUTIONS` and `VERIFIED OUTCOMES` inside modality and case-study views.
- **How to adapt for `v7`:** In `#cs-modal` (`Know more →` powered by `v7/src/data/v7Content.ts`), sharpen `Brief` and `Approach` so reviewers immediately distinguish *team/domain context* from *direct personal ownership*—especially valuable for Staff/Lead and Forward-Deployed Engineer evaluation.
- **Target files:** `v7/src/data/v7Content.ts`, `v7/src/main.ts`

### [ ] 1.2 Engineering Principles & AI Philosophy Strip
- **Source:** `prototypes/TRY1.html` (v1), `prototypes/TRY4.html` (v4), `v5/src/data/portfolioData.ts` (v5)
- **What v1/v4/v5 did:** Included a dedicated engineering philosophy section—such as v5's `06 // ENGINEERING PRINCIPLES` (*Spec-Driven Workflows Over Prompt Hope*, *Self-Service Golden Paths*, *Privacy-First & Offline-Capable Runtimes*) and v4's 4-pillar working style (*Builder-First & Structured*, *Privacy-First & Local-First*, *Analytical & Metrics-Driven*, *Cross-Functional & Anti-Fluff*).
- **How to adapt for `v7`:** Add an unboxed 3-column `.cs-num` hairline strip (matching `.eedp-block` in `v7/index.html`) above `#about` to articulate AI/agentic and systems engineering principles, reinforcing **AI Engineer / Forward-Deployed Engineer** positioning.
- **Target files:** `v7/index.html`, `v7/src/styles/main.css`, `v7/design.md`

### [ ] 1.3 Inline Typographic Keyword Anchoring & Line-Wrap Polish
- **Source:** `prototypes/TRY6.html` (v6)
- **What v6 did:** Used subtle high-contrast inline `.ats` spans (`font-weight: 600`) inside dense prose to anchor key metrics and domain nouns (`30+ repositories`, `weeks → minutes`, `95%`), alongside `text-wrap: balance` on headings and `text-wrap: pretty` on body paragraphs.
- **How to adapt for `v7`:** Add `text-wrap: balance` to `.w-title`, `.sec-lbl`, and `#hero-title`; add `text-wrap: pretty` to `.w-line` and `.cs-lead`; and apply subtle weight emphasis on core metrics inside `#about` and `#resume-dialog` to speed up 6-second scanning without pill clutter.
- **Target files:** `v7/src/styles/main.css`, `v7/index.html`

### [ ] 1.4 Editorial Pull-Quote Accent
- **Source:** `prototypes/TRY1.html` (v1)
- **What v1 did:** Paired an architectural statement-of-practice quote (*"Good engineering feels like a well-calibrated instrument: clear boundaries, zero noise, and verifiable behavior."*) with numbered principles.
- **How to adapt for `v7`:** Introduce a restrained `Instrument Serif` pull-quote within `#about` or before `#contact` while keeping v7's `#040711` obsidian canvas intact.
- **Target files:** `v7/index.html`, `v7/src/styles/main.css`

---

## 2. 3D Clinical Lab & Interactive Depth

> `v7` already imports `HealthcareImagingTrack` from `v5`, so several high-impact v4/v5 3D capabilities exist in the engine and only need UI wiring in `v7`.

### [ ] 2.1 Per-Modality Continuous Slider & Secondary Subsystem Toggle
- **Source:** `v5/index.html`, `v5/src/experience/HealthcareImagingTrack.ts` (v5)
- **What v5 did:** Exposed live per-modality controls via `setPrimaryControlValue` and `triggerSecondaryAction`:
  - **Ultrasound:** Acoustic & Cloud Telemetry Gain slider + Probe/Cloud Uplink toggle
  - **PET-CT:** Detector → Sinogram 3D Morph slider + Coincidence LOR vectors toggle
  - **CT:** Gantry Rotor RPM slider + Perimeter Sign highlight
  - **MR:** Motorized Table Travel slider + B0 Flux Field toggle
- **How to adapt for `v7`:** Surface the continuous range slider and secondary subsystem toggle inside `#lab-modal-controls` (and optionally `#m-lab-stage`) instead of only a fixed `Trigger Scan Wave` pulse.
- **Target files:** `v7/index.html`, `v7/src/experience/V7SceneManager.ts`, `v7/src/main.ts`

### [ ] 2.2 Projected 3D Clinical Hotspot Pins & Callout Footer
- **Source:** `v5/src/experience/HealthcareImagingTrack.ts` (`MODALITY_HOTSPOTS`, `getActiveHotspotsProjected`), `v5/src/ui/UIManager.ts` (v5)
- **What v5 did:** Projected 3–4 numbered concentric pins (`[01]`–`[04]`) onto 3D modality anchors, orbiting to subsystems on click and updating a callout bar (`#mri-hotspot-callout`).
- **How to adapt for `v7`:** Render interactive hotspot pins and a hairline callout footer inside `#lab-modal` (and `#m-lab-stage` inside `Know more →` modal) so they never overlap main-page copy.
- **Target files:** `v7/index.html`, `v7/src/experience/V7SceneManager.ts`, `v7/src/styles/main.css`

### [ ] 2.3 Direct 3D Raycasted MRI Table Drag
- **Source:** `v5/src/experience/ExperienceManager.ts` (`getMriTablePickTargets`, `dragMode = 'slide-mri-table'`) (v5)
- **What v5 did:** Raycasted `MRI_PatientTable`, switched the cursor to `ew-resize` on hover, and allowed direct horizontal 3D dragging synced with the table travel slider.
- **How to adapt for `v7`:** Port raycasting and pointer drag handling into `V7SceneManager.bindLabPointer()`.
- **Target files:** `v7/src/experience/V7SceneManager.ts`

### [ ] 2.4 Real WebGL2 `sampler2DArray` MRI Brain Volume Viewer
- **Source:** `prototypes/TRY4.html` (`#panel-mri`, `initMriVolumeViewer`) (v4)
- **What v4 did:** Loaded `head256x256x109.zip` via `fflate` into a `THREE.DataArrayTexture` + GLSL3 `sampler2DArray` shader with axial slice scrubbing (`0–108`) and Play/Pause sweep.
- **How to adapt for `v7`:** Offer as an optional `"Real Brain Volume"` mode toggle inside `#lab-modal` when the `MR` modality is active.
- **Target files:** `v7/index.html`, `v7/src/experience/V7SceneManager.ts`, `v7/package.json`

---

## 3. Information Architecture, 6-Second Scannability & Print/ATS Parity

### [ ] 3.1 Complete Dynamic Tenure Parity (GE Total + SWE Duration)
- **Source:** `prototypes/TRY6.html` (v6)
- **What v6 did:** Calculated both total GE tenure (`Feb 2023` anchor) and SWE-only duration (`Aug 2023` anchor) dynamically across header, rail, timeline, and mobile drawer.
- **How to adapt for `v7`:** Replace the static `(3+ Yrs @ GE Healthcare, EEDP)` string inside `#resume-dialog` in `v7/index.html` and wire dynamic SWE/GE tenure labels through `v7/src/main.ts`.
- **Target files:** `v7/index.html`, `v7/src/main.ts`

### [ ] 3.2 Upgraded `Quick CV Brief` (`#resume-dialog`) & `@media print` Stylesheet
- **Source:** `prototypes/TRY6.html` (v6)
- **What v6 did:** Included a `00 Summary` abstract (`68ch` measure), a 2-column `<dl>` skills taxonomy, `Print / Save PDF` (`window.print()`), and a dedicated `@media print` stylesheet (`9.5pt` black-on-white, `break-after: avoid`, comma-separated chips).
- **How to adapt for `v7`:** Add `@media print` rules to `v7/src/styles/main.css` (hiding `#v7-bg-canvas`, `#v7-shooting-stars`, 3D canvases, and nav/drawers) and upgrade `#resume-dialog` with a `<dl>` skills matrix and `Print / Save PDF` button.
- **Target files:** `v7/index.html`, `v7/src/styles/main.css`, `v7/src/main.ts`

### [ ] 3.3 Sub-Item Jump Anchors in Mobile Drawer & Horizontal Progress Rail
- **Source:** `prototypes/TRY6.html` (v6), `v5/src/ui/UIManager.ts` (v5)
- **What v5/v6 did:** v6's mobile drawer cloned indented workstream sub-items (`1.1.1`–`1.1.4`, `4.1`–`4.4`) with metric/tenure badges (`3+y`, `8.7`, `95%`), while v5 displayed a slim right-edge chapter progress rail.
- **How to adapt for `v7`:** Add quick-jump sub-links (`Ultrasound`, `PET-CT`, `CT`, `LUMOS` under `Work`; `SpendZen`, `AgentPet`, `LogViewer`, `Health Exchange` under `Projects`) inside `#v7-mobile-drawer`, and optionally a quiet progress indicator on `#work` and `#projects`.
- **Target files:** `v7/index.html`, `v7/src/main.ts`, `v7/src/styles/main.css`

---

## 4. Interactive Stack & Micro-UX

### [ ] 4.1 Skill-to-Production Lineage in `#stack`
- **Source:** `v5/src/ui/UIManager.ts` (`renderTechInspector`) (v5)
- **What v5 did:** Clicking a tech node displayed `Layer → Concepts → Production Proof → Related System` with direct `[data-open-project]` links into the case-study modal.
- **How to adapt for `v7`:** Make `.tech-tag` chips inside `#stack-detail` clickable to highlight matching `"Applied In Production"` items or jump directly to the relevant `#cs-modal` case study.
- **Target files:** `v7/src/main.ts`, `v7/src/data/v7Content.ts`, `v7/src/styles/main.css`

### [ ] 4.2 Role-Aligned Domain Filter Pills
- **Source:** `prototypes/TRY1.html` (v1), `v5/index.html` (v5)
- **What v1/v5 did:** Filtered projects by domain (`All Systems`, `AI & Edge`, `Full-Stack & Platforms`, `Clinical Systems`) with full ARIA tablist keyboard navigation (`ArrowLeft` / `ArrowRight` / `Home` / `End`).
- **How to adapt for `v7`:** Useful if `#projects` expands beyond 4 entries, or inside `#resume-dialog` to let recruiters emphasize `AI / Agentic` vs. `Systems / Healthcare` highlights.
- **Target files:** `v7/index.html`, `v7/src/main.ts`, `v7/src/data/v7Content.ts`

---

## 5. Accessibility, Power-User Controls & Technical Transparency

### [ ] 5.1 Manual 3D Background Pause/Resume Toggle (WCAG 2.2.2)
- **Source:** `v5/index.html` (`#motion-toggle-btn`) (v5)
- **What v5 did:** Provided an explicit UI button to pause/resume ambient 3D starfield and planet motion even when OS-level `prefers-reduced-motion` is not enabled.
- **How to adapt for `v7`:** Add a quiet `Pause Motion` toggle in the footer or `#credits-dialog` that pauses `V7SceneManager`'s cosmic background loop cleanly.
- **Target files:** `v7/index.html`, `v7/src/main.ts`, `v7/src/experience/V7SceneManager.ts`

### [ ] 5.2 Live `aria-live` Status & Graphics Pipeline Badge
- **Source:** `prototypes/TRY2.html` (`#copy-email-status`) (v2), `v5/src/experience/RendererManager.ts` (`getBackendLabel`) (v5)
- **What v2/v5 did:** v2 announced clipboard copy state via a dedicated `role="status" aria-live="polite"` region; v5 exposed the active renderer backend (`WEBGPU + TSL` / `WEBGL2 + TSL` / `WEBGL2`).
- **How to adapt for `v7`:** Ensure all copy buttons announce state to a polite live region, and surface `bgRenderer.getBackendLabel()` as a subtle monospace metadata tag inside `#credits-dialog`.
- **Target files:** `v7/index.html`, `v7/src/main.ts`, `v7/src/experience/V7SceneManager.ts`

### [ ] 5.3 Extended Keyboard Shortcuts in `#lab-modal` & Showcases
- **Source:** `prototypes/TRY2.html` (v2) + `v7/src/experience/V7SceneManager.ts`
- **What to add:** Extend v7's existing `Arrow*` / `+/-` canvas controls with `1–4` keys to switch modalities inside `#lab-modal` and `ArrowLeft` / `ArrowRight` support when `#work` or `#projects` showcase controls are focused.
- **Target files:** `v7/src/main.ts`

---

## 6. Typography, Font Taxonomy & Intergalactic Display Wordmark

### [ ] 6.1 Reference Study: Wireframe-to-Solid Constellation Typography
- **Visual Reference:** Condensed uppercase display typography (*"FIRST, A SOLID FOUNDATION."*) where the left half renders as a **hollow wireframe stroke** that transitions across a **constellation node-and-edge particle dissolve** into a **solid luminous fill** on the right.
- **Why it fits `v7`'s intergalactic story:**
  - `v7` takes the visitor on a cosmic `CatmullRomCurve3` journey through Galaxy, Asteroid Belt, and Exoplanets (`CosmicEnvironments.ts`) paired with precision medical-systems engineering.
  - Right now in `v7`, `AMAN SAXENA` only appears as a small `0.78rem` monospace eyebrow (`#hero-eyebrow`) and a small header brand (`#head-brand`), which undersells identity on first glance.
  - A **telemetry-wireframe → starfield-constellation → solid-matter** transition visually mirrors how Aman's systems work: *abstract architecture & telemetry coalescing into production software*.

### [ ] 6.2 Proposed `v7` Font Taxonomy (5-Role System)
Define strict typographic roles so every text element has one clear purpose and zero visual noise:

| Role | Family / Stack | Weight & Tracking | Color / Material | Usage in `v7` |
|---|---|---|---|---|
| **1. Cosmic Identity Wordmark** | `Space Grotesk` (or `Syne` / `Barlow Condensed` / `Oxanium` for tighter geometric impact) | `700–800`, uppercase, `letter-spacing: 0.08em–0.14em` | Dual-layer SVG/CSS: `1px` `--teal` / `--ink-45` wireframe stroke → solid `#f4f7fb` fill | `AMAN SAXENA` hero signature strip above `#hero-title` |
| **2. Editorial Display Headlines** | `Space Grotesk` | `700`, tight `-0.03em` tracking, `text-wrap: balance` | `#f4f7fb` (`--ink`) | `#hero-title`, `.w-title`, `#m-title` |
| **3. Humanist / Organic Accent** | `Instrument Serif` (italic) | `400 italic`, `0em` tracking | `#55d6d2` (`--teal`) | Single focal word/phrase in Hero (`software`), Philosophy (`architecture.`), Contact (`interesting to build?`) |
| **4. Telemetry & Metadata** | `JetBrains Mono` | `400–500`, uppercase `0.12em`–`0.16em`, `tabular-nums` | `--teal` or `--ink-45` | `.sec-lbl`, `.w-kicker`, `.w-count`, `.exp-date`, `.tech-tag`, coordinates |
| **5. Long-Form Prose** | `Space Grotesk` (or `Instrument Sans`) | `400–500`, `line-height: 1.62`, `max-width: 64ch`, `text-wrap: pretty` | `--ink-70` (`#b8c4d6`) | `.cs-lead`, `.w-line`, `#cs-modal` narrative, `.exp-bullets` |

### [ ] 6.3 Designing the `AMAN SAXENA` Intergalactic Wordmark
- **Placement:** Positioned cleanly at the top of `#top-hero` above the credential eyebrow (replacing the redundant `AMAN SAXENA ·` prefix inside `#hero-eyebrow`, leaving `3+ YRS @ GE HEALTHCARE · M.ENGG. CS, BITS PILANI · BENGALURU` as the crisp metadata strip).
- **Construction (Zero Image Bloat, 60 FPS & Accessible):**
  1. **Base Solid Layer:** `<span class="wordmark-solid">AMAN SAXENA</span>` clipped with a smooth diagonal `mask-image: linear-gradient(108deg, transparent 22%, #000 54%)` so the right side (`SAXENA` / trailing edge of `AMAN`) glows in solid `#f4f7fb` with a subtle `0 0 28px rgba(85, 214, 210, 0.18)` atmospheric bloom.
  2. **Wireframe Stroke Layer:** Identical positioned text (`aria-hidden="true"`) with `-webkit-text-fill-color: transparent; -webkit-text-stroke: 1.1px rgba(85, 214, 210, 0.72)` clipped with the inverse mask `linear-gradient(108deg, #000 28%, transparent 58%)` so `AMAN` starts as orbital wireframe blueprint lines.
  3. **Constellation Node-and-Edge Overlay:** A lightweight inline `<svg>` or `<canvas>` (`pointer-events: none; aria-hidden="true"`) spanning the transition seam (`24%`–`56%` width) rendering 14–18 crisp starlight nodes (`#f4f7fb` & `#55d6d2`, radius `1.2px–2.8px`) connected by `0.6px` hairline constellation edges (`rgba(85, 214, 210, 0.35)`).
  4. **Micro-Motion & Accessibility:**
     - Subtle pointer parallax or gentle breathing drift (`requestAnimationFrame` paused when `prefers-reduced-motion: reduce` or manual motion toggle is active).
     - Screen readers read a single clean `AMAN SAXENA` text node; decorative stroke/constellation layers stay `aria-hidden="true"`.
     - On mobile (`<= 640px`), scales cleanly via `clamp(2.1rem, 9vw, 4.4rem)` with zero horizontal overflow.

---

## Recommended Priority Order

1. **Tier 1 (High impact, zero visual bloat):**
   - `2.1` + `2.2` + `2.3`: Unlock full `HealthcareImagingTrack` controls, projected hotspot pins, and MRI table drag inside `#lab-modal`.
   - `3.1` + `3.2`: Complete dynamic tenure parity, upgrade `#resume-dialog`, and add `@media print`.
   - `1.3`: `text-wrap: balance/pretty` + subtle metric anchoring.
2. **Tier 2 (Positioning & discoverability):**
   - `1.2`: 3-point Engineering Principles strip above `#about`.
   - `4.1`: Clickable `#stack` tech chips linking to `#cs-modal` case studies.
   - `3.3`: Workstream & project sub-links in `#v7-mobile-drawer`.
3. **Tier 3 (Polish & power-user enhancements):**
   - `1.1`, `1.4`, `2.4`, `4.2`, `5.1`, `5.2`, `5.3`.
