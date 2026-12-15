# Design & Structural Analysis — `vandanar.design` & `/sofiya`

A complete architectural, editorial, and visual specification extracted from [https://vandanar.design/](https://vandanar.design/) and all of its sub-pages (`/sofiya`, `/pomu`, `/knownsource`, `/hacknyu`, `/playground`, plus `vr-theme.css`).

---

## 1. Inspiration & Core Design Thesis

### 1.1 Design Inspiration
The portfolio fuses three distinct traditions:
1. **Swiss / International Typographic Style:** `1px` structural hairlines, `1fr / 2fr` asymmetric reading grids, uppercase tracked micro-labels (`0.08em–0.12em`), tabular numerals, and zero decorative drop shadows.
2. **Modern Editorial Product Monograph:** Large, calm, high-contrast prose (`Uncut Sans`, `20px–30px`) paired with full-bleed `22px`-rounded artifact frames, generous `clamp(64px, 8vw, 112px)` vertical breathing room, and candid *Trade-offs* callouts.
3. **Restrained Creative Coding (Bookended Interactivity):** Interactive WebGL/Canvas craft (a particle-field `.pool` at `#top` and `#contact`, a WebGL water-ripple `#workGl` stage in `#work`, and a `mix-blend-mode: difference` cursor) is intentionally confined to **discovery and transition moments**—never competing with case-study reading comprehension.

### 1.2 Core Thesis: *"Show, don't pad."*
- **Quiet interiors, expressive bookends:** The home page opens and closes with full-viewport interactive particle pools (`#top` and `#contact`), while inside every case study the canvas becomes a silent, paper-and-ink reading room.
- **Proof over process theater:** No stock illustrations or generic *"Empathize → Define → Ideate → Test"* diagrams. Every claim is backed by a staging screenshot, product UI, IA map, metric, or live coded prototype.
- **Designer-Engineer credibility:** Shipping front-end code (`/sofiya` analytics, `/playground` interactive pieces, Figma + Claude Code design system) is treated as a first-class part of the design narrative.

---

## 2. Complete Site Map, Sub-Pages & Two-Axis Flow

### 2.1 Home Page Flow (`/`)
The landing page is structured into **5 sequential bands** plus dual navigation (`header.head` at top + `nav.dock-links` floating folded dock on scroll):

1. **`#top` (`section.pool`):** Full-viewport interactive particle-pool hero (`#heroTitle`) — establishes atmosphere and visual identity.
2. **`#intro` (`section.intro`):** Concise editorial introduction defining role, craft, and engineering-minded product design stance.
3. **`#work` (`section.work`):** **One-by-one Left-to-Right Horizontal Project Showcase (`.w-stage`)** cycling through all 5 routes (`01 / 05` counter + `ol.w-index` bottom rail), with a mobile/role-filterable `.w-list` fallback.
4. **`#about` (`section.about`):** Background, experience, capabilities, and working philosophy (`#aboutTitle`).
5. **`#contact` (`footer.pool`):** Full-viewport closing particle-pool (`LET'S CONNECT!` + `BACK TO TOP ↑`), mirroring `#top` to bookend the experience.

### 2.2 All Sub-Pages & Closed Circular Case-Study Loop

| Route | Title | Section Flow | Next Project Link | Role in Portfolio |
| :--- | :--- | :--- | :--- | :--- |
| `/sofiya` | `sofiya - vandana` | `#brief` → `#approach` → `#details` → `#analytics` → `#result` | `/pomu` | Flagship Series A healthcare voice AI dashboard + front-end analytics build |
| `/pomu` | `pomu - vandana` | `#brief` → `#approach` → `#details` → `#result` | `/knownsource` | B2B marketplace product design monograph |
| `/knownsource` | `known source - vandana` | `#brief` → `#approach` → `#details` → `#result` | `/hacknyu` | Luxury resale app product design monograph |
| `/hacknyu` | `hacknyu - vandana` | `#brief` → `#approach` → `#details` → `#result` | `/sofiya` | Hackathon brand & digital experience monograph |
| `/playground` | `play - vandana` | `#hero` → `#pieces-title` | *(self-contained)* | Interactive front-end & creative-coding lab (`231 KB` standalone showcase) |

```mermaid
flowchart LR
    H["Home (/)<br/>#top → #intro → #work (01–05 Horizontal) → #about → #contact"] -->|"01"| S["/sofiya<br/>brief → approach → details → analytics → result"]
    H -->|"02"| P["/pomu<br/>brief → approach → details → result"]
    H -->|"03"| K["/knownsource<br/>brief → approach → details → result"]
    H -->|"04"| N["/hacknyu<br/>brief → approach → details → result"]
    H -->|"05"| G["/playground<br/>#hero → #pieces (Interactive Lab)"]
    S -->|"NEXT PROJECT"| P
    P -->|"NEXT PROJECT"| K
    K -->|"NEXT PROJECT"| N
    N -->|"NEXT PROJECT"| S
    S -.->|"← ALL PROJECTS"| H
    P -.->|"← ALL PROJECTS"| H
    K -.->|"← ALL PROJECTS"| H
    N -.->|"← ALL PROJECTS"| H
```

### 2.3 Main Flow: One-by-One Left-to-Right Project Showcase (`#work`)
- **Single-Focus Pinned Stage (`.w-stage`):** Instead of a crowded grid of cards, desktop visitors step through projects **one at a time, left to right**, tracked by an `01 / 05` counter (`#wNum` / `#wTot`) and a horizontal bottom index (`ol.w-index`: `01 Sofiya` → `05 Playground`).
- **Left Copy + Right Interactive Visual:** Each active slide pairs left-aligned project copy (`.w-copy`: `h3.w-title`, `.w-meta`, `.w-line` 1-sentence hook, and `View case study →` CTA) with a right-hand interactive preview (`.w-frame` over a WebGL water-ripple canvas `#workGl`).
- **Mobile / Accessible Fallback (`.w-list`):** Below desktop stage breakpoints, `.w-list` presents a filterable list (`w-filters` by role) so every project remains scannable on touch screens.

### 2.4 Project Deep-Dive: Top-to-Bottom Vertical Monograph (`/sofiya`)
Clicking into any project transitions from the horizontal overview into a **top-to-bottom vertical scroll** inside `<main id="content">` that unpacks the project's context, methods, design system, front-end implementation, trade-offs, and results in 7 sequential stages:

```mermaid
flowchart TD
    A["0. Hero (.cs-hero)<br/>Title, 1-sentence pitch, 4-col meta, status, privacy note, hero media"] --> B["1. The Brief (#brief)<br/>Pilot success -> scaling bottleneck -> 'Before' staging screens"]
    B --> C["2. Approach (#approach)<br/>Urgency-first triage, 2-line risk summary, human sign-off, clickable prototype + Trade-offs"]
    C --> D["3. Details (#details)<br/>Mobile nurse workflow, Figma + Claude Code design system, 1-step add/queue"]
    D --> E["4. Analytics (#analytics)<br/>KPI row, pinnable metric/chart tiles, Spark AI agent, HTML->code build + Trade-offs"]
    E --> F["5. Results (#result)<br/>1->4 hospitals, ~30% smoother handoff, 10 product areas, IA map, Interactive Prototype Gate"]
    F --> G["6. Linked Footer (.cs-foot-nav + #contact.vs-pool)<br/>← ALL PROJECTS | NEXT PROJECT → | LET'S CONNECT! + BACK TO TOP ↑"]
```

### 2.5 Cross-Project Linking & Particle Footer (`.cs-foot-nav` + `#contact.vs-pool`)
Every case study closes with a two-part exit:
- **Horizontal Chaining (`.cs-foot-nav`):**
  - **Left:** Pill button `← ALL PROJECTS` returning to the main horizontal showcase (`/#work`).
  - **Right:** `NEXT PROJECT` micro-label above `<PROJECT NAME> →` (e.g., `HACKNYU` → `SOFIYA →`, `SOFIYA` → `POMU →`), letting readers chain through deep-dives without returning to the home page.
- **Full-Viewport Dark Particle Footer (`footer#contact.vs-pool`):** Contrasting `#0A0A0A` / `#0F0F11` interactive star/particle-field canvas (`100svh`, `min-height: 540px`) anchored by top-left identity (`VANDANA RAJESH`), top-right `BACK TO TOP ↑`, and oversized split-row `LET'S` / `CONNECT!` typography.

### Why this sequence works
- **Zero throat-clearing:** There is no "About the Company" wall of text. Context is compressed into the 4-column metadata strip (`Role`, `Company`, `Year`, `Services`) and a two-sentence lead.
- **Problem before solution:** `#brief` establishes *why* the pilot dashboard broke when scaling ("Every row just said Pending").
- **Safety & realism in `#approach`:** Immediately addresses AI fallibility ("The AI can get things wrong, so the nurse always edits and signs off").
- **Craft & systems in `#details` and `#analytics`:** Shows breadth (mobile constraints, design system, front-end implementation, AI agent UX).
- **Proof & try-it-yourself in `#result`:** Closes with 3 concrete numbers, an IA diagram, and a blurred-poster **coded prototype** CTA.

---

## 3. Section-by-Section Anatomy (How Topics Are Defined)

### 3.1 Hero Block (`header.wrap.cs-hero`)
Every case study opens with the exact same 7-part stack:
1. **Back breadcrumb (`.cs-back`):** `← All projects` (`14px`, `--ink-45`).
2. **Display Title (`h1.cs-title`):** Single word/name (`Sofiya`), `clamp(52px, 10vw, 128px)`, weight `600`, tight tracking `-0.045em`, line-height `0.92`.
3. **Lead Thesis (`.cs-lead`):** `max-width: 40ch`, `clamp(22px, 2.4vw, 34px)`. Answers *what the product is*, *who the author was*, and *what they shipped* in 3 sentences. Uses `<strong>` (`font-weight: 500`) sparingly to anchor key phrases (`only designer at Vintage Labs AI`, `wrote the front end`).
4. **4-Column Metadata Grid (`.cs-meta`):** Bounded top and bottom by `1px solid var(--line)`, collapsing to `2×2` below `640px`.
   - Label (`.l`): `11px`, uppercase, `letter-spacing: .12em`, `--ink-45`.
   - Value (`.v`): `15px`, `margin-top: 8px`, `line-height: 1.45`.
   - Exact keys: `Role` · `Company` · `Year` · `Services`.
5. **Live Status Pill (`.cs-status`):** `7px` green dot (`#2E9168`) + plain sentence (`"Live since October 2026. The redesign is rolling out now."`).
6. **Privacy / Data Note (`.data-note`):** Small outline icon (`18px`) + `14px` muted disclaimer explaining that placeholder/test data is shown because real screens contain patient details.
7. **Hero Media (`.media`):** Full-width `.frame` or `.vframe` (`16/9`, `border-radius: 22px`).

### 3.2 Standard Content Section (`section.wrap.cs-sec`)
Every major topic (`The brief`, `Approach`, `Details`, `Analytics`, `Results`) uses the **`.sec-head` asymmetric 1:2 grid**:
- **Top divider:** `.cs-sec::before` renders a `1px` full-width hairline rule (`margin-bottom: clamp(28px, 3.5vw, 44px)`).
- **Left Column (`1fr` on `>= 900px`):** `.sec-lbl` — short 1–2 word uppercase label (`clamp(19px, 1.7vw, 24px)`, `font-weight: 500`, `letter-spacing: .08em`).
- **Right Column (`2fr` on `>= 900px`):** `.sec-copy` — 1 to 4 concise paragraphs (`clamp(20px, 2.2vw, 30px)`, `line-height: 1.32`, `max-width: 780px`, `letter-spacing: -.01em`). Paragraphs stack with `.7em` spacing.
- **Visual Proof Below (`.media`, `.pair`, `.vstack`):**
  - Single full-width `.frame` (`border-radius: 22px`, `1px solid var(--line)`, click-to-zoom `cursor: zoom-in`).
  - Side-by-side `.pair` (`grid-template-columns: 1fr 1fr` above `760px`, `gap: 20px`), with `.pair.even` enforcing uniform `16/10` aspect ratio.
  - Captions (`figcaption` / `.cap`): `14px`, `--ink-45`, `margin-top: 12px`, single descriptive sentence.

### 3.3 The `Trade-offs` Component (`.cs-trade`)
Appears at the end of `#approach` and `#analytics` to ground the design in real engineering/product constraints:
- **Structure:** Matches the same `1fr / 2fr` desktop split as `.sec-head`, separated by a `1px` top border (`margin-top: clamp(48px, 6vw, 80px)`).
- **Left Column (`h3.cs-trade-h`):** `40px × 2px` horizontal bar (`::before`) + `12px` uppercase `TRADE-OFFS` label (`letter-spacing: .12em`).
- **Right Column (`p`):** One compact paragraph (`clamp(16px, 1.3vw, 19px)`, `line-height: 1.6`, `--ink-70`).
- **Formula:** *"Doing X caused downside Y, which was worth it because Z."*

### 3.4 Metrics & Results Strip (`.cs-num`)
Used in `#result` immediately above the IA diagram and prototype gate:
- **Layout:** 3-column grid (`repeat(3, minmax(0, 1fr))`, collapsing to `1fr` below `640px`), each cell topped by `1px solid var(--line-strong)`.
- **Typography:** Giant light-weight figure (`<b>`: `clamp(34px, 4vw, 56px)`, `font-weight: 400`, `letter-spacing: -.02em`, `line-height: 1`) paired with a `14px` plain-language caption (`<span>`).
- **Examples:** `1 → 4` / `~30%` / `10`.

### 3.5 Interactive Prototype Gate (`.proto`)
- **Container:** `aspect-ratio: 16/10`, `border-radius: 22px`, `border: 1px solid var(--line)`.
- **Backdrop:** Blurred screenshot (`.proto-poster img` with `filter: blur(1px) brightness(.97)`).
- **Overlay (`.proto-cta`):** Translucent frosted scrim (`rgba(233,233,230,.72)` + `backdrop-filter: blur(3px)`), bold title (`Try it yourself`), 1-line subtitle, pill CTA button (`.btn.btn-solid`: `Open prototype ↗`), and `(opens in a new tab)` note.

---

## 4. Writing Style & Editorial Voice

| Dimension | Characteristic Pattern |
| :--- | :--- |
| **Voice & Person** | Direct first-person singular (`"I redesigned..."`, `"I put urgency first."`, `"I wrote the front end too."`). No passive corporate *"we"* when describing individual work. |
| **Sentence Length** | Short, punchy sentences (`8–22` words). High-impact statements stand alone as 1-sentence paragraphs. |
| **Vocabulary** | Plain, everyday English (`"wanted in"`, `"get things wrong"`, `"every morning"`, `"held up new screens"`). Zero consulting jargon (*"leveraged synergies"*, *"holistic paradigm"*). |
| **Causal Linking** | Explicit cause-and-effect transitions (`"But the dashboard couldn't..."` → `"So I put urgency first."`). |
| **Radical Honesty** | Admits limitations and costs openly: AI errors, extra nurse sign-off steps, delayed screen delivery during design system rebuild, and front-end coding taking time from other screens. |
| **Privacy Hygiene** | Explicitly states upfront why patient screens are replaced with placeholder/staging data. |

---

## 5. Visual Style & Design System Tokens

### 5.1 Color Palette (Light & Dark Modes)
Defined across `sofiya.html` and `vr-theme.css` (`localStorage.getItem('vr-theme')`):

| Token | Light Mode (`vr-theme.css` / `sofiya.html`) | Dark Mode (`html.dark`) | Role |
| :--- | :--- | :--- | :--- |
| `--paper` | `#E9E9E6` (warm stone) / `#FAFAFA` | `#0F0F11` (deep obsidian) | Primary page canvas |
| `--surface` / `--bg-2` | `#F1F1F0` / `#DFDFDA` | `#0F0F11` / `#1A1A1D` | Media frame backing |
| `--ink` | `#0A0A0A` / `#111111` | `#E9E9E6` | Primary headings & body |
| `--ink-70` / `--text` | `#46464A` / `#2A2A27` | `#C6C6C1` | Secondary prose & trade-offs |
| `--ink-45` / `--muted` | `#82828A` / `#5C5C56` | `#8C8C86` | Captions, meta labels, back links |
| `--line` | `#E2E2E0` / `rgba(17,17,17,.16)` | `rgba(233,233,230,.16)` | `1px` structural hairlines |
| `--accent` | `#FF5A1F` (sofiya) / `#111111` (theme) | `#E9E9E6` | Solid pill CTA & highlights |
| Status Dot | `#2E9168` | `#2E9168` | Live deployment indicator |

### 5.2 Typography
- **Font Stack:** `'Uncut Sans', 'Helvetica Neue', Arial, sans-serif` (weights `400`, `500`, `600` loaded via `@fontsource/uncut-sans`).
- **Scale & Tracking:**
  - Hero `<h1>`: `clamp(52px, 10vw, 128px)`, weight `600`, tracking `-0.045em`, line-height `0.92`.
  - Section Lead / Copy: `clamp(20px, 2.2vw, 30px)`, weight `400`, tracking `-0.01em`, line-height `1.32`.
  - Trade-offs Copy: `clamp(16px, 1.3vw, 19px)`, line-height `1.6`.
  - Micro Labels (`.cs-mi .l`, `.cs-trade-h`): `11px–12px`, uppercase, tracking `+0.12em`.
  - Captions & Disclaimers: `14px`, line-height `1.5`.

### 5.3 Layout, Radii & Spacing
- **Container:** `.wrap` (`max-width: 1400px`, centered, `--edge: clamp(20px, 5vw, 64px)`).
- **Vertical Cadence:** Generous `clamp(64px, 8vw, 112px)` top padding per section; `clamp(36px, 4.5vw, 56px)` before media blocks.
- **Border Radii:** `--r-lg: 22px` for all media frames and prototype cards; `--r-md: 14px`; `--r-sm: 8px` for lightbox images; `100px` pill radius for `.btn`.
- **Zero Drop Shadows on Content:** Hierarchy relies exclusively on scale, whitespace, and `1px` hairline borders (shadows appear only on the modal `.lb-img` lightbox).

### 5.4 Motion & Micro-Interactions
- **Easing Curves:** `--ease: cubic-bezier(.16, 1, .3, 1)` (deceleration) and `--spring: cubic-bezier(.34, 1.56, .64, 1)` (subtle overshoot).
- **Scroll Reveal (`.rv`):** `opacity: 0; transform: translateY(24px)` → `.rv.on` over `0.8s`.
- **Custom Cursor (`.cur-dot`, `.cur-ring`):** `mix-blend-mode: difference` circular dot (`6px`) + ring (`38px`, expanding to `88px` on interactive targets); disabled automatically on touch/coarse-pointer devices.
- **Lightbox (`.lightbox`):** Full-viewport `rgba(8,8,9,.94)` overlay triggered by clicking any `.frame img`.
- **Accessibility:** Global `@media (prefers-reduced-motion: reduce)` override collapses all transitions/animations to `.01ms` and disables smooth-scroll.

---

## 6. Reusable Blueprint for Future Case Studies

To replicate this exact quality and structure for an engineering or product case study:
1. **Open with a 4-cell metadata strip** (`Role`, `Org/Context`, `Year`, `Scope/Stack`) + live status + data/confidentiality note.
2. **Keep every section to a `1fr / 2fr` split** (`1–2 word` uppercase label on the left, `2–4` crisp first-person sentences on the right).
3. **Pair every claim with an artifact** (before/after screen, architecture diagram, or live prototype) and a 1-sentence muted caption.
4. **Include at least two `Trade-offs` blocks** naming real compromises (latency vs. safety, speed vs. maintainability, scope vs. depth).
5. **Close with 3 unadorned KPIs** (`1px` top rule + large numeral + plain explanation) and an interactive demo/repo link.
