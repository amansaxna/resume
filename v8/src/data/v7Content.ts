import type { ModalityId } from '../experience/HealthcareImagingTrack';

export interface ShowcaseItem {
  id: string;
  kicker: string;
  title: string;
  meta: string;
  platform: string;
  line: string;
  whyCreated?: string;
  stat: string;
  statSub: string;
  tags: string[];
  modality?: ModalityId;
  brief: string;
  approach: string;
  tradeoff: string;
  details: string;
  kpis: [string, string][];
  img?: string;
  extUrl?: string;
  extLabel?: string;
  liveUrl?: string;
  liveLabel?: string;
}

export const WORK_EXPERIENCE_ITEMS: ShowcaseItem[] = [
  {
    id: 'ultrasound',
    kicker: 'GE Healthcare · Edge-to-Cloud',
    title: 'Ultrasound Cloud Platform',
    meta: 'Software Engineer · 08/2023 – Present',
    platform: 'Windows Services · COM · Cloud',
    line: 'Core Windows services, COM APIs, and distributed state-machine orchestration powering ultrasound lifecycle and async uploads across 30+ repos.',
    stat: '30+ Repos',
    statSub: 'Standardized on unified GitLab CI/CD pipelines, continuous testing, and centralized developer enablement.',
    tags: ['C++', 'C#', '.NET', 'COM', 'REST APIs', 'GitLab CI/CD', 'Python', 'GenAI'],
    modality: 'ultrasound',
    brief: 'Distributed Windows-based ultrasound systems needed reliable device-to-cloud lifecycle management across registration, entitlement, certificate management, and file uploads—while teams worked across 30+ repositories with inconsistent CI/CD.',
    approach: 'I delivered core services, COM-based APIs, event-driven integrations, and an asynchronous job-based file-upload framework across distributed Windows services and plugins. In parallel, I standardized GitLab CI/CD pipelines, continuous testing, and centralized documentation across 30+ repositories.',
    tradeoff: 'Standardizing CI/CD and architecture governance across 30+ repos slowed individual merges early on, which was worth it once Development, QA, and DevOps shared one predictable release pipeline.',
    details: 'Drove platform reliability and engineering velocity through observability improvements, public API development, onboarding frameworks, and AI-assisted engineering practices adopted across Development, QA, and DevOps teams.',
    kpis: [
      ['30+', 'Repositories standardized on GitLab CI/CD'],
      ['Async', 'Job-based distributed file-upload framework'],
      ['3 Teams', 'Dev, QA & DevOps adopting AI-assisted workflows'],
    ],
  },
  {
    id: 'petct',
    kicker: 'GE Healthcare · Medical Imaging',
    title: 'PET-CT Migration & Calibration',
    meta: 'Software Engineer · Microservices & Python',
    platform: 'Linux (SLES) · Java Microservices · Service Consoles',
    line: 'Migrated legacy C++ PET-CT imaging modules into Java Spring Boot microservices, an Angular 17 DICOMweb editor, and offline Python 3 SLES tooling.',
    stat: 'QIDO→WADO→STOW',
    statSub: 'End-to-end DICOMweb metadata editing backed by Spring Boot REST services and Angular 17.',
    tags: ['Java', 'Spring Boot', 'Angular 17', 'Tailwind CSS', 'Python', 'Linux', 'Microservices'],
    modality: 'pet-ct',
    brief: 'A legacy C++ PET-CT imaging stack made feature iteration slow, and Physics teams needed their Python 3 detector-calibration tool packaged reliably onto air-gapped SLES service consoles.',
    approach: 'I contributed to migrating C++ services into a Java microservices architecture, built a DICOM metadata-editing microservice (Angular 17 + Tailwind CSS + Spring Boot REST), and packaged offline .whl installers for Python 3 detector-calibration and sinogram reporting.',
    tradeoff: 'Packaging offline .whl dependency trees for SLES consoles required strict runtime pinning up front, avoiding broken installs in clinical service environments.',
    details: 'Collaborated directly with the Physics team to automate detector calibration report and image generation using PyDicom, NumPy, Matplotlib, and h5py.',
    kpis: [
      ['C++ → Java', 'Legacy imaging stack modernized to microservices'],
      ['DICOMweb', 'QIDO → WADO → STOW metadata microservice'],
      ['.whl', 'Offline SLES Python 3 calibration installers'],
    ],
  },
  {
    id: 'ct-ux',
    kicker: 'GE Healthcare · CT Security & Clinical UX',
    title: 'CT Security, Harmonized UX & Data',
    meta: 'Software Engineer & Intern · 02/2023 – Present',
    platform: 'CT Scanners · SLES 15 · Azure & Databricks',
    line: 'Local device intelligence and alerting on CT scanners, responsive Angular clinical UIs, SUSE CI/CD test-beds, and clinical data analytics.',
    stat: 'CT + SLES',
    statSub: 'Local device security intelligence, performance benchmarking, and Jenkins + Cucumber BDD test-beds.',
    tags: ['Angular', 'Linux', 'Docker', 'Jenkins', 'BDD', 'Azure Cloud', 'Databricks', 'SQL'],
    modality: 'ct',
    brief: 'Clinical imaging consoles required local security alerting on CT scanners, smoother Angular UI responsiveness, and dedicated SUSE Linux test-beds for CI/CD release verification.',
    approach: 'I built local device intelligence alerts on CT scanners, resolved frontend defects and built responsive Angular components, established a dedicated SUSE test-bed for Jenkins/Cucumber BDD pipelines, and built clinical analytics across Azure Cloud and Databricks.',
    tradeoff: 'Maintaining dedicated SLES test-bed environments took extra infra setup, but caught performance regressions and UI defects before release cuts.',
    details: 'Completed EEDP rotational assignments across imaging and clinical-data platforms, including exposure to Rhapsody and CloverLeaf healthcare interface engines.',
    kpis: [
      ['CT Alerts', 'Local device security intelligence on scanners'],
      ['SLES Test-Bed', 'Dedicated SUSE environment for CI/CD & BDD'],
      ['EEDP', 'Rotations across imaging & clinical-data platforms'],
    ],
  },
  {
    id: 'lumos',
    kicker: 'GE Healthcare · Developer Enablement',
    title: 'LUMOS Developer Portal',
    meta: 'Co-Lead · Ultra Hack Special Mention',
    platform: 'Web · GitLab APIs · Appwrite · IDAM',
    line: 'Self-service internal developer portal with OAuth/RBAC, CookieCutter scaffolding, and DORA & SPACE executive dashboards.',
    stat: 'Weeks → Min',
    statSub: 'Cut new project setup time from weeks to minutes across 2 major releases and 3 onboarded programs.',
    tags: ['Python', 'Flask', 'FastAPI', 'SvelteKit', 'JavaScript', 'Appwrite', 'GitLab CI/CD'],
    modality: 'mr',
    brief: 'Spinning up a compliant service repo and CI/CD pipeline took weeks of manual tickets. Engineering leadership also lacked a unified view of delivery velocity across GitLab and Rally.',
    approach: 'I co-led the portal from the ground up across 2 major version releases: a microservice architecture integrating GitLab APIs, Appwrite, and Flask/FastAPI with CookieCutter templates, OAuth/RBAC security, and DORA & SPACE metric dashboards.',
    tradeoff: 'Building reusable CookieCutter + GitLab provisioning templates took longer than scripting one-off repos, but it cut onboarding for 3 programs from weeks to minutes.',
    details: 'Represented the internal developer hub and DevOps practices at GE Tech Mela 2025 after earning Special Mention at Ultra Hack Hackathon 2023.',
    kpis: [
      ['Weeks → Min', 'New project setup & provisioning time'],
      ['2 Releases', 'Major versions shipped with 3 programs onboarded'],
      ['2025', 'Showcased at GE Tech Mela'],
    ],
  },
];

export interface AwardItem {
  badge: string;
  title: string;
  detail: string;
}

export const AWARDS_ITEMS: AwardItem[] = [
  {
    badge: 'Special Mention',
    title: 'Internal Developer Portal (LUMOS) · Ultra Hack',
    detail: 'Recognized for innovation and engineering impact in cutting project onboarding from weeks to minutes.',
  },
  {
    badge: '2nd Runner-Up',
    title: 'Power BI Metadata Analytics · Ultra Hack',
    detail: 'Awarded at GE Healthcare’s Ultra Hack Hackathon for metadata analytics.',
  },
  {
    badge: 'GE Tech Mela 2025',
    title: 'Developer Hub & DevOps Representative',
    detail: 'Represented the internal developer hub (LUMOS) and standardized DevOps practices at GE Tech Mela 2025.',
  },
  {
    badge: '3+ Hackathons',
    title: 'Pulse Point Ideation & Hackathon Platform',
    detail: 'Led a cross-functional team to design, deploy, and scale an internal React + Flask + MySQL + Docker platform on SLES 15.',
  },
  {
    badge: 'EEDP Graduate',
    title: 'Edison Engineering Development Program',
    detail: 'Graduated from GE’s flagship technical leadership program across imaging and clinical-data platforms.',
  },
];

export const PART_TIME_PROJECTS: ShowcaseItem[] = [
  {
    id: 'spendzen',
    kicker: 'Part-Time · Android Local-First',
    title: 'SpendZen',
    meta: 'amansaxna/expenditureApp · Kotlin 2.2+ · Jetpack Compose',
    platform: 'Android API 35+ · Zero Network Telemetry',
    whyCreated: 'Most expense trackers demand cloud logins and upload sensitive bank SMS data. I wanted automated UPI & bank SMS tracking that never leaves the phone.',
    line: 'Local-first Android SMS & UPI expense tracker with BigDecimal double-entry accounting, Safe Daily Allowance, Leak Radar, and zero internet permissions.',
    stat: '0 Network',
    statSub: 'Zero internet permissions granted—bank SMS & UPI parsing runs 100% on-device.',
    tags: ['Kotlin', 'Jetpack Compose', 'Android'],
    brief: 'Tracking everyday UPI and bank expenses manually falls apart after a week, while third-party apps require cloud accounts and network access to read financial messages.',
    approach: 'I engineered SpendZen in Kotlin 2.2+ and Jetpack Compose Material 3 (Android API 35+) with zero internet permissions, BigDecimal double-entry precision, Safe Daily Allowance tracking, Leak Radar micro-spend detection, and home-screen widgets.',
    tradeoff: 'Dropping internet permissions rules out multi-device cloud sync, which is the exact architectural guarantee that keeps financial SMS data strictly local.',
    details: 'Published an interactive keynote pitch deck on GitHub Pages alongside the native Kotlin codebase.',
    kpis: [
      ['0 Bytes', 'Outbound network telemetry (zero internet permission)'],
      ['BigDecimal', 'Double-entry accounting precision'],
      ['API 35+', 'Native Kotlin 2.2+ & Jetpack Compose Material 3'],
    ],
    extUrl: 'https://github.com/amansaxna/expenditureApp',
    extLabel: 'GitHub Repo ↗',
    liveUrl: 'https://amansaxna.github.io/expenditureApp/',
    liveLabel: 'Live Deck ↗',
  },
  {
    id: 'agentpet',
    kicker: 'Part-Time · Desktop AI Companion',
    title: 'AgentPet (Customized)',
    meta: 'amansaxna/agentPet · Swift 6 & Rust / Tauri 2',
    platform: 'macOS 13+ (SwiftUI) · Windows 10/11 (Tauri 2)',
    whyCreated: 'Long-running AI coding agents leave you constantly checking terminal tabs. I customized AgentPet so agents give ambient visual and spoken status updates while I stay focused.',
    line: 'Ambient multi-agent desktop companion for macOS and Windows that reacts to AI coding agents and speaks with local Kokoro-82M neural TTS.',
    stat: 'macOS + Win',
    statSub: 'Dual-engine desktop architecture: Swift 6 / SwiftUI on macOS and Rust + Tauri 2 on Windows.',
    tags: ['Swift', 'Rust', 'Tauri', 'TypeScript'],
    brief: 'Running multiple autonomous coding agents in parallel creates context-switching fatigue when you have to poll terminals to know which agent finished or got blocked.',
    approach: 'Extended the dual-platform engine (Swift 6 / SwiftUI on macOS, Rust / Tauri 2 on Windows) with a Multi-Agent IPC Protocol, local Kokoro-82M (INT8) neural TTS, and optional cloud voices (Gemini, ChatGPT, ElevenLabs).',
    tradeoff: 'Maintaining native SwiftUI alongside Rust/Tauri 2 doubles platform surface area, but delivers native OS ergonomics and low overhead on both macOS and Windows.',
    details: 'Supports hook-based integration so coding agents trigger desktop reactions and spoken summaries without interrupting editor focus.',
    kpis: [
      ['2 Engines', 'Swift 6 (macOS) + Rust / Tauri 2 (Windows)'],
      ['Kokoro-82M', 'Local INT8 neural TTS + cloud voice options'],
      ['IPC Hooks', 'Real-time multi-agent status protocol'],
    ],
    extUrl: 'https://github.com/amansaxna/agentPet',
    extLabel: 'GitHub Repo ↗',
  },
  {
    id: 'logviewer',
    kicker: 'Part-Time · Developer Tooling',
    title: 'LogViewer',
    meta: 'amansaxna/LogViewer · TypeScript · React · VS Code',
    platform: 'Standalone Web App · Native VS Code Extension',
    whyCreated: 'Opening 100,000+ line service logs in standard editors freezes the UI and hides microsecond latency spikes. I built LogViewer for instant local root-cause triage.',
    line: '60 FPS virtualized local log inspector (100,000+ lines) and native VS Code extension with [FileName.ext::LineNumber] jump-to-source navigation.',
    stat: '100k+ Lines',
    statSub: '60 FPS scrolling via @tanstack/react-virtual rendering only 40–80 physical DOM nodes.',
    tags: ['TypeScript', 'React'],
    brief: 'Debugging distributed Windows/Linux service logs requires correlating timestamps, PIDs, TIDs, and source lines across massive files—without uploading proprietary logs to cloud tools.',
    approach: 'I built a dual-target inspector (air-gapped Express + Vite React web app and native VS Code Custom Editor) using @tanstack/react-virtual, zero-schema heuristic parsing across 11 severity levels, and [FileName.ext::LineNumber] jump-to-source links.',
    tradeoff: 'Zero-schema heuristic parsing handles raw, JSON, and XML logs with zero setup, trading strict schema validation for instant root-cause triage.',
    details: 'Extracts ISO timestamps, PIDs, TIDs, correlation IDs, and microsecond delta latencies while merging multi-source log streams.',
    img: 'https://raw.githubusercontent.com/amansaxna/LogViewer/main/public/Viewer.png',
    kpis: [
      ['60 FPS', 'Virtualized across 100,000+ log lines'],
      ['11 Levels', 'Zero-schema severity, PID, TID & delta parsing'],
      ['VS Code', 'Native jump-to-source side-by-side editor split'],
    ],
    extUrl: 'https://github.com/amansaxna/LogViewer',
    extLabel: 'GitHub Repo ↗',
  },
  {
    id: 'blockchain-ml',
    kicker: 'Academic & R&D Prototypes',
    title: 'Health Exchange & Cancer ML',
    meta: 'BITS Pilani / SRM · Cryptography & Classical ML',
    platform: 'P2P Sockets · Flask · Scikit-Learn',
    whyCreated: 'Built to explore patient-controlled decentralized health record exchange and benchmark classical ML classifiers on diagnostic accuracy.',
    line: 'Threaded P2P Socket blockchain prototype with secp256k1 wallet cryptography, plus a Breast Cancer Detection classifier reaching 95% accuracy with SVM.',
    stat: '95% SVM',
    statSub: 'Benchmarked SVM (95%), Gaussian Naive Bayes, Decision Trees, and Random Forest.',
    tags: ['Python', 'Flask', 'JavaScript'],
    brief: 'Conventional healthcare exchange models suffer from low transparency and lack of patient control, while diagnostic ML baselines require disciplined model comparison.',
    approach: 'Implemented a concurrent multi-threaded P2P Socket server with secp256k1 public-key wallet verification (Python, Flask, JS) and benchmarked four supervised ML models for Breast Cancer Detection.',
    tradeoff: 'Built custom P2P sockets and classical ML pipelines from scratch rather than heavy frameworks to keep cryptographic and statistical behavior transparent.',
    details: 'Grounded alongside graduate Teaching Assistantships in Cryptography and Natural Language Processing at BITS Pilani, Hyderabad.',
    kpis: [
      ['secp256k1', 'Elliptic-curve wallet verification on P2P sockets'],
      ['95%', 'Highest Breast Cancer Detection accuracy (SVM)'],
      ['4 Models', 'SVM, Naive Bayes, Decision Trees & Random Forest'],
    ],
  },
];

export const TECH_LAYERS = [
  {
    name: '01 · OS & Environments',
    badge: 'SLES 15 · Windows',
    desc: 'Production medical consoles running SUSE Linux Enterprise Server (SLES 15) and Windows COM service hosts, containerized with Docker and Nginx.',
    appliedIn: ['Ultrasound Windows Services', 'PET-CT SLES 15 Consoles', 'Pulse Point Docker'],
    tags: ['Linux', 'Windows', 'Docker', 'Nginx'],
  },
  {
    name: '02 · Languages & Application',
    badge: 'Java · C# · Python · TS',
    desc: 'Microservices in Java Spring Boot and Python FastAPI/Flask, Windows services in C++ / C# .NET, and frontends in Angular 17, SvelteKit, React, Kotlin, Swift, and Rust.',
    appliedIn: ['PET-CT Spring Boot & Angular 17', 'LUMOS SvelteKit & FastAPI', 'SpendZen & AgentPet'],
    tags: ['Java', 'Python', 'C++', 'C#', '.NET', 'Spring Boot', 'Angular', 'SvelteKit', 'React', 'Kotlin', 'TypeScript', 'Swift', 'Rust'],
  },
  {
    name: '03 · Data & Storage',
    badge: 'SQL · Mongo · Databricks',
    desc: 'Relational and document persistence with MySQL and MongoDB, paired with clinical analytics pipelines in Azure Cloud, Databricks, and Power BI.',
    appliedIn: ['Clinical Data Lakehouse', 'Pulse Point MySQL', 'Power BI Metadata Analytics'],
    tags: ['MySQL', 'MongoDB', 'Databricks', 'Azure Cloud', 'SQL'],
  },
  {
    name: '04 · DevOps & CI/CD',
    badge: '30+ Repos',
    desc: 'Standardized GitLab CI/CD pipelines, Jenkins + Cucumber BDD test automation, CookieCutter scaffolding, and offline .whl / RPM packaging.',
    appliedIn: ['30+ Ultrasound Repositories', 'LUMOS Auto-Provisioning', 'Offline .whl & RPM Releases'],
    tags: ['GitLab CI/CD', 'Jenkins', 'Git', 'BDD', 'Bash'],
  },
  {
    name: '05 · AI & Agentic Workflows',
    badge: 'MCP · RAG · Local',
    desc: 'DORA/SPACE telemetry, on-device Android LLM & Kokoro-82M inference, RAG & eval harnesses, MCP servers, and Copilot/Codex/Kiro workflows.',
    appliedIn: ['Org-Wide Copilot & Codex Adoption', 'AgentPet Kokoro-82M TTS', 'Local-First Android LLM Hub'],
    tags: ['GitHub Copilot', 'GenAI', 'Codex', 'Kiro'],
  },
];
