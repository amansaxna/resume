import * as THREE from 'three/webgpu';
import gsap from 'gsap';
import { CHAPTERS } from '../data/portfolioData';
import { AssetManager } from './AssetManager';
import { CosmicEnvironments } from './CosmicEnvironments';
import {
  HealthcareImagingTrack,
  MODALITY_HOTSPOTS,
  type ClinicalHotspotSpec,
  type ModalityId,
  type ProjectedClinicalHotspot,
} from './HealthcareImagingTrack';
import { RendererManager } from './RendererManager';

export class V7SceneManager {
  private bgRenderer: RendererManager;
  private bgScene = new THREE.Scene();
  private bgCamera: THREE.PerspectiveCamera;
  private bgCosmic!: CosmicEnvironments;

  private forwardCameraSpline: THREE.CatmullRomCurve3;
  private forwardLookAtSpline: THREE.CatmullRomCurve3;
  private smoothedProgress = 0;
  private targetProgress = 0;
  private pointer = new THREE.Vector2(0, 0);
  private smoothedPointer = new THREE.Vector2(0, 0);
  private lastChapterLoaded = -1;

  private labRenderer: RendererManager;
  private labScene = new THREE.Scene();
  private labCamera: THREE.PerspectiveCamera;
  private labTrack: HealthcareImagingTrack;
  private labCanvas: HTMLCanvasElement;

  private bgRunning = false;
  private motionPaused = false;
  private labModalOpen = false;
  private workSlotEl: HTMLElement | null = null;
  private modalSlotEl: HTMLElement | null = null;
  private currentModality: ModalityId = 'ultrasound';

  private raycaster = new THREE.Raycaster();
  private dragMriTable = false;
  private labSliderSyncCb?: (val: number) => void;
  private labHotspotsCb?: (projected: ProjectedClinicalHotspot[]) => void;

  private pointerDown = false;
  private lastX = 0;
  private lastY = 0;
  private rafId = 0;
  private startTime = performance.now();

  // Lazy 3D Asset Credits Viewer
  private creditsCanvas: HTMLCanvasElement | null = null;
  private creditsRenderer: RendererManager | null = null;
  private creditsScene = new THREE.Scene();
  private creditsCamera = new THREE.PerspectiveCamera(38, 2, 0.1, 100);
  private creditsPivot = new THREE.Group();
  private creditsAssets = new AssetManager();
  private creditsActive = false;
  private creditsLoadSeq = 0;
  private creditsAutoRotate = true;
  private creditsYaw = 0.5;
  private creditsPitch = 0.18;
  private creditsZoom = 4.2;
  private creditsDrag = false;
  private creditsLastX = 0;
  private creditsLastY = 0;

  constructor(bgCanvas: HTMLCanvasElement, labCanvas: HTMLCanvasElement) {
    this.labCanvas = labCanvas;

    // Build exact v5/v4 CatmullRomCurve3 cosmic journey through Galaxy -> Asteroid Belt -> Planets
    this.forwardCameraSpline = new THREE.CatmullRomCurve3(
      CHAPTERS.map((c) => new THREE.Vector3(...c.cameraPos)),
      false,
      'catmullrom',
      0.5
    );
    this.forwardLookAtSpline = new THREE.CatmullRomCurve3(
      CHAPTERS.map((c) => new THREE.Vector3(...c.lookAt)),
      false,
      'catmullrom',
      0.5
    );

    // 1. Exact v5/v4 deep-space background + lighting
    this.bgRenderer = new RendererManager(bgCanvas);
    const initAspect = window.innerWidth / Math.max(1, window.innerHeight);
    const initFov = initAspect < 1 ? 44 + (1 - Math.max(0.42, initAspect)) * 28 : 44;
    this.bgCamera = new THREE.PerspectiveCamera(initFov, initAspect, 0.1, 320);
    this.bgScene.fog = new THREE.FogExp2(0x040711, 0.015);
    this.bgScene.add(new THREE.AmbientLight(0xa5c0e0, 0.85));

    const key = new THREE.DirectionalLight(0xf4f9ff, 2.15);
    key.position.set(8, 12, 10);
    this.bgScene.add(key);

    const tealRim = new THREE.DirectionalLight(0x55d6d2, 1.4);
    tealRim.position.set(-10, 4, -6);
    this.bgScene.add(tealRim);

    const uvFill = new THREE.DirectionalLight(0x7c7aff, 1.05);
    uvFill.position.set(4, -8, -12);
    this.bgScene.add(uvFill);

    // 2. Exact v5 HealthcareImagingTrack 3D Lab
    this.labRenderer = new RendererManager(labCanvas);
    this.labCamera = new THREE.PerspectiveCamera(38, 1.4, 0.1, 100);
    this.labCamera.position.set(0, 1.05, 6.8);
    this.labCamera.lookAt(0, 0.2, 0);
    this.labScene.add(new THREE.AmbientLight(0xdbeafe, 0.95));
    const labKey = new THREE.DirectionalLight(0xffffff, 1.9);
    labKey.position.set(4, 6, 5);
    this.labScene.add(labKey);

    const labAssets = new AssetManager();
    this.labTrack = new HealthcareImagingTrack(labAssets);
    this.labTrack.root.position.set(0, -0.45, 0);
    this.labScene.add(this.labTrack.root);

    this.bindLabPointer();
    this.bindParallax();
  }

  public async init(workSlot: HTMLElement | null, modalSlot: HTMLElement | null): Promise<void> {
    this.workSlotEl = workSlot;
    this.modalSlotEl = modalSlot;

    await Promise.all([this.bgRenderer.init(), this.labRenderer.init()]);
    this.bgRenderer.resize(window.innerWidth, window.innerHeight);

    const bgAssets = new AssetManager();
    this.bgCosmic = new CosmicEnvironments(bgAssets, this.bgRenderer.supportsNodeMaterials);
    this.bgScene.add(this.bgCosmic.root);

    await this.bgCosmic.initInitialScenes();
    // Preload all cosmic chapters (asteroid_rq36, voyager_probe, astronaut_cameo, juno_probe)
    for (let i = 0; i < CHAPTERS.length; i += 1) {
      void this.bgCosmic.ensureChapterAssets(i);
    }

    await this.labTrack.setActiveModality('ultrasound');
    void this.labTrack.preloadActiveAndNext();

    if (this.workSlotEl) {
      this.attachLabCanvasTo(this.workSlotEl);
    }

    this.bgRunning = true;
    this.startLoop();
  }

  private bindParallax(): void {
    window.addEventListener(
      'pointermove',
      (e) => {
        this.pointer.x = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
        this.pointer.y = -((e.clientY / Math.max(1, window.innerHeight)) * 2 - 1);
      },
      { passive: true }
    );
  }

  private attachLabCanvasTo(host: HTMLElement): void {
    if (this.labCanvas.parentElement !== host) {
      host.appendChild(this.labCanvas);
    }
    this.resizeLabToHost(host);
  }

  public resizeLabToHost(host?: HTMLElement | null): void {
    const target = host ?? this.labCanvas.parentElement;
    if (!target) return;
    const vw = Math.max(1, target.clientWidth);
    const vh = Math.max(1, target.clientHeight);
    this.labRenderer.resize(vw, vh);
    const aspect = vw / vh;
    this.labCamera.aspect = aspect;
    this.labCamera.updateProjectionMatrix();

    if (this.labModalOpen) {
      // Fit full 3D machine cleanly inside wide or tall lab viewports with a ceiling
      const dist = Math.min(7.8, Math.max(6.2, 6.6 / Math.min(1.0, aspect)));
      this.labCamera.position.set(0, 1.0, dist);
      this.labCamera.lookAt(0, 0.25, 0);
    } else {
      this.labCamera.position.set(0, 1.05, 6.8);
      this.labCamera.lookAt(0, 0.2, 0);
    }
  }

  public setWorkModality(mod: ModalityId): void {
    this.currentModality = mod;
    void this.labTrack.setActiveModality(mod);
  }

  public openLabModal(mod?: ModalityId, customStage?: HTMLElement | null): void {
    if (mod) this.setWorkModality(mod);
    this.labModalOpen = true;
    this.labTrack.setPlaygroundMode(true);
    gsap.killTweensOf(this.labTrack.root.position);
    this.labTrack.root.position.set(0, -0.45, 0);
    const target = customStage ?? this.modalSlotEl;
    if (target) {
      requestAnimationFrame(() => this.attachLabCanvasTo(target));
    }
  }

  public closeLabModal(): void {
    this.labModalOpen = false;
    this.labTrack.setPlaygroundMode(false);
    gsap.killTweensOf(this.labTrack.root.position);
    this.labTrack.root.position.set(0, -0.45, 0);
    if (this.workSlotEl) {
      requestAnimationFrame(() => this.attachLabCanvasTo(this.workSlotEl!));
    }
  }

  public resetLabView(): void {
    this.labTrack.resetInteractiveView();
  }

  public toggleCutaway(): boolean {
    return this.labTrack.toggleMriCutaway();
  }

  public toggleVolumetricScan(): boolean {
    return this.labTrack.toggleMriVolumetricScan();
  }

  public triggerScanWave(): void {
    this.labTrack.setPrimaryControlValue(this.currentModality === 'mr' ? 0.85 : 0.72, false);
  }

  public getCurrentModality(): ModalityId {
    return this.currentModality;
  }

  public setLabPrimaryValue(ratio: number): void {
    this.labTrack.setPrimaryControlValue(ratio, true);
  }

  public getLabPrimaryValue(): number {
    return this.labTrack.getPrimaryControlValue();
  }

  public triggerLabSecondary(): boolean {
    return this.labTrack.triggerSecondaryAction();
  }

  public isLabSecondaryActive(): boolean {
    return this.labTrack.isSecondaryActive();
  }

  public getLabHotspots(): ClinicalHotspotSpec[] {
    return MODALITY_HOTSPOTS[this.currentModality] ?? [];
  }

  public activateLabHotspot(id: string): ClinicalHotspotSpec {
    return this.labTrack.activateHotspot(id);
  }

  public setLabCallbacks(
    onSliderSync?: (val: number) => void,
    onHotspots?: (projected: ProjectedClinicalHotspot[]) => void
  ): void {
    this.labSliderSyncCb = onSliderSync;
    this.labHotspotsCb = onHotspots;
  }

  public toggleMotionPaused(): boolean {
    this.motionPaused = !this.motionPaused;
    return this.motionPaused;
  }

  public getBackendLabel(): string {
    return this.bgRenderer.getBackendLabel();
  }

  public async openCreditsViewer(canvas: HTMLCanvasElement, modelPath: string): Promise<void> {
    if (!this.creditsRenderer) {
      this.creditsCanvas = canvas;
      this.creditsRenderer = new RendererManager(canvas);
      await this.creditsRenderer.init();
      this.creditsScene.add(new THREE.AmbientLight(0xdbeafe, 1.1));
      const k = new THREE.DirectionalLight(0xffffff, 2.0);
      k.position.set(4, 6, 5);
      this.creditsScene.add(k);
      const r = new THREE.PointLight(0x55d6d2, 2.2, 16);
      r.position.set(-3, 2, -2);
      this.creditsScene.add(r);
      this.creditsScene.add(this.creditsPivot);

      canvas.addEventListener('pointerdown', (e) => {
        this.creditsDrag = true;
        this.creditsLastX = e.clientX;
        this.creditsLastY = e.clientY;
      });
      window.addEventListener('pointerup', () => {
        this.creditsDrag = false;
      });
      window.addEventListener('pointermove', (e) => {
        if (!this.creditsDrag || !this.creditsActive) return;
        this.creditsYaw += (e.clientX - this.creditsLastX) * 0.01;
        this.creditsPitch = Math.max(-1.1, Math.min(1.1, this.creditsPitch + (e.clientY - this.creditsLastY) * 0.008));
        this.creditsLastX = e.clientX;
        this.creditsLastY = e.clientY;
      });
      canvas.addEventListener(
        'wheel',
        (e) => {
          if (!this.creditsActive) return;
          e.preventDefault();
          this.creditsZoom = Math.max(2.1, Math.min(8.5, this.creditsZoom + e.deltaY * 0.003));
        },
        { passive: false }
      );
    }

    this.creditsActive = true;
    const resizeCredits = () => {
      if (!this.creditsCanvas?.parentElement || !this.creditsRenderer) return;
      const w = Math.max(1, this.creditsCanvas.parentElement.clientWidth);
      const h = Math.max(1, this.creditsCanvas.parentElement.clientHeight);
      this.creditsRenderer.resize(w, h);
      this.creditsCamera.aspect = w / h;
      this.creditsCamera.updateProjectionMatrix();
    };
    resizeCredits();
    if (!this.creditsCanvas?.dataset.resizeBound && this.creditsCanvas) {
      this.creditsCanvas.dataset.resizeBound = '1';
      window.addEventListener('resize', () => {
        if (this.creditsActive) resizeCredits();
      });
    }
    this.creditsZoom = this.creditsCamera.aspect < 1.3 ? 4.9 : 4.2;

    const loadSeq = ++this.creditsLoadSeq;
    while (this.creditsPivot.children.length) this.creditsPivot.remove(this.creditsPivot.children[0]);
    try {
      const gltf = await this.creditsAssets.loadGLB(modelPath, modelPath);
      if (loadSeq !== this.creditsLoadSeq || !this.creditsActive) return;
      const model = gltf.scene.clone(true);
      model.updateMatrixWorld(true);
      const box = new THREE.Box3().setFromObject(model);
      const size = box.getSize(new THREE.Vector3());
      const center = box.getCenter(new THREE.Vector3());
      const maxDim = Math.max(size.x, size.y, size.z, 0.001);
      const scale = 2.15 / maxDim;
      model.scale.setScalar(scale);
      model.position.set(-center.x * scale, -center.y * scale, -center.z * scale);
      this.creditsPivot.add(model);
    } catch (err) {
      console.warn('[CreditsViewer] Failed to load model:', modelPath, err);
    }
  }

  public closeCreditsViewer(): void {
    this.creditsActive = false;
  }

  public toggleCreditsAutoRotate(): boolean {
    this.creditsAutoRotate = !this.creditsAutoRotate;
    return this.creditsAutoRotate;
  }

  public resetCreditsView(): void {
    this.creditsYaw = 0.5;
    this.creditsPitch = 0.18;
    this.creditsZoom = this.creditsCamera.aspect < 1.3 ? 4.9 : 4.2;
  }

  private bindLabPointer(): void {
    this.labCanvas.tabIndex = 0;
    this.labCanvas.setAttribute('role', 'img');
    this.labCanvas.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') { e.preventDefault(); this.labTrack.addOrbitDelta(-0.18, 0); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); this.labTrack.addOrbitDelta(0.18, 0); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); this.labTrack.addOrbitDelta(0, -0.12); }
      else if (e.key === 'ArrowDown') { e.preventDefault(); this.labTrack.addOrbitDelta(0, 0.12); }
      else if (e.key === '+' || e.key === '=') { e.preventDefault(); this.labTrack.addZoomDelta(0.12); }
      else if (e.key === '-') { e.preventDefault(); this.labTrack.addZoomDelta(-0.12); }
    });
    this.labCanvas.addEventListener('pointerdown', (e) => {
      this.pointerDown = true;
      this.lastX = e.clientX;
      this.lastY = e.clientY;
      this.dragMriTable = false;
      if (this.labModalOpen && this.currentModality === 'mr') {
        const rect = this.labCanvas.getBoundingClientRect();
        const ndc = new THREE.Vector2(
          ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1,
          -((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 + 1
        );
        this.raycaster.setFromCamera(ndc, this.labCamera);
        const hits = this.raycaster.intersectObjects(this.labTrack.getMriTablePickTargets(), true);
        if (hits.length > 0) {
          this.dragMriTable = true;
          this.labCanvas.style.cursor = 'ew-resize';
        }
      }
    });
    window.addEventListener('pointerup', () => {
      this.pointerDown = false;
      this.dragMriTable = false;
    });
    window.addEventListener('pointermove', (e) => {
      if (!this.pointerDown) {
        if (this.labModalOpen && this.currentModality === 'mr' && e.target === this.labCanvas) {
          const rect = this.labCanvas.getBoundingClientRect();
          const ndc = new THREE.Vector2(
            ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1,
            -((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 + 1
          );
          this.raycaster.setFromCamera(ndc, this.labCamera);
          const hits = this.raycaster.intersectObjects(this.labTrack.getMriTablePickTargets(), true);
          this.labCanvas.style.cursor = hits.length > 0 ? 'ew-resize' : 'grab';
        }
        return;
      }
      const dx = e.clientX - this.lastX;
      const dy = e.clientY - this.lastY;
      this.lastX = e.clientX;
      this.lastY = e.clientY;
      if (this.dragMriTable) {
        const next = THREE.MathUtils.clamp(this.labTrack.getPrimaryControlValue() + dx * 0.004, 0, 1);
        this.labTrack.setPrimaryControlValue(next, true);
        this.labSliderSyncCb?.(next);
      } else {
        this.labTrack.addOrbitDelta(dx * 0.008, dy * 0.006);
      }
    });
    this.labCanvas.addEventListener(
      'wheel',
      (e) => {
        if (!this.labModalOpen) return;
        e.preventDefault();
        this.labTrack.addZoomDelta(e.deltaY * -0.001);
      },
      { passive: false }
    );
  }

  private applyVisibilityEnvelopes(t: number): void {
    // Keep spiral galaxy & planets, hide heroGroup (starship) on home
    this.bgCosmic.heroGroup.visible = false;
    this.bgCosmic.galaxyBackdropGroup.visible = t < 0.28 || t > 0.85;
    this.bgCosmic.asteroidBeltGroup.visible = t >= 0.14 && t <= 0.42;
    this.bgCosmic.planetsGroup.visible = t >= 0.48;
  }

  private startLoop(): void {
    let last = performance.now();
    const tick = (now: number) => {
      this.rafId = requestAnimationFrame(tick);
      if (!this.bgRunning) return;

      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const elapsed = (now - this.startTime) / 1000;

      // Smoothly track page scroll along the v5/v4 cosmic spline
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      this.targetProgress = THREE.MathUtils.clamp(window.scrollY / maxScroll, 0, 1);
      this.smoothedProgress += (this.targetProgress - this.smoothedProgress) * Math.min(1, dt * 5.2);
      this.smoothedPointer.lerp(this.pointer, Math.min(1, dt * 6));

      const t = this.smoothedProgress;
      this.applyVisibilityEnvelopes(t);

      const chIdx = Math.min(CHAPTERS.length - 1, Math.floor(t * CHAPTERS.length));
      if (chIdx !== this.lastChapterLoaded) {
        this.lastChapterLoaded = chIdx;
        void this.bgCosmic.ensureChapterAssets(chIdx);
      }

      const reduced = this.motionPaused || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const camPos = this.forwardCameraSpline.getPoint(t);
      const lookTarget = this.forwardLookAtSpline.getPoint(t);
      this.bgCamera.position.set(
        camPos.x + (reduced ? 0 : this.smoothedPointer.x * 0.36),
        camPos.y + (reduced ? 0 : this.smoothedPointer.y * 0.26),
        camPos.z
      );
      this.bgCamera.lookAt(lookTarget);

      if (!reduced) this.bgCosmic.update(elapsed);
      this.bgRenderer.render(this.bgScene, this.bgCamera);

      this.labTrack.update(reduced ? 0 : elapsed, dt, this.labSliderSyncCb);
      this.labRenderer.render(this.labScene, this.labCamera);
      if (this.labModalOpen && this.labHotspotsCb && this.labCanvas.parentElement) {
        const w = this.labCanvas.parentElement.clientWidth;
        const h = this.labCanvas.parentElement.clientHeight;
        if (w > 0 && h > 0) {
          this.labHotspotsCb(this.labTrack.getActiveHotspotsProjected(this.labCamera, w, h));
        }
      }

      if (this.creditsActive && this.creditsRenderer) {
        if (this.creditsAutoRotate && !this.creditsDrag && !reduced) this.creditsYaw += dt * 0.55;
        this.creditsPivot.rotation.y = this.creditsYaw;
        this.creditsPivot.rotation.x = this.creditsPitch;
        this.creditsCamera.position.set(0, 0.25, this.creditsZoom);
        this.creditsCamera.lookAt(0, 0, 0);
        this.creditsRenderer.render(this.creditsScene, this.creditsCamera);
      }
    };
    this.rafId = requestAnimationFrame(tick);

    window.addEventListener('resize', () => {
      this.bgRenderer.resize(window.innerWidth, window.innerHeight);
      const aspect = window.innerWidth / Math.max(1, window.innerHeight);
      this.bgCamera.aspect = aspect;
      this.bgCamera.fov = aspect < 1 ? 44 + (1 - Math.max(0.42, aspect)) * 28 : 44;
      this.bgCamera.updateProjectionMatrix();
      this.resizeLabToHost();
    });
  }

  public dispose(): void {
    cancelAnimationFrame(this.rafId);
    this.bgRenderer.dispose();
    this.labRenderer.dispose();
  }
}
