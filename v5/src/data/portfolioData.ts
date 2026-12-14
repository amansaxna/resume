export interface ChapterMeta {
  id: string;
  num: string;
  shortTitle: string;
  navSubtitle: string;
  environment: 'milky-way' | 'asteroid-belt' | 'mecha-encounter' | 'spaceship-war' | 'alien-planets';
  environmentLabel: string;
  track?: 'track-a' | 'track-b';
  cameraPos: [number, number, number];
  lookAt: [number, number, number];
}

export interface TechNode {
  id: string;
  label: string;
  shortLabel: string;
  layer: 1 | 2 | 3 | 4 | 5;
  layerName: string;
  position: [number, number, number];
  color: string;
  concepts: string[];
  implementation: string;
  connectedTechIds: string[];
  projectIds: string[];
}

export type ProjectDomainCategory = 'ai' | 'platform' | 'clinical';

export interface ProjectCaseStudy {
  id: string;
  title: string;
  subtitle: string;
  context: string;
  period: string;
  categories: ProjectDomainCategory[];
  cardOutcome: string;
  repoUrl?: string;
  metrics: string[];
  summary: string;
  architecture: string[];
  outcomes: string[];
  technologies: string[];
}

export interface ModalitySpec {
  id: 'ultrasound' | 'pet-ct' | 'ct' | 'mr';
  code: string;
  name: string;
  shortName: string;
  modelFile: string;
  tagline: string;
  description: string;
  contributions: string[];
  technologies: string[];
  relatedProjectId: string;
  controlLabel: string;
  secondaryActionLabel: string;
  warningBadge?: string;
}

export interface TimelineBullet {
  lead: string;
  text: string;
}

export interface TimelineMilestone {
  period: string;
  role: string;
  org: string;
  highlights: TimelineBullet[];
  tags: string[];
}

export const CHAPTERS: ChapterMeta[] = [
  {
    id: 'galaxy',
    num: '01',
    shortTitle: 'Overview',
    navSubtitle: '3+ Yrs @ GE Healthcare · BITS Pilani · AI Patent',
    environment: 'milky-way',
    environmentLabel: '01 / 09 · Executive Overview',
    cameraPos: [-0.25, 0.38, 11.8],
    lookAt: [0.75, 0.08, 0],
  },
  {
    id: 'identity',
    num: '02',
    shortTitle: 'Profile & Scope',
    navSubtitle: 'Systems, Forward-Deployed & AI Engineering',
    environment: 'milky-way',
    environmentLabel: '02 / 09 · Engineering Scope',
    cameraPos: [-1.4, 0.8, -8],
    lookAt: [1.6, 0.2, -16],
  },
  {
    id: 'technology',
    num: '03',
    shortTitle: 'Skills & Architecture',
    navSubtitle: 'Java · C#/.NET · Python · Angular/SvelteKit · AI',
    environment: 'asteroid-belt',
    environmentLabel: '03 / 09 · Technical Architecture',
    track: 'track-a',
    cameraPos: [0.35, 0.35, -27.5],
    lookAt: [1.75, -0.15, -38],
  },
  {
    id: 'healthcare',
    num: '04',
    shortTitle: 'Healthcare 3D Lab',
    navSubtitle: 'Ultrasound · PET/CT · CT Security · MR Bore Lab',
    environment: 'mecha-encounter',
    environmentLabel: '04 / 09 · Clinical Imaging Systems',
    track: 'track-b',
    cameraPos: [-0.35, 1.92, -52.6],
    lookAt: [1.95, 0.92, -62],
  },
  {
    id: 'projects',
    num: '05',
    shortTitle: 'Selected Projects',
    navSubtitle: 'LUMOS IDP · 30+ Repo Ultrasound · 7-Layer Patent',
    environment: 'spaceship-war',
    environmentLabel: '05 / 09 · Flagship Systems & Case Studies',
    cameraPos: [0.8, 0.9, -80],
    lookAt: [-1.8, 0.3, -90],
  },
  {
    id: 'philosophy',
    num: '06',
    shortTitle: 'Engineering Principles',
    navSubtitle: 'Deterministic Guardrails · Golden Paths · Privacy',
    environment: 'spaceship-war',
    environmentLabel: '06 / 09 · Engineering Philosophy',
    cameraPos: [-0.9, 0.5, -104],
    lookAt: [1.5, 0.2, -114],
  },
  {
    id: 'timeline',
    num: '07',
    shortTitle: 'Experience & Education',
    navSubtitle: 'GE Healthcare (EEDP) · BITS Pilani (8.7 CGPA)',
    environment: 'alien-planets',
    environmentLabel: '07 / 09 · Experience & Education',
    cameraPos: [-0.4, 0.7, -128],
    lookAt: [-2.0, 0.3, -138],
  },
  {
    id: 'beyond',
    num: '08',
    shortTitle: 'Leadership & Awards',
    navSubtitle: 'Ultra Hack Awards · Tech Mela 2025 · BITS TA',
    environment: 'alien-planets',
    environmentLabel: '08 / 09 · Hackathons, Teaching & Craft',
    cameraPos: [-0.8, 0.6, -150],
    lookAt: [2.0, 0.2, -160],
  },
  {
    id: 'contact',
    num: '09',
    shortTitle: 'Contact & Resume',
    navSubtitle: 'aman.saxena2898@gmail.com · Printable PDF',
    environment: 'alien-planets',
    environmentLabel: '09 / 09 · Direct Contact & Resume PDF',
    cameraPos: [0.0, 0.4, -172],
    lookAt: [2.1, 0.1, -182],
  },
];

export const PROJECTS: ProjectCaseStudy[] = [
  {
    id: 'lumos-idp',
    title: 'LUMOS - Internal Developer Portal',
    subtitle: 'Self-Service Microservice Provisioning & DORA / SPACE Telemetry Hub',
    context: 'GE Healthcare (Co-Lead)',
    period: '2023 - Present',
    categories: ['platform'],
    cardOutcome: 'Cut microservice & CI/CD setup from weeks → minutes across 2 major releases and 3 engineering programs.',
    metrics: ['Weeks → Minutes Setup', '2 Major Releases', '3 Programs Onboarded', 'Ultra Hack Special Mention'],
    summary:
      'Co-led the architecture, development, and organizational rollout of GE Healthcare’s self-service Internal Developer Portal (LUMOS) from the ground up.',
    architecture: [
      'Microservice-based provisioning engine integrating GitLab APIs, Appwrite/Supabase backend services, and Flask/FastAPI orchestration.',
      'CookieCutter and GitLab CI/CD project scaffolding enforcing governed DevOps templates with OAuth, IDAM, and RBAC security.',
      'Executive engineering analytics aggregating data from GitLab, Rally, and delivery tooling into DORA & SPACE metric dashboards.',
    ],
    outcomes: [
      'Cut new software project setup and pipeline provisioning time from weeks down to minutes.',
      'Earned Special Mention at Ultra Hack Hackathon 2023 and represented LUMOS & DevOps practices at GE Tech Mela 2025.',
    ],
    technologies: ['Python', 'FastAPI', 'Flask', 'SvelteKit', 'Appwrite', 'GitLab CI/CD', 'CookieCutter', 'OAuth / RBAC', 'IDAM'],
  },
  {
    id: 'ultrasound-cloud',
    title: 'Ultrasound Device-to-Cloud Connectivity Platform',
    subtitle: 'Distributed Windows Services, COM APIs, PKI Lifecycle & 30+ Repo CI/CD Standardization',
    context: 'GE Healthcare',
    period: '08/2023 - Present',
    categories: ['clinical', 'platform', 'ai'],
    cardOutcome: 'Delivered distributed edge-to-cloud device services and standardized GitLab CI/CD & AI workflows across 30+ repos.',
    metrics: ['30+ Repos Standardized', 'Async Job File-Upload', 'Full Device PKI Lifecycle'],
    summary:
      'Engineered core Windows services, COM-based APIs, reusable libraries, event-driven integrations, and distributed state-machine orchestration powering secure ultrasound device-to-cloud connectivity.',
    architecture: [
      'Distributed state-machine orchestration governing registration, deregistration, entitlement, PKI certificate management, configuration, and cloud connectivity.',
      'Asynchronous job-based file-upload framework operating reliably across distributed Windows system services and clinical plugins.',
      'Standardized GitLab CI/CD pipelines, continuous testing integrations, observability, architecture governance, and AI-assisted workflows (GitHub Copilot, Codex, Kiro) across 30+ repositories for Dev, QA, and DevOps.',
    ],
    outcomes: [
      'Unified SDLC, release readiness, and automated testing across 30+ engineering repositories.',
      'Built centralized documentation and onboarding frameworks adopted across Development, QA, and DevOps teams.',
    ],
    technologies: ['C#', '.NET', 'C++', 'COM', 'Windows Services', 'REST APIs', 'PKI', 'GitLab CI/CD', 'Python'],
  },
  {
    id: 'guardrail-patent',
    title: 'Patented 7-Layer Medical Multi-Agent Guardrail Architecture',
    subtitle: 'Centralized Security & Deterministic Precision for Clinical Multi-Agent AI',
    context: 'Patented Architecture',
    period: 'Patent Holder',
    categories: ['ai', 'clinical'],
    cardOutcome: 'Patented a 7-layer centralized policy & verification pipeline eliminating scope drift in medical multi-agent AI.',
    metrics: ['7 Security Layers', 'Zero Scope Drift', 'Deterministic Output Precision'],
    summary:
      'Holds a patent on a seven-layer centralized security guardrail architecture engineered for medical multi-agent AI systems.',
    architecture: [
      'Centralized seven-layer verification and policy-enforcement pipeline governing inter-agent communication and clinical prompt boundaries.',
      'Prevents autonomous agent scope drift across multi-step medical reasoning chains.',
      'Enforces deterministic output precision suitable for safety-critical healthcare workflows.',
    ],
    outcomes: [
      'Secured patent recognition for medical multi-agent safety and deterministic orchestration.',
      'Establishes a reusable architectural blueprint for safety-critical enterprise multi-agent deployments.',
    ],
    technologies: ['Multi-Agent Guardrails', 'Centralized Policy Enforcement', 'Scope-Drift Prevention', 'Deterministic Medical AI'],
  },
  {
    id: 'pet-ct-migration',
    title: 'PET-CT Microservices Migration & Physics Console Tooling',
    subtitle: 'C++ to Java Microservices, Angular 17 DICOMweb Editor & Offline SLES Python Calibration',
    context: 'GE Healthcare',
    period: '08/2023 - Present',
    categories: ['clinical', 'platform'],
    cardOutcome: 'Migrated C++ imaging services to Java/Spring Boot, shipped a QIDO → WADO → STOW editor, and deployed offline SLES physics tooling.',
    metrics: ['QIDO → WADO → STOW', 'Offline .whl SLES Packaging', 'C++ → Java Migration'],
    summary:
      'Contributed to migrating a legacy C++ PET-CT imaging platform into modular Java microservices while shipping DICOMweb clinical metadata tooling and Linux service-console calibration packages.',
    architecture: [
      'DICOM metadata-editing microservice pairing an Angular 17 + Tailwind CSS UI with Spring Boot REST services orchestrating DICOMweb (QIDO → WADO → STOW) flows.',
      'Java microservices packaged via Maven/RPM for SUSE Linux Enterprise Server (SLES) imaging environments.',
      'Forward-deployed collaboration with the Physics team: productized an offline Python 3 detector-calibration and sinogram analysis tool using PyDicom, NumPy, Matplotlib, and h5py (.whl offline installers).',
    ],
    outcomes: [
      'Enabled automated calibration report and diagnostic image generation directly on offline SLES service consoles.',
      'Modernized clinical DICOMweb metadata editing with clean REST separation.',
    ],
    technologies: ['Java', 'Spring Boot', 'Angular 17', 'DICOMweb', 'Python 3', 'PyDicom / NumPy / h5py', 'Maven / RPM', 'Linux (SLES)'],
  },
  {
    id: 'ct-data-pulse',
    title: 'CT Cybersecurity, Clinical Data Lakehouse & Pulse Point',
    subtitle: 'On-Scanner Security Alerts, Azure/Databricks Analytics & Enterprise Hackathon Hub',
    context: 'GE Healthcare (EEDP)',
    period: '2023 - Present',
    categories: ['clinical', 'platform'],
    cardOutcome: 'Built local CT scanner cybersecurity alerts, Azure/Databricks clinical pipelines, and Pulse Point (3+ enterprise hackathons).',
    metrics: ['3+ Enterprise Hackathons', 'Ultra Hack 2nd Runner-Up', 'On-Scanner CT Alerts'],
    summary:
      'Delivered local cybersecurity intelligence on CT scanners, clinical data engineering across Azure and Databricks, and Pulse Point for enterprise-wide ideation.',
    architecture: [
      'Cybersecurity for CT: local device intelligence and security alerting running directly within CT scanner operational boundaries.',
      'Clinical Data Engineering: pipelines and analytics spanning Azure Cloud, Databricks, Azure DataLake, SQL, Tableau, Power BI, and Rhapsody/CloverLeaf interface engines.',
      'Pulse Point: React, Flask, MySQL, and Docker platform deployed on SLES 15, plus Harmonized UX Angular components and Jenkins + Cucumber BDD test-beds.',
    ],
    outcomes: [
      'Powered 3+ enterprise-wide hackathons on Pulse Point.',
      'Won 2nd Runner-Up at Ultra Hack Hackathon for Power BI Metadata Analytics and graduated from GE’s Edison Engineering Development Program (EEDP).',
    ],
    technologies: ['Azure Cloud', 'Databricks', 'Rhapsody / CloverLeaf', 'React', 'Flask', 'MySQL', 'Docker', 'SLES 15', 'Cucumber BDD'],
  },
  {
    id: 'local-first-builds',
    title: 'SpendZen, Edge Android LLM Hub & Agentic AI Tooling',
    subtitle: 'Zero-Internet-Permission Mobile Privacy, On-Device Small LLM Inference, RAG & MCP Systems',
    context: 'Independent Product & AI R&D',
    period: 'Active Builds',
    categories: ['ai', 'platform'],
    cardOutcome: 'Building zero-internet-permission Kotlin/Compose mobile software, an Android on-device small LLM hub, and RAG/eval/MCP tooling.',
    repoUrl: 'https://github.com/aman2saxena',
    metrics: ['0 Internet Permissions', 'On-Device Android LLM', '95% SVM ML Benchmark'],
    summary:
      'Building privacy-first local-first software on Android and spec-driven agentic AI tooling (RAG, eval harnesses, MCP servers), grounded in earlier prototypes in cryptography and medical ML.',
    architecture: [
      'SpendZen: native Kotlin + Jetpack Compose Android SMS expense tracker with zero internet permissions, Safe Daily Allowance, Leak Radar, home-screen widgets, and matte-obsidian mascot Nomi.',
      'Edge AI & Agentic Systems: building a centralized on-device small LLM inference hub on Android, Life Mirror (Obsidian Observer), agent pad, and RAG / eval-harness / MCP workflows.',
      'Foundational R&D Prototypes: threaded P2P Socket blockchain health-record exchange using secp256k1 wallet cryptography (Python, Flask, JS) and a Breast Cancer Detection classifier benchmarking SVM (95% accuracy), Naive Bayes, Decision Trees, and Random Forest.',
    ],
    outcomes: [
      'Enforces strict privacy-by-architecture with zero outbound network permissions in SpendZen.',
      'Achieved 95% classification accuracy with Support Vector Machine on Breast Cancer Detection.',
    ],
    technologies: ['Kotlin', 'Jetpack Compose', 'On-Device LLM', 'RAG & Eval Harnesses', 'MCP Servers', 'Python', 'secp256k1', 'SVM (ML)'],
  },
];

export const TECH_NODES: TechNode[] = [
  // Layer 1: Operating Systems & Environments
  {
    id: 'linux-sles',
    label: 'Linux (SUSE / SLES 15)',
    shortLabel: 'Linux · SLES 15',
    layer: 1,
    layerName: 'Layer 1 - OS & Runtime Environments',
    position: [-3.4, 1.8, 0],
    color: '#55d6d2',
    concepts: ['Offline .whl dependency resolution', 'RPM microservice deployment', 'SUSE CI/CD test-beds'],
    implementation: 'Packaged offline Python 3 calibration installers on SLES service consoles, hosted Pulse Point via Docker on SLES 15, and built SUSE release test-beds.',
    connectedTechIds: ['python', 'java-spring', 'docker-nginx', 'jenkins-gitlab'],
    projectIds: ['pet-ct-migration', 'ct-data-pulse'],
  },
  {
    id: 'windows-com',
    label: 'Windows Services & COM Runtime',
    shortLabel: 'Windows · COM',
    layer: 1,
    layerName: 'Layer 1 - OS & Runtime Environments',
    position: [-1.1, 2.0, 0.5],
    color: '#55d6d2',
    concepts: ['Distributed Windows services', 'COM inter-process APIs', 'Clinical plugin lifecycle'],
    implementation: 'Engineered core Windows services, COM APIs, and distributed async job-based file upload plugins for ultrasound systems.',
    connectedTechIds: ['csharp-dotnet', 'security-pki'],
    projectIds: ['ultrasound-cloud'],
  },
  {
    id: 'docker-nginx',
    label: 'Docker, Nginx & Android Edge Sandbox',
    shortLabel: 'Docker · Android Edge',
    layer: 1,
    layerName: 'Layer 1 - OS & Runtime Environments',
    position: [1.4, 1.85, -0.3],
    color: '#55d6d2',
    concepts: ['Containerized enterprise apps', 'Zero-permission mobile sandboxing', 'On-device LLM runtime'],
    implementation: 'Containerized React/Flask/MySQL workloads on SLES 15 and engineered zero-internet-permission native Android environments.',
    connectedTechIds: ['linux-sles', 'kotlin-compose', 'python'],
    projectIds: ['ct-data-pulse', 'local-first-builds'],
  },

  // Layer 2: Programming & Application Development
  {
    id: 'python',
    label: 'Python 3, FastAPI & Flask',
    shortLabel: 'Python 3 · FastAPI',
    layer: 2,
    layerName: 'Layer 2 - Languages & Full-Stack Dev',
    position: [-3.4, 0.75, -0.3],
    color: '#7c7aff',
    concepts: ['IDP provisioning microservices', 'Scientific & DICOM array computing', 'Agentic & ML pipelines'],
    implementation: 'Built LUMOS provisioning APIs (Flask/FastAPI), PET-CT detector calibration & sinogram tools (PyDicom, NumPy, Matplotlib, h5py), Pulse Point backend, and ML/crypto prototypes.',
    connectedTechIds: ['angular-svelte-react', 'appwrite-mysql', 'ai-agents', 'linux-sles'],
    projectIds: ['lumos-idp', 'pet-ct-migration', 'ct-data-pulse', 'local-first-builds'],
  },
  {
    id: 'java-spring',
    label: 'Java & Spring Boot Microservices',
    shortLabel: 'Java · Spring Boot',
    layer: 2,
    layerName: 'Layer 2 - Languages & Full-Stack Dev',
    position: [-1.6, 0.85, 0.4],
    color: '#7c7aff',
    concepts: ['Legacy C++ → Java migration', 'DICOMweb REST orchestration', 'Maven / RPM packaging'],
    implementation: 'Migrated legacy C++ PET-CT services to Java microservices and built Spring Boot REST backends orchestrating QIDO → WADO → STOW flows.',
    connectedTechIds: ['angular-svelte-react', 'linux-sles', 'dicom-scientific'],
    projectIds: ['pet-ct-migration'],
  },
  {
    id: 'csharp-dotnet',
    label: 'C# / .NET & Native C++',
    shortLabel: 'C# / .NET · C++',
    layer: 2,
    layerName: 'Layer 2 - Languages & Full-Stack Dev',
    position: [0.3, 0.75, 0.5],
    color: '#7c7aff',
    concepts: ['Distributed state-machine orchestration', 'Event-driven device services', 'High-reliability native modules'],
    implementation: 'Delivered ultrasound device lifecycle orchestration, COM APIs, reusable libraries, and async cloud upload frameworks.',
    connectedTechIds: ['windows-com', 'jenkins-gitlab', 'security-pki'],
    projectIds: ['ultrasound-cloud', 'pet-ct-migration'],
  },
  {
    id: 'angular-svelte-react',
    label: 'Angular 17, SvelteKit & React',
    shortLabel: 'Angular · SvelteKit · React',
    layer: 2,
    layerName: 'Layer 2 - Languages & Full-Stack Dev',
    position: [2.1, 0.8, -0.2],
    color: '#7c7aff',
    concepts: ['Clinical DICOMweb editors', 'Self-service developer portals', 'Harmonized UX component systems'],
    implementation: 'Built the PET-CT DICOM editor in Angular 17 + Tailwind CSS, LUMOS frontend in SvelteKit, Harmonized UX Angular components, and Pulse Point in React.',
    connectedTechIds: ['java-spring', 'python', 'appwrite-mysql'],
    projectIds: ['lumos-idp', 'pet-ct-migration', 'ct-data-pulse'],
  },
  {
    id: 'kotlin-compose',
    label: 'Kotlin, Jetpack Compose, Bash & PowerShell',
    shortLabel: 'Kotlin · Compose · Shell',
    layer: 2,
    layerName: 'Layer 2 - Languages & Full-Stack Dev',
    position: [3.6, 1.55, 0.3],
    color: '#7c7aff',
    concepts: ['Offline-first declarative mobile UI', 'Android home-screen widgets', 'Cross-OS build automation'],
    implementation: 'Built SpendZen with Jetpack Compose and automated Linux/Windows build & release workflows using Bash and PowerShell.',
    connectedTechIds: ['docker-nginx', 'ai-agents'],
    projectIds: ['local-first-builds', 'ultrasound-cloud'],
  },

  // Layer 3: Data & Storage
  {
    id: 'azure-databricks',
    label: 'Azure Cloud, Databricks & DataLake',
    shortLabel: 'Azure · Databricks',
    layer: 3,
    layerName: 'Layer 3 - Cloud, Data & Clinical Storage',
    position: [-2.6, -0.35, -0.3],
    color: '#6ee7b7',
    concepts: ['Clinical data lakehouse pipelines', 'Rhapsody & CloverLeaf engines', 'Tableau & Power BI analytics'],
    implementation: 'Engineered healthcare data pipelines across Azure Cloud, Databricks, Azure DataLake, SQL, Tableau, Power BI, and Rhapsody/CloverLeaf.',
    connectedTechIds: ['appwrite-mysql', 'python'],
    projectIds: ['ct-data-pulse'],
  },
  {
    id: 'appwrite-mysql',
    label: 'MySQL, MongoDB & Appwrite / Supabase',
    shortLabel: 'SQL · MongoDB · Appwrite',
    layer: 3,
    layerName: 'Layer 3 - Cloud, Data & Clinical Storage',
    position: [0.2, -0.3, 0.4],
    color: '#6ee7b7',
    concepts: ['IDP state & template registries', 'Relational & document persistence', 'DORA & SPACE telemetry'],
    implementation: 'Integrated Appwrite/Supabase and GitLab/Rally data aggregation in LUMOS and MySQL persistence in Pulse Point.',
    connectedTechIds: ['python', 'angular-svelte-react', 'jenkins-gitlab'],
    projectIds: ['lumos-idp', 'ct-data-pulse'],
  },
  {
    id: 'dicom-scientific',
    label: 'DICOMweb & Scientific Python (PyDicom / HDF5)',
    shortLabel: 'DICOMweb · NumPy · h5py',
    layer: 3,
    layerName: 'Layer 3 - Cloud, Data & Clinical Storage',
    position: [2.8, -0.35, -0.3],
    color: '#6ee7b7',
    concepts: ['QIDO → WADO → STOW workflows', 'HDF5 sinogram array computing', 'HL7 / clinical routing'],
    implementation: 'Processed DICOM metadata and PET-CT detector sinograms with PyDicom, NumPy, h5py, and Matplotlib alongside Spring Boot DICOMweb services.',
    connectedTechIds: ['java-spring', 'python'],
    projectIds: ['pet-ct-migration', 'ct-data-pulse'],
  },

  // Layer 4: Engineering Applications (DevEx, CI/CD, Security, AI)
  {
    id: 'jenkins-gitlab',
    label: 'GitLab CI/CD, Jenkins, CookieCutter & BDD',
    shortLabel: 'GitLab CI/CD · Jenkins',
    layer: 4,
    layerName: 'Layer 4 - DevEx, Security & Multi-Agent AI',
    position: [-2.8, -1.45, 0.3],
    color: '#f59e0b',
    concepts: ['30+ repo pipeline standardization', 'Automated project scaffolding', 'Cucumber BDD release gates'],
    implementation: 'Standardized GitLab CI/CD across 30+ ultrasound repos, automated CookieCutter scaffolding in LUMOS, and integrated Cucumber BDD into Jenkins.',
    connectedTechIds: ['csharp-dotnet', 'python', 'linux-sles'],
    projectIds: ['ultrasound-cloud', 'lumos-idp', 'ct-data-pulse'],
  },
  {
    id: 'security-pki',
    label: 'IDAM, OAuth/RBAC, PKI & CT Device Security',
    shortLabel: 'PKI · OAuth/RBAC · Security',
    layer: 4,
    layerName: 'Layer 4 - DevEx, Security & Multi-Agent AI',
    position: [0.0, -1.5, -0.3],
    color: '#f59e0b',
    concepts: ['Role-based IDP governance', 'Device PKI certificate lifecycle', 'On-scanner CT security alerts'],
    implementation: 'Implemented OAuth/IDAM/RBAC in LUMOS, PKI certificate management for ultrasound devices, local CT scanner security alerts, and secp256k1 wallets.',
    connectedTechIds: ['windows-com', 'python', 'ai-agents'],
    projectIds: ['lumos-idp', 'ultrasound-cloud', 'ct-data-pulse', 'local-first-builds'],
  },
  {
    id: 'ai-agents',
    label: '7-Layer AI Guardrails, RAG, Evals & MCP',
    shortLabel: 'AI Guardrails · RAG · MCP',
    layer: 4,
    layerName: 'Layer 4 - DevEx, Security & Multi-Agent AI',
    position: [2.8, -1.45, 0.3],
    color: '#f59e0b',
    concepts: ['Patented 7-layer multi-agent guardrails', 'RAG, eval harnesses & MCP servers', 'Org-wide Copilot / Codex adoption'],
    implementation: 'Patented a 7-layer medical multi-agent guardrail architecture, drove AI-assisted engineering (Copilot, Codex, Kiro) across 30+ repos, and builds MCP/RAG/on-device Android LLM systems.',
    connectedTechIds: ['python', 'kotlin-compose', 'security-pki'],
    projectIds: ['guardrail-patent', 'ultrasound-cloud', 'local-first-builds'],
  },

  // Layer 5: 3D Graph Outcome Anchors (kept in 3D constellation for visual end-to-end lineage)
  {
    id: 'proj-node-lumos',
    label: 'System: LUMOS IDP',
    shortLabel: 'LUMOS IDP',
    layer: 5,
    layerName: 'Layer 5 - Shipped Production Systems',
    position: [-2.8, -2.5, 0.0],
    color: '#fb7185',
    concepts: ['Weeks → Minutes onboarding', '2 releases, 3 programs', 'DORA & SPACE insights'],
    implementation: 'Self-service developer portal & automated GitLab/Appwrite/FastAPI provisioning engine.',
    connectedTechIds: ['python', 'angular-svelte-react', 'appwrite-mysql', 'jenkins-gitlab', 'security-pki'],
    projectIds: ['lumos-idp'],
  },
  {
    id: 'proj-node-imaging',
    label: 'System: Ultrasound, PET-CT & CT',
    shortLabel: 'Clinical Imaging',
    layer: 5,
    layerName: 'Layer 5 - Shipped Production Systems',
    position: [0.0, -2.55, 0.2],
    color: '#fb7185',
    concepts: ['Edge-to-cloud device lifecycle', 'DICOMweb & SLES calibration', 'On-scanner CT cybersecurity'],
    implementation: 'Production medical imaging platforms and clinical data systems at GE Healthcare.',
    connectedTechIds: ['windows-com', 'csharp-dotnet', 'java-spring', 'dicom-scientific', 'linux-sles', 'azure-databricks'],
    projectIds: ['ultrasound-cloud', 'pet-ct-migration', 'ct-data-pulse'],
  },
  {
    id: 'proj-node-ai',
    label: 'System: 7-Layer Patent & Edge AI',
    shortLabel: 'AI Patent & Edge',
    layer: 5,
    layerName: 'Layer 5 - Shipped Production Systems',
    position: [2.8, -2.5, -0.1],
    color: '#fb7185',
    concepts: ['Medical multi-agent guardrails', 'SpendZen zero-internet privacy', 'Android on-device LLM hub'],
    implementation: 'Patented safety architecture and active local-first mobile & agentic builds.',
    connectedTechIds: ['ai-agents', 'kotlin-compose', 'docker-nginx', 'security-pki'],
    projectIds: ['guardrail-patent', 'local-first-builds'],
  },
];

// Ordered by Aman's strongest production engineering ownership: Ultrasound -> PET/CT -> CT -> MR
export const MODALITIES: ModalitySpec[] = [
  {
    id: 'ultrasound',
    code: 'MODALITY 01 // ULTRASOUND (PRIMARY OWNERSHIP)',
    name: 'Clinical Ultrasound & Edge-to-Cloud Platform',
    shortName: 'Ultrasound',
    modelFile: './models/ultrasound_cart.glb',
    tagline: 'Distributed Windows/COM Services, PKI Lifecycle & 30+ Repo CI/CD Standardization',
    description:
      'Wheeled diagnostic ultrasound console with articulated display, ergonomic trackball deck, highlightable convex probe, pulsed acoustic wavefronts, and live PKI device-to-cloud telemetry uplink.',
    contributions: [
      'Engineered core Windows services, COM-based & public APIs, reusable C#/C++ libraries, and distributed state-machine orchestration.',
      'Owned end-to-end device lifecycle: registration, deregistration, entitlement, PKI certificate rotation, configuration, and async job-based cloud uploads.',
      'Standardized GitLab CI/CD, observability, onboarding docs, and AI-assisted workflows (Copilot, Codex, Kiro) across 30+ repositories.',
    ],
    technologies: ['C#', '.NET', 'C++', 'COM', 'Windows Services', 'PKI Certificates', 'GitLab CI/CD (30+ Repos)', 'Python'],
    relatedProjectId: 'ultrasound-cloud',
    controlLabel: 'Acoustic & Cloud Telemetry Gain',
    secondaryActionLabel: 'Toggle Probe & Cloud Uplink',
  },
  {
    id: 'pet-ct',
    code: 'MODALITY 02 // PET/CT MICROSERVICES & PHYSICS',
    name: 'Positron Emission Tomography / CT (PET/CT)',
    shortName: 'PET/CT',
    modelFile: './models/pet_ct_scanner.glb',
    tagline: 'C++ → Java/Spring Boot Migration, Angular 17 DICOMweb & Offline SLES Sinogram Tooling',
    description:
      'Tandem dual-bore PET/CT assembly whose 24-module scintillation crystal ring expands into an interactive 3D coincidence & sinogram reconstruction lattice.',
    contributions: [
      'Migrated legacy C++ PET-CT services into modular Java & Spring Boot microservices packaged via Maven/RPM for SLES Linux.',
      'Built an Angular 17 + Tailwind CSS + Spring Boot DICOMweb metadata editor orchestrating QIDO → WADO → STOW clinical workflows.',
      'Partnered directly with Physics to productize an offline Python 3 detector-calibration & sinogram report generator (.whl on SLES consoles).',
    ],
    technologies: ['Java', 'Spring Boot', 'Angular 17', 'DICOMweb (QIDO/WADO/STOW)', 'Python 3', 'PyDicom / NumPy / h5py', 'Linux (SLES)'],
    relatedProjectId: 'pet-ct-migration',
    controlLabel: 'Detector → Sinogram Morph',
    secondaryActionLabel: 'Toggle Coincidence LOR Vectors',
  },
  {
    id: 'ct',
    code: 'MODALITY 03 // CT DEVICE CYBERSECURITY',
    name: 'Computed Tomography (CT)',
    shortName: 'CT',
    modelFile: './models/ct_scanner.glb',
    tagline: 'On-Scanner Local Device Intelligence, Real-Time Security Alerting & SUSE Test-Beds',
    description:
      'High-speed rotational CT gantry featuring an internal X-ray tube & opposed detector arc, patient cradle, and controlled clinical security boundary.',
    contributions: [
      'Delivered Cybersecurity for CT capabilities at GE Healthcare: local device intelligence and real-time security alerts directly on CT scanners.',
      'Engineered monitoring to operate deterministically within on-scanner runtime and hospital network isolation constraints.',
      'Paired with Harmonized UX Angular optimizations and dedicated SUSE Linux CI/CD test-bed environments.',
    ],
    technologies: ['CT Cybersecurity', 'On-Scanner Alerting', 'Linux (SUSE / SLES)', 'C++', 'Python', 'Jenkins / BDD'],
    relatedProjectId: 'ct-data-pulse',
    controlLabel: 'Gantry Rotor RPM',
    secondaryActionLabel: 'Highlight Perimeter Sign',
    warningBadge: 'CONTROLLED RADIATION & ON-SCANNER CYBERSECURITY BOUNDARY ACTIVE',
  },
  {
    id: 'mr',
    code: 'MODALITY 04 // MR & CLINICAL DATA (3D BORE LAB)',
    name: 'Magnetic Resonance Imaging (MR)',
    shortName: 'MR',
    modelFile: './models/mri_scanner.glb',
    tagline: 'Multi-Modality Clinical Data Pipelines (DICOM / Rhapsody / Databricks) & Interactive 3D Bore Lab',
    description:
      'Interactive superconducting 3D MRI installation with clamshell cryostat cutaway, internal NbTi coils, motorized patient table, and multi-slice RF scan simulation.',
    contributions: [
      'Completed GE Healthcare Edison Engineering Development Program (EEDP) rotations across multi-modality imaging and clinical data platforms.',
      'Integrated hospital imaging & clinical data streams via DICOM, Rhapsody & CloverLeaf interface engines into Azure DataLake and Databricks.',
      'Open the Full-Stage 3D Lab to peel open the cryostat coils, drag the patient table in 3D, and trigger an illustrative volumetric RF slice sweep.',
    ],
    technologies: ['DICOM', 'Rhapsody & CloverLeaf', 'Azure DataLake', 'Databricks', 'SQL', 'Python'],
    relatedProjectId: 'ct-data-pulse',
    controlLabel: 'Motorized Patient Table Travel',
    secondaryActionLabel: 'Toggle B0 Flux Field',
  },
];

export const TIMELINE: TimelineMilestone[] = [
  {
    period: '08/2023 - Present · 3+ Yrs Total @ GE',
    role: 'Software Engineer & EEDP Graduate / Specialist',
    org: 'GE Healthcare · Bengaluru, India',
    highlights: [
      {
        lead: 'Ultrasound Edge-to-Cloud (30+ Repos):',
        text: 'Engineered Windows/COM/.NET/C++ device services, distributed state machines, PKI lifecycle, async cloud uploads, and standardized GitLab CI/CD & AI workflows across 30+ repositories.',
      },
      {
        lead: 'LUMOS Internal Developer Portal (Co-Lead):',
        text: 'Co-led architecture and rollout across 2 major releases and 3 programs (weeks → minutes setup, DORA & SPACE dashboards; Ultra Hack 2023 Special Mention; GE Tech Mela 2025).',
      },
      {
        lead: 'PET-CT Microservices & Physics Tooling:',
        text: 'Migrated C++ modules to Java/Spring Boot, built an Angular 17 DICOMweb (QIDO → WADO → STOW) editor, and shipped offline SLES Python 3 sinogram calibration packages with Physics.',
      },
      {
        lead: 'Patented Multi-Agent AI Guardrails:',
        text: 'Patented a seven-layer centralized security guardrail architecture preventing scope drift in medical multi-agent AI systems.',
      },
      {
        lead: 'CT Security, Clinical Lakehouse & Pulse Point:',
        text: 'Delivered on-scanner CT security alerts, Azure/Databricks/Rhapsody/CloverLeaf clinical data pipelines, and Pulse Point (powering 3+ enterprise hackathons).',
      },
    ],
    tags: ['C# / .NET / C++', 'Java / Spring Boot', 'Python / FastAPI', 'Angular / SvelteKit', '7-Layer AI Patent'],
  },
  {
    period: '02/2023 - 07/2023',
    role: 'Software Intern',
    org: 'GE Healthcare · Bengaluru, India',
    highlights: [
      {
        lead: 'Performance & SUSE Test-Beds:',
        text: 'Conducted product performance benchmarking and established dedicated SUSE Linux release test environments.',
      },
      {
        lead: 'Frontend & BDD Automation:',
        text: 'Built responsive Angular UI components and resolved defects within a Jenkins CI/CD pipeline integrated with Cucumber BDD.',
      },
    ],
    tags: ['Angular', 'SUSE Linux', 'Jenkins CI/CD', 'Cucumber BDD', 'Docker'],
  },
  {
    period: '2021 - 2023',
    role: 'Master of Engineering (M.Engg.), Computer Science',
    org: 'BITS Pilani, Hyderabad · CGPA: 8.7 / 10',
    highlights: [
      {
        lead: 'Teaching Assistantships:',
        text: 'Served as Teaching Assistant across Cryptography, Natural Language Processing (NLP), and Advanced Computer Networks; Student-Faculty Council volunteer.',
      },
    ],
    tags: ['CGPA 8.7', 'TA: Cryptography', 'TA: NLP', 'TA: Adv. Networks'],
  },
  {
    period: '2016 - 2020',
    role: 'Bachelor of Technology (B.Tech.), Computer Science & Technology',
    org: 'SRM Institute of Science and Technology',
    highlights: [
      {
        lead: 'CS Foundations:',
        text: 'Data Structures & Algorithms, Operating Systems, Computer Networks, Database Management Systems, and Cryptography.',
      },
    ],
    tags: ['Algorithms', 'Operating Systems', 'Computer Networks', 'Cryptography'],
  },
];
