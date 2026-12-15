# `v8` Content Specification (`content.md`)

Authoritative copy, information architecture, and canonical vocabulary for **`v8/`**, grounded in [`context/Aman_profile.md`](../context/Aman_profile.md) and audited against the 7 design skills (`better-writing`, `frontend-design`, `impeccable`, `jakubkrehel`).

---

## 1. Content & Copy Rules (Fixing `v7` Violations)

1. **One Canonical Label Per Action (No Vocabulary Fragmentation):**
   - Resume PDF: **`Open Resume PDF`** (header, hero, contact, summary dialog).
   - Quick Summary Modal: **`Resume Summary`** (consistent across hero, header/drawer, footer).
   - Case Study Trigger: **`View Case Study`** (never `"Know more →"` or `"Inspect →"`).
   - Email Copy: **`Copy Email`** → toast/live-region **`Copied aman.saxena2898@gmail.com`**.
   - 3D Lab Trigger: **`Open 3D Lab`**.
2. **Zero Meta / Internal Chrome:**
   - Page `<title>`: `Aman Saxena — Full Stack Software & Systems Engineer` (no `(v8)` tag).
   - No `"All portfolio versions"`, no `"Open Know more for..."`, no `"Scroll wheel at ends wraps to top"`, no `"scroll through left to right"`.
3. **No AI-Slop Typography Tells:**
   - Remove tracked ALL-CAPS `//` kickers and non-sequential `01 / 04` numbering on categories.
   - Remove single-word italic-serif color accents inside `<h1>` / `<h2>` headlines.
   - Remove `→` / `↗` arrow clutter from standard button labels (reserve clean icon affordances only where semantically helpful).
4. **Factual & Privacy Guardrails (`AGENTS.md`):**
   - Zero private/lifestyle details.
   - No patent claims (previously corrected by Aman).
   - Dynamic tenure calculation from `02/2023` (total GE tenure) and `08/2023` (SWE tenure).

---

## 2. Navigation (`<= 5` Top-Level Links)

- **Brand (visible on scroll past Hero via `hidden` toggle, not `opacity: 0`):** `Aman Saxena`
- **Primary Nav (5 items max):**
  1. `Work` (`#work`)
  2. `Projects` (`#projects`)
  3. `Stack` (`#stack`)
  4. `Background` (`#background`)
  5. `Open Resume PDF` (primary pill CTA)

*(Secondary actions—`Resume Summary`, `3D Asset Licenses`, `Pause 3D Motion`, and `Contact`—live cleanly in the Hero/Footer without crowding the top bar.)*

---

## 3. Section-by-Section Content Architecture

### Section 1: Hero (`#top-hero`)
- **Identity Line:** `Aman Saxena · Software Engineer at GE Healthcare · M.Engg. CS, BITS Pilani · Bengaluru`
- **H1 Headline (2–3 balanced lines, max `26ch`):**
  `Building software across medical imaging, distributed systems, and AI.`
- **Lead Copy (`<= 62ch`):**
  `Full Stack Software Engineer with 3+ years at GE Healthcare—shipping Windows and Linux imaging services, self-service developer portals, and local-first software.`
- **CTAs (1 Primary + 1 Secondary, plus quiet text link):**
  - Primary: `Open Resume PDF`
  - Secondary: `Resume Summary`
  - Text link: `Copy Email` · `GitHub`

### Section 2: Work Experience & 3D Clinical Lab (`#work`)
*Interactive tabbed workspace (`?work=ultrasound|petct|ct|lumos`, single DOM tree for desktop & mobile) paired directly with the live `HealthcareImagingTrack` 3D Modality Viewer.*

1. **Ultrasound Cloud Platform** (`08/2023 – Present · GE Healthcare · Edge-to-Cloud`)
   - **Platform:** `Windows Services · COM · .NET / C++ · GitLab CI/CD`
   - **Summary:** Core Windows services, COM APIs, and distributed state-machine orchestration powering ultrasound lifecycle and async uploads across 30+ repositories.
   - **Context:** Distributed Windows ultrasound systems required reliable device-to-cloud registration, entitlement, certificate management, and file uploads across 30+ repositories with fragmented CI/CD.
   - **My Contribution:** Delivered core services, COM APIs, event-driven integrations, and an async job-based upload framework; standardized GitLab CI/CD pipelines, testing, and AI-assisted workflows across Dev, QA, and DevOps.
   - **Trade-off:** Standardizing CI/CD governance across 30+ repos slowed early merges, but eliminated release drift across three engineering functions.
   - **KPIs:** `30+` Repositories standardized · `Async` Job-based upload framework · `3 Teams` Dev, QA & DevOps unified
   - **3D Modality:** `ultrasound`

2. **PET-CT Migration & Calibration** (`GE Healthcare · Medical Imaging`)
   - **Platform:** `Linux (SLES) · Java Spring Boot · Angular 17 · Python 3`
   - **Summary:** Migrated legacy C++ PET-CT imaging modules into Java Spring Boot microservices, an Angular 17 DICOMweb editor, and offline Python 3 SLES calibration tooling.
   - **Context:** A legacy C++ PET-CT stack slowed iteration, and Physics teams needed their Python 3 detector-calibration tool packaged for air-gapped SLES service consoles.
   - **My Contribution:** Migrated C++ modules to Java microservices, built a DICOMweb (`QIDO -> WADO -> STOW`) metadata editor in Angular 17 + Tailwind + Spring Boot, and shipped offline `.whl` installers (`PyDicom`, `NumPy`, `Matplotlib`, `h5py`).
   - **Trade-off:** Pinning full offline `.whl` dependency trees for SLES required strict upfront validation, preventing broken installs on clinical consoles.
   - **KPIs:** `C++ to Java` Legacy stack modernized · `DICOMweb` Metadata editor · `.whl` Offline SLES packages
   - **3D Modality:** `pet-ct`

3. **CT Security, Clinical UX & Data** (`02/2023 – Present · GE Healthcare · CT & Analytics`)
   - **Platform:** `CT Scanners · SLES 15 · Angular · Azure & Databricks`
   - **Summary:** On-scanner CT security alerting, responsive Angular clinical UIs, dedicated SUSE CI/CD test-beds, and clinical data pipelines.
   - **Context:** Clinical consoles needed local security alerting on CT scanners, smoother Angular UI responsiveness, and SUSE Linux test-beds for release verification.
   - **My Contribution:** Built local device intelligence alerts on CT scanners, resolved frontend defects, set up SUSE test-beds for Jenkins/Cucumber BDD pipelines, and built analytics across Azure, Databricks, Rhapsody, and CloverLeaf.
   - **Trade-off:** Maintaining dedicated SLES test-bed VMs added infra overhead, catching performance regressions before release cuts.
   - **KPIs:** `CT Alerts` On-scanner security · `SLES Test-Bed` Jenkins + BDD · `EEDP` Cross-modality rotations
   - **3D Modality:** `ct`

4. **LUMOS Developer Portal** (`Co-Lead · Ultra Hack Special Mention · GE Tech Mela 2025`)
   - **Platform:** `SvelteKit · FastAPI / Flask · GitLab APIs · Appwrite`
   - **Summary:** Self-service internal developer portal with OAuth/RBAC, CookieCutter scaffolding, and DORA & SPACE executive dashboards.
   - **Context:** Provisioning a compliant repo and CI/CD pipeline took weeks of manual tickets, and leadership lacked unified DORA/SPACE visibility across GitLab and Rally.
   - **My Contribution:** Co-led architecture across 2 major releases and 3 onboarded programs—integrating GitLab APIs, Appwrite, and FastAPI/Flask with CookieCutter templates and RBAC.
   - **Trade-off:** Building reusable CookieCutter + GitLab provisioning templates took longer than one-off scripts, cutting onboarding from weeks to minutes.
   - **KPIs:** `Weeks to Min` Setup time · `2 Releases` 3 programs onboarded · `2025` GE Tech Mela
   - **3D Modality:** `mr`

### Section 3: Part-Time Projects (`#projects`)
*Clean 2×2 editorial grid (zero hidden tabs, zero scroll-hijack traps).*

1. **SpendZen** (`amansaxna/expenditureApp` · Live Pitch Deck)
   - **Why I built it:** Automated UPI & bank SMS expense tracking without cloud logins or outbound telemetry.
   - **Architecture:** Native Kotlin 2.2+ & Jetpack Compose Material 3 (Android API 35+), `BigDecimal` double-entry accounting, Safe Daily Allowance, Leak Radar, zero internet permissions.
   - **KPI:** `0 Bytes` outbound network telemetry.
2. **AgentPet (Customized)** (`amansaxna/agentPet`)
   - **Why I built it:** Ambient desktop visual & spoken status updates for parallel AI coding agents without polling terminal tabs.
   - **Architecture:** Dual-engine Swift 6 / SwiftUI (macOS 13+) and Rust + Tauri 2 (Windows 10/11), Multi-Agent IPC Protocol, local Kokoro-82M (INT8) TTS + optional cloud voices.
   - **KPI:** `2 Engines` native macOS & Windows.
3. **LogViewer** (`amansaxna/LogViewer`)
   - **Why I built it:** Standard editors freeze on 100,000+ line service logs and hide microsecond latency spikes.
   - **Architecture:** Virtualized React + TypeScript inspector (`@tanstack/react-virtual`) + native VS Code Custom Editor with zero-schema parsing across 11 severity levels and `[FileName.ext::LineNumber]` jump-to-source.
   - **KPI:** `100k+ Lines` at 60 FPS.
4. **Health Exchange & Cancer ML** (`BITS Pilani / SRM`)
   - **Why I built it:** Explored patient-controlled decentralized health record exchange and benchmarked classical ML diagnostic baselines.
   - **Architecture:** Multi-threaded P2P Socket server with `secp256k1` wallet verification (Python, Flask, JS) and 4 supervised classifiers (SVM, Gaussian Naive Bayes, Decision Trees, Random Forest).
   - **KPI:** `95%` SVM accuracy.

### Section 4: Technical Stack (`#stack`)
*Single responsive `<dl>` + interactive filterable layer tabs (same DOM on desktop and mobile—no duplicate accordion markup).*
- **OS & Environments:** Linux (SLES 15), Windows COM, Docker, Nginx
- **Languages & Application:** Java, Spring Boot, C#, .NET, C++, Python, FastAPI, Flask, Angular 17, SvelteKit, React, TypeScript, Kotlin, Swift, Rust
- **Data & Storage:** MySQL, MongoDB, Databricks, Azure Cloud, SQL, Power BI
- **DevOps & CI/CD:** GitLab CI/CD, Jenkins, Git, Cucumber BDD, Bash
- **AI & Agentic Workflows:** GitHub Copilot, Codex, Kiro, RAG, Eval Harnesses, MCP, On-Device Kokoro-82M / Small LLMs

### Section 5: Engineering Philosophy & Background (`#background`)
- **Engineering Principles (Unboxed 5-row hairline ledger):**
  1. Understanding systems beyond surface behavior (COM, state machines, SLES packaging, DICOMweb).
  2. Exploring across disciplines (microservices, frontend craft, clinical data, cybersecurity, AI evals).
  3. Building practical, privacy-first solutions (local-first & offline-capable by default).
  4. Automating repetitive workflows (LUMOS, CookieCutter, 30+ repo CI/CD, spec-driven agentic flows).
  5. Measuring whether the work actually helped (DORA & SPACE telemetry, QA/DevOps/Physics feedback).
- **EEDP & Awards:**
  - Graduated from GE Healthcare's **Edison Engineering Development Program (EEDP)** across imaging & clinical-data rotations.
  - Ultra Hack 2023 Special Mention (`LUMOS`), Ultra Hack 2nd Runner-Up (`Power BI Metadata Analytics`), GE Tech Mela 2025 Representative, `Pulse Point` (3+ hackathons).
- **Timeline & Education:**
  - Software Engineer, GE Healthcare (`08/2023 – Present`)
  - Software Intern, GE Healthcare (`02/2023 – 07/2023`)
  - M.Engg. Computer Science, BITS Pilani, Hyderabad (`2021 – 2023`, `8.7 CGPA`, TA in Cryptography & NLP, Student-Faculty Council)
  - B.Tech. Computer Science & Technology, SRM Institute of Science and Technology (`2016 – 2020`)

### Section 6: Direct Contact & Footer (`#contact`)
- **Headline:** `Open to AI Engineer, Forward-Deployed Engineer, Senior Full-Stack Developer, and Full-Stack Lead roles.`
- **Actions:** `Copy Email` (`aman.saxena2898@gmail.com`), `Send Email`, `Open Resume PDF`, `Resume Summary`, `GitHub (@aman2saxena)`, `GitHub (@amansaxna)`.
- **Footer Utility Row:** `3D Asset Licenses` · `Pause 3D Motion` · `Bengaluru, India`.
