# `v7` Design System & Content-Flow Specification

Canonical specification for **v7** (`v7/`). Every current element and all future additions, edits, or refactors to `v7` MUST conform to this document.

---

## 1. Visual Language & Surface Tokens

### 1.1 Color & Surface Tokens (`v7/src/styles/main.css`)
- **Canvas (`--bg-void`):** `#040711` (deep obsidian, matched with `THREE.FogExp2(0x040711, 0.015)`).
- **Frosted Card Surface (`--bg-surface` / `--glass-bg`):** Neutral smoked obsidian `linear-gradient(180deg, rgba(13, 15, 21, 0.62) 0%, rgba(7, 9, 13, 0.52) 100%)` (no navy/cyan tint or neon inner glow) + `backdrop-filter: blur(20px) saturate(135%)` (`--glass-blur`) + subtle SVG fractal-noise micro-grain (`::before` at `z-index: 0`) + whisper-subtle neutral cursor-tracking backdrop radial (`::after` at `z-index: 1`, `rgba(255, 255, 255, 0.035)`, strictly behind `> *` foreground content at `z-index: 2`) + `inset 0 1px 0 rgba(255, 255, 255, 0.06)` hairline + `1px solid var(--glass-border)` (`rgba(255, 255, 255, 0.09)`) + `border-radius: var(--r-lg)` (`20px`) or `--r-md` (`12px`).
  - **Rule:** Never use open-sided rounded blocks (never pair `border-radius` with `border-top`-only). Every card surface has a full `1px solid var(--line)` border; every unboxed editorial section uses `border-top: 1px solid var(--line)` with `border-radius: 0` and no background fill.
- **Dialog Surface (`--bg-dialog`):** `#070c18` for `<dialog>` and mobile drawer; `#040711` solid backing for full-screen modals (`#cs-modal`, `#lab-modal`).
- **Borders:** `--line: rgba(148, 163, 184, 0.16)` and `--line-strong: rgba(148, 163, 184, 0.34)`.
- **Ink & Accents:** `--ink: #f4f7fb`, `--ink-70: #b8c4d6`, `--ink-45: #7c8aa1`, `--teal: #55d6d2`, `--indigo: #818cf8`, `--mint: #6ee7b7`, `--amber: #fbbf24`.

### 1.2 Typography (5-Role Font Taxonomy)
- **Role 1 — Identity Header (`.hero-signature`):** `Space Grotesk` `700` in crisp white (`--ink`: `#f4f7fb`), positioned above `#hero-eyebrow` as `Aman Saxena`, with a subtle cursor-tracked circular black-hole void cutout (`--bh-x`, `--bh-y`) on hover and no outer colored halo.
- **Role 2 — Editorial Display Headlines:** `Space Grotesk` `700`, `text-wrap: balance` (`#hero-title`, `.w-title`, `.sec-lbl`, `.philosophy-title`).
- **Role 3 — Humanist Italic Accent:** `Instrument Serif` italic `--teal` (`.serif`).
- **Role 4 — Telemetry & Metadata:** `JetBrains Mono` (`html { font-size: 90%; }`, `tabular-nums`, uppercase tracking).
- **Role 5 — Long-Form Prose:** `Space Grotesk` `400–500`, `text-wrap: pretty` (`.cs-lead`, `.w-line`, `.exp-bullets li`).
- **Heading Hierarchy:**
  - Page `<h1>`: Hero headline (`#hero-title`) only.
  - Section labels (`.sec-lbl`): `<h2>` across all top-level sections (`#work`, EEDP, Awards, `#projects`, `#stack`, `#philosophy`, `#about`).
  - Showcase card titles & modal titles: `<h3>` (`.w-title`) on page; `<h2>` (`#m-title`) inside `#cs-modal` with `<h3>` (`.sec-lbl`) subsections and `<h4>` (`Trade-offs`).

---

## 2. Content Flow & Section Architecture

```
Hero (#top-hero)
  ├─ Eyebrow: AMAN SAXENA · 3+ YRS @ GE HEALTHCARE [GE SVG] · M.ENGG. CS, BITS PILANI [BITS SVG] · BENGALURU
  ├─ Headline: "Building at the intersection of software, systems and healthcare."
  ├─ 3-Column Meta Strip: Role | Education | Tenure
  └─ Hero CTAs: Open Resume (PDF) ↗ | Quick CV Brief | Copy Email | GitHub ↗  +  Right-aligned Scroll Cue

Work Experience (#work)
  ├─ Scroll-driven horizontal showcase (GE Healthcare workstreams only: 01–04)
  │    └─ Left: Kicker, Counter, Title, Meta, Platform, Summary, Inline KPIs, Official SVG Tech Stack, "Know more →"
  │    └─ Right: Live v5 3D Modality (.w-frame-3d) + "Open 3D Lab ◆"
  ├─ EEDP Graduate (.eedp-block): 1fr / 2fr split + 3-column .cs-num hairline strip (Modalities, Technical Rigor, Leadership)
  └─ Awards & Recognition (.awards-block): 1fr / 2fr split + unboxed 1px-hairline .award-row ledger

Part-Time Projects (#projects)
  ├─ Editorial intro: solving everyday problems, developer flows, and personal life
  └─ Scroll-driven horizontal showcase (SpendZen, AgentPet, LogViewer, Health Exchange & Cancer ML)
       └─ Includes "Why I created this" callout + Platform + Tech Stack + "Know more →"

Technical Breadth & Stack (#stack)
  └─ Scroll-driven 5-layer explorer (role="tablist" / role="tabpanel" + ArrowUp/ArrowDown)
       └─ Left: 5 layer tabs | Right: Description + Official SVG Tech Chips + "Applied In Production"

Engineering Philosophy (#philosophy)
  └─ Unboxed 2-column editorial section (1fr sticky left / 1.45fr right hairline ledger)
       ├─ Left: Headline ("Curiosity drives the architecture."), lead copy, teal-bordered blockquote, and frosted "Agentic AI, RAG, Evals & MCP" callout card
       └─ Right: 01–05 numbered 1px-hairline principle rows

Experience & Education (#about)
  └─ Frosted timeline panel with 2px teal vertical rail, glowing nodes, stacked Role/Date/Org, bullets, and bottom chips

Direct Contact & Resume (#contact)
  ├─ Left: "Have something interesting to build?", target roles on a separate line, Download/Copy/Send actions
  ├─ Right: Stacked Email, GitHub, Location cards
  └─ Footer bar: GitHub (@aman2saxena) ↗ | GitHub (@amansaxna) ↗ | Quick CV Brief | 3D Asset Licenses
```

---

## 3. Component & Interaction Contracts

1. **Buttons & Interactive States:**
   - Primary CTA: `.btn.btn-solid` (`--teal` fill, `--bg-void` ink).
   - Secondary CTA: `.btn.btn-ghost` (`1px solid var(--line-strong)`).
   - Compact/Modal Close: `.btn.btn-ghost.btn-sm` (`padding: 6px 14px; font-size: 0.76rem;`, label `Close ×`) — never inline padding overrides.
   - All interactive controls (`.stack-btn`, `.lab-tab`, `.v7-drawer-links a/button`, `.head-nav a/button`) MUST define `:hover` states.
2. **Tag Differentiation:**
   - `.tech-tag` (with official `simple-icons@14` SVG when available) is strictly for technologies, languages, frameworks, and platforms.
   - `.meta-pill` is used for non-technology academic coursework, honors, and metrics (e.g., `CGPA 8.7`, `Data Structures`).
3. **3D Engine & Lab Rules (`V7SceneManager.ts`):**
   - Background (`#v7-bg-canvas`): `v5`/`v4` `CosmicEnvironments` (`CatmullRomCurve3` through Galaxy, Asteroid Belt, and Exoplanets) + `#v7-shooting-stars`; `heroGroup` remains hidden on Hero.
   - 3D Lab (`HealthcareImagingTrack`): Mounted in `#work-3d-slot`, `#lab-modal-stage`, or `#m-lab-stage` (at the bottom of Work Experience `Know more` views). MRI-specific controls (`MRI Cutaway`, `MRI Volumetric Slice`) are hidden when `modality !== 'mr'`.
   - `3D Asset Licenses` (`#credits-dialog`): Lazy-initializes `#credits-3d-canvas` for inspecting all 8 `.glb` assets with orbit (`touch-action: none` on touchscreens), pinch/wheel zoom, Auto-Rotate toggle, Reset View, and aspect-aware camera framing (`aspect < 1.3 ? 4.9 : 4.2`).
4. **Header, Modals & Accessibility:**
   - Header (`header.head`) keeps `#head-brand` (`Aman Saxena`) and `Home` hidden on Hero and reveals them on scroll past `#top-hero`; active section link is bold teal (`font-weight: 700`).
   - All modals/drawers (`#cs-modal`, `#lab-modal`, `#resume-dialog`, `#credits-dialog`, `#v7-mobile-drawer`) MUST lock `document.body.style.overflow = 'hidden'`, trap/manage focus, support `Escape` dismissal, and restore focus to the triggering element on close.
   - All continuous animations, smooth scrolling, and 3D loops MUST respect `prefers-reduced-motion: reduce`.
   - **Progress-Text Metrics (`shadcn.io/text/progress-text` pattern):** All numeric KPI/matrix figures (`.w-kpis span`, `.w-visual-stat`, `.w-frame-badge`, `.cs-num b`, `.award-badge`, `.stack-btn span:last-child`, `.stack-acc-badge`, `#eyebrow-yrs`, `[data-progress-num]`, `[data-ge-yrs-label]`, `[data-swe-yrs-label]`, and `#resume-dialog .ats` metrics) MUST use `font-variant-numeric: tabular-nums` and animate from `0` to their target value (`easeOutCubic`, `~750ms`) on first viewport intersection (`IntersectionObserver`, `threshold: 0.25`)—as well as on showcase slide change, `#cs-modal` open, or `#resume-dialog` open—while excluding calendar years/ordinals and rendering immediately under `prefers-reduced-motion: reduce`.
   - **Mobile Showcase Parity (`< 960px`):** Avoid misleading "left to right" scroll instructions; use device-agnostic copy across all breakpoints. Below `960px`, `#work` renders its `#w-index` segmented pills above `.w-stage` with horizontal touch-swipe on `.w-stage` text; `#projects` renders all items as a vertical `.proj-mobile-stack`; `#stack` renders all 5 layers as an expandable `.stack-mobile-accordion`.
   - Mobile (`<= 900px` / `<= 640px`): Zero horizontal overflow (`scrollWidth <= innerWidth`), secondary columns hidden in `.credits-table`, and touch-friendly controls.
