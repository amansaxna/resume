# AGENTS.md — Repository Operating Guide

This repository hosts Aman Saxena's personal resume, canonical profile context, design prototypes, and production portfolio site.

## 1. Source of Truth
- **Canonical Profile:** [`context/Aman_profile.md`](context/Aman_profile.md) — authoritative, lossless consolidation of Aman's background, experience, projects, patent, metrics, preferences, and cross-source discrepancies.
- **Consolidation Audit:** [`context/consolidation_audit.md`](context/consolidation_audit.md) — documents exact source coverage and unresolved nuances.
- **Raw Context Snapshots:** [`context/sources/`](context/sources/) — untouched original source files. **Never edit or overwrite files in `context/sources/`.**
- **Resume Artifacts:** [`resume/resume.md`](resume/resume.md) and [`resume/Aman_Saxena_Resume.pdf`](resume/Aman_Saxena_Resume.pdf).

## 2. Directory Map
- `context/` — Canonical profile, audit report, and immutable raw context sources.
- `resume/` — Structured markdown resume and printable PDF.
- `prototypes/` — Static HTML design explorations (`TRY1.html`, `TRY2.html`). Keep experiments separate from production code.
- `site/` — Target directory for the production resume/portfolio application.
- `.agent/rules/` — Mandatory guardrails for design aesthetics and factual accuracy.
- `.agent/specs/` — Spec-driven / intent-first briefs governing builds and features.

## 3. Working Conventions (Spec-Driven & Builder-First)
1. **Read before building:** Review `.agent/rules/content-integrity.md`, `.agent/rules/design-system.md`, and the relevant spec in `.agent/specs/` before generating UI or copy.
2. **No unsolicited bio repetition:** Use `context/Aman_profile.md` to tailor work directly without reciting it back verbatim unless asked.
3. **Public vs. private context:** **Never publish private/lifestyle context** (health/diet targets, daily routines, Triphala, grooming, Gurugram property evaluation, Goa travel plans, or internal AI prompt instructions) on the public resume site or in `resume/` artifacts.
4. **Preserve factual precision:** Do not invent dates, metrics, titles, patent numbers, or proficiency ratings. When a discrepancy is documented in `context/Aman_profile.md` Section 14, confirm with Aman before choosing a single public phrasing.
5. **No AI slop:** Reject generic gradient templates, filler copy, and cluttered card-inside-card layouts. Follow `.agent/rules/design-system.md`.
6. **Keep artifacts clean:** Put new experiments in `prototypes/` and production code in `site/`. Do not clutter the repository root.

## 4. Verification Before Finishing
- Confirm links to `resume/Aman_Saxena_Resume.pdf` and internal assets resolve properly.
- Verify no private personal details leaked into public HTML/JS/CSS/Markdown outputs.
- Verify every metric, role, date, and technology cited matches `context/Aman_profile.md` or `resume/resume.md`.
- Keep changes minimal, scoped, and easy to review.
