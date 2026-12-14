import * as THREE from 'three/webgpu';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { CHAPTERS, type TechNode } from '../data/portfolioData';
import { AssetManager } from './AssetManager';
import { CosmicEnvironments } from './CosmicEnvironments';
import { HealthcareImagingTrack, type ProjectedClinicalHotspot } from './HealthcareImagingTrack';
import { RendererManager, type RenderBackendKind } from './RendererManager';
import { TechEcosystemTrack } from './TechEcosystemTrack';

gsap.registerPlugin(ScrollTrigger);

export interface ExperienceCallbacks {
  onLoadProgress?: (ratio: number, label: string) => void;
  onChapterChange?: (
    index: number,
    chapterProgress: number,
    overallProgress: number,
    isReturnWarp: boolean
  ) => void;
  onTechNodeSelect?: (node: TechNode) => void;
  onSliderSync?: (ratio: number) => void;
  onHotspotsUpdate?: (hotspots: ProjectedClinicalHotspot[], showPins: boolean) => void;
  onPlaygroundExitRequest?: () => void;
}

export class ExperienceManager {
  public readonly rendererManager: RendererManager;
  public readonly assets: AssetManager;
  public readonly scene = new THREE.Scene();
  public readonly camera: THREE.PerspectiveCamera;

  public cosmic!: CosmicEnvironments;
  public readonly techTrack: TechEcosystemTrack;
  public readonly healthcareTrack: HealthcareImagingTrack;

  private callbacks: ExperienceCallbacks;
  private forwardCameraSpline: THREE.CatmullRomCurve3;
  private forwardLookAtSpline: THREE.CatmullRomCurve3;
  private returnCameraCurve: THREE.CubicBezierCurve3;
  private returnLookAtCurve: THREE.CubicBezierCurve3;

  private loopSectionOffsets: number[] = [];
  private loopWrapY = 0;

  private targetLoopProgress = 0;
  private smoothedLoopProgress = 0;
  private activeChapterIndex = 0;

  private isWrapping = false;
  private isProgrammaticJump = false;
  private jumpTimerId = 0;
  private lastTouchY = 0;

  // Deliberate top-of-page reverse overscroll guard (prevents trackpad inertia bounce teleportation)
  private arrivedAtTopTimestamp = 0;
  private topOverscrollAccum = 0;

  private pointerNorm = { x: 0, y: 0 };
  private smoothedPointer = { x: 0, y: 0 };
  private lastClientX = -999;
  private lastClientY = -999;
  private hoverDirty = false;
  private pointerOverInteractiveUi = false;

  private raycaster = new THREE.Raycaster();
  private pointerVec = new THREE.Vector2();

  private dragMode: 'none' | 'orbit-scanner' | 'slide-mri-table' = 'none';
  private dragLastX = 0;
  private dragLastY = 0;

  private clock = new THREE.Clock();
  private rafId = 0;
  private isPaused = false;
  private reducedMotion = false;
  private readonly baseFov = 46;

  constructor(canvas: HTMLCanvasElement, callbacks: ExperienceCallbacks = {}) {
    this.callbacks = callbacks;
    this.rendererManager = new RendererManager(canvas);
    this.assets = new AssetManager(callbacks.onLoadProgress);

    this.techTrack = new TechEcosystemTrack(callbacks.onTechNodeSelect);
    this.healthcareTrack = new HealthcareImagingTrack(this.assets);

    // Tighter far plane (115) prevents cross-corridor photobombing from distant chapters
    this.camera = new THREE.PerspectiveCamera(this.baseFov, window.innerWidth / window.innerHeight, 0.1, 115);
    this.camera.position.set(...CHAPTERS[0].cameraPos);

    this.forwardCameraSpline = new THREE.CatmullRomCurve3(
      CHAPTERS.map((c) => new THREE.Vector3(...c.cameraPos)),
      false,
      'catmullrom',
      0.45
    );
    this.forwardLookAtSpline = new THREE.CatmullRomCurve3(
      CHAPTERS.map((c) => new THREE.Vector3(...c.lookAt)),
      false,
      'catmullrom',
      0.45
    );

    const chLast = CHAPTERS[CHAPTERS.length - 1];
    const chFirst = CHAPTERS[0];
    this.returnCameraCurve = new THREE.CubicBezierCurve3(
      new THREE.Vector3(...chLast.cameraPos),
      new THREE.Vector3(16.5, 7.2, -124.0),
      new THREE.Vector3(14.0, 4.8, -28.0),
      new THREE.Vector3(...chFirst.cameraPos)
    );
    this.returnLookAtCurve = new THREE.CubicBezierCurve3(
      new THREE.Vector3(...chLast.lookAt),
      new THREE.Vector3(6.2, 2.2, -108.0),
      new THREE.Vector3(4.2, 0.9, -16.0),
      new THREE.Vector3(...chFirst.lookAt)
    );

    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    this.reducedMotion = mq.matches;
    mq.addEventListener('change', (e) => {
      this.reducedMotion = e.matches;
    });
  }

  /**
   * Procedural equirectangular studio + cosmic environment reflection map so PBR metals & clearcoat glass
   * reflect crisp overhead studio softboxes, teal horizon rims, and ultraviolet space highlights instead of black void.
   */
  private createStudioEnvironmentTexture(): THREE.CanvasTexture {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 256;
    const ctx = c.getContext('2d');
    if (ctx) {
      const bg = ctx.createLinearGradient(0, 0, 0, 256);
      bg.addColorStop(0.0, '#1e3a5f');
      bg.addColorStop(0.32, '#0c182e');
      bg.addColorStop(0.5, '#132a46');
      bg.addColorStop(0.75, '#070c18');
      bg.addColorStop(1.0, '#040711');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, 512, 256);

      // Soft studio key softboxes + teal & ultraviolet specular strips
      const lights: { x: number; y: number; rx: number; ry: number; color: string }[] = [
        { x: 140, y: 54, rx: 95, ry: 28, color: 'rgba(241, 248, 255, 0.92)' },
        { x: 375, y: 62, rx: 80, ry: 24, color: 'rgba(126, 243, 239, 0.85)' },
        { x: 260, y: 122, rx: 140, ry: 18, color: 'rgba(85, 214, 210, 0.55)' },
        { x: 90, y: 138, rx: 85, ry: 22, color: 'rgba(139, 136, 255, 0.70)' },
        { x: 430, y: 144, rx: 75, ry: 20, color: 'rgba(139, 136, 255, 0.60)' },
      ];
      for (const l of lights) {
        const g = ctx.createRadialGradient(l.x, l.y, 4, l.x, l.y, l.rx);
        g.addColorStop(0, l.color);
        g.addColorStop(1, 'rgba(7, 12, 24, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.ellipse(l.x, l.y, l.rx, l.ry, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    const tex = new THREE.CanvasTexture(c);
    tex.mapping = THREE.EquirectangularReflectionMapping;
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  public async init(): Promise<RenderBackendKind> {
    const backend = await this.rendererManager.init();

    this.scene.fog = new THREE.FogExp2(0x040711, 0.015);
    this.scene.environment = this.createStudioEnvironmentTexture();
    this.scene.environmentIntensity = 0.92;

    const ambient = new THREE.AmbientLight(0xa5c0e0, 0.85);
    this.scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xf4f9ff, 2.15);
    keyLight.position.set(8, 12, 10);
    this.scene.add(keyLight);

    const tealRim = new THREE.DirectionalLight(0x55d6d2, 1.4);
    tealRim.position.set(-10, 4, -6);
    this.scene.add(tealRim);

    const uvFill = new THREE.DirectionalLight(0x7c7aff, 1.05);
    uvFill.position.set(4, -8, -12);
    this.scene.add(uvFill);

    this.cosmic = new CosmicEnvironments(this.assets, this.rendererManager.supportsNodeMaterials);
    this.scene.add(this.cosmic.root);
    this.scene.add(this.techTrack.root);
    this.scene.add(this.healthcareTrack.root);

    if (backend !== 'fallback-2d') {
      await this.cosmic.initInitialScenes();
    }

    this.computeLoopAnchors();
    this.bindScrollOrchestration();
    this.bindInfiniteScrollLoop();
    this.bindEvents();
    this.syncTargetFromScrollY(window.scrollY);
    this.smoothedLoopProgress = this.targetLoopProgress;
    this.applyChapterVisibilityEnvelopes(this.smoothedLoopProgress);
    this.updateCameraFromLoopProgress(this.smoothedLoopProgress);

    this.rendererManager.render(this.scene, this.camera);
    this.startLoop();

    return backend;
  }

  /**
   * Smooth per-chapter spatial isolation along the -Z corridor so distant chapters NEVER photobomb active scenes.
   * loopT is in [0, 1), where each chapter k in 0..8 sits at k / 9 (~0.1111 per chapter).
   */
  private applyChapterVisibilityEnvelopes(loopT: number): void {
    const inLab = this.healthcareTrack.isPlaygroundMode();

    // Hero Astrolabe & Galaxy Disc: Chapters 01-02 (0.00..0.21) + Hyperspace return (0.88..1.00)
    const showHero = !inLab && (loopT < 0.21 || loopT > 0.87);
    this.cosmic.heroGroup.visible = showHero;
    this.cosmic.galaxyBackdropGroup.visible = !inLab && (loopT < 0.26 || loopT > 0.85);

    // Track A Tech Medallions & Asteroid Belt: Chapter 03 (~0.222), strictly hidden during Chapter 01 Hero & Chapter 04 Healthcare!
    const showTech = !inLab && loopT >= 0.14 && loopT <= 0.305;
    this.techTrack.root.visible = showTech;
    this.cosmic.asteroidBeltGroup.visible = !inLab && loopT >= 0.13 && loopT <= 0.32;

    // Track B Healthcare Imaging 3D Machines: Chapter 04 (~0.333), strictly hidden during Chapter 03 Tech Track!
    const showHealthcare = inLab || (loopT >= 0.28 && loopT <= 0.43);
    this.healthcareTrack.root.visible = showHealthcare;

    // Fleet Corridor & Distant Horizon Mechas: Chapters 05-06 (~0.444..0.555), strictly hidden during Chapter 04 Healthcare!
    const showFleet = !inLab && loopT >= 0.39 && loopT <= 0.65;
    this.cosmic.fleetGroup.visible = showFleet;
    this.cosmic.mechaGroup.visible = showFleet;

    // Exoplanets (Vespera Prime, Kaelen Reach, Aurelia-IX): Chapters 07-09 (~0.667..0.889)
    const showPlanets = !inLab && loopT >= 0.60 && loopT <= 0.95;
    this.cosmic.planetsGroup.visible = showPlanets;
  }

  public notifyProgrammaticJump(): void {
    this.isProgrammaticJump = true;
    this.topOverscrollAccum = 0;
    window.clearTimeout(this.jumpTimerId);
    this.jumpTimerId = window.setTimeout(() => {
      this.isProgrammaticJump = false;
    }, 950);
  }

  public getActiveChapterIndex(): number {
    return this.activeChapterIndex;
  }

  private computeLoopAnchors(): void {
    const primarySections = Array.from(
      document.querySelectorAll<HTMLElement>('.chapter-section:not(.loop-clone-hero)')
    );
    const cloneEl = document.getElementById('galaxy-loop-clone');

    if (primarySections.length !== CHAPTERS.length) {
      const maxS = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      this.loopWrapY = maxS;
      this.loopSectionOffsets = Array.from({ length: CHAPTERS.length + 1 }, (_, i) => (i / CHAPTERS.length) * maxS);
      return;
    }

    const offsets = primarySections.map((sec, idx) => (idx === 0 ? 0 : sec.offsetTop));
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const wrapOffset = cloneEl ? Math.min(cloneEl.offsetTop, maxScroll - 4) : maxScroll;
    this.loopWrapY = Math.max(offsets[offsets.length - 1] + 200, wrapOffset);
    offsets.push(this.loopWrapY);
    this.loopSectionOffsets = offsets;
  }

  private syncTargetFromScrollY(scrollY: number): void {
    const totalSegments = CHAPTERS.length;
    if (this.loopSectionOffsets.length !== totalSegments + 1) {
      this.computeLoopAnchors();
    }

    const y = Math.max(0, scrollY);
    if (y <= 3) {
      if (this.arrivedAtTopTimestamp === 0) {
        this.arrivedAtTopTimestamp = performance.now();
        this.topOverscrollAccum = 0;
      }
    } else {
      this.arrivedAtTopTimestamp = 0;
      this.topOverscrollAccum = 0;
    }

    const offsets = this.loopSectionOffsets;

    let loopT = 0;
    let chapterIdx = 0;
    let localProgress = 0;
    let isReturnWarp = false;

    if (y >= this.loopWrapY) {
      loopT = 0;
      chapterIdx = 0;
      localProgress = 0;
    } else {
      for (let i = 0; i < totalSegments; i += 1) {
        const y0 = offsets[i];
        const y1 = Math.max(y0 + 1, offsets[i + 1]);
        if (y <= y1 || i === totalSegments - 1) {
          const segT = THREE.MathUtils.clamp((y - y0) / (y1 - y0), 0, 1);
          loopT = (i + segT) / totalSegments;
          localProgress = segT;
          if (i === totalSegments - 1) {
            isReturnWarp = segT > 0.18 && segT < 0.88;
            chapterIdx = segT < 0.55 ? totalSegments - 1 : 0;
          } else {
            chapterIdx = segT < 0.5 ? i : i + 1;
          }
          break;
        }
      }
    }

    this.targetLoopProgress = ((loopT % 1) + 1) % 1;

    if (chapterIdx !== this.activeChapterIndex) {
      this.activeChapterIndex = chapterIdx;
      void this.cosmic.ensureChapterAssets(chapterIdx);
      if (chapterIdx >= 2) {
        void this.healthcareTrack.preloadActiveAndNext();
      }
      if (chapterIdx !== 3 && this.healthcareTrack.isPlaygroundMode()) {
        this.callbacks.onPlaygroundExitRequest?.();
      }
    }

    this.callbacks.onChapterChange?.(chapterIdx, localProgress, this.targetLoopProgress, isReturnWarp);
  }

  private teleportScroll(targetY: number): void {
    this.isWrapping = true;
    this.topOverscrollAccum = 0;
    const htmlEl = document.documentElement;
    const prevBehavior = htmlEl.style.scrollBehavior;
    htmlEl.style.scrollBehavior = 'auto';
    window.scrollTo(0, targetY);
    htmlEl.style.scrollBehavior = prevBehavior;

    this.syncTargetFromScrollY(targetY);
    ScrollTrigger.update();

    window.requestAnimationFrame(() => {
      this.isWrapping = false;
    });
  }

  private bindScrollOrchestration(): void {
    const scrollContainer = document.getElementById('scroll-journey');
    if (!scrollContainer) return;

    ScrollTrigger.create({
      trigger: scrollContainer,
      start: 'top top',
      end: 'bottom bottom',
      onRefresh: () => {
        this.computeLoopAnchors();
        this.syncTargetFromScrollY(window.scrollY);
      },
      onUpdate: () => {
        if (!this.isWrapping) {
          this.syncTargetFromScrollY(window.scrollY);
        }
      },
    });
  }

  private bindInfiniteScrollLoop(): void {
    window.addEventListener(
      'scroll',
      () => {
        if (this.isWrapping || this.isProgrammaticJump || this.loopWrapY <= 0) return;
        if (window.scrollY >= this.loopWrapY) {
          const overshoot = Math.max(2, window.scrollY - this.loopWrapY);
          this.teleportScroll(overshoot);
        }
      },
      { passive: true }
    );

    window.addEventListener(
      'wheel',
      (e) => {
        if (this.healthcareTrack.isPlaygroundMode()) {
          const openDialog = document.querySelector('dialog[open]');
          if (!openDialog) {
            e.preventDefault();
            this.healthcareTrack.addZoomDelta(-e.deltaY * 0.0008);
            return;
          }
        }

        if (this.isWrapping || this.isProgrammaticJump || this.loopWrapY <= 0) return;
        const openDialog = document.querySelector('dialog[open]');
        if (openDialog) return;

        // Require 380ms top settle cooldown + deliberate -160px accumulated upward pull to avoid trackpad bounce wrap
        if (window.scrollY <= 3 && e.deltaY < 0) {
          const settledMs =
            this.arrivedAtTopTimestamp > 0 ? performance.now() - this.arrivedAtTopTimestamp : 999;
          if (settledMs >= 380) {
            this.topOverscrollAccum += e.deltaY;
            if (this.topOverscrollAccum <= -160) {
              void this.cosmic.ensureChapterAssets(CHAPTERS.length - 1);
              this.teleportScroll(Math.max(0, this.loopWrapY - 3));
            }
          }
        } else if (e.deltaY > 0) {
          this.topOverscrollAccum = 0;
        }
      },
      { passive: false }
    );

    window.addEventListener(
      'touchstart',
      (e) => {
        if (e.touches.length > 0) {
          this.lastTouchY = e.touches[0].clientY;
        }
      },
      { passive: true }
    );

    window.addEventListener(
      'touchmove',
      (e) => {
        if (this.healthcareTrack.isPlaygroundMode()) return;
        if (this.isWrapping || this.isProgrammaticJump || this.loopWrapY <= 0 || e.touches.length === 0) return;
        const openDialog = document.querySelector('dialog[open]');
        if (openDialog) return;

        const currentY = e.touches[0].clientY;
        const deltaTouchY = currentY - this.lastTouchY;
        this.lastTouchY = currentY;

        if (window.scrollY <= 3 && deltaTouchY > 28) {
          void this.cosmic.ensureChapterAssets(CHAPTERS.length - 1);
          this.teleportScroll(Math.max(0, this.loopWrapY - 4));
        }
      },
      { passive: true }
    );
  }

  private sampleClosedOrbit(loopProgress: number): {
    camPos: THREE.Vector3;
    lookTarget: THREE.Vector3;
    fov: number;
  } {
    const totalSegments = CHAPTERS.length;
    const forwardSegments = totalSegments - 1;
    const wrapped = ((loopProgress % 1) + 1) % 1;
    const scaled = wrapped * totalSegments;

    if (scaled <= forwardSegments) {
      const forwardT = THREE.MathUtils.clamp(scaled / forwardSegments, 0, 1);
      return {
        camPos: this.forwardCameraSpline.getPoint(forwardT),
        lookTarget: this.forwardLookAtSpline.getPoint(forwardT),
        fov: this.baseFov,
      };
    }

    const returnU = THREE.MathUtils.clamp(scaled - forwardSegments, 0, 1);
    const warpFovBoost = this.reducedMotion ? 0 : Math.sin(returnU * Math.PI) * 9.0;
    return {
      camPos: this.returnCameraCurve.getPoint(returnU),
      lookTarget: this.returnLookAtCurve.getPoint(returnU),
      fov: this.baseFov + warpFovBoost,
    };
  }

  private updateCameraFromLoopProgress(loopProgress: number): void {
    const { camPos, lookTarget, fov } = this.sampleClosedOrbit(loopProgress);

    if (Math.abs(this.camera.fov - fov) > 0.05) {
      this.camera.fov = fov;
      this.camera.updateProjectionMatrix();
    }

    const inPlayground = this.healthcareTrack.isPlaygroundMode();
    const isMobileStacked = window.innerWidth <= 767 && !inPlayground;
    const parallaxScale =
      this.reducedMotion || this.isPaused || this.dragMode !== 'none'
        ? 0
        : isMobileStacked
          ? 0.14
          : inPlayground
            ? 0.10
            : 0.36;

    this.camera.position.set(
      camPos.x + this.smoothedPointer.x * parallaxScale + (isMobileStacked ? 1.35 : 0),
      camPos.y + this.smoothedPointer.y * parallaxScale * 0.72 + (isMobileStacked ? -0.45 : 0),
      camPos.z + (isMobileStacked ? 2.4 : 0)
    );

    this.camera.lookAt(
      lookTarget.x + (isMobileStacked ? 0.25 : 0),
      lookTarget.y + (isMobileStacked ? -0.65 : 0),
      lookTarget.z
    );
  }

  private isInteractiveDomTarget(target: EventTarget | null): boolean {
    const el = target as HTMLElement | null;
    if (!el) return false;
    return Boolean(
      el.closest(
        'button, a, input, label, dialog, .hud-panel, .editorial-open, .interactive-card, .top-hud, .chapter-rail, .mri-hotspot-pin, .mri-playground-dock, .mri-hotspot-callout, .mri-specimen-badge'
      )
    );
  }

  private update3DHoverAffordances(): void {
    if (!this.hoverDirty || this.dragMode !== 'none') return;
    this.hoverDirty = false;

    if (this.pointerOverInteractiveUi || document.querySelector('dialog[open]')) {
      this.techTrack.setHoveredNode(null);
      document.body.style.cursor = '';
      return;
    }

    this.pointerVec.set(
      (this.lastClientX / window.innerWidth) * 2 - 1,
      -((this.lastClientY / window.innerHeight) * 2 - 1)
    );
    this.raycaster.setFromCamera(this.pointerVec, this.camera);

    // Chapter 03: Hover lift & pointer cursor on 3D language/technology medallions
    if (this.techTrack.root.visible) {
      const hits = this.raycaster.intersectObjects(this.techTrack.getPickTargets(), false);
      if (hits.length > 0) {
        const nodeId = (hits[0].object.userData.techNodeId as string | undefined) ?? null;
        this.techTrack.setHoveredNode(nodeId);
        document.body.style.cursor = nodeId ? 'pointer' : '';
        return;
      }
      this.techTrack.setHoveredNode(null);
    }

    // Chapter 04 / 3D Clinical Lab: ew-resize over draggable MRI patient table, grab over 3D machine/turntable
    if (this.healthcareTrack.root.visible) {
      const tableTargets = this.healthcareTrack.getMriTablePickTargets();
      if (tableTargets.length > 0 && this.raycaster.intersectObjects(tableTargets, false).length > 0) {
        document.body.style.cursor = 'ew-resize';
        return;
      }
      const stageTargets = this.healthcareTrack.getStageHoverTargets();
      if (this.raycaster.intersectObjects(stageTargets, true).length > 0 || this.healthcareTrack.isPlaygroundMode()) {
        document.body.style.cursor = 'grab';
        return;
      }
    }

    document.body.style.cursor = '';
  }

  private bindEvents(): void {
    window.addEventListener('resize', () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
      this.rendererManager.resize(w, h);
      this.computeLoopAnchors();
      ScrollTrigger.refresh();
    });

    window.addEventListener('pointerdown', (e) => {
      if (this.isInteractiveDomTarget(e.target)) return;
      if (!this.healthcareTrack.root.visible) return;

      this.pointerVec.set(
        (e.clientX / window.innerWidth) * 2 - 1,
        -((e.clientY / window.innerHeight) * 2 - 1)
      );
      this.raycaster.setFromCamera(this.pointerVec, this.camera);

      const tableTargets = this.healthcareTrack.getMriTablePickTargets();
      if (tableTargets.length > 0) {
        const tableHits = this.raycaster.intersectObjects(tableTargets, false);
        if (tableHits.length > 0) {
          this.dragMode = 'slide-mri-table';
          this.dragLastX = e.clientX;
          this.dragLastY = e.clientY;
          document.body.classList.add('is-dragging-3d');
          return;
        }
      }

      if (e.pointerType === 'touch' && !this.healthcareTrack.isPlaygroundMode()) {
        return;
      }

      this.dragMode = 'orbit-scanner';
      this.dragLastX = e.clientX;
      this.dragLastY = e.clientY;
      document.body.classList.add('is-dragging-3d');
    });

    window.addEventListener(
      'pointermove',
      (e) => {
        this.pointerNorm.x = (e.clientX / window.innerWidth) * 2 - 1;
        this.pointerNorm.y = -((e.clientY / window.innerHeight) * 2 - 1);
        this.lastClientX = e.clientX;
        this.lastClientY = e.clientY;
        this.pointerOverInteractiveUi = this.isInteractiveDomTarget(e.target);
        this.hoverDirty = true;

        if (this.dragMode === 'orbit-scanner') {
          const dx = e.clientX - this.dragLastX;
          const dy = e.clientY - this.dragLastY;
          this.dragLastX = e.clientX;
          this.dragLastY = e.clientY;
          this.healthcareTrack.addOrbitDelta(dx * 0.0085, dy * 0.005);
          return;
        }

        if (this.dragMode === 'slide-mri-table') {
          const dx = e.clientX - this.dragLastX;
          const dy = e.clientY - this.dragLastY;
          this.dragLastX = e.clientX;
          this.dragLastY = e.clientY;
          const deltaProgress = -dx * 0.0034 + -dy * 0.0034;
          const nextVal = this.healthcareTrack.getPrimaryControlValue() + deltaProgress;
          this.healthcareTrack.setPrimaryControlValue(nextVal, true);
          this.callbacks.onSliderSync?.(this.healthcareTrack.getPrimaryControlValue());
        }
      },
      { passive: true }
    );

    const endDrag = () => {
      if (this.dragMode !== 'none') {
        this.dragMode = 'none';
        document.body.classList.remove('is-dragging-3d');
        this.hoverDirty = true;
      }
    };
    window.addEventListener('pointerup', endDrag);
    window.addEventListener('pointercancel', endDrag);

    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.healthcareTrack.isPlaygroundMode()) {
        const openDialog = document.querySelector('dialog[open]');
        if (!openDialog) {
          this.callbacks.onPlaygroundExitRequest?.();
        }
      }
    });

    window.addEventListener('click', (e) => {
      if (this.isInteractiveDomTarget(e.target)) return;
      if (!this.techTrack.root.visible) return;

      this.pointerVec.set(
        (e.clientX / window.innerWidth) * 2 - 1,
        -((e.clientY / window.innerHeight) * 2 - 1)
      );
      this.raycaster.setFromCamera(this.pointerVec, this.camera);
      const hits = this.raycaster.intersectObjects(this.techTrack.getPickTargets(), false);
      if (hits.length > 0) {
        const nodeId = hits[0].object.userData.techNodeId as string | undefined;
        if (nodeId) {
          this.techTrack.selectNode(nodeId, true);
        }
      }
    });
  }

  public togglePause(): boolean {
    this.isPaused = !this.isPaused;
    return this.isPaused;
  }

  public isMotionPaused(): boolean {
    return this.isPaused;
  }

  private startLoop(): void {
    const tick = () => {
      this.rafId = window.requestAnimationFrame(tick);
      const dt = Math.min(this.clock.getDelta(), 0.05);

      this.smoothedPointer.x += (this.pointerNorm.x - this.smoothedPointer.x) * 0.06;
      this.smoothedPointer.y += (this.pointerNorm.y - this.smoothedPointer.y) * 0.06;

      let diff = this.targetLoopProgress - this.smoothedLoopProgress;
      if (diff > 0.5) diff -= 1.0;
      if (diff < -0.5) diff += 1.0;

      const damping = this.reducedMotion ? 1.0 : Math.min(1.0, dt * 6.5);
      this.smoothedLoopProgress = (((this.smoothedLoopProgress + diff * damping) % 1.0) + 1.0) % 1.0;

      this.applyChapterVisibilityEnvelopes(this.smoothedLoopProgress);
      this.updateCameraFromLoopProgress(this.smoothedLoopProgress);
      this.update3DHoverAffordances();

      if (this.rendererManager.backendKind !== 'fallback-2d') {
        const elapsed = this.isPaused || this.reducedMotion ? 0 : this.clock.elapsedTime;
        if (!this.isPaused && !this.reducedMotion) {
          this.cosmic.update(elapsed);
          this.techTrack.update(elapsed);
        }
        this.healthcareTrack.update(
          elapsed,
          this.isPaused || this.reducedMotion ? 0.016 : dt,
          this.callbacks.onSliderSync
        );

        const showHotspotPins =
          this.healthcareTrack.root.visible &&
          (this.activeChapterIndex === 3 || this.healthcareTrack.isPlaygroundMode());

        if (showHotspotPins) {
          const projected = this.healthcareTrack.getActiveHotspotsProjected(
            this.camera,
            window.innerWidth,
            window.innerHeight
          );
          this.callbacks.onHotspotsUpdate?.(projected, true);
        } else {
          this.callbacks.onHotspotsUpdate?.([], false);
        }

        this.rendererManager.render(this.scene, this.camera);
      }
    };
    this.rafId = window.requestAnimationFrame(tick);
  }

  public dispose(): void {
    window.cancelAnimationFrame(this.rafId);
    this.rendererManager.dispose();
  }
}
