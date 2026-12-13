# Rule: Content Integrity & Privacy Boundaries

Applies to all content, copy, metadata, and structured data generated anywhere in this repository.

## 1. Strict Factual Fidelity
- Source every claim from [`context/Aman_profile.md`](../../context/Aman_profile.md) or [`resume/resume.md`](../../resume/resume.md).
- **Never invent:** dates, GPAs, patent numbers/filing dates, company metrics, client names, or numeric skill ratings.
- **Check Section 13 (Unknowns)** before writing about gaps (e.g., 2020–2021 period, patent metadata, `Life Mirror` / `agent pad` specs, exact rotation dates).
- **Check Section 14 (Discrepancies)** before finalizing public wording for:
  - GitHub handle (`amansaxna` vs. `aman2saxena`)
  - BITS Pilani TA courses (2 vs. 3 listed)
  - `LUMOS` backend (`Appwrite` vs. `Appwrite/Supabase`)
  - `Pulse Point` framing (`Led a cross-functional team...` vs. `helped build...`)
  - EEDP status (`Graduated from...` vs. `EEDP specialist`)

## 2. Strict Public-Facing Privacy Gate
**Never include** the following items from `context/Aman_profile.md` in `site/`, `prototypes/`, or `resume/`:
- Health, diet, or weight-loss targets (kcal, kg/week, walking duration, Triphala, gut health)
- Grooming routines
- Gurugram property evaluation
- Planned travel dates (e.g., Goa trip)
- Internal AI agent instructions or prompt-hygiene notes
- Phone number/email only where intentionally appropriate for a public resume (confirm before exposing raw phone number publicly on a web page).

## 3. Source File Immutability
- Never modify, rename, or delete files inside `context/sources/`.
- Treat `context/Aman_profile.md` as an additive canonical record: update it intentionally when new authoritative context arrives, and log changes in `context/consolidation_audit.md`.
