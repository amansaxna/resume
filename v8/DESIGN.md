---
name: clinical-telemetry-monograph-v8
version: 8.0.0
colors:
  canvas: "#07090D"
  surface: "#0E1218"
  surfaceInteractive: "#151B24"
  inkPrimary: "#F4F7FB"
  inkSecondary: "#B8C4D6"
  inkMuted: "#8A96A8"
  accent: "#55D6D2"
  accentInk: "#040711"
  borderSubtle: "rgba(148, 163, 184, 0.20)"
  borderControl: "rgba(148, 163, 184, 0.52)"
typography:
  baseSize: "16px"
  display:
    fontFamily: "Space Grotesk"
    weights: [500, 600, 700]
  body:
    fontFamily: "Space Grotesk"
    fontSize: "1rem"
    lineHeight: 1.6
    maxMeasure: "68ch"
  mono:
    fontFamily: "JetBrains Mono"
    weights: [400, 500]
    minFontSize: "0.75rem"
rounded:
  outer: "16px"
  inner: "8px"
  pill: "999px"
spacing:
  sectionBlock: "clamp(64px, 8vw, 112px)"
  containerInline: "clamp(20px, 5vw, 64px)"
  maxWidth: "1280px"
  touchTargetMin: "44px"
motion:
  pressScale: 0.96
  pressDuration: "150ms"
  panelTransition: "240ms"
  easing: "cubic-bezier(0.16, 1, 0.3, 1)"
components:
  primaryButton:
    backgroundColor: "#55D6D2"
    textColor: "#040711"
    minHeight: "44px"
  secondaryButton:
    backgroundColor: "transparent"
    borderColor: "rgba(148, 163, 184, 0.52)"
    textColor: "#F4F7FB"
    minHeight: "44px"
---

# `v8` Design System Specification (`DESIGN.md`)

## 1. Overview & Aesthetic Point of View
**Clinical Telemetry Monograph** — dark surgical-instrument slate paired with clean editorial typography. Rather than competing cosmic wallpapers, shooting stars, and multi-colored glass cards, `v8` spends its visual boldness in **one place**: the interactive **3D Clinical Modality Lab** (`Ultrasound`, `PET-CT`, `CT`, `MRI`) inside the Work Experience workspace. Everything else is quiet, high-contrast, scannable, and fast.

## 2. Colors & Contrast Discipline
- **Single Primary Accent (`#55D6D2`):** Used strictly for active tabs, primary CTAs, and live 3D telemetry indicators. Eliminates the 4-accent rainbow (`indigo`/`mint`/`amber`/`teal`) from `v7`.
- **WCAG Contrast Compliance:**
  - Body text (`#F4F7FB` / `#B8C4D6` / `#8A96A8` on `#07090D` & `#0E1218`) clears `>= 4.5:1` AA (`18.2:1`, `11.1:1`, `5.8:1`).
  - Interactive control borders (`borderControl: rgba(148, 163, 184, 0.52)`) clear `>= 3:1` WCAG 1.4.11 non-text contrast against `#07090D` and `#0E1218`.
- **Dark Browser Chrome:** `color-scheme: dark`, `<meta name="theme-color" content="#07090D">`, and themed `::selection`.

## 3. Typography
- **True `16px` Root (`html { font-size: 100%; }`):** Removes `v7`'s `90%` root shrink so body copy sits at `16px` and metadata never drops below `12px` (`0.75rem`).
- **No Synthetic Bold:** Load `Space Grotesk` (`500;600;700`) and `JetBrains Mono` (`400;500`) only—never request `font-weight: 600` on `JetBrains Mono`.
- **Editorial Discipline:** No single-word italic-serif color accents inside headings, no tracked ALL-CAPS `//` eyebrows, and H1 width capped at `26ch` with `line-height: 1.08` so the hero headline reads cleanly in 2–3 lines.
- **Numeric Precision:** `font-variant-numeric: tabular-nums` + viewport-triggered `Progress-Text` count-up on quantitative KPIs (`prefers-reduced-motion` safe).

## 4. Layout, Surfaces & Single-DOM Responsiveness
- **Zero Scroll-Hijack Traps:** Eliminates `v7`'s three `260vh–280vh` sticky scroll-tracks and infinite scroll-wrap teleportation. Sections flow at natural document height with generous vertical cadence (`clamp(64px, 8vw, 112px)`).
- **Single Responsive DOM Tree:** No duplicate `#proj-mobile-stack` or `#stack-mobile-accordion` HTML; one semantic DOM adapts cleanly via CSS Grid/Flexbox across `320px`–`1440px+`.
- **Surface Hierarchy & Concentric Radii:**
  - Editorial sections (`Philosophy`, `EEDP & Awards`, `Timeline`, `Contact`) use unboxed `1px` top hairline rules (`border-block-start: 1px solid var(--border-subtle)`), **no** nested cards-inside-cards, and **no** one-sided `border-left` accent bars.
  - Interactive workspaces (`Work + 3D Lab`, `Stack Explorer`) use `#0E1218` with `rounded.outer: 16px`, `padding: 24px`, and inner frames at `rounded.inner: 8px` (`outer = inner + padding` optical concentricity).
- **Logical CSS & Scroll Offsets:** Use logical properties (`margin-inline`, `padding-block`, `border-block-start`) and `html { scroll-padding-block-start: 80px; }` so fixed-header anchor jumps never clip headings.

## 5. Motion, 3D Performance & Accessibility
- **Intersection-Gated 3D:** Pause `labRenderer` and any 3D loop automatically via `IntersectionObserver` when off-screen or when `#lab-modal` / `#credits-dialog` is closed.
- **Tactile Micro-Interactions:** Subtle `150ms` `scale(0.96)` press feedback on `:not(:disabled):active`, quick `200ms` cross-fade on tab switches, and all `:hover` styles wrapped in `@media (hover: hover)`.
- **Native Dialogs & Focus Management:** Use native `<dialog>.showModal()` with `overscroll-behavior: contain` for all overlays (`Case Study`, `3D Lab`, `Resume Summary`, `3D Asset Licenses`, `Mobile Nav`), `hidden` on off-scroll `#head-brand` (no invisible tab stops), and `>= 44×44px` minimum touch targets on every mobile control.
- **URL State:** Sync active Work tab to `?work=ultrasound|pet-ct|ct|lumos` via `history.replaceState` so deep links are shareable.

## 6. Do's and Don'ts
- **Do:** Spend boldness on the 3D Clinical Modality Lab; keep prose calm, scannable, and verb-driven.
- **Do:** Keep top navigation to `<= 5` links and Hero CTAs to `1` primary + `1` secondary.
- **Don't:** Add shooting stars, black-hole text cutouts, cursor-glow pseudo-elements on every card, duplicate mobile DOM, or scroll-hijacking `260vh` tracks.
