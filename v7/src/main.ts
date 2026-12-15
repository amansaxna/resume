import './styles/main.css';
import { getOfficialTechSvg } from './data/techIcons';
import {
  AWARDS_ITEMS,
  PART_TIME_PROJECTS,
  TECH_LAYERS,
  WORK_EXPERIENCE_ITEMS,
  type ShowcaseItem,
} from './data/v7Content';
import { V7SceneManager } from './experience/V7SceneManager';
import type { ModalityId } from './experience/HealthcareImagingTrack';

function escapeHtml(str: string): string {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function renderTags(tags: string[]): string {
  return tags
    .map((t) => `<span class="tech-tag">${getOfficialTechSvg(t, 12)}${escapeHtml(t)}</span>`)
    .join('');
}

// Dynamic GE tenure
const geStart = new Date(2023, 1, 1);
const yrs = Math.floor(Math.max(0, (Date.now() - geStart.getTime()) / (1000 * 60 * 60 * 24 * 365.2425)));
const eyebrowYrs = document.getElementById('eyebrow-yrs');
if (eyebrowYrs) eyebrowYrs.textContent = `${yrs}+`;
const tenureEl = document.getElementById('v7-tenure');
if (tenureEl) tenureEl.textContent = `02/2023 \u2013 Present (${yrs}+ yrs)`;
document.querySelectorAll('[data-ge-yrs-label]').forEach((el) => {
  el.textContent = `${yrs}+`;
});
document.querySelectorAll<HTMLElement>('[data-exp-tags]').forEach((el) => {
  const list = (el.dataset.expTags ?? '').split(',').map((s) => s.trim()).filter(Boolean);
  el.innerHTML = renderTags(list);
});

// Boot exact v5/v4 3D background + v5 HealthcareImagingTrack 3D Lab
const bgCanvas = document.getElementById('v7-bg-canvas') as HTMLCanvasElement;
const labCanvas = document.getElementById('v7-lab-canvas') as HTMLCanvasElement;
const workSlot = document.getElementById('work-3d-slot');
const modalSlot = document.getElementById('lab-modal-stage');

const sceneMgr = new V7SceneManager(bgCanvas, labCanvas);
void sceneMgr.init(workSlot, modalSlot);

// --- Work Experience Horizontal Showcase (GE Healthcare + v5 3D Modality) ---
let workIdx = -1;
const wIndex = document.getElementById('w-index')!;
const wTitle = document.getElementById('w-title')!;
const wMeta = document.getElementById('w-meta')!;
const wPlatform = document.getElementById('w-platform')!;
const wLine = document.getElementById('w-line')!;
const wKicker = document.getElementById('w-kicker')!;
const wCount = document.getElementById('w-count')!;
const wTags = document.getElementById('w-tags')!;
const wBadge = document.getElementById('w-3d-badge')!;

function renderWork(idx: number): void {
  const clamped = ((idx % WORK_EXPERIENCE_ITEMS.length) + WORK_EXPERIENCE_ITEMS.length) % WORK_EXPERIENCE_ITEMS.length;
  if (clamped === workIdx) return;
  workIdx = clamped;
  const item = WORK_EXPERIENCE_ITEMS[workIdx];

  wKicker.textContent = item.kicker;
  wCount.textContent = `${String(workIdx + 1).padStart(2, '0')} / ${String(WORK_EXPERIENCE_ITEMS.length).padStart(2, '0')}`;
  wTitle.textContent = item.title;
  wMeta.textContent = item.meta;
  wPlatform.textContent = `Platform: ${item.platform}`;
  wLine.textContent = item.line;
  wTags.innerHTML = renderTags(item.tags);

  if (item.modality) {
    wBadge.textContent = `3D MODALITY // ${item.modality.toUpperCase()}`;
    sceneMgr.setWorkModality(item.modality);
  }
  Array.from(wIndex.querySelectorAll('button')).forEach((b, i) => b.classList.toggle('is-active', i === workIdx));
}

WORK_EXPERIENCE_ITEMS.forEach((item, i) => {
  const li = document.createElement('li');
  li.innerHTML = `<button type="button"><small>${String(i + 1).padStart(2, '0')}</small><span>${escapeHtml(item.title)}</span></button>`;
  li.querySelector('button')!.addEventListener('click', () => renderWork(i));
  wIndex.appendChild(li);
});
document.getElementById('w-prev')!.addEventListener('click', () => renderWork(workIdx - 1));
document.getElementById('w-next')!.addEventListener('click', () => renderWork(workIdx + 1));
renderWork(0);

// --- Awards Editorial Ledger inside Work Experience ---
const awardsGrid = document.getElementById('awards-grid');
if (awardsGrid) {
  awardsGrid.innerHTML = AWARDS_ITEMS.map(
    (a) => `
      <article class="award-row">
        <span class="award-badge">${escapeHtml(a.badge)}</span>
        <div>
          <h3>${escapeHtml(a.title)}</h3>
          <p>${escapeHtml(a.detail)}</p>
        </div>
      </article>
    `
  ).join('');
}

// --- Part-Time Projects Horizontal Showcase ---
let projIdx = -1;
const pIndex = document.getElementById('p-index')!;
const pTitle = document.getElementById('p-title')!;
const pMeta = document.getElementById('p-meta')!;
const pPlatform = document.getElementById('p-platform')!;
const pWhy = document.getElementById('p-why')!;
const pLine = document.getElementById('p-line')!;
const pKicker = document.getElementById('p-kicker')!;
const pCount = document.getElementById('p-count')!;
const pTags = document.getElementById('p-tags')!;
const pFrame = document.getElementById('p-frame')!;
const pExt = document.getElementById('p-ext-link') as HTMLAnchorElement;
const pLive = document.getElementById('p-live-link') as HTMLAnchorElement;

function renderPartTime(idx: number): void {
  const clamped = ((idx % PART_TIME_PROJECTS.length) + PART_TIME_PROJECTS.length) % PART_TIME_PROJECTS.length;
  if (clamped === projIdx) return;
  projIdx = clamped;
  const item = PART_TIME_PROJECTS[projIdx];

  pKicker.textContent = item.kicker;
  pCount.textContent = `${String(projIdx + 1).padStart(2, '0')} / ${String(PART_TIME_PROJECTS.length).padStart(2, '0')}`;
  pTitle.textContent = item.title;
  pMeta.textContent = item.meta;
  pPlatform.textContent = `Platform: ${item.platform}`;
  pWhy.innerHTML = item.whyCreated ? `<strong>Why I created this</strong>${escapeHtml(item.whyCreated)}` : '';
  pWhy.hidden = !item.whyCreated;
  pLine.textContent = item.line;
  pTags.innerHTML = renderTags(item.tags);

  if (item.extUrl) {
    pExt.hidden = false;
    pExt.href = item.extUrl;
    pExt.innerHTML = `${getOfficialTechSvg('GitHub', 13)} ${escapeHtml(item.extLabel ?? 'GitHub ↗')}`;
  } else {
    pExt.hidden = true;
  }

  if (item.liveUrl) {
    pLive.hidden = false;
    pLive.href = item.liveUrl;
    pLive.textContent = item.liveLabel ?? 'Live ↗';
  } else {
    pLive.hidden = true;
  }

  if (item.img) {
    pFrame.innerHTML = `<img src="${escapeHtml(item.img)}" alt="${escapeHtml(item.title)} screenshot" loading="lazy" />`;
  } else {
    pFrame.innerHTML = `
      <div class="w-visual-card">
        <span class="w-visual-kicker">${escapeHtml(item.kicker)}</span>
        <div>
          <div class="w-visual-stat">${escapeHtml(item.stat)}</div>
          <p class="w-visual-sub">${escapeHtml(item.statSub)}</p>
        </div>
        <span style="font-family:var(--font-mono);font-size:0.75rem;color:var(--ink-45);">Open monograph for architecture &amp; trade-offs</span>
      </div>
    `;
  }

  Array.from(pIndex.querySelectorAll('button')).forEach((b, i) => b.classList.toggle('is-active', i === projIdx));
}

PART_TIME_PROJECTS.forEach((item, i) => {
  const li = document.createElement('li');
  li.innerHTML = `<button type="button"><small>${String(i + 1).padStart(2, '0')}</small><span>${escapeHtml(item.title)}</span></button>`;
  li.querySelector('button')!.addEventListener('click', () => renderPartTime(i));
  pIndex.appendChild(li);
});
document.getElementById('p-prev')!.addEventListener('click', () => renderPartTime(projIdx - 1));
document.getElementById('p-next')!.addEventListener('click', () => renderPartTime(projIdx + 1));
renderPartTime(0);

// --- Scroll-Driven Left-to-Right Progression on Desktop (>= 960px) ---
function bindScrollTrack(trackId: string, count: number, onStep: (idx: number) => void): void {
  const track = document.getElementById(trackId);
  if (!track) return;
  let ticking = false;
  const update = () => {
    ticking = false;
    if (window.innerWidth < 960) return;
    const rect = track.getBoundingClientRect();
    const scrollable = Math.max(1, rect.height - window.innerHeight);
    const progress = Math.min(0.9999, Math.max(0, -rect.top / scrollable));
    if (rect.top <= 120 && rect.bottom >= window.innerHeight * 0.4) {
      onStep(Math.floor(progress * count));
    }
  };
  window.addEventListener(
    'scroll',
    () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    },
    { passive: true }
  );
}
bindScrollTrack('work-scroll-track', WORK_EXPERIENCE_ITEMS.length, renderWork);
bindScrollTrack('proj-scroll-track', PART_TIME_PROJECTS.length, renderPartTime);

// --- 3D Clinical Lab Modal (Opened ONLY from Work Experience / Monograph) ---
const labModal = document.getElementById('lab-modal')!;
const labPills = Array.from(document.querySelectorAll<HTMLButtonElement>('#lab-modal-pills .lab-tab'));

function openLab(mod?: ModalityId): void {
  const target = mod ?? WORK_EXPERIENCE_ITEMS[workIdx].modality ?? 'ultrasound';
  labModal.hidden = false;
  document.body.style.overflow = 'hidden';
  labPills.forEach((b) => b.classList.toggle('is-active', b.dataset.mod === target));
  sceneMgr.openLabModal(target);
}

function closeLab(): void {
  labModal.hidden = true;
  document.body.style.overflow = '';
  sceneMgr.closeLabModal();
}

document.getElementById('w-lab-btn')!.addEventListener('click', () => openLab());
document.getElementById('lab-close-btn')!.addEventListener('click', closeLab);
document.getElementById('lab-scan-btn')!.addEventListener('click', () => sceneMgr.triggerScanWave());
document.getElementById('lab-cutaway-btn')!.addEventListener('click', () => sceneMgr.toggleCutaway());
document.getElementById('lab-vol-btn')!.addEventListener('click', () => sceneMgr.toggleVolumetricScan());
document.getElementById('lab-reset-btn')!.addEventListener('click', () => sceneMgr.resetLabView());
labPills.forEach((b) =>
  b.addEventListener('click', () => {
    const mod = b.dataset.mod as ModalityId;
    labPills.forEach((p) => p.classList.toggle('is-active', p === b));
    sceneMgr.setWorkModality(mod);
  })
);

// --- Case-Study Vertical Monograph Modal ---
const csModal = document.getElementById('cs-modal')!;
const mBody = document.getElementById('m-body')!;
const mKicker = document.getElementById('m-kicker')!;

function openMonograph(items: ShowcaseItem[], idx: number, onSelect: (i: number) => void, allowLab: boolean): void {
  const p = items[idx];
  const nextIdx = (idx + 1) % items.length;
  const nextP = items[nextIdx];
  mKicker.textContent = p.kicker;

  const actions = [
    p.extUrl ? `<a class="btn btn-ghost" href="${escapeHtml(p.extUrl)}" target="_blank" rel="noopener noreferrer">${getOfficialTechSvg('GitHub', 13)} ${escapeHtml(p.extLabel ?? 'GitHub ↗')}</a>` : '',
    p.liveUrl ? `<a class="btn btn-solid" href="${escapeHtml(p.liveUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(p.liveLabel ?? 'Live ↗')}</a>` : '',
  ].join('');

  const embeddedLab = allowLab && p.modality
    ? `
      <section class="cs-sec" style="padding-top:16px;">
        <div class="w-frame w-frame-3d" style="margin-top:8px;height:min(52vh,440px);aspect-ratio:auto;">
          <div class="w-3d-hud">
            <span>3D LAB // ${escapeHtml(p.modality.toUpperCase())}</span>
            <span>DRAG TO ORBIT &middot; SCROLL TO ZOOM</span>
          </div>
          <div id="m-lab-stage" class="w-3d-slot"></div>
          <div style="position:absolute;bottom:10px;left:12px;right:12px;z-index:4;display:flex;flex-wrap:wrap;gap:6px;justify-content:center;">
            <button type="button" class="lab-tab" id="m-lab-scan">Trigger Scan Wave</button>
            <button type="button" class="lab-tab" id="m-lab-cut">MRI Cutaway</button>
            <button type="button" class="lab-tab" id="m-lab-vol">MRI Slice</button>
            <button type="button" class="lab-tab" id="m-lab-reset">Reset View</button>
          </div>
        </div>
      </section>
    `
    : '';

  mBody.innerHTML = `
    <h1 class="cs-title" id="m-title" style="font-size:clamp(1.75rem,3vw,2.65rem);margin-bottom:8px;">${escapeHtml(p.title)}</h1>
    <p class="w-platform" style="margin-bottom:10px;">Platform: ${escapeHtml(p.platform)}</p>
    <p class="cs-lead" style="font-size:1.05rem;margin-bottom:16px;max-width:66ch;">${escapeHtml(p.line)}</p>
    ${actions ? `<div style="display:flex;flex-wrap:wrap;gap:10px;margin-bottom:18px;">${actions}</div>` : ''}
    ${p.img ? `<div class="w-frame" style="margin-bottom:20px;"><img src="${escapeHtml(p.img)}" alt="${escapeHtml(p.title)} screenshot" /></div>` : ''}
    ${p.whyCreated ? `<section class="cs-sec" style="padding-top:14px;"><div class="sec-head"><p class="sec-lbl">Why I Created This</p><div class="sec-copy"><p>${escapeHtml(p.whyCreated)}</p></div></div></section>` : ''}
    <section class="cs-sec" style="padding-top:14px;"><div class="sec-head"><p class="sec-lbl">The Brief</p><div class="sec-copy"><p>${escapeHtml(p.brief)}</p></div></div></section>
    <section class="cs-sec" style="padding-top:14px;">
      <div class="sec-head"><p class="sec-lbl">Approach</p><div class="sec-copy"><p>${escapeHtml(p.approach)}</p></div></div>
      <div class="cs-trade" style="margin-top:16px;padding-top:14px;"><h3 class="cs-trade-h">Trade-offs</h3><p>${escapeHtml(p.tradeoff)}</p></div>
    </section>
    <section class="cs-sec" style="padding-top:14px;"><div class="sec-head"><p class="sec-lbl">Details &amp; Stack</p><div class="sec-copy"><p>${escapeHtml(p.details)}</p><div class="w-tags" style="margin-top:12px;">${renderTags(p.tags)}</div></div></div></section>
    <section class="cs-sec" style="padding-top:14px;"><div class="sec-head"><p class="sec-lbl">Results</p><div class="sec-copy"><div class="cs-num">${p.kpis.map(([k, v]) => `<div><b>${escapeHtml(k)}</b><span>${escapeHtml(v)}</span></div>`).join('')}</div></div></div></section>
    ${embeddedLab}
    <nav class="cs-foot-nav" style="margin-top:28px;padding-top:18px;">
      <button type="button" class="btn btn-ghost" id="m-back-all">&larr; Back</button>
      <button type="button" class="cs-nxt" id="m-next-proj"><div class="cs-nxt-l">Next</div><div class="cs-nxt-a">${escapeHtml(nextP.title)} &rarr;</div></button>
    </nav>
  `;

  csModal.hidden = false;
  csModal.scrollTop = 0;
  document.body.style.overflow = 'hidden';

  if (allowLab && p.modality) {
    const mLabStage = document.getElementById('m-lab-stage');
    sceneMgr.openLabModal(p.modality, mLabStage);
    document.getElementById('m-lab-scan')?.addEventListener('click', () => sceneMgr.triggerScanWave());
    document.getElementById('m-lab-cut')?.addEventListener('click', () => sceneMgr.toggleCutaway());
    document.getElementById('m-lab-vol')?.addEventListener('click', () => sceneMgr.toggleVolumetricScan());
    document.getElementById('m-lab-reset')?.addEventListener('click', () => sceneMgr.resetLabView());
  }

  document.getElementById('m-back-all')!.addEventListener('click', closeMonograph);
  document.getElementById('m-next-proj')!.addEventListener('click', () => {
    onSelect(nextIdx);
    openMonograph(items, nextIdx, onSelect, allowLab);
  });
}

function closeMonograph(): void {
  csModal.hidden = true;
  document.body.style.overflow = '';
  sceneMgr.closeLabModal();
}

document.getElementById('w-open-btn')!.addEventListener('click', () => openMonograph(WORK_EXPERIENCE_ITEMS, workIdx, renderWork, true));
document.getElementById('p-open-btn')!.addEventListener('click', () => openMonograph(PART_TIME_PROJECTS, projIdx, renderPartTime, false));
document.getElementById('m-close-top')!.addEventListener('click', closeMonograph);
document.getElementById('m-close-btn')!.addEventListener('click', closeMonograph);
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    if (!labModal.hidden) closeLab();
    else if (!csModal.hidden) closeMonograph();
  }
});

// --- Technical Breadth & Stack (Scroll-Driven 5-Layer Explorer) ---
let stackIdx = -1;
const stackLayers = document.getElementById('stack-layers')!;
const stackDetail = document.getElementById('stack-detail')!;
const stackCount = document.getElementById('stack-count')!;
function renderLayer(idx: number): void {
  const clamped = ((idx % TECH_LAYERS.length) + TECH_LAYERS.length) % TECH_LAYERS.length;
  if (clamped === stackIdx) return;
  stackIdx = clamped;
  const l = TECH_LAYERS[stackIdx];
  stackCount.textContent = `${String(stackIdx + 1).padStart(2, '0')} / ${String(TECH_LAYERS.length).padStart(2, '0')}`;
  stackDetail.innerHTML = `
    <div>
      <h3>${escapeHtml(l.name)}</h3>
      <p>${escapeHtml(l.desc)}</p>
      <div class="w-tags">${renderTags(l.tags)}</div>
    </div>
    <div class="stack-applied">
      <span class="w-kicker">Applied In Production</span>
      <ul class="exp-bullets" style="margin-top:8px;">
        ${l.appliedIn.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}
      </ul>
    </div>
  `;
  Array.from(stackLayers.querySelectorAll('button')).forEach((b, i) => b.classList.toggle('is-active', i === stackIdx));
}
TECH_LAYERS.forEach((l, i) => {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'stack-btn';
  b.innerHTML = `<span>${escapeHtml(l.name)}</span><span>${escapeHtml(l.badge)}</span>`;
  b.addEventListener('click', () => renderLayer(i));
  stackLayers.appendChild(b);
});
document.getElementById('stack-prev')?.addEventListener('click', () => renderLayer(stackIdx - 1));
document.getElementById('stack-next')?.addEventListener('click', () => renderLayer(stackIdx + 1));
renderLayer(0);
bindScrollTrack('stack-scroll-track', TECH_LAYERS.length, renderLayer);

// --- Scroll Cue Button ---
document.getElementById('scroll-cue-btn')?.addEventListener('click', () => {
  document.getElementById('work')?.scrollIntoView({ behavior: 'smooth' });
});

// --- Contact Actions, Quick CV Summary & 3D Asset Licenses Dialogs ---
const contactGhIcon = document.getElementById('contact-gh-icon');
if (contactGhIcon) contactGhIcon.innerHTML = getOfficialTechSvg('GitHub', 18);

const copyEmailBtn = document.getElementById('copy-email-btn');
copyEmailBtn?.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText('aman.saxena2898@gmail.com');
    copyEmailBtn.textContent = 'Copied: aman.saxena2898@gmail.com';
    setTimeout(() => {
      copyEmailBtn.textContent = 'Copy: aman.saxena2898@gmail.com';
    }, 2000);
  } catch {
    // Fallback ignored
  }
});

const resumeDialog = document.getElementById('resume-dialog') as HTMLDialogElement | null;
const creditsDialog = document.getElementById('credits-dialog') as HTMLDialogElement | null;
const creditsCanvas = document.getElementById('credits-3d-canvas') as HTMLCanvasElement | null;
const creditsHudModel = document.getElementById('credits-hud-model');
const creditsSpinBtn = document.getElementById('credits-spin-btn');

function selectCreditModel(glbPath: string): void {
  if (creditsHudModel) {
    creditsHudModel.textContent = (glbPath.split('/').pop() ?? glbPath).toUpperCase();
  }
  document.querySelectorAll<HTMLTableRowElement>('#credits-tbody tr').forEach((tr) => {
    const match = tr.dataset.glb === glbPath;
    tr.classList.toggle('is-selected', match);
    const btn = tr.querySelector('button');
    if (btn) btn.classList.toggle('is-active', match);
  });
  if (creditsCanvas) void sceneMgr.openCreditsViewer(creditsCanvas, glbPath);
}

document.getElementById('open-resume-summary-btn')?.addEventListener('click', () => resumeDialog?.showModal());
document.getElementById('head-quick-summary')?.addEventListener('click', () => resumeDialog?.showModal());
document.getElementById('footer-credits-btn')?.addEventListener('click', () => {
  creditsDialog?.showModal();
  const activeRow = document.querySelector<HTMLTableRowElement>('#credits-tbody tr.is-selected');
  selectCreditModel(activeRow?.dataset.glb ?? './models/asteroid_rq36.glb');
});

document.querySelectorAll<HTMLTableRowElement>('#credits-tbody tr').forEach((tr) => {
  tr.addEventListener('click', () => {
    if (tr.dataset.glb) selectCreditModel(tr.dataset.glb);
  });
});

creditsSpinBtn?.addEventListener('click', () => {
  const on = sceneMgr.toggleCreditsAutoRotate();
  creditsSpinBtn.classList.toggle('is-active', on);
  creditsSpinBtn.textContent = `Auto-Rotate: ${on ? 'On' : 'Off'}`;
});
document.getElementById('credits-reset-btn')?.addEventListener('click', () => sceneMgr.resetCreditsView());
creditsDialog?.addEventListener('close', () => sceneMgr.closeCreditsViewer());

document.querySelectorAll<HTMLButtonElement>('[data-close-dialog]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const id = btn.dataset.closeDialog;
    if (id) (document.getElementById(id) as HTMLDialogElement | null)?.close();
  });
});

// --- Mobile Navigation Drawer ---
const mobileToggle = document.getElementById('head-mobile-toggle');
const mobileDrawer = document.getElementById('v7-mobile-drawer');
const drawerBackdrop = document.getElementById('v7-drawer-backdrop');
const drawerClose = document.getElementById('v7-drawer-close');

function setMobileDrawer(open: boolean): void {
  if (!mobileDrawer || !drawerBackdrop || !mobileToggle) return;
  mobileToggle.setAttribute('aria-expanded', String(open));
  mobileDrawer.hidden = !open;
  drawerBackdrop.hidden = !open;
}

mobileToggle?.addEventListener('click', () => setMobileDrawer(mobileDrawer?.hidden ?? true));
drawerClose?.addEventListener('click', () => setMobileDrawer(false));
drawerBackdrop?.addEventListener('click', () => setMobileDrawer(false));
document.getElementById('drawer-quick-summary')?.addEventListener('click', () => {
  setMobileDrawer(false);
  resumeDialog?.showModal();
});
document.getElementById('v7-drawer-links')?.addEventListener('click', (e) => {
  if ((e.target as HTMLElement).closest('a[href^="#"]')) setMobileDrawer(false);
});

// --- Brand, Home Link Visibility (only when scrolled past Hero) & Header Active Section ---
const headBrand = document.getElementById('head-brand');
const headHomeLink = document.getElementById('head-home-link');
const drawerHomeLink = document.getElementById('drawer-home-link');
const heroEl = document.getElementById('top-hero');

if (heroEl && 'IntersectionObserver' in window) {
  const heroVisObs = new IntersectionObserver(
    (entries) => {
      const scrolledPastHero = !entries[0].isIntersecting && entries[0].boundingClientRect.top < 0;
      if (headBrand) headBrand.classList.toggle('is-visible', scrolledPastHero);
      if (headHomeLink) headHomeLink.hidden = !scrolledPastHero;
      if (drawerHomeLink) drawerHomeLink.hidden = !scrolledPastHero;
    },
    { threshold: 0.1 }
  );
  heroVisObs.observe(heroEl);
}

const navLinks = Array.from(
  document.querySelectorAll<HTMLAnchorElement>('.head-nav a[href^="#"], #v7-drawer-links a[href^="#"]')
);
const obs = new IntersectionObserver(
  (entries) => {
    const vis = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
    if (vis[0]) {
      const id = '#' + vis[0].target.id;
      navLinks.forEach((a) => a.classList.toggle('is-active', a.getAttribute('href') === id));
    }
  },
  { rootMargin: '-20% 0px -65% 0px' }
);
['top-hero', 'work', 'projects', 'stack', 'about', 'contact'].forEach((id) => {
  const el = document.getElementById(id);
  if (el) obs.observe(el);
});

// --- Infinite Scroll Loop on Main Page (Bottom -> Top, Top -> Bottom) ---
let loopCooldown = 0;
window.addEventListener(
  'wheel',
  (e) => {
    if (!csModal.hidden || !labModal.hidden) return;
    const now = performance.now();
    if (now - loopCooldown < 950) return;

    const atTop = window.scrollY <= 2;
    const atBottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 4;

    if (atBottom && e.deltaY > 18) {
      loopCooldown = now;
      window.scrollTo({ top: 0, behavior: 'auto' });
    } else if (atTop && e.deltaY < -18) {
      loopCooldown = now;
      window.scrollTo({ top: document.documentElement.scrollHeight - window.innerHeight, behavior: 'auto' });
    }
  },
  { passive: true }
);
