# Spec: Resume & Portfolio Site (`site/`)

> **Status:** Draft / Ready for Refinement  
> **Workflow Style:** Spec-driven, intent-first

## 1. Intent & Positioning
Build a fast, high-craft personal engineering portfolio & resume site for **Aman Saxena** targeting:
- AI Engineer
- Forward-Deployed Engineer
- Senior Full-Stack Developer
- Full-Stack Lead

Emphasize systems depth (distributed Windows/Linux services, medical imaging microservices, DevEx platforms), applied AI/agentic engineering (patented 7-layer medical multi-agent security guardrail architecture, RAG, eval harnesses, MCP servers, local-first on-device LLM inference), and crisp builder execution.

## 2. Core Sections (Recommended)
1. **Hero / Positioning** — Name, concise role framing, location (Bengaluru, India), direct links (GitHub, resume PDF download).
2. **Selected Impact & Metrics** — `30+` repos CI/CD standardized, `weeks → minutes` provisioning (`LUMOS`), `2` major releases / `3` programs onboarded, `3+` enterprise hackathons (`Pulse Point`), `7-layer` patented guardrail architecture, `95%` SVM accuracy.
3. **Engineering Work (GE Healthcare)** — Ultrasound Device-to-Cloud, Internal Developer Portal (`LUMOS`), PET-CT Migration & Imaging, Harmonized UX, Cybersecurity for CT, Healthcare Data Engineering, `Pulse Point`, Internship.
4. **Independent Builds & Prototypes** — `SpendZen` (offline-first Android, zero internet permissions, Nomi), on-device small LLM hub, `Life Mirror`, `agent pad`, Blockchain Health Records, Breast Cancer Detection ML.
5. **Recognition, Patent & Credentials** — Patent, Ultra Hack awards, GE Tech Mela 2025, EEDP, BITS Pilani M.Engg. (`8.7`), SRM B.Tech.
6. **Skills Matrix** — Grouped cleanly without invented proficiency percentages.
7. **Resume Download / Contact** — Links to `resume/Aman_Saxena_Resume.pdf` and preferred contact channel.

## 3. Non-Functional Constraints
- **Design:** Follow [`.agent/rules/design-system.md`](../rules/design-system.md) (`#0d0d10` Obsidian glassmorphism, `1px` hairline borders, `Space Grotesk` + `JetBrains Mono`).
- **Privacy:** Follow [`.agent/rules/content-integrity.md`](../rules/content-integrity.md) (no personal lifestyle/health/travel details).
- **Performance & Simplicity:** Zero unnecessary bloat, responsive mobile-first layout, clean semantic HTML, accessible contrast, `prefers-reduced-motion` support.

## 4. Open Decisions (Confirm Before Building `site/`)
- Tech stack choice (static HTML/CSS/JS vs. SvelteKit vs. Astro/Vite + React).
- Whether to expose raw phone number on the public web page vs. email/GitHub only.
- Canonical phrasing for the items noted in `.agent/rules/content-integrity.md` Section 1.
- Hosting target (e.g., GitHub Pages directly from `main`, Cloudflare Pages, or Vercel).
