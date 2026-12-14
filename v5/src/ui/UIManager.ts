import { SPACE_COMPANIONS } from '../data/companions';
import {
  CHAPTERS,
  MODALITIES,
  PROJECTS,
  TECH_NODES,
  TIMELINE,
  type ModalitySpec,
  type ProjectCaseStudy,
  type ProjectDomainCategory,
  type TechNode,
} from '../data/portfolioData';
import { getOfficialTechSvg, getTechInlineSvg } from '../data/techIcons';
import type { ExperienceManager } from '../experience/ExperienceManager';
import {
  MODALITY_HOTSPOTS,
  type ModalityId,
  type ProjectedClinicalHotspot,
} from '../experience/HealthcareImagingTrack';

const RING_CIRCUMFERENCE = 2 * Math.PI * 12;
const CANONICAL_EMAIL = 'aman.saxena2898@gmail.com';

export class UIManager {
  private exp: ExperienceManager;
  private activeLayerFilter = 2; // Default to Layer 2 (Languages & Web: 5 concise chips, zero 17-pill wall)
  private activeProjectCategory: 'all' | ProjectDomainCategory = 'all';
  private copyToggleFlag = false;
  private hotspotEls = new Map<string, HTMLButtonElement>();

  constructor(exp: ExperienceManager) {
    this.exp = exp;
  }

  public init(): void {
    this.buildCircularScrollText();
    this.cloneHeroForInfiniteLoop();
    this.buildChapterRail();
    this.buildSplitNavChapters();
    this.buildTrackAChipsAndInspector();
    this.bindTrackALayerTabs();
    this.bindTrackBModalityControls();
    this.buildClinicalHotspotPinsAndPlayground();
    this.buildProjectsGrid();
    this.bindProjectFilterTabs();
    this.buildTimelineList();
    this.buildCompanionsList();
    this.bindTopHudAndDialogs();
    this.bindCopyEmail();

    this.renderTechInspector(this.exp.techTrack.getSelectedNode());
    this.renderModalityPanel(MODALITIES[0]);
    this.updateChapterProgress(0, 0);
  }

  public setRendererBadge(label: string, isFallback: boolean): void {
    const badge = document.getElementById('renderer-badge');
    if (badge) {
      badge.textContent = label;
    }
    if (isFallback) {
      const fb = document.getElementById('atmospheric-fallback');
      if (fb) fb.hidden = false;
    }
  }

  public updatePreloader(ratio: number, label: string): void {
    const pct = Math.round(Math.min(1, Math.max(0.15, ratio)) * 100);
    const pctEl = document.getElementById('preloader-percent');
    const lblEl = document.getElementById('preloader-label');
    const barEl = document.getElementById('preloader-bar-fill');

    if (pctEl) pctEl.textContent = `${pct}%`;
    if (lblEl) lblEl.textContent = `Loaded ${label}`;
    if (barEl) barEl.style.width = `${pct}%`;

    if (pct >= 100) {
      window.setTimeout(() => this.hidePreloader(), 400);
    }
  }

  public hidePreloader(): void {
    const pre = document.getElementById('preloader');
    if (pre) pre.classList.add('is-done');
  }

  private buildCircularScrollText(): void {
    const ring = document.getElementById('circular-text-ring');
    if (!ring) return;
    const text = 'SCROLL TO EXPLORE • SYSTEMS & AI • ';
    const chars = Array.from(text);
    const step = 360 / chars.length;

    const frag = document.createDocumentFragment();
    chars.forEach((ch, idx) => {
      const span = document.createElement('span');
      span.className = 'circular-char';
      span.textContent = ch;
      span.style.transform = `rotate(${(idx * step).toFixed(2)}deg)`;
      frag.appendChild(span);
    });
    ring.appendChild(frag);
  }

  private cloneHeroForInfiniteLoop(): void {
    const journey = document.getElementById('scroll-journey');
    const hero = document.getElementById('galaxy');
    if (!journey || !hero || document.getElementById('galaxy-loop-clone')) return;

    const clone = hero.cloneNode(true) as HTMLElement;
    clone.id = 'galaxy-loop-clone';
    clone.classList.add('loop-clone-hero');
    clone.setAttribute('aria-hidden', 'true');
    clone.removeAttribute('data-chapter-index');

    clone.querySelectorAll('[id]').forEach((el) => {
      if (el.id === 'hero-copy-email-btn') {
        el.removeAttribute('id');
        el.setAttribute('data-clone-email-btn', 'true');
      } else {
        el.removeAttribute('id');
      }
    });

    clone.querySelectorAll<HTMLElement>('a, button').forEach((ctrl) => {
      ctrl.tabIndex = -1;
    });

    clone.querySelector('[data-clone-email-btn]')?.addEventListener('click', (e) => {
      void this.copyCanonicalEmail(e.currentTarget as HTMLButtonElement);
    });

    journey.appendChild(clone);
  }

  private buildChapterRail(): void {
    const rail = document.getElementById('chapter-rail');
    if (!rail) return;

    CHAPTERS.forEach((ch, index) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'rail-dot-btn';
      btn.dataset.railIndex = String(index);
      btn.setAttribute('aria-label', `Jump to ${ch.num}: ${ch.shortTitle}`);

      btn.innerHTML = `
        <svg class="rail-ring-svg" viewBox="0 0 28 28" aria-hidden="true">
          <circle class="rail-ring-bg" cx="14" cy="14" r="12"></circle>
          <circle class="rail-ring-fg" cx="14" cy="14" r="12"></circle>
        </svg>
        <span class="rail-dot-core" aria-hidden="true"></span>
        <span class="rail-tooltip">${ch.num} &middot; ${this.escapeHtml(ch.shortTitle)}</span>
      `;

      btn.addEventListener('click', () => {
        this.exp.notifyProgrammaticJump();
        document.getElementById(ch.id)?.scrollIntoView({ behavior: 'smooth' });
      });

      rail.appendChild(btn);
    });
  }

  public updateChapterProgress(chapterIndex: number, localProgress: number, _isReturnWarp = false): void {
    const chapter = CHAPTERS[chapterIndex] ?? CHAPTERS[0];

    const hudNum = document.getElementById('hud-active-num');
    if (hudNum) hudNum.textContent = chapter.num;

    document.querySelectorAll<HTMLAnchorElement>('.hud-track-link').forEach((link) => {
      const targetId = link.dataset.jumpChapter;
      link.classList.toggle('is-active', targetId === chapter.id);
    });

    document.querySelectorAll<HTMLButtonElement>('.rail-dot-btn').forEach((btn, idx) => {
      const isActive = idx === chapterIndex;
      btn.classList.toggle('is-active', isActive);
      const fg = btn.querySelector<SVGCircleElement>('.rail-ring-fg');
      if (fg) {
        if (idx < chapterIndex) {
          fg.style.strokeDashoffset = '0';
        } else if (isActive) {
          const clamped = Math.max(0.12, Math.min(1, localProgress));
          fg.style.strokeDashoffset = String(RING_CIRCUMFERENCE * (1 - clamped));
        } else {
          fg.style.strokeDashoffset = String(RING_CIRCUMFERENCE);
        }
      }
    });
  }

  private buildSplitNavChapters(): void {
    const list = document.getElementById('nav-chapter-list');
    const navDialog = document.getElementById('nav-dialog') as HTMLDialogElement | null;
    if (!list) return;

    for (const ch of CHAPTERS) {
      const link = document.createElement('a');
      link.href = `#${ch.id}`;
      link.className = 'nav-chapter-item';
      link.innerHTML = `
        <span><strong class="mono-index">${ch.num}</strong> &nbsp;${this.escapeHtml(ch.shortTitle)}</span>
        <span class="nav-chapter-sub">${this.escapeHtml(ch.navSubtitle)}</span>
      `;
      link.addEventListener('click', () => {
        this.exp.notifyProgrammaticJump();
        navDialog?.close();
      });
      list.appendChild(link);
    }

    document
      .querySelectorAll<HTMLAnchorElement>('[data-dialog-jump], [data-jump-chapter], .brand-mark')
      .forEach((shortcut) => {
        shortcut.addEventListener('click', () => {
          this.exp.notifyProgrammaticJump();
          if (shortcut.hasAttribute('data-dialog-jump')) {
            navDialog?.close();
          }
        });
      });
  }

  // --- Track A: Calm 4-Layer Stack Chips & Flattened Inspector ---

  private buildTrackAChipsAndInspector(): void {
    const container = document.getElementById('tech-node-chips');
    if (!container) return;
    container.innerHTML = '';

    const selectedId = this.exp.techTrack.getSelectedNode().id;
    const filtered = TECH_NODES.filter((n) => n.layer === this.activeLayerFilter);

    for (const node of filtered) {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = `node-chip${node.id === selectedId ? ' is-selected' : ''}`;
      chip.dataset.nodeId = node.id;
      chip.title = node.label;
      chip.innerHTML = `${getTechInlineSvg(node.id, 16)}<span>${this.escapeHtml(node.shortLabel)}</span>`;
      chip.addEventListener('click', () => {
        this.exp.techTrack.selectNode(node.id, true);
      });
      container.appendChild(chip);
    }
  }

  private bindTrackALayerTabs(): void {
    const tabs = Array.from(document.querySelectorAll<HTMLButtonElement>('#technology .layer-tab'));
    this.bindAccessibleTablist(tabs, (tab) => {
      this.activeLayerFilter = Number(tab.dataset.layer ?? '2');
      this.buildTrackAChipsAndInspector();
      const firstMatch = TECH_NODES.find((n) => n.layer === this.activeLayerFilter);
      if (firstMatch) {
        this.exp.techTrack.selectNode(firstMatch.id, true);
      }
    });
  }

  public renderTechInspector(node: TechNode): void {
    // If user clicked a 3D medallion in a different layer (e.g. Layer 1-4), sync active layer tab & chip bar automatically!
    if (node.layer >= 1 && node.layer <= 4 && node.layer !== this.activeLayerFilter) {
      this.activeLayerFilter = node.layer;
      document.querySelectorAll<HTMLButtonElement>('#technology .layer-tab').forEach((t) => {
        const match = Number(t.dataset.layer) === node.layer;
        t.setAttribute('aria-selected', String(match));
        t.tabIndex = match ? 0 : -1;
      });
      this.buildTrackAChipsAndInspector();
    }

    document.querySelectorAll<HTMLButtonElement>('.node-chip').forEach((chip) => {
      chip.classList.toggle('is-selected', chip.dataset.nodeId === node.id);
    });

    const inspector = document.getElementById('tech-inspector');
    if (!inspector) return;

    const conceptsHtml = node.concepts
      .map((c) => `<span class="concept-badge">${this.escapeHtml(c)}</span>`)
      .join('');

    const linkedProjects = PROJECTS.filter((p) => node.projectIds.includes(p.id));
    const projectsHtml = linkedProjects
      .map(
        (p) => `
        <button type="button" class="btn-secondary btn-compact" data-open-project="${p.id}">
          ${this.escapeHtml(p.title)} &nearr;
        </button>
      `
      )
      .join('');

    inspector.innerHTML = `
      <div class="inspector-chain">
        <span class="mono-tag">${this.escapeHtml(node.layerName)}</span>
        <span class="mono-index">&rarr; Concepts &rarr; Production Proof &rarr; System</span>
      </div>
      <div class="inspector-title-row">
        <span class="inspector-icon-badge">${getTechInlineSvg(node.id, 28)}</span>
        <h3 class="inspector-title">${this.escapeHtml(node.label)}</h3>
      </div>
      <div class="inspector-concepts">${conceptsHtml}</div>
      <p class="body-copy" style="margin-bottom: 6px;">${this.escapeHtml(node.implementation)}</p>
      <div class="inspector-projects">${projectsHtml}</div>
    `;

    inspector.querySelectorAll<HTMLButtonElement>('[data-open-project]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const pid = btn.dataset.openProject;
        if (pid) this.openProjectCaseStudy(pid);
      });
    });
  }

  // --- Track B: Healthcare Imaging & Universal 4-Modality Full-Stage 3D Specimen Lab ---

  private bindTrackBModalityControls(): void {
    const tabs = Array.from(document.querySelectorAll<HTMLButtonElement>('.modality-tab'));
    const panel = document.getElementById('modality-panel');

    this.bindAccessibleTablist(tabs, async (tab) => {
      const modId = (tab.dataset.modality ?? 'ultrasound') as ModalityId;
      if (panel) {
        panel.setAttribute('aria-labelledby', tab.id);
      }
      await this.switchClinicalModality(modId);
    });

    const slider = document.getElementById('mod-primary-slider') as HTMLInputElement | null;
    const secondaryBtn = document.getElementById('mod-secondary-btn');
    const caseBtn = document.getElementById('mod-case-study-btn');

    slider?.addEventListener('input', () => {
      const val = Number(slider.value) / 100;
      this.exp.healthcareTrack.setPrimaryControlValue(val, true);
      this.syncSliderReadouts(val);
    });

    secondaryBtn?.addEventListener('click', () => {
      const active = this.exp.healthcareTrack.triggerSecondaryAction();
      const modId = this.exp.healthcareTrack.getActiveModality();
      if (modId === 'ct') {
        const banner = document.getElementById('mod-warning-banner');
        if (banner) {
          banner.style.borderColor = active ? '#fbbf24' : 'rgba(251, 191, 36, 0.55)';
        }
      }
      this.syncPlaygroundControls();
    });

    caseBtn?.addEventListener('click', () => {
      const activeId = this.exp.healthcareTrack.getActiveModality();
      const spec = MODALITIES.find((m) => m.id === activeId);
      if (spec) {
        this.openProjectCaseStudy(spec.relatedProjectId);
      }
    });
  }

  private async switchClinicalModality(modId: ModalityId): Promise<void> {
    const spec = await this.exp.healthcareTrack.setActiveModality(modId);
    this.renderModalityPanel(spec);
    this.rebuildHotspotPinDom(modId);
    this.syncPlaygroundControls();

    // Sync both Chapter 04 tabs and in-lab modality pills
    document.querySelectorAll<HTMLButtonElement>('.modality-tab').forEach((t) => {
      const active = t.dataset.modality === modId;
      t.setAttribute('aria-selected', String(active));
      t.tabIndex = active ? 0 : -1;
    });
    document.querySelectorAll<HTMLButtonElement>('.pg-mod-pill').forEach((pill) => {
      pill.classList.toggle('is-active', pill.dataset.pgMod === modId);
    });
  }

  private rebuildHotspotPinDom(modId: ModalityId): void {
    const layer = document.getElementById('mri-hotspot-layer');
    if (!layer) return;
    layer.innerHTML = '';
    this.hotspotEls.clear();

    const specs = MODALITY_HOTSPOTS[modId] ?? [];
    for (const spec of specs) {
      const pin = document.createElement('button');
      pin.type = 'button';
      pin.className = 'mri-hotspot-pin';
      pin.dataset.hotspotId = spec.id;
      pin.setAttribute('aria-label', `${spec.num} ${spec.title}: ${spec.subtitle}`);
      pin.innerHTML = `
        <span class="pin-rings" aria-hidden="true">
          <span class="pin-ring-outer"></span>
          <span class="pin-ring-inner">${spec.num}</span>
        </span>
        <span class="pin-label">${this.escapeHtml(spec.title)}</span>
      `;
      pin.addEventListener('click', () => {
        const activated = this.exp.healthcareTrack.activateHotspot(spec.id);
        this.updateHotspotCallout(activated.num, activated.title, activated.detail);
        this.syncSliderReadouts(this.exp.healthcareTrack.getPrimaryControlValue());
        this.syncPlaygroundControls();
      });
      layer.appendChild(pin);
      this.hotspotEls.set(spec.id, pin);
    }

    if (specs.length > 0) {
      this.updateHotspotCallout(specs[0].num, specs[0].title, specs[0].detail);
    }
  }

  private buildClinicalHotspotPinsAndPlayground(): void {
    this.rebuildHotspotPinDom(this.exp.healthcareTrack.getActiveModality());

    document.getElementById('enter-mri-playground-btn')?.addEventListener('click', () => {
      void this.enterClinicalPlayground();
    });

    document.getElementById('inline-cutaway-btn')?.addEventListener('click', () => {
      this.exp.healthcareTrack.toggleMriCutaway();
      this.syncPlaygroundControls();
    });

    document.getElementById('inline-scan-btn')?.addEventListener('click', () => {
      this.exp.healthcareTrack.toggleMriVolumetricScan();
      this.syncPlaygroundControls();
    });

    // In-Lab 4-Modality Switcher Pills
    document.querySelectorAll<HTMLButtonElement>('.pg-mod-pill').forEach((pill) => {
      pill.addEventListener('click', () => {
        const targetMod = (pill.dataset.pgMod ?? 'ultrasound') as ModalityId;
        void this.switchClinicalModality(targetMod);
      });
    });

    // Full-Stage Playground Dock Controls
    document.getElementById('pg-cutaway-btn')?.addEventListener('click', () => {
      const open = this.exp.healthcareTrack.toggleMriCutaway();
      const spec = MODALITY_HOTSPOTS.mr[0];
      this.updateHotspotCallout(
        spec.num,
        open ? 'Cryostat Peeled Open - NbTi Coils Exposed' : 'Cryostat Clamshell Closed',
        spec.detail
      );
      this.syncPlaygroundControls();
    });

    const pgSlider = document.getElementById('pg-table-slider') as HTMLInputElement | null;
    pgSlider?.addEventListener('input', () => {
      const val = Number(pgSlider.value) / 100;
      this.exp.healthcareTrack.setPrimaryControlValue(val, true);
      this.syncSliderReadouts(val);
      this.syncPlaygroundControls();
    });

    document.getElementById('pg-scan-btn')?.addEventListener('click', () => {
      const scanning = this.exp.healthcareTrack.toggleMriVolumetricScan();
      const spec = MODALITY_HOTSPOTS.mr[2];
      this.updateHotspotCallout(
        spec.num,
        scanning ? 'RF Spin-Echo Volumetric Scan: ACTIVE' : 'RF Spin-Echo Volumetric Scan: STANDBY',
        spec.detail
      );
      this.syncPlaygroundControls();
    });

    document.getElementById('pg-secondary-btn')?.addEventListener('click', () => {
      this.exp.healthcareTrack.triggerSecondaryAction();
      this.syncPlaygroundControls();
    });

    document.getElementById('pg-reset-btn')?.addEventListener('click', () => {
      this.exp.healthcareTrack.resetInteractiveView();
    });

    document.getElementById('pg-exit-btn')?.addEventListener('click', () => {
      this.exitClinicalPlayground();
    });
  }

  public async enterClinicalPlayground(): Promise<void> {
    const hcSection = document.getElementById('healthcare');
    if (hcSection) {
      this.exp.notifyProgrammaticJump();
      hcSection.scrollIntoView({ behavior: 'instant' as ScrollBehavior });
    }

    this.exp.healthcareTrack.setPlaygroundMode(true);
    document.body.classList.add('is-mri-playground');
    const hud = document.getElementById('mri-playground-hud');
    if (hud) hud.hidden = false;
    this.syncPlaygroundControls();
  }

  public exitClinicalPlayground(): void {
    this.exp.healthcareTrack.setPlaygroundMode(false);
    document.body.classList.remove('is-mri-playground');
    const hud = document.getElementById('mri-playground-hud');
    if (hud) hud.hidden = true;
  }

  private updateHotspotCallout(num: string, title: string, detail: string): void {
    const numEl = document.getElementById('callout-num');
    const titleEl = document.getElementById('callout-title');
    const detailEl = document.getElementById('callout-detail');
    if (numEl) numEl.textContent = num;
    if (titleEl) titleEl.textContent = title;
    if (detailEl) detailEl.textContent = detail;
  }

  private syncPlaygroundControls(): void {
    const activeMod = this.exp.healthcareTrack.getActiveModality();
    const spec = MODALITIES.find((m) => m.id === activeMod) ?? MODALITIES[0];
    const isMr = activeMod === 'mr';
    const cutawayOpen = this.exp.healthcareTrack.isMriCutawayOpen();
    const scanActive = this.exp.healthcareTrack.isMriVolumetricScanActive();
    const secondaryActive = this.exp.healthcareTrack.isSecondaryActive();

    const pgTag = document.getElementById('pg-specimen-tag');
    const pgTitle = document.getElementById('pg-specimen-title');
    if (pgTag) pgTag.textContent = `INTERACTIVE 3D SPECIMEN // ${spec.shortName.toUpperCase()}`;
    if (pgTitle) pgTitle.textContent = spec.name;

    const inlineCutBtn = document.getElementById('inline-cutaway-btn');
    if (inlineCutBtn) {
      inlineCutBtn.hidden = !isMr;
      inlineCutBtn.textContent = cutawayOpen ? 'Close Coils Cutaway' : 'Peel Coils Cutaway';
    }

    const inlineScanBtn = document.getElementById('inline-scan-btn');
    if (inlineScanBtn) {
      inlineScanBtn.hidden = !isMr;
      inlineScanBtn.textContent = scanActive ? 'Stop RF Slice Scan' : 'Run RF Slice Scan';
    }

    const pgCut = document.getElementById('pg-cutaway-btn');
    if (pgCut) {
      pgCut.hidden = !isMr;
      pgCut.classList.toggle('is-on', cutawayOpen);
      pgCut.setAttribute('aria-pressed', String(cutawayOpen));
      pgCut.innerHTML = `<span class="mono-index">01</span> ${cutawayOpen ? 'Close Cryostat' : 'Peel Cryostat Coils'}`;
    }

    const pgScan = document.getElementById('pg-scan-btn');
    if (pgScan) {
      pgScan.hidden = !isMr;
      pgScan.classList.toggle('is-on', scanActive);
      pgScan.setAttribute('aria-pressed', String(scanActive));
      pgScan.innerHTML = `<span class="mono-index">03</span> ${scanActive ? 'Stop RF Slice Scan' : 'Run RF Slice Scan'}`;
    }

    const pgSec = document.getElementById('pg-secondary-btn');
    if (pgSec) {
      pgSec.classList.toggle('is-on', secondaryActive);
      pgSec.setAttribute('aria-pressed', String(secondaryActive));
      pgSec.textContent = spec.secondaryActionLabel;
    }

    const shortSliderPrefix =
      activeMod === 'mr'
        ? 'Table'
        : activeMod === 'ct'
          ? 'Rotor'
          : activeMod === 'pet-ct'
            ? 'Morph'
            : 'Telemetry';
    const pct = Math.round(this.exp.healthcareTrack.getPrimaryControlValue() * 100);
    const pgLbl = document.getElementById('pg-slider-label');
    if (pgLbl) {
      pgLbl.innerHTML = `${shortSliderPrefix} <span id="pg-table-readout">${pct}%</span>`;
    }
  }

  public updateHotspotsOverlay(hotspots: ProjectedClinicalHotspot[], showPins: boolean): void {
    const layer = document.getElementById('mri-hotspot-layer');
    if (!layer) return;

    const anyModalOpen = Boolean(document.querySelector('dialog[open]'));
    if (!showPins || hotspots.length === 0 || anyModalOpen) {
      layer.hidden = true;
      return;
    }

    layer.hidden = false;
    const inPlayground = this.exp.healthcareTrack.isPlaygroundMode();
    const isMobile = window.innerWidth <= 767;
    const panelEl = document.querySelector('#healthcare .editorial-panel');
    const rightEdge = panelEl ? panelEl.getBoundingClientRect().right + 36 : 710;

    for (const h of hotspots) {
      const el = this.hotspotEls.get(h.id);
      if (!el) continue;

      let clearOfUi = h.visible;
      if (!inPlayground) {
        if (isMobile) {
          clearOfUi = clearOfUi && h.y < 235;
        } else {
          clearOfUi = clearOfUi && h.x > rightEdge && h.x < window.innerWidth - 58;
        }
      } else {
        clearOfUi = clearOfUi && h.y > 92 && h.y < window.innerHeight - 98;
      }

      el.hidden = !clearOfUi;
      if (clearOfUi) {
        el.style.left = `${h.x.toFixed(1)}px`;
        el.style.top = `${h.y.toFixed(1)}px`;
        el.classList.toggle('is-active', h.active);
      }
    }
  }

  public syncSliderReadouts(ratio: number): void {
    const slider = document.getElementById('mod-primary-slider') as HTMLInputElement | null;
    const readout = document.getElementById('mod-slider-readout');
    const pgSlider = document.getElementById('pg-table-slider') as HTMLInputElement | null;
    const pgReadout = document.getElementById('pg-table-readout');
    const pct = Math.round(ratio * 100);
    if (slider) slider.value = String(pct);
    if (readout) readout.textContent = `${pct}%`;
    if (pgSlider) pgSlider.value = String(pct);
    if (pgReadout) pgReadout.textContent = `${pct}%`;
  }

  private renderModalityPanel(spec: ModalitySpec): void {
    const codeEl = document.getElementById('mod-code');
    const titleEl = document.getElementById('mod-title');
    const tagEl = document.getElementById('mod-tagline');
    const sliderLbl = document.getElementById('mod-slider-label');
    const secBtn = document.getElementById('mod-secondary-btn');
    const warnBanner = document.getElementById('mod-warning-banner');
    const contribEl = document.getElementById('mod-contributions');
    const tagsEl = document.getElementById('mod-tech-tags');

    if (codeEl) codeEl.textContent = spec.code;
    if (titleEl) titleEl.textContent = spec.name;
    if (tagEl) tagEl.textContent = spec.tagline;
    if (sliderLbl) sliderLbl.textContent = spec.controlLabel;

    this.syncSliderReadouts(this.exp.healthcareTrack.getPrimaryControlValue());

    if (secBtn) secBtn.textContent = spec.secondaryActionLabel;

    if (warnBanner) {
      if (spec.warningBadge) {
        warnBanner.hidden = false;
        warnBanner.textContent = spec.warningBadge;
      } else {
        warnBanner.hidden = true;
      }
    }

    if (contribEl) {
      contribEl.innerHTML = spec.contributions
        .map((item) => `<li>${this.escapeHtml(item)}</li>`)
        .join('');
    }
    if (tagsEl) {
      tagsEl.innerHTML = spec.technologies
        .slice(0, 6)
        .map((t) => `<span class="tech-tag">${getOfficialTechSvg(t, 12)}${this.escapeHtml(t)}</span>`)
        .join('');
    }
    this.syncPlaygroundControls();
  }

  // --- Chapter 05: Scannable Selected Projects Ledger & Role Filter ---

  private bindProjectFilterTabs(): void {
    const tabs = Array.from(document.querySelectorAll<HTMLButtonElement>('.proj-filter-tab'));
    this.bindAccessibleTablist(tabs, (tab) => {
      const cat = (tab.dataset.projCat ?? 'all') as 'all' | ProjectDomainCategory;
      this.activeProjectCategory = cat;
      this.buildProjectsGrid();
    });
  }

  private buildProjectsGrid(): void {
    const grid = document.getElementById('projects-grid');
    if (!grid) return;
    grid.innerHTML = '';

    const visibleProjects = PROJECTS.filter((p) =>
      this.activeProjectCategory === 'all' ? true : p.categories.includes(this.activeProjectCategory)
    );

    for (const proj of visibleProjects) {
      const card = document.createElement('article');
      card.className = 'project-row-card interactive-card';

      const topTags = proj.technologies
        .slice(0, 5)
        .map((t) => `<span class="tech-tag">${getOfficialTechSvg(t, 12)}${this.escapeHtml(t)}</span>`)
        .join('');

      const repoLinkHtml = proj.repoUrl
        ? `<a href="${this.escapeHtml(proj.repoUrl)}" target="_blank" rel="noopener noreferrer" class="btn-tertiary btn-compact" style="display:inline-flex;align-items:center;gap:5px;">${getOfficialTechSvg('GitHub', 13)}GitHub &nearr;</a>`
        : '';

      card.innerHTML = `
        <div class="project-row-top">
          <h3 class="project-row-title">${this.escapeHtml(proj.title)}</h3>
          <span class="mono-tag">${this.escapeHtml(proj.context)} &middot; ${this.escapeHtml(proj.period)}</span>
        </div>
        <p class="project-row-outcome">${this.escapeHtml(proj.cardOutcome)}</p>
        <div class="project-row-footer">
          <div class="tag-cloud">${topTags}</div>
          <div style="display:flex;gap:8px;align-items:center;">
            ${repoLinkHtml}
            <button type="button" class="btn-secondary btn-compact" data-project-id="${proj.id}">
              Architecture Brief
            </button>
          </div>
        </div>
      `;

      card.querySelector('button')?.addEventListener('click', () => {
        this.openProjectCaseStudy(proj.id);
      });

      grid.appendChild(card);
    }
  }

  public openProjectCaseStudy(projectId: string): void {
    const proj: ProjectCaseStudy | undefined = PROJECTS.find((p) => p.id === projectId);
    const dialog = document.getElementById('project-dialog') as HTMLDialogElement | null;
    if (!proj || !dialog) return;

    const metaEl = document.getElementById('proj-dialog-meta');
    const titleEl = document.getElementById('proj-dialog-title');
    const subEl = document.getElementById('proj-dialog-subtitle');
    const bodyEl = document.getElementById('proj-dialog-body');

    if (metaEl) metaEl.textContent = `${proj.context} // ${proj.period}`;
    if (titleEl) titleEl.textContent = proj.title;
    if (subEl) subEl.textContent = proj.subtitle;

    if (bodyEl) {
      const metricsHtml = proj.metrics
        .map((m) => `<span class="mono-pill">${this.escapeHtml(m)}</span>`)
        .join(' ');
      const archHtml = proj.architecture
        .map((a) => `<li>${this.escapeHtml(a)}</li>`)
        .join('');
      const outcomeHtml = proj.outcomes
        .map((o) => `<li>${this.escapeHtml(o)}</li>`)
        .join('');
      const techHtml = proj.technologies
        .map((t) => `<span class="tech-tag">${getOfficialTechSvg(t, 12)}${this.escapeHtml(t)}</span>`)
        .join('');

      bodyEl.innerHTML = `
        <div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:14px;">${metricsHtml}</div>
        <p class="body-lead">${this.escapeHtml(proj.summary)}</p>
        <span class="mono-label" style="margin-top:14px;">ARCHITECTURE &amp; IMPLEMENTATION</span>
        <ul class="compact-list">${archHtml}</ul>
        <span class="mono-label">DOCUMENTED OUTCOMES</span>
        <ul class="compact-list">${outcomeHtml}</ul>
        <span class="mono-label">TECHNOLOGY STACK</span>
        <div class="tag-cloud">${techHtml}</div>
      `;
    }

    this.openModalSafely(dialog);
  }

  private buildTimelineList(): void {
    const list = document.getElementById('timeline-list');
    if (!list) return;

    for (const item of TIMELINE) {
      const entry = document.createElement('article');
      entry.className = 'timeline-entry';

      const bullets = item.highlights
        .map(
          (h) =>
            `<li><strong>${this.escapeHtml(h.lead)}</strong> ${this.escapeHtml(h.text)}</li>`
        )
        .join('');
      const tags = item.tags
        .map((t) => `<span class="tech-tag">${this.escapeHtml(t)}</span>`)
        .join('');

      entry.innerHTML = `
        <div class="timeline-head">
          <h3 class="timeline-role">${this.escapeHtml(item.role)}</h3>
          <span class="mono-tag">${this.escapeHtml(item.period)}</span>
        </div>
        <p class="timeline-org">${this.escapeHtml(item.org)}</p>
        <ul class="compact-list">${bullets}</ul>
        <div class="tag-cloud">${tags}</div>
      `;
      list.appendChild(entry);
    }
  }

  private buildCompanionsList(): void {
    const container = document.getElementById('companions-list');
    if (!container) return;

    const unique = SPACE_COMPANIONS.slice(0, 4);
    for (const c of unique) {
      const div = document.createElement('div');
      div.className = 'companion-item';
      div.innerHTML = `
        <strong>${this.escapeHtml(c.name)}</strong>
        <span>${this.escapeHtml(c.role)}</span>
      `;
      container.appendChild(div);
    }
  }

  private bindTopHudAndDialogs(): void {
    const navDialog = document.getElementById('nav-dialog') as HTMLDialogElement | null;
    const resumeDialog = document.getElementById('resume-dialog') as HTMLDialogElement | null;
    const creditsDialog = document.getElementById('credits-dialog') as HTMLDialogElement | null;
    const projectDialog = document.getElementById('project-dialog') as HTMLDialogElement | null;

    document.getElementById('open-nav-btn')?.addEventListener('click', () => {
      if (navDialog) this.openModalSafely(navDialog);
    });

    document.getElementById('open-resume-summary-btn')?.addEventListener('click', () => {
      if (resumeDialog) this.openModalSafely(resumeDialog);
    });

    const openCredits = () => {
      navDialog?.close();
      if (creditsDialog) this.openModalSafely(creditsDialog);
    };
    document.getElementById('open-credits-btn')?.addEventListener('click', openCredits);
    document.getElementById('footer-credits-btn')?.addEventListener('click', openCredits);
    document.getElementById('nav-open-credits-btn')?.addEventListener('click', openCredits);

    // Compact icon-only Pause / Resume 3D Motion (WCAG 2.2.2)
    const motionBtn = document.getElementById('motion-toggle-btn');
    motionBtn?.addEventListener('click', () => {
      const paused = this.exp.togglePause();
      motionBtn.setAttribute('aria-pressed', String(paused));
      motionBtn.setAttribute(
        'aria-label',
        paused ? 'Resume 3D background motion' : 'Pause 3D background motion'
      );
      motionBtn.innerHTML = paused ? '&#9654;' : '&#10074;&#10074;';
    });

    const allDialogs = [navDialog, resumeDialog, creditsDialog, projectDialog].filter(
      (d): d is HTMLDialogElement => d !== null
    );

    document.querySelectorAll<HTMLButtonElement>('[data-close-dialog]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.closeDialog;
        const dlg = id ? (document.getElementById(id) as HTMLDialogElement | null) : null;
        dlg?.close();
      });
    });

    const supportsNativeClosedBy = 'closedBy' in HTMLDialogElement.prototype;
    if (!supportsNativeClosedBy) {
      for (const dialog of allDialogs) {
        dialog.addEventListener('click', (e) => {
          if (e.target !== dialog) return;
          const rect = dialog.getBoundingClientRect();
          const inside =
            rect.top <= e.clientY &&
            e.clientY <= rect.bottom &&
            rect.left <= e.clientX &&
            e.clientX <= rect.right;
          if (!inside) dialog.close();
        });
      }
    }
  }

  private openModalSafely(dialog: HTMLDialogElement): void {
    if (!dialog.open) {
      dialog.showModal();
    }
  }

  private async copyCanonicalEmail(btn: HTMLButtonElement): Promise<void> {
    const status = document.getElementById('copy-email-status');
    const originalText = btn.textContent ?? CANONICAL_EMAIL;
    try {
      await navigator.clipboard.writeText(CANONICAL_EMAIL);
      btn.textContent = `Copied: ${CANONICAL_EMAIL}`;
      this.copyToggleFlag = !this.copyToggleFlag;
      if (status) {
        status.textContent = this.copyToggleFlag
          ? 'Email address copied to clipboard'
          : 'Email address copied to clipboard\u00A0';
      }
      window.setTimeout(() => {
        btn.textContent = originalText;
      }, 2200);
    } catch {
      window.location.href = `mailto:${CANONICAL_EMAIL}`;
    }
  }

  private bindCopyEmail(): void {
    const contactBtn = document.getElementById('copy-email-btn') as HTMLButtonElement | null;
    const heroBtn = document.getElementById('hero-copy-email-btn') as HTMLButtonElement | null;

    contactBtn?.addEventListener('click', () => void this.copyCanonicalEmail(contactBtn));
    heroBtn?.addEventListener('click', () => void this.copyCanonicalEmail(heroBtn));
  }

  private bindAccessibleTablist(
    tabs: HTMLButtonElement[],
    onActivate: (tab: HTMLButtonElement) => void | Promise<void>
  ): void {
    const selectTab = (target: HTMLButtonElement, focus = false) => {
      for (const t of tabs) {
        const active = t === target;
        t.setAttribute('aria-selected', String(active));
        t.tabIndex = active ? 0 : -1;
      }
      if (focus) target.focus();
      void onActivate(target);
    };

    tabs.forEach((tab, idx) => {
      tab.addEventListener('click', () => selectTab(tab, false));
      tab.addEventListener('keydown', (e) => {
        let nextIdx: number | null = null;
        if (e.key === 'ArrowRight') nextIdx = (idx + 1) % tabs.length;
        else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + tabs.length) % tabs.length;
        else if (e.key === 'Home') nextIdx = 0;
        else if (e.key === 'End') nextIdx = tabs.length - 1;

        if (nextIdx !== null) {
          e.preventDefault();
          selectTab(tabs[nextIdx], true);
        }
      });
    });
  }

  private escapeHtml(raw: string): string {
    return raw
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }
}
