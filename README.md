# Aman Saxena — Resume & Portfolio Site

Repository for Aman Saxena's canonical professional profile, resume artifacts, design prototypes, agentic operating specs, and portfolio site.

## Repository Structure

```text
.
├── AGENTS.md                        # Root instructions & conventions for AI agents
├── README.md                        # Repository overview & structure map
├── .gitignore                       # Standard OS, editor, and build ignores
├── .agent/                          # Spec-driven agentic base
│   ├── rules/
│   │   ├── content-integrity.md     # Source-of-truth & privacy boundary rules
│   │   └── design-system.md         # Obsidian glassmorphism tokens & anti-slop rules
│   └── specs/
│       └── site-brief.md            # Production portfolio site specification
├── context/                         # Authoritative profile & provenance
│   ├── Aman_profile.md              # Canonical lossless consolidated profile
│   ├── consolidation_audit.md       # QA report & cross-source discrepancy log
│   └── sources/                     # Immutable raw context source files
│       ├── resume.context.chatgpt
│       └── resume.context.gemini.md
├── resume/                          # Printable & structured resume files
│   ├── Aman_Saxena_Resume.pdf
│   └── resume.md
├── prototypes/                      # Static HTML design explorations
│   ├── TRY1.html                    # Editorial Monograph & Scientific Systems Portfolio
│   └── TRY2.html                    # Engineering Portfolio
└── site/                            # Production portfolio site (to be built)
    └── README.md
```

## Quick Links
- **Canonical Profile:** [`context/Aman_profile.md`](context/Aman_profile.md)
- **Printable Resume (PDF):** [`resume/Aman_Saxena_Resume.pdf`](resume/Aman_Saxena_Resume.pdf)
- **Agentic Operating Guide:** [`AGENTS.md`](AGENTS.md)
- **Site Specification:** [`.agent/specs/site-brief.md`](.agent/specs/site-brief.md)

## Working with AI Agents
Start any agent session with [`AGENTS.md`](AGENTS.md). It points agents to the canonical profile, enforces privacy and factual-accuracy gates, and establishes the visual design system and spec-driven workflow.
