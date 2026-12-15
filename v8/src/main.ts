import './styles/main.css';
import { getOfficialTechSvg } from './data/techIcons';
import {
  AWARDS_ITEMS,
  PART_TIME_PROJECTS,
  TECH_LAYERS,
  WORK_EXPERIENCE_ITEMS,
  type ShowcaseItem,
} from './data/v7Content';
import type { ModalityId } from './experience/HealthcareImagingTrack';
import { V8LabManager } from './experience/V8LabManager';

function escapeHtml(str: string): string {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function renderTags(tags: string[]): string {
  return tags.map((t) => `<span class="tech-tag">${getOfficialTechSvg(t, 12)}${escapeHtml(t)}</span>`).join('');
}

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const liveStatus = document.getElementById('v8-live-status');
function announceStatus(msg: string): void {
  if (!liveStatus) return;
  liveStatus.textContent = '';
  requestAnimationFrame(() => {
    liveStatus.textContent = msg;
  });
}

// --- Progress-Text Metric Animator ---
const PROGRESS_SEL = '.kpi-strip span, .proj-stat, .stack-btn-badge, #eyebrow-yrs, [data-progress-num], [data-ge-yrs-label], [data-swe-yrs-label]';
const progressObs =
  'IntersectionObserver' in window
    ? new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            const el = entry.target as HTMLElement;
            progressObs?.unobserve(el);
            runProgressText(el);
          });
        },
        { threshold: 0.25 }
      )
    : null;

function parseMetricText(raw: string): { prefix: string; target: number; decimals: number; suffix: string } | null {
  const trimmed = raw.trim();
  if (/\b(19|20)\d{2}\b|^\d+(st|nd|rd|th)\b|SLES\s*15/i.test(trimmed)) return null;
  const m = trimmed.match(/^([^\d-]*)(-?\d+(?:\.\d+)?)(.*)$/);
  if (!m) return null;
  const numStr = m[2];
  const target = Number(numStr);
  if (!Number.isFinite(target)) return null;
  const dot = numStr.indexOf('.');
  return {
    prefix: m[1],
    target,
    decimals: dot >= 0 ? numStr.length - dot - 1 : 0,
    suffix: m[3],
  };
}

function runProgressText(el: HTMLElement): void {
  const raw = el.dataset.progressTarget ?? el.textContent ?? '';
  el.dataset.progressTarget = raw;
  const parsed = parseMetricText(raw);
  if (!parsed) return;
  if (prefersReducedMotion) {
    el.textContent = raw;
    return;
  }
  const duration = 750;
  const start = performance.now();
  const step = (now: number) => {
    const t = Math.min(1, (now - start) / duration);
    const eased = 1 - Math.pow(1 - t, 3);
    const val = parsed.target * eased;
    el.textContent = `${parsed.prefix}${parsed.decimals > 0 ? val.toFixed(parsed.decimals) : Math.round(val)}${parsed.suffix}`;
    if (t < 1) requestAnimationFrame(step);
    else el.textContent = raw;
  };
  requestAnimationFrame(step);
}

function initProgressNumbers(root: ParentNode = document, immediate = false): void {
  root.querySelectorAll<HTMLElement>(PROGRESS_SEL).forEach((el) => {
    const raw = (el.textContent ?? '').trim();
    if (!parseMetricText(raw)) return;
    el.dataset.progressTarget = raw;
    if (immediate || !progressObs) runProgressText(el);
    else progressObs.observe(el);
  });
}

// Dynamic GE Tenure
const geStart = new Date(2023, 1, 1);
const sweStart = new Date(2023, 7, 1);
const yrs = Math.floor(Math.max(0, (Date.now() - geStart.getTime()) / (1000 * 60 * 60 * 24 * 365.2425)));
const sweYrs = Math.floor(Math.max(0, (Date.now() - sweStart.getTime()) / (1000 * 60 * 60 * 24 * 365.2425)));
const eyebrowYrs = document.getElementById('eyebrow-yrs');
if (eyebrowYrs) eyebrowYrs.textContent = `${yrs}+`;
document.querySelectorAll('[data-ge-yrs-label]').forEach((el) => {
  el.textContent = `${yrs}+`;
});
document.querySelectorAll('[data-swe-yrs-label]').forEach((el) => {
  el.textContent = `${sweYrs}+`;
});

// --- 3D Clinical Lab Manager ---
const labCanvas = document.getElementById('v8-lab-canvas') as HTMLCanvasElement;
const labMgr = new V8LabManager(labCanvas);
void labMgr.init(document.getElementById('work-3d-slot'), document.getElementById('lab-modal-stage'));

// --- Work Experience Tabbed Workspace + URL State (?work=id) ---
let workIdx = 0;
const workTabs = document.getElementById('work-tabs')!;
const wMeta = document.getElementById('w-meta')!;
const wTitle = document.getElementById('w-title')!;
const wPlatform = document.getElementById('w-platform')!;
const wLine = document.getElementById('w-line')!;
const wKpis = document.getElementById('w-kpis')!;
const wTags = document.getElementById('w-tags')!;
const wBadge = document.getElementById('w-3d-badge')!;

function renderWork(idx: number, syncUrl = true): void {
  const isInitial = idx === -1;
  workIdx = isInitial ? 0 : ((idx % WORK_EXPERIENCE_ITEMS.length) + WORK_EXPERIENCE_ITEMS.length) % WORK_EXPERIENCE_ITEMS.length;
  const item = WORK_EXPERIENCE_ITEMS[workIdx];
  wMeta.textContent = item.meta;
  wTitle.textContent = item.title;
  wPlatform.textContent = `Platform: ${item.platform}`;
  wLine.textContent = item.line;
  wKpis.innerHTML = item.kpis.map(([k, v]) => `<div><span>${escapeHtml(k)}</span>${escapeHtml(v)}</div>`).join('');
  wTags.innerHTML = renderTags(item.tags);
  initProgressNumbers(wKpis, !isInitial);

  if (item.modality) {
    wBadge.textContent = `3D Modality: ${item.modality.toUpperCase()}`;
    labMgr.setWorkModality(item.modality);
  }
  Array.from(workTabs.querySelectorAll<HTMLButtonElement>('button')).forEach((b, i) => {
    const active = i === workIdx;
    b.classList.toggle('is-active', active);
    b.setAttribute('aria-selected', String(active));
    b.tabIndex = active ? 0 : -1;
  });
  if (syncUrl && !isInitial) {
    const url = new URL(window.location.href);
    url.searchParams.set('work', item.id);
    history.replaceState(null, '', url.toString());
  }
}

WORK_EXPERIENCE_ITEMS.forEach((item, i) => {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'work-tab';
  btn.setAttribute('role', 'tab');
  btn.setAttribute('aria-controls', 'work-panel');
  btn.textContent = `${String(i + 1).padStart(2, '0')} ${item.title.split(' ')[0]}`;
  btn.addEventListener('click', () => renderWork(i));
  btn.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      const next = (i + 1) % WORK_EXPERIENCE_ITEMS.length;
      renderWork(next);
      (workTabs.children[next] as HTMLElement)?.focus();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      const prev = (i - 1 + WORK_EXPERIENCE_ITEMS.length) % WORK_EXPERIENCE_ITEMS.length;
      renderWork(prev);
      (workTabs.children[prev] as HTMLElement)?.focus();
    }
  });
  workTabs.appendChild(btn);
});

const urlWork = new URLSearchParams(window.location.search).get('work');
const initialWorkIdx = urlWork ? WORK_EXPERIENCE_ITEMS.findIndex((w) => w.id === urlWork) : 0;
renderWork(initialWorkIdx >= 0 ? initialWorkIdx : -1, false);

// --- Part-Time Projects 2x2 Grid (Single Responsive DOM) ---
const projGrid = document.getElementById('proj-grid');
if (projGrid) {
  projGrid.innerHTML = PART_TIME_PROJECTS.map((item, idx) => {
    const mediaHtml = item.img
      ? `<img class="proj-thumb" src="${escapeHtml(item.img)}" alt="${escapeHtml(item.title)} interface preview" width="1280" height="720" loading="lazy" />`
      : '';
    return `
      <article class="proj-card">
        <div>
          <div class="proj-top">
            <span class="mono-meta">${escapeHtml(item.platform)}</span>
            <span class="proj-stat">${escapeHtml(item.stat)}</span>
          </div>
          <h3>${escapeHtml(item.title)}</h3>
          ${item.whyCreated ? `<p class="proj-why"><strong>Why:</strong> ${escapeHtml(item.whyCreated)}</p>` : ''}
          <p class="work-summary">${escapeHtml(item.line)}</p>
        </div>
        ${mediaHtml}
        <div>
          <div class="tag-row" style="margin-bottom:14px;">${renderTags(item.tags)}</div>
          <div class="work-actions">
            <button type="button" class="btn btn-primary" data-proj-case="${idx}">View Case Study</button>
            ${item.extUrl ? `<a class="btn btn-secondary" href="${escapeHtml(item.extUrl)}" target="_blank" rel="noopener noreferrer">${getOfficialTechSvg('GitHub', 13)} GitHub</a>` : ''}
            ${item.liveUrl ? `<a class="btn btn-secondary" href="${escapeHtml(item.liveUrl)}" target="_blank" rel="noopener noreferrer">Live Deck</a>` : ''}
          </div>
        </div>
      </article>
    `;
  }).join('');

  projGrid.querySelectorAll<HTMLButtonElement>('[data-proj-case]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const i = Number(btn.dataset.projCase);
      if (PART_TIME_PROJECTS[i]) openCaseDialog(PART_TIME_PROJECTS[i], btn);
    });
  });
}

// --- Technical Stack Interactive Explorer ---
let stackIdx = -1;
const stackTabs = document.getElementById('stack-tabs')!;
const stackDetail = document.getElementById('stack-detail')!;
const APPLIED_TO_ITEM: Record<string, { list: 'work' | 'proj'; idx: number }> = {
  'Ultrasound Windows Services': { list: 'work', idx: 0 },
  '30+ Ultrasound Repositories': { list: 'work', idx: 0 },
  'PET-CT SLES 15 Consoles': { list: 'work', idx: 1 },
  'PET-CT Spring Boot & Angular 17': { list: 'work', idx: 1 },
  'Offline .whl & RPM Releases': { list: 'work', idx: 1 },
  'Clinical Data Lakehouse': { list: 'work', idx: 2 },
  'Pulse Point Docker': { list: 'work', idx: 2 },
  'Pulse Point MySQL': { list: 'work', idx: 2 },
  'LUMOS SvelteKit & FastAPI': { list: 'work', idx: 3 },
  'LUMOS Auto-Provisioning': { list: 'work', idx: 3 },
  'SpendZen & AgentPet': { list: 'proj', idx: 0 },
  'AgentPet Kokoro-82M TTS': { list: 'proj', idx: 1 },
  'Local-First Android LLM Hub': { list: 'proj', idx: 0 },
};

function renderLayer(idx: number): void {
  const clamped = ((idx % TECH_LAYERS.length) + TECH_LAYERS.length) % TECH_LAYERS.length;
  if (clamped === stackIdx) return;
  stackIdx = clamped;
  const l = TECH_LAYERS[stackIdx];
  stackDetail.innerHTML = `
    <div>
      <h3>${escapeHtml(l.name.replace(/^\d+\s*·\s*/, ''))}</h3>
      <p>${escapeHtml(l.desc)}</p>
      <div class="tag-row" style="margin-top:12px;">${l.tags
        .map((t) => `<button type="button" class="tech-tag stack-chip-btn" data-stack-chip="${escapeHtml(t)}">${getOfficialTechSvg(t, 12)}${escapeHtml(t)}</button>`)
        .join('')}</div>
    </div>
    <div class="stack-applied">
      <span class="mono-lbl">Applied in Production</span>
      <ul class="bullet-list" style="margin-top:10px;">
        ${l.appliedIn
          .map((item) => {
            const ref = APPLIED_TO_ITEM[item];
            const btn = ref ? `<button type="button" class="text-action" style="min-height:auto;" data-jump-case="${ref.list}:${ref.idx}">View Case Study</button>` : '';
            return `<li data-applied-text="${escapeHtml(item.toLowerCase())}"><div class="stack-applied-row"><span>${escapeHtml(item)}</span>${btn}</div></li>`;
          })
          .join('')}
      </ul>
    </div>
  `;
  stackDetail.querySelectorAll<HTMLButtonElement>('[data-stack-chip]').forEach((chip) => {
    chip.addEventListener('click', () => {
      const token = (chip.dataset.stackChip ?? '').toLowerCase();
      const wasActive = chip.classList.contains('is-active');
      stackDetail.querySelectorAll<HTMLButtonElement>('[data-stack-chip]').forEach((c) => c.classList.remove('is-active'));
      stackDetail.querySelectorAll<HTMLElement>('[data-applied-text]').forEach((li) => li.classList.remove('is-highlighted'));
      if (!wasActive && token) {
        chip.classList.add('is-active');
        stackDetail.querySelectorAll<HTMLElement>('[data-applied-text]').forEach((li) => {
          const txt = li.dataset.appliedText ?? '';
          if (txt.includes(token) || l.desc.toLowerCase().includes(token)) li.classList.add('is-highlighted');
        });
      }
    });
  });
  stackDetail.querySelectorAll<HTMLButtonElement>('[data-jump-case]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const [kind, rawIdx] = (btn.dataset.jumpCase ?? '').split(':');
      const i = Number(rawIdx);
      if (kind === 'work' && WORK_EXPERIENCE_ITEMS[i]) {
        renderWork(i);
        openCaseDialog(WORK_EXPERIENCE_ITEMS[i], btn);
      } else if (kind === 'proj' && PART_TIME_PROJECTS[i]) {
        openCaseDialog(PART_TIME_PROJECTS[i], btn);
      }
    });
  });
  Array.from(stackTabs.querySelectorAll<HTMLButtonElement>('button')).forEach((b, i) => {
    const active = i === stackIdx;
    b.classList.toggle('is-active', active);
    b.setAttribute('aria-selected', String(active));
    b.tabIndex = active ? 0 : -1;
  });
}

TECH_LAYERS.forEach((l, i) => {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'stack-btn';
  b.setAttribute('role', 'tab');
  b.setAttribute('aria-controls', 'stack-detail');
  b.innerHTML = `<span>${escapeHtml(l.name.replace(/^\d+\s*·\s*/, ''))}</span><span class="stack-btn-badge">${escapeHtml(l.badge)}</span>`;
  b.addEventListener('click', () => renderLayer(i));
  b.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
      e.preventDefault();
      const next = (i + 1) % TECH_LAYERS.length;
      renderLayer(next);
      (stackTabs.children[next] as HTMLElement)?.focus();
    } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
      e.preventDefault();
      const prev = (i - 1 + TECH_LAYERS.length) % TECH_LAYERS.length;
      renderLayer(prev);
      (stackTabs.children[prev] as HTMLElement)?.focus();
    }
  });
  stackTabs.appendChild(b);
});
renderLayer(0);

// --- Awards Ledger ---
const awardsGrid = document.getElementById('awards-grid');
if (awardsGrid) {
  awardsGrid.innerHTML = AWARDS_ITEMS.map(
    (a) => `
      <div class="ledger-row">
        <span class="ledger-idx" data-progress-num>${escapeHtml(a.badge)}</span>
        <div>
          <h3>${escapeHtml(a.title)}</h3>
          <p>${escapeHtml(a.detail)}</p>
        </div>
      </div>
    `
  ).join('');
}

// --- Native Dialog Helpers (Focus Restore + Overscroll Contain) ---
let dialogTrigger: HTMLElement | null = null;
function openDialog(dlg: HTMLDialogElement | null, trigger?: HTMLElement | null): void {
  if (!dlg) return;
  dialogTrigger = trigger ?? (document.activeElement as HTMLElement | null);
  document.body.style.overflow = 'hidden';
  dlg.showModal();
}
document.querySelectorAll<HTMLDialogElement>('dialog.v8-dialog').forEach((dlg) => {
  dlg.addEventListener('close', () => {
    document.body.style.overflow = '';
    if (dlg.id === 'lab-dialog') {
      labMgr.setLabCallbacks(undefined, undefined);
      labMgr.closeLabModal();
      const activeMod = WORK_EXPERIENCE_ITEMS[workIdx]?.modality;
      if (activeMod) labMgr.setWorkModality(activeMod);
    } else if (dlg.id === 'credits-dialog') {
      labMgr.closeCreditsViewer();
    }
    dialogTrigger?.focus();
    dialogTrigger = null;
  });
  dlg.addEventListener('click', (e) => {
    if (e.target === dlg) dlg.close();
  });
});
document.querySelectorAll<HTMLButtonElement>('[data-close-dialog]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const id = btn.dataset.closeDialog;
    if (id) (document.getElementById(id) as HTMLDialogElement | null)?.close();
  });
});

// --- Case Study Dialog ---
const csDialog = document.getElementById('cs-dialog') as HTMLDialogElement;
const csKicker = document.getElementById('cs-kicker')!;
const csBody = document.getElementById('cs-body')!;

function openCaseDialog(item: ShowcaseItem, trigger?: HTMLElement | null): void {
  csKicker.textContent = item.kicker;
  csBody.innerHTML = `
    <h2 id="cs-title" style="font-size:clamp(1.6rem,2.8vw,2.3rem);margin-bottom:8px;">${escapeHtml(item.title)}</h2>
    <p class="work-platform" style="margin-bottom:12px;">Platform: ${escapeHtml(item.platform)}</p>
    <p class="work-summary" style="margin-bottom:18px;">${escapeHtml(item.line)}</p>
    ${item.img ? `<img class="proj-thumb" src="${escapeHtml(item.img)}" alt="${escapeHtml(item.title)} preview" width="1280" height="720" style="margin-bottom:18px;" />` : ''}
    ${item.whyCreated ? `<div class="bg-block hairline-top" style="padding-block:16px;"><span class="mono-lbl">Why I Created This</span><p style="margin-top:6px;color:var(--ink-secondary);">${escapeHtml(item.whyCreated)}</p></div>` : ''}
    <div class="bg-block hairline-top" style="padding-block:16px;"><span class="mono-lbl">Context</span><p style="margin-top:6px;color:var(--ink-secondary);">${escapeHtml(item.brief)}</p></div>
    <div class="bg-block hairline-top" style="padding-block:16px;"><span class="mono-lbl">My Contribution</span><p style="margin-top:6px;color:var(--ink-secondary);">${escapeHtml(item.approach)}</p><p style="margin-top:10px;color:var(--ink-muted);"><strong>Trade-off:</strong> ${escapeHtml(item.tradeoff)}</p></div>
    <div class="bg-block hairline-top" style="padding-block:16px;"><span class="mono-lbl">Results</span><div class="kpi-strip" style="margin-top:10px;">${item.kpis.map(([k, v]) => `<div><span>${escapeHtml(k)}</span>${escapeHtml(v)}</div>`).join('')}</div><div class="tag-row" style="margin-top:14px;">${renderTags(item.tags)}</div></div>
  `;
  openDialog(csDialog, trigger);
  initProgressNumbers(csBody, true);
}

document.getElementById('w-case-btn')?.addEventListener('click', (e) => {
  openCaseDialog(WORK_EXPERIENCE_ITEMS[workIdx], e.currentTarget as HTMLElement);
});

// --- 3D Clinical Lab Dialog ---
const labDialog = document.getElementById('lab-dialog') as HTMLDialogElement;
const labPills = Array.from(document.querySelectorAll<HTMLButtonElement>('#lab-modal-pills .lab-tab'));
const labPrimaryLabel = document.getElementById('lab-primary-label');
const labPrimarySlider = document.getElementById('lab-primary-slider') as HTMLInputElement | null;
const labSecondaryBtn = document.getElementById('lab-secondary-btn');
const labHotspotLayer = document.getElementById('lab-hotspot-layer');
const labHotspotCallout = document.getElementById('lab-hotspot-callout');
const labHcCode = document.getElementById('lab-hc-code');
const labHcTitle = document.getElementById('lab-hc-title');
const labHcDetail = document.getElementById('lab-hc-detail');

const LAB_MOD_META: Record<ModalityId, { slider: string; secondary: string }> = {
  ultrasound: { slider: 'Telemetry Gain', secondary: 'Probe Uplink' },
  'pet-ct': { slider: 'Sinogram Morph', secondary: 'Coincidence LORs' },
  ct: { slider: 'Gantry RPM', secondary: 'Perimeter Sign' },
  mr: { slider: 'Table Travel', secondary: 'B0 Flux Field' },
};
let activeHotspotId = '';

function rebuildLabHotspots(mod: ModalityId): void {
  if (!labHotspotLayer) return;
  const spots = labMgr.getLabHotspots();
  labHotspotLayer.innerHTML = '';
  spots.forEach((s) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'lab-pin';
    btn.dataset.hotspotId = s.id;
    btn.hidden = true;
    btn.innerHTML = `<span>${escapeHtml(s.num)}</span><span>${escapeHtml(s.subtitle)}</span>`;
    btn.addEventListener('click', () => {
      activeHotspotId = s.id;
      const spec = labMgr.activateLabHotspot(s.id);
      if (labHotspotCallout && labHcCode && labHcTitle && labHcDetail) {
        labHcCode.textContent = `${spec.num} // ${mod.toUpperCase()}`;
        labHcTitle.textContent = spec.title;
        labHcDetail.textContent = spec.detail;
        labHotspotCallout.hidden = false;
      }
    });
    labHotspotLayer.appendChild(btn);
  });
  if (spots[0] && labHotspotCallout && labHcCode && labHcTitle && labHcDetail) {
    activeHotspotId = spots[0].id;
    labHcCode.textContent = `${spots[0].num} // ${mod.toUpperCase()}`;
    labHcTitle.textContent = spots[0].title;
    labHcDetail.textContent = spots[0].detail;
    labHotspotCallout.hidden = false;
  }
}

function setLabModalityUI(mod: ModalityId): void {
  labPills.forEach((b) => {
    const active = b.dataset.mod === mod;
    b.classList.toggle('is-active', active);
    b.setAttribute('aria-pressed', String(active));
  });
  labMgr.setWorkModality(mod);
  document.querySelectorAll<HTMLElement>('[data-mri-only]').forEach((el) => {
    el.hidden = mod !== 'mr';
  });
  const meta = LAB_MOD_META[mod];
  if (labPrimaryLabel) labPrimaryLabel.textContent = meta.slider;
  if (labPrimarySlider) labPrimarySlider.value = String(labMgr.getLabPrimaryValue());
  if (labSecondaryBtn) {
    labSecondaryBtn.textContent = meta.secondary;
    labSecondaryBtn.classList.toggle('is-active', labMgr.isLabSecondaryActive());
  }
  rebuildLabHotspots(mod);
}

document.getElementById('w-lab-btn')?.addEventListener('click', (e) => {
  const mod = WORK_EXPERIENCE_ITEMS[workIdx].modality ?? 'ultrasound';
  openDialog(labDialog, e.currentTarget as HTMLElement);
  labMgr.openLabModal(mod);
  setLabModalityUI(mod);
  labMgr.setLabCallbacks(
    (val) => {
      if (labPrimarySlider) labPrimarySlider.value = String(val);
    },
    (projected) => {
      if (!labHotspotLayer) return;
      projected.forEach((pt) => {
        const pin = labHotspotLayer.querySelector<HTMLButtonElement>(`[data-hotspot-id="${pt.id}"]`);
        if (!pin) return;
        pin.hidden = !pt.visible;
        if (pt.visible) {
          pin.style.left = `${pt.x}px`;
          pin.style.top = `${pt.y}px`;
          pin.classList.toggle('is-active', pt.id === activeHotspotId);
        }
      });
    }
  );
});

labPrimarySlider?.addEventListener('input', () => labMgr.setLabPrimaryValue(Number(labPrimarySlider.value)));
labSecondaryBtn?.addEventListener('click', () => {
  const on = labMgr.triggerLabSecondary();
  labSecondaryBtn.classList.toggle('is-active', on);
});
document.getElementById('lab-scan-btn')?.addEventListener('click', () => labMgr.triggerScanWave());
document.getElementById('lab-cutaway-btn')?.addEventListener('click', () => labMgr.toggleCutaway());
document.getElementById('lab-vol-btn')?.addEventListener('click', () => labMgr.toggleVolumetricScan());
document.getElementById('lab-reset-btn')?.addEventListener('click', () => labMgr.resetLabView());
labPills.forEach((b) => b.addEventListener('click', () => setLabModalityUI(b.dataset.mod as ModalityId)));

document.addEventListener('keydown', (e) => {
  if (labDialog.open && ['1', '2', '3', '4'].includes(e.key)) {
    const mods: ModalityId[] = ['ultrasound', 'pet-ct', 'ct', 'mr'];
    setLabModalityUI(mods[Number(e.key) - 1]);
  }
});

// --- Resume Summary, Copy Email, Motion Toggle, Credits & Mobile Nav ---
const resumeDialog = document.getElementById('resume-dialog') as HTMLDialogElement;
function openResume(trigger?: HTMLElement | null): void {
  openDialog(resumeDialog, trigger);
  resumeDialog.querySelectorAll<HTMLElement>('.ats, [data-ge-yrs-label], [data-swe-yrs-label], [data-progress-num]').forEach((el) => {
    if (parseMetricText(el.textContent ?? '')) runProgressText(el);
  });
}
document.getElementById('hero-summary-btn')?.addEventListener('click', (e) => openResume(e.currentTarget as HTMLElement));
document.getElementById('footer-summary-btn')?.addEventListener('click', (e) => openResume(e.currentTarget as HTMLElement));
document.getElementById('resume-print-btn')?.addEventListener('click', () => window.print());

async function copyEmail(btn: HTMLButtonElement): Promise<void> {
  try {
    await navigator.clipboard.writeText('aman.saxena2898@gmail.com');
    const prev = btn.textContent ?? 'Copy Email';
    btn.textContent = 'Copied Email';
    announceStatus('Copied aman.saxena2898@gmail.com to clipboard.');
    setTimeout(() => { btn.textContent = prev; }, 2000);
  } catch {
    // Clipboard unavailable
  }
}
document.getElementById('hero-copy-email')?.addEventListener('click', (e) => void copyEmail(e.currentTarget as HTMLButtonElement));
document.getElementById('contact-copy-email')?.addEventListener('click', (e) => void copyEmail(e.currentTarget as HTMLButtonElement));

document.getElementById('footer-motion-btn')?.addEventListener('click', (e) => {
  const btn = e.currentTarget as HTMLButtonElement;
  const paused = labMgr.toggleMotionPaused();
  btn.setAttribute('aria-pressed', String(paused));
  btn.textContent = paused ? 'Resume 3D Motion' : 'Pause 3D Motion';
  announceStatus(paused ? '3D Lab motion paused.' : '3D Lab motion resumed.');
});

const creditsDialog = document.getElementById('credits-dialog') as HTMLDialogElement;
const creditsCanvas = document.getElementById('credits-3d-canvas') as HTMLCanvasElement | null;
const creditsHudModel = document.getElementById('credits-hud-model');
const creditsSpinBtn = document.getElementById('credits-spin-btn');

function selectCreditModel(glbPath: string): void {
  if (creditsHudModel) creditsHudModel.textContent = glbPath.split('/').pop() ?? glbPath;
  document.querySelectorAll<HTMLTableRowElement>('#credits-tbody tr').forEach((tr) => {
    const match = tr.dataset.glb === glbPath;
    tr.classList.toggle('is-selected', match);
    tr.querySelector('button')?.classList.toggle('is-active', match);
  });
  if (creditsCanvas) void labMgr.openCreditsViewer(creditsCanvas, glbPath);
}

document.getElementById('footer-credits-btn')?.addEventListener('click', (e) => {
  const badge = document.getElementById('credits-backend-badge');
  if (badge) badge.textContent = labMgr.getBackendLabel();
  openDialog(creditsDialog, e.currentTarget as HTMLElement);
  const active = document.querySelector<HTMLTableRowElement>('#credits-tbody tr.is-selected');
  selectCreditModel(active?.dataset.glb ?? './models/ultrasound_cart.glb');
});
document.querySelectorAll<HTMLTableRowElement>('#credits-tbody tr').forEach((tr) => {
  tr.addEventListener('click', () => {
    if (tr.dataset.glb) selectCreditModel(tr.dataset.glb);
  });
});
creditsSpinBtn?.addEventListener('click', () => {
  const on = labMgr.toggleCreditsAutoRotate();
  creditsSpinBtn.classList.toggle('is-active', on);
  creditsSpinBtn.setAttribute('aria-pressed', String(on));
  creditsSpinBtn.textContent = `Auto-Rotate: ${on ? 'On' : 'Off'}`;
});
document.getElementById('credits-reset-btn')?.addEventListener('click', () => labMgr.resetCreditsView());

// Mobile Navigation Dialog
const mobileNavDialog = document.getElementById('mobile-nav-dialog') as HTMLDialogElement;
document.getElementById('head-menu-btn')?.addEventListener('click', (e) => {
  openDialog(mobileNavDialog, e.currentTarget as HTMLElement);
});
document.getElementById('drawer-summary-btn')?.addEventListener('click', () => {
  mobileNavDialog.close();
  openResume(document.getElementById('head-menu-btn'));
});
document.getElementById('drawer-nav')?.addEventListener('click', (e) => {
  if ((e.target as HTMLElement).closest('a[href^="#"]')) mobileNavDialog.close();
});

// Header Brand Visibility (hidden when Hero is in view, avoiding invisible tab stop) & Active Nav
const headBrand = document.getElementById('head-brand');
const heroEl = document.getElementById('top-hero');
if (heroEl && 'IntersectionObserver' in window) {
  new IntersectionObserver(
    (entries) => {
      const pastHero = !entries[0].isIntersecting && entries[0].boundingClientRect.top < 0;
      if (headBrand) headBrand.hidden = !pastHero;
    },
    { threshold: 0 }
  ).observe(heroEl);
}
const navLinks = Array.from(document.querySelectorAll<HTMLAnchorElement>('.head-nav a[href^="#"]'));
if ('IntersectionObserver' in window) {
  const navObs = new IntersectionObserver(
    (entries) => {
      const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (!visible) return;
      const id = `#${visible.target.id}`;
      navLinks.forEach((a) => a.classList.toggle('is-active', a.getAttribute('href') === id));
    },
    { rootMargin: '-20% 0px -65% 0px' }
  );
  ['work', 'projects', 'stack', 'background'].forEach((id) => {
    const el = document.getElementById(id);
    if (el) navObs.observe(el);
  });
}

initProgressNumbers(document);
