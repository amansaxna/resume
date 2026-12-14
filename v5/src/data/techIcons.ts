import * as THREE from 'three/webgpu';

export interface TechIconSpec {
  shortBadge: string;
  /** Inner SVG elements inside a 64x64 viewBox */
  svgBody: string;
}

export const TECH_ICON_SPECS: Record<string, TechIconSpec> = {
  // Layer 1: OS & Environments
  'linux-sles': {
    shortBadge: 'LINUX · SLES',
    svgBody: `
      <rect x="7" y="10" width="50" height="40" rx="8" fill="#0d1f18" stroke="#22c55e" stroke-width="3"/>
      <path d="M17 24 L26 30 L17 36" fill="none" stroke="#4ade80" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>
      <line x1="30" y1="36" x2="43" y2="36" stroke="#55d6d2" stroke-width="3.6" stroke-linecap="round"/>
      <circle cx="48" cy="18" r="3" fill="#22c55e"/>
    `,
  },
  'windows-com': {
    shortBadge: 'WINDOWS · COM',
    svgBody: `
      <path d="M10 15 L29 12.2 V30 H10 Z" fill="#38bdf8"/>
      <path d="M33 11.6 L54 8.5 V30 H33 Z" fill="#0ea5e9"/>
      <path d="M10 34 H29 V51.8 L10 49 Z" fill="#0284c7"/>
      <path d="M33 34 H54 V55.5 L33 52.4 Z" fill="#38bdf8"/>
    `,
  },
  'docker-nginx': {
    shortBadge: 'DOCKER · EDGE',
    svgBody: `
      <rect x="15" y="21" width="7" height="7" rx="1.2" fill="#38bdf8"/>
      <rect x="24" y="21" width="7" height="7" rx="1.2" fill="#2496ed"/>
      <rect x="33" y="21" width="7" height="7" rx="1.2" fill="#38bdf8"/>
      <rect x="24" y="12" width="7" height="7" rx="1.2" fill="#7ef3ef"/>
      <rect x="33" y="12" width="7" height="7" rx="1.2" fill="#2496ed"/>
      <path d="M8 31 H46 C48 26 53 25 57 27 C55 31 53 33 49 34 C47 45 37 51 24 51 C14 51 8 44 8 31 Z" fill="#2496ed"/>
      <circle cx="18" cy="39" r="2.2" fill="#f8fafc"/>
    `,
  },

  // Layer 2: Programming Languages & Application Development
  'java-spring': {
    shortBadge: 'JAVA · SPRING',
    svgBody: `
      <path d="M27 9 C22 15 33 18 26 24" fill="none" stroke="#f89820" stroke-width="3.2" stroke-linecap="round"/>
      <path d="M36 11 C32 16 41 19 35 25" fill="none" stroke="#ef4444" stroke-width="3" stroke-linecap="round"/>
      <path d="M16 29 H42 V39 C42 45 36 49 29 49 C22 49 16 45 16 39 Z" fill="#5382a1"/>
      <path d="M42 31 H47 C50 31 51 34 51 36 C51 39 49 41 46 41 H42" fill="none" stroke="#5382a1" stroke-width="3.2" stroke-linecap="round"/>
      <ellipse cx="29" cy="53" rx="17" ry="3.2" fill="#38bdf8"/>
      <path d="M44 45 C52 44 56 38 56 31 C50 31 44 36 44 45 Z" fill="#6db33f"/>
    `,
  },
  python: {
    shortBadge: 'PYTHON 3',
    svgBody: `
      <path d="M31.5 8 C21 8 22 12.5 22 12.5 V18 H32 V20 H16 C16 20 9 19.2 9 30 C9 40.8 15.2 40.4 15.2 40.4 H19 V34.8 C19 34.8 18.8 28.5 25.2 28.5 H36.5 C36.5 28.5 42.2 28.6 42.2 22.8 V13.5 C42.2 13.5 43 8 31.5 8 Z" fill="#3776ab"/>
      <circle cx="26.5" cy="13.5" r="2.1" fill="#f8fafc"/>
      <path d="M32.5 56 C43 56 42 51.5 42 51.5 V46 H32 V44 H48 C48 44 55 44.8 55 34 C55 23.2 48.8 23.6 48.8 23.6 H45 V29.2 C45 29.2 45.2 35.5 38.8 35.5 H27.5 C27.5 35.5 21.8 35.4 21.8 41.2 V50.5 C21.8 50.5 21 56 32.5 56 Z" fill="#ffd43b"/>
      <circle cx="37.5" cy="50.5" r="2.1" fill="#1e293b"/>
    `,
  },
  'csharp-dotnet': {
    shortBadge: 'C# · .NET · C++',
    svgBody: `
      <polygon points="32,6 54,19 54,45 32,58 10,45 10,19" fill="#68217a" stroke="#b57edc" stroke-width="2.5"/>
      <path d="M27 23 C20 23 16 27 16 32 C16 37 20 41 27 41" fill="none" stroke="#ffffff" stroke-width="4.2" stroke-linecap="round"/>
      <line x1="35" y1="23" x2="33" y2="41" stroke="#7ef3ef" stroke-width="3" stroke-linecap="round"/>
      <line x1="42" y1="23" x2="40" y2="41" stroke="#7ef3ef" stroke-width="3" stroke-linecap="round"/>
      <line x1="31" y1="29" x2="45" y2="29" stroke="#7ef3ef" stroke-width="3" stroke-linecap="round"/>
      <line x1="30" y1="35" x2="44" y2="35" stroke="#7ef3ef" stroke-width="3" stroke-linecap="round"/>
    `,
  },
  'angular-svelte-react': {
    shortBadge: 'ANGULAR · REACT',
    svgBody: `
      <polygon points="32,7 53,15 49,43 32,56 15,43 11,15" fill="#dd0031"/>
      <polygon points="32,7 53,15 49,43 32,56" fill="#c3002f"/>
      <path d="M32 15 L19 44 H24.5 L27.2 37.5 H36.8 L39.5 44 H45 Z M29.3 32.5 L32 25.5 L34.7 32.5 Z" fill="#ffffff"/>
      <ellipse cx="32" cy="32" rx="26" ry="9.5" transform="rotate(-28 32 32)" fill="none" stroke="#61dafb" stroke-width="2.2"/>
    `,
  },
  'kotlin-compose': {
    shortBadge: 'KOTLIN · BASH',
    svgBody: `
      <defs>
        <linearGradient id="ktGrad" x1="0%" y1="100%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#7f52ff"/>
          <stop offset="52%" stop-color="#c711e1"/>
          <stop offset="100%" stop-color="#ff8900"/>
        </linearGradient>
      </defs>
      <polygon points="12,10 52,10 32,31 52,54 12,54" fill="url(#ktGrad)"/>
    `,
  },

  // Layer 3: Data & Storage
  'azure-databricks': {
    shortBadge: 'AZURE · DBX',
    svgBody: `
      <path d="M26 9 L10 47 H22 L33 21 Z" fill="#0089d6"/>
      <path d="M35 15 L25 38 L37 49 H54 Z" fill="#38bdf8"/>
      <polygon points="32,40 50,47 32,54 14,47" fill="#ff3621"/>
      <polygon points="32,47 50,53 32,59 14,53" fill="#ff6b4a"/>
    `,
  },
  'appwrite-mysql': {
    shortBadge: 'SQL · MONGO',
    svgBody: `
      <ellipse cx="27" cy="15" rx="16" ry="6" fill="#38bdf8"/>
      <path d="M11 15 V28 C11 31.5 18 34 27 34 C36 34 43 31.5 43 28 V15" fill="#0284c7"/>
      <ellipse cx="27" cy="27" rx="16" ry="5.5" fill="#38bdf8"/>
      <path d="M11 29 V43 C11 46.5 18 49 27 49 C36 49 43 46.5 43 43 V29" fill="#0369a1"/>
      <ellipse cx="27" cy="41" rx="16" ry="5.5" fill="#0ea5e9"/>
      <path d="M48 18 C55 26 55 40 48 51 C41 40 41 26 48 18 Z" fill="#47a248" stroke="#bbf7d0" stroke-width="1.5"/>
    `,
  },
  'dicom-scientific': {
    shortBadge: 'DICOM · NUMPY',
    svgBody: `
      <polygon points="32,8 52,19 32,30 12,19" fill="#7ef3ef"/>
      <polygon points="12,19 32,30 32,54 12,43" fill="#0284c7"/>
      <polygon points="52,19 32,30 32,54 52,43" fill="#3776ab"/>
      <path d="M14 33 H23 L27 25 L32 41 L36 31 L40 33 H50" fill="none" stroke="#fde047" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
    `,
  },

  // Layer 4: Platforms, CI/CD, Security & AI
  'jenkins-gitlab': {
    shortBadge: 'GITLAB · CI/CD',
    svgBody: `
      <polygon points="32,54 12,28 20,10 26,28" fill="#e24329"/>
      <polygon points="32,54 52,28 44,10 38,28" fill="#e24329"/>
      <polygon points="32,54 26,28 38,28" fill="#e24329"/>
      <polygon points="32,54 12,28 7,37" fill="#fca326"/>
      <polygon points="32,54 52,28 57,37" fill="#fca326"/>
      <polygon points="12,28 26,28 32,54" fill="#fc6d26"/>
      <polygon points="52,28 38,28 32,54" fill="#fc6d26"/>
    `,
  },
  'security-pki': {
    shortBadge: 'IDAM · PKI',
    svgBody: `
      <path d="M32 7 L51 15 V31 C51 43.5 42.5 52.5 32 57 C21.5 52.5 13 43.5 13 31 V15 Z" fill="#1e293b" stroke="#f59e0b" stroke-width="3"/>
      <rect x="24" y="29" width="16" height="14" rx="3" fill="#fbbf24"/>
      <path d="M27 29 V24 C27 21 29.2 19 32 19 C34.8 19 37 21 37 24 V29" fill="none" stroke="#7ef3ef" stroke-width="3.2" stroke-linecap="round"/>
      <circle cx="32" cy="36" r="2.2" fill="#0f172a"/>
    `,
  },
  'ai-agents': {
    shortBadge: 'AI · MCP · RAG',
    svgBody: `
      <polygon points="32,7 52,18.5 52,45.5 32,57 12,45.5 12,18.5" fill="#1e1b4b" stroke="#a78bfa" stroke-width="2.8"/>
      <line x1="32" y1="18" x2="20" y2="38" stroke="#55d6d2" stroke-width="2.4"/>
      <line x1="32" y1="18" x2="44" y2="38" stroke="#55d6d2" stroke-width="2.4"/>
      <line x1="20" y1="38" x2="44" y2="38" stroke="#55d6d2" stroke-width="2.4"/>
      <circle cx="32" cy="18" r="5" fill="#fbbf24"/>
      <circle cx="20" cy="38" r="5" fill="#55d6d2"/>
      <circle cx="44" cy="38" r="5" fill="#a78bfa"/>
      <circle cx="32" cy="32" r="4" fill="#f8fafc"/>
    `,
  },

  // Layer 5: Shipped Projects
  'proj-node-lumos': {
    shortBadge: 'LUMOS IDP',
    svgBody: `
      <circle cx="32" cy="32" r="22" fill="#3b0d1e" stroke="#fb7185" stroke-width="3"/>
      <polygon points="32,11 37,27 53,32 37,37 32,53 27,37 11,32 27,27" fill="#fda4af"/>
      <circle cx="32" cy="32" r="6" fill="#55d6d2"/>
    `,
  },
  'proj-node-imaging': {
    shortBadge: 'MR · CT · US',
    svgBody: `
      <circle cx="32" cy="30" r="20" fill="none" stroke="#fb7185" stroke-width="6"/>
      <circle cx="32" cy="30" r="11" fill="none" stroke="#55d6d2" stroke-width="3"/>
      <rect x="14" y="48" width="36" height="6" rx="3" fill="#e2e8f0"/>
      <circle cx="32" cy="30" r="3.5" fill="#fde047"/>
    `,
  },
  'proj-node-ai': {
    shortBadge: 'PATENT · EDGE',
    svgBody: `
      <rect x="14" y="16" width="36" height="34" rx="8" fill="#0f172a" stroke="#fb7185" stroke-width="3"/>
      <rect x="21" y="28" width="7" height="4.5" rx="1.5" fill="#55d6d2"/>
      <rect x="36" y="28" width="7" height="4.5" rx="1.5" fill="#55d6d2"/>
      <ellipse cx="32" cy="12" rx="12" ry="3.5" fill="none" stroke="#fbbf24" stroke-width="2.8"/>
    `,
  },
};

export function getTechInlineSvg(nodeId: string, size = 16): string {
  const spec = TECH_ICON_SPECS[nodeId];
  if (!spec) return '';
  // Scope gradient IDs uniquely per inline instance to prevent DOM ID collisions
  const scopedBody = spec.svgBody
    .replace(/id="ktGrad"/g, `id="ktGrad-${nodeId}-${size}"`)
    .replace(/url\(#ktGrad\)/g, `url(#ktGrad-${nodeId}-${size})`);
  return `<svg class="tech-chip-icon" width="${size}" height="${size}" viewBox="0 0 64 64" aria-hidden="true" focusable="false">${scopedBody}</svg>`;
}

/**
 * Builds a high-DPI 512x512 3D medallion CanvasTexture with synchronous metallic base + short badge
 * and crisp multi-color language/technology vector emblem painted onto the face.
 */
export function createTechMedallionTexture(nodeId: string, accentColorHex: string): THREE.CanvasTexture {
  const spec = TECH_ICON_SPECS[nodeId] ?? {
    shortBadge: nodeId.toUpperCase().slice(0, 10),
    svgBody: `<circle cx="32" cy="32" r="18" fill="${accentColorHex}"/>`,
  };

  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  const drawFrame = (iconImg?: HTMLImageElement) => {
    if (!ctx) return;
    ctx.clearRect(0, 0, 512, 512);

    // 1. Deep obsidian circular medallion face
    const bgGrad = ctx.createRadialGradient(256, 210, 30, 256, 256, 248);
    bgGrad.addColorStop(0, '#17233d');
    bgGrad.addColorStop(0.68, '#0b1224');
    bgGrad.addColorStop(1, '#050914');

    ctx.fillStyle = bgGrad;
    ctx.beginPath();
    ctx.arc(256, 256, 246, 0, Math.PI * 2);
    ctx.fill();

    // 2. Crisp layer-colored outer bezel & inner dial ring
    ctx.strokeStyle = accentColorHex;
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.arc(256, 256, 238, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(226, 232, 240, 0.16)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(256, 256, 212, 0, Math.PI * 2);
    ctx.stroke();

    // 3. Draw high-resolution vector language/technology emblem
    if (iconImg) {
      ctx.drawImage(iconImg, 120, 74, 272, 272);
    }

    // 4. Lower mono caption plaque so every 3D floating node reads clearly at a glance
    ctx.fillStyle = 'rgba(6, 11, 23, 0.92)';
    ctx.strokeStyle = accentColorHex;
    ctx.lineWidth = 3;
    const pillW = 296;
    const pillH = 54;
    const pillX = 256 - pillW / 2;
    const pillY = 362;
    ctx.beginPath();
    ctx.roundRect(pillX, pillY, pillW, pillH, 27);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#f8fafc';
    ctx.font = '700 26px "JetBrains Mono", ui-monospace, monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(spec.shortBadge, 256, pillY + pillH / 2 + 1);
  };

  drawFrame();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;

  const fullSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="272" height="272" viewBox="0 0 64 64">${spec.svgBody}</svg>`;
  const img = new Image();
  let loadedIcon: HTMLImageElement | undefined;
  img.onload = () => {
    loadedIcon = img;
    drawFrame(img);
    texture.needsUpdate = true;
  };
  img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(fullSvg)}`;

  if (typeof document !== 'undefined' && document.fonts?.ready) {
    void document.fonts.ready.then(() => {
      drawFrame(loadedIcon);
      texture.needsUpdate = true;
    });
  }

  return texture;
}
