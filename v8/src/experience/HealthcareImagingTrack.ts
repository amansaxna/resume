import * as THREE from 'three/webgpu';
import gsap from 'gsap';
import { MODALITIES, type ModalitySpec } from '../data/portfolioData';
import type { AssetManager } from './AssetManager';

export type ModalityId = ModalitySpec['id'];

export interface ClinicalHotspotSpec {
  id: string;
  modality: ModalityId;
  num: string;
  title: string;
  subtitle: string;
  detail: string;
}

export interface ProjectedClinicalHotspot extends ClinicalHotspotSpec {
  x: number;
  y: number;
  visible: boolean;
  active: boolean;
}

export const MODALITY_HOTSPOTS: Record<ModalityId, ClinicalHotspotSpec[]> = {
  ultrasound: [
    {
      id: 'us-probe',
      modality: 'ultrasound',
      num: '01',
      title: 'Convex Phased-Array Probe & Wavefronts',
      subtitle: 'Click to toggle transducer highlight & acoustic gain',
      detail:
        'High-frequency convex transducer emitting pulsed acoustic wavefronts; connected via Windows/COM acquisition plugins.',
    },
    {
      id: 'us-console',
      modality: 'ultrasound',
      num: '02',
      title: 'Diagnostic Console & State-Machine Runtime',
      subtitle: 'Click to orbit to operator trackball & display deck',
      detail:
        'Distributed C#/.NET & C++ state-machine services orchestrate device registration, entitlement, configuration, and async job queues.',
    },
    {
      id: 'us-cloud',
      modality: 'ultrasound',
      num: '03',
      title: 'PKI Device-to-Cloud Telemetry Uplink',
      subtitle: 'Click to boost encrypted cloud packet stream',
      detail:
        'End-to-end PKI certificate lifecycle and asynchronous file-upload pipeline standardized across 30+ GitLab CI/CD repositories.',
    },
  ],
  'pet-ct': [
    {
      id: 'pet-ring',
      modality: 'pet-ct',
      num: '01',
      title: '24-Module Scintillation Detector Crystal Ring',
      subtitle: 'Click to morph detector ring into 3D sinogram geometry',
      detail:
        'Offline Python 3 (PyDicom, NumPy, Matplotlib, h5py) calibration packages deployed via .whl onto SLES consoles with the Physics team.',
    },
    {
      id: 'pet-lor',
      modality: 'pet-ct',
      num: '02',
      title: 'Coincidence LOR & DICOMweb Reconstruction',
      subtitle: 'Click to toggle 511 keV coincidence Line-of-Response vectors',
      detail:
        'Paired with an Angular 17 + Spring Boot DICOMweb microservice orchestrating QIDO → WADO → STOW clinical metadata workflows.',
    },
    {
      id: 'pet-tandem',
      modality: 'pet-ct',
      num: '03',
      title: 'Tandem CT-PET Dual-Bore Microservices',
      subtitle: 'Click to orbit to tandem dual-gantry bridge',
      detail:
        'Migrated legacy C++ PET-CT platform modules into modular Java & Spring Boot microservices packaged via Maven/RPM for SLES Linux.',
    },
  ],
  ct: [
    {
      id: 'ct-rotor',
      modality: 'ct',
      num: '01',
      title: 'High-Speed X-Ray Tube & Detector Rotor',
      subtitle: 'Click to toggle high-RPM rotational scan speed',
      detail:
        'Concentric X-ray source and opposed multi-row detector arc rotating continuously inside the slim-bore CT housing.',
    },
    {
      id: 'ct-security',
      modality: 'ct',
      num: '02',
      title: 'On-Scanner Local Cybersecurity Boundary',
      subtitle: 'Click to align bore & inspect local security telemetry',
      detail:
        'Engineered local device intelligence and real-time security alerting operating directly inside on-scanner runtime boundaries.',
    },
    {
      id: 'ct-sign',
      modality: 'ct',
      num: '03',
      title: 'Controlled Radiation & Security Perimeter',
      subtitle: 'Click to highlight physical perimeter caution plaque',
      detail:
        'Validated via dedicated SUSE Linux release test-beds and Jenkins + Cucumber BDD automated verification pipelines.',
    },
  ],
  mr: [
    {
      id: 'mr-cryostat',
      modality: 'mr',
      num: '01',
      title: 'Superconducting Cryostat & NbTi Coils',
      subtitle: 'Click to peel outer ceramic clamshell covers',
      detail:
        'Exposes 6 primary NbTi superconducting solenoid windings, 3 active X/Y/Z gradient & shim rings, and longitudinal cryostat busbars.',
    },
    {
      id: 'mr-table',
      modality: 'mr',
      num: '02',
      title: 'Motorized Patient Table & Birdcage RF Coil',
      subtitle: 'Drag table directly in 3D or click to dock at Isocenter',
      detail:
        'Precision twin-rail motorized cradle carrying an 8-rung Birdcage RF Head Coil and geometric calibration phantom into bore isocenter.',
    },
    {
      id: 'mr-isocenter',
      modality: 'mr',
      num: '03',
      title: 'RF Spin-Echo Pulse & Volumetric Slice Stack',
      subtitle: 'Click to run live multi-slice k-space acquisition',
      detail:
        'Sweeps an RF excitation laser plane across isocenter to illuminate 5 orthogonal tomographic slices (illustrative physics simulation).',
    },
    {
      id: 'mr-quench',
      modality: 'mr',
      num: '04',
      title: 'Helium Quench Turret & B0 Toroidal Flux',
      subtitle: 'Click to toggle superconducting B0 magnetic flux stream',
      detail:
        'Cryogenic cold-head turret maintaining liquid-helium superconductivity while toroidal B0 magnetic flux lines loop through the bore.',
    },
  ],
};

export class HealthcareImagingTrack {
  public readonly root = new THREE.Group();
  public readonly turntable = new THREE.Group();

  private assets: AssetManager;
  private stageDisk: THREE.Mesh;
  private modalityContainers = new Map<ModalityId, THREE.Group>();
  private loadingPromises = new Map<ModalityId, Promise<void>>();

  // Default to Aman's primary production ownership: Ultrasound
  private activeModality: ModalityId = 'ultrasound';
  private playgroundMode = false;

  private baseYaw = -0.50;
  private targetUserYaw = 0;
  private currentUserYaw = 0;
  private targetUserPitch = 0.04;
  private currentUserPitch = 0.04;
  private targetUserZoom = 1.0;
  private currentUserZoom = 1.0;

  private hotspotAnchors = new Map<string, THREE.Object3D>();
  private projTmp = new THREE.Vector3();

  // MR interactive nodes & state
  private mriPatientTable: THREE.Object3D | null = null;
  private mriTableMeshes: THREE.Object3D[] = [];
  private mriOuterShellLeft: THREE.Object3D | null = null;
  private mriOuterShellRight: THREE.Object3D | null = null;
  private mriQuenchTurret: THREE.Object3D | null = null;

  private mriFieldGroup = new THREE.Group();
  private mriFluxCurves: THREE.CatmullRomCurve3[] = [];
  private mriFluxPoints: THREE.Points | null = null;
  private mriFluxPositions = new Float32Array(54 * 3);

  private mriScanGroup = new THREE.Group();
  private mriSweepLaser: THREE.Mesh | null = null;
  private mriSlicePlanes: THREE.Mesh[] = [];
  private mriScanLight: THREE.PointLight | null = null;

  private mriTableManualValue = 0.62;
  private mriAutoGlide = true;
  private mriShowFieldLines = true;
  private mriCutawayOpen = false;
  private mriVolumetricScanActive = false;

  // CT interactive nodes & state
  private ctGantryRotor: THREE.Object3D | null = null;
  private ctWarningSign: THREE.Object3D | null = null;
  private ctLaserPlane: THREE.Mesh | null = null;
  private ctRotorSpeedRatio = 0.68;
  private ctSignHighlighted = false;

  // PET/CT interactive nodes & state
  private petDetectorRing: THREE.Object3D | null = null;
  private petReconGroup = new THREE.Group();
  private petMorphValue = 0.52;
  private petShowVectors = true;

  // Ultrasound interactive nodes & state
  private usProbe: THREE.Object3D | null = null;
  private usProbeHalo: THREE.Mesh | null = null;
  private usAcousticWaves: THREE.Mesh[] = [];
  private usCloudGroup = new THREE.Group();
  private usTelemetryPoints: THREE.Points | null = null;
  private usTelemetryPositions = new Float32Array(28 * 3);
  private usTelemetryCurve: THREE.CatmullRomCurve3 | null = null;
  private usTelemetryGain = 0.78;
  private usProbeHighlighted = true;

  constructor(assets: AssetManager) {
    this.assets = assets;
    // Positioned cleanly in the open right 55% of Chapter 04 viewport, viewed from an elevated camera angle
    this.root.position.set(3.65, -0.32, -62.0);
    this.root.add(this.turntable);

    const padGeo = new THREE.CylinderGeometry(2.72, 2.86, 0.08, 64);
    const padMat = new THREE.MeshStandardMaterial({
      color: 0x0b1222,
      roughness: 0.42,
      metalness: 0.65,
    });
    this.stageDisk = new THREE.Mesh(padGeo, padMat);
    this.stageDisk.position.y = -0.04;
    this.turntable.add(this.stageDisk);

    const rimGeo = new THREE.RingGeometry(2.66, 2.72, 64);
    const rimMat = new THREE.MeshBasicMaterial({
      color: 0x55d6d2,
      transparent: true,
      opacity: 0.52,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const rim = new THREE.Mesh(rimGeo, rimMat);
    rim.rotation.x = -Math.PI * 0.5;
    rim.position.y = 0.01;
    this.turntable.add(rim);

    const outerReticle = new THREE.Mesh(
      new THREE.RingGeometry(2.92, 2.95, 72),
      new THREE.MeshBasicMaterial({
        color: 0x8b88ff,
        transparent: true,
        opacity: 0.25,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    outerReticle.rotation.x = -Math.PI * 0.5;
    outerReticle.position.y = 0.005;
    this.turntable.add(outerReticle);

    const bayLight = new THREE.PointLight(0xdff8f8, 5.6, 18, 1.35);
    bayLight.position.set(-1.4, 3.8, 3.0);
    this.root.add(bayLight);

    const rimLight = new THREE.PointLight(0x7c7aff, 3.6, 16, 1.45);
    rimLight.position.set(2.6, 2.4, -2.4);
    this.root.add(rimLight);
  }

  public async preloadActiveAndNext(): Promise<void> {
    await this.ensureModalityLoaded(this.activeModality);
    for (const m of MODALITIES) {
      if (m.id !== this.activeModality) {
        void this.ensureModalityLoaded(m.id);
      }
    }
  }

  private addHotspotAnchor(id: string, parent: THREE.Object3D, x: number, y: number, z: number): void {
    const anchor = new THREE.Object3D();
    anchor.position.set(x, y, z);
    parent.add(anchor);
    this.hotspotAnchors.set(id, anchor);
  }

  private ensureModalityLoaded(id: ModalityId): Promise<void> {
    const existing = this.loadingPromises.get(id);
    if (existing) return existing;

    const spec = MODALITIES.find((m) => m.id === id);
    if (!spec) return Promise.resolve();

    const promise = (async () => {
      const container = new THREE.Group();
      container.visible = id === this.activeModality;
      this.modalityContainers.set(id, container);
      this.turntable.add(container);

      try {
        const gltf = await this.assets.loadGLB(spec.modelFile, spec.name);
        const scene = gltf.scene.clone(true);
        container.add(scene);

        if (id === 'mr') {
          this.setupMRScene(container, scene);
        } else if (id === 'ct') {
          this.setupCTScene(container, scene);
        } else if (id === 'pet-ct') {
          this.setupPETCTScene(container, scene);
        } else if (id === 'ultrasound') {
          this.setupUltrasoundScene(container, scene);
        }
      } catch (err) {
        console.warn(`[HealthcareImagingTrack] Failed loading ${spec.modelFile}:`, err);
      }
    })();

    this.loadingPromises.set(id, promise);
    return promise;
  }

  private setupMRScene(container: THREE.Group, model: THREE.Object3D): void {
    this.mriPatientTable = model.getObjectByName('MRI_PatientTable') ?? null;
    this.mriOuterShellLeft = model.getObjectByName('MRI_OuterShellLeft') ?? null;
    this.mriOuterShellRight = model.getObjectByName('MRI_OuterShellRight') ?? null;
    this.mriQuenchTurret = model.getObjectByName('MRI_QuenchTurret') ?? null;

    this.mriTableMeshes = [];
    this.mriPatientTable?.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        child.userData.isMriTable = true;
        this.mriTableMeshes.push(child);
      }
    });

    this.mriFieldGroup.position.set(0, 1.22, -0.35);
    const loopCount = 6;
    for (let i = 0; i < loopCount; i += 1) {
      const angle = (i / loopCount) * Math.PI * 2;
      const pts: THREE.Vector3[] = [];
      const steps = 36;
      for (let s = 0; s <= steps; s += 1) {
        const t = (s / steps) * Math.PI * 2;
        const axialZ = Math.sin(t) * 1.42;
        const radial = 0.22 + Math.pow(Math.cos(t * 0.5), 2) * 1.32;
        pts.push(new THREE.Vector3(Math.cos(angle) * radial, Math.sin(angle) * radial, axialZ));
      }
      this.mriFluxCurves.push(new THREE.CatmullRomCurve3(pts, true));
      const geo = new THREE.BufferGeometry().setFromPoints(pts);
      const mat = new THREE.LineBasicMaterial({
        color: i % 2 === 0 ? 0x55d6d2 : 0x8b88ff,
        transparent: true,
        opacity: 0.44,
      });
      this.mriFieldGroup.add(new THREE.Line(geo, mat));
    }

    const fluxGeo = new THREE.BufferGeometry();
    fluxGeo.setAttribute('position', new THREE.BufferAttribute(this.mriFluxPositions, 3));
    const fluxMat = new THREE.PointsMaterial({
      color: 0x99f6e4,
      size: 0.095,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.mriFluxPoints = new THREE.Points(fluxGeo, fluxMat);
    this.mriFieldGroup.add(this.mriFluxPoints);
    container.add(this.mriFieldGroup);

    this.mriScanGroup.position.set(0, 1.12, -0.35);
    this.mriScanGroup.visible = false;

    this.mriSweepLaser = new THREE.Mesh(
      new THREE.RingGeometry(0.12, 0.51, 44),
      new THREE.MeshBasicMaterial({
        color: 0x55d6d2,
        transparent: true,
        opacity: 0.52,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    this.mriScanGroup.add(this.mriSweepLaser);

    const sliceTex = this.createTomographicSliceTexture();
    for (let s = 0; s < 5; s += 1) {
      const plane = new THREE.Mesh(
        new THREE.PlaneGeometry(0.58, 0.58),
        new THREE.MeshBasicMaterial({
          map: sliceTex,
          color: s % 2 === 0 ? 0x7ef3ef : 0xa5a4ff,
          transparent: true,
          opacity: 0.72,
          side: THREE.DoubleSide,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      );
      plane.position.z = -0.28 + s * 0.14;
      this.mriScanGroup.add(plane);
      this.mriSlicePlanes.push(plane);
    }

    this.mriScanLight = new THREE.PointLight(0x55d6d2, 4.2, 3.8, 1.5);
    this.mriScanGroup.add(this.mriScanLight);
    container.add(this.mriScanGroup);

    // 4 well-separated quadrant world anchors so 2D pins never stack
    this.addHotspotAnchor('mr-cryostat', this.mriOuterShellRight ?? container, 1.35, 1.54, -0.28);
    this.addHotspotAnchor('mr-table', this.mriPatientTable ?? container, 0.22, 0.84, 1.48);
    this.addHotspotAnchor('mr-isocenter', container, -0.68, 1.42, 0.42);
    this.addHotspotAnchor('mr-quench', this.mriQuenchTurret ?? container, 0.0, 0.42, 0.0);
  }

  private createTomographicSliceTexture(): THREE.CanvasTexture {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d');
    if (ctx) {
      ctx.clearRect(0, 0, 256, 256);
      ctx.strokeStyle = 'rgba(85, 214, 210, 0.65)';
      ctx.lineWidth = 3;
      ctx.strokeRect(10, 10, 236, 236);

      ctx.strokeStyle = 'rgba(139, 136, 255, 0.35)';
      ctx.lineWidth = 1.5;
      for (let g = 48; g < 256; g += 48) {
        ctx.beginPath();
        ctx.moveTo(g, 12);
        ctx.lineTo(g, 244);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(12, g);
        ctx.lineTo(244, g);
        ctx.stroke();
      }

      for (const r of [88, 62, 34]) {
        ctx.strokeStyle = r === 62 ? 'rgba(165, 164, 255, 0.85)' : 'rgba(126, 243, 239, 0.9)';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(128, 128, r, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  private setupCTScene(container: THREE.Group, model: THREE.Object3D): void {
    this.ctGantryRotor = model.getObjectByName('CT_GantryRotor') ?? null;
    this.ctWarningSign = model.getObjectByName('CT_WarningSign') ?? null;

    const fanGeo = new THREE.CircleGeometry(0.66, 40);
    const fanMat = new THREE.MeshBasicMaterial({
      color: 0x55d6d2,
      transparent: true,
      opacity: 0.14,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.ctLaserPlane = new THREE.Mesh(fanGeo, fanMat);
    this.ctLaserPlane.position.set(0, 1.28, -0.20);
    container.add(this.ctLaserPlane);

    this.addHotspotAnchor('ct-rotor', container, -0.82, 2.02, -0.15);
    this.addHotspotAnchor('ct-security', container, 0.0, 1.32, 0.25);
    this.addHotspotAnchor('ct-sign', this.ctWarningSign ?? container, 0.0, 0.62, 0.0);
  }

  private setupPETCTScene(container: THREE.Group, model: THREE.Object3D): void {
    this.petDetectorRing = model.getObjectByName('PETCT_DetectorRing') ?? null;

    this.petReconGroup.position.set(0, 1.24, -0.18);
    const chordPts: THREE.Vector3[] = [];
    const detectors = 24;
    const pairs = [
      [0, 11], [2, 14], [4, 17], [6, 19], [8, 21], [10, 23],
      [1, 13], [3, 16], [5, 18], [7, 20], [9, 22], [12, 0],
    ];
    for (const [a, b] of pairs) {
      const angA = (a / detectors) * Math.PI * 2;
      const angB = (b / detectors) * Math.PI * 2;
      const r = 0.68;
      chordPts.push(
        new THREE.Vector3(Math.cos(angA) * r, Math.sin(angA) * r, -0.08),
        new THREE.Vector3(Math.cos(angB) * r, Math.sin(angB) * r, 0.08)
      );
    }
    const lorGeo = new THREE.BufferGeometry().setFromPoints(chordPts);
    const lorMat = new THREE.LineBasicMaterial({
      color: 0x7ef3ef,
      transparent: true,
      opacity: 0.62,
    });
    this.petReconGroup.add(new THREE.LineSegments(lorGeo, lorMat));

    for (let rIdx = 0; rIdx < 3; rIdx += 1) {
      const sGeo = new THREE.TorusGeometry(0.42 + rIdx * 0.24, 0.012, 10, 48);
      const sMat = new THREE.MeshBasicMaterial({
        color: rIdx % 2 === 0 ? 0x55d6d2 : 0x8b88ff,
        transparent: true,
        opacity: 0.55,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const ring = new THREE.Mesh(sGeo, sMat);
      ring.position.z = (rIdx - 1) * 0.18;
      this.petReconGroup.add(ring);
    }

    container.add(this.petReconGroup);
    this.applyPetMorphState();

    this.addHotspotAnchor('pet-ring', container, 0.96, 1.78, 0.10);
    this.addHotspotAnchor('pet-lor', container, -0.62, 1.32, 0.35);
    this.addHotspotAnchor('pet-tandem', container, 0.0, 2.38, -0.52);
  }

  private setupUltrasoundScene(container: THREE.Group, model: THREE.Object3D): void {
    this.usProbe = model.getObjectByName('US_Probe') ?? null;
    model.scale.setScalar(1.24);

    const probeOrigin = new THREE.Vector3(0.64 * 1.24, 1.28 * 1.24, 0.38 * 1.24);
    const haloGeo = new THREE.RingGeometry(0.16, 0.20, 32);
    const haloMat = new THREE.MeshBasicMaterial({
      color: 0x55d6d2,
      transparent: true,
      opacity: 0.82,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.usProbeHalo = new THREE.Mesh(haloGeo, haloMat);
    this.usProbeHalo.position.copy(probeOrigin);
    container.add(this.usProbeHalo);

    for (let w = 0; w < 4; w += 1) {
      const waveGeo = new THREE.RingGeometry(0.18 + w * 0.16, 0.205 + w * 0.16, 32, 1, -Math.PI * 0.36, Math.PI * 0.72);
      const waveMat = new THREE.MeshBasicMaterial({
        color: 0x7ef3ef,
        transparent: true,
        opacity: 0.55,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const wave = new THREE.Mesh(waveGeo, waveMat);
      wave.position.copy(probeOrigin).add(new THREE.Vector3(0.06, -0.14, 0.04));
      wave.rotation.z = -Math.PI * 0.32;
      container.add(wave);
      this.usAcousticWaves.push(wave);
    }

    this.usTelemetryCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.0, 1.88, 0.05),
      new THREE.Vector3(0.45, 2.48, -0.15),
      new THREE.Vector3(1.15, 2.94, -0.35),
      new THREE.Vector3(1.85, 3.28, -0.45),
    ]);

    const curvePts = this.usTelemetryCurve.getPoints(44);
    const uplinkLine = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(curvePts),
      new THREE.LineBasicMaterial({ color: 0x55d6d2, transparent: true, opacity: 0.45 })
    );
    this.usCloudGroup.add(uplinkLine);

    const hubPos = new THREE.Vector3(1.85, 3.28, -0.45);
    const hubMesh = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.24, 1),
      new THREE.MeshStandardMaterial({
        color: 0x55d6d2,
        emissive: 0x2dd4bf,
        emissiveIntensity: 0.7,
        wireframe: true,
      })
    );
    hubMesh.position.copy(hubPos);
    this.usCloudGroup.add(hubMesh);

    for (let s = 0; s < 3; s += 1) {
      const sat = new THREE.Mesh(
        new THREE.BoxGeometry(0.14, 0.14, 0.14),
        new THREE.MeshStandardMaterial({
          color: 0x8b88ff,
          emissive: 0x7c7aff,
          emissiveIntensity: 0.65,
        })
      );
      const a = (s / 3) * Math.PI * 2;
      sat.position.set(hubPos.x + Math.cos(a) * 0.46, hubPos.y + Math.sin(a) * 0.28, hubPos.z + Math.sin(a) * 0.32);
      this.usCloudGroup.add(sat);
    }

    const tGeo = new THREE.BufferGeometry();
    tGeo.setAttribute('position', new THREE.BufferAttribute(this.usTelemetryPositions, 3));
    const tMat = new THREE.PointsMaterial({
      color: 0x99f6e4,
      size: 0.11,
      transparent: true,
      opacity: 0.92,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.usTelemetryPoints = new THREE.Points(tGeo, tMat);
    this.usCloudGroup.add(this.usTelemetryPoints);

    container.add(this.usCloudGroup);

    this.addHotspotAnchor('us-probe', container, probeOrigin.x + 0.22, probeOrigin.y, probeOrigin.z);
    this.addHotspotAnchor('us-console', container, -0.46, 1.72, 0.18);
    this.addHotspotAnchor('us-cloud', container, hubPos.x, hubPos.y, hubPos.z);
  }

  // --- Universal 4-Modality 360° Orbit, Zoom, Hotspots & Full-Stage Lab Mode ---

  public addOrbitDelta(deltaYawRad: number, deltaPitchRad: number): void {
    this.targetUserYaw += deltaYawRad;
    this.targetUserPitch = THREE.MathUtils.clamp(this.targetUserPitch + deltaPitchRad, -0.14, 0.24);
  }

  public addZoomDelta(deltaScale: number): void {
    this.targetUserZoom = THREE.MathUtils.clamp(this.targetUserZoom + deltaScale, 0.78, 1.38);
  }

  public resetInteractiveView(): void {
    this.targetUserYaw = 0;
    this.targetUserPitch = 0.04;
    this.targetUserZoom = this.playgroundMode ? 1.14 : 1.0;
  }

  public setPlaygroundMode(enabled: boolean): void {
    this.playgroundMode = enabled;
    // Align root.x exactly with CHAPTERS[3].lookAt.x (1.95) in Full-Stage Lab so every specimen sits dead-center
    const targetX = enabled ? 1.95 : 3.65;
    const targetY = enabled ? -0.22 : -0.32;
    const targetZ = enabled ? -60.5 : -62.0;

    gsap.to(this.root.position, {
      x: targetX,
      y: targetY,
      z: targetZ,
      duration: 0.75,
      ease: 'power3.inOut',
      overwrite: true,
    });

    this.targetUserZoom = enabled ? 1.14 : 1.0;
  }

  public isPlaygroundMode(): boolean {
    return this.playgroundMode;
  }

  public getMriTablePickTargets(): THREE.Object3D[] {
    return this.activeModality === 'mr' ? this.mriTableMeshes : [];
  }

  public getStageHoverTargets(): THREE.Object3D[] {
    const activeGroup = this.modalityContainers.get(this.activeModality);
    return activeGroup ? [this.stageDisk, activeGroup] : [this.stageDisk];
  }

  public toggleMriCutaway(forceState?: boolean): boolean {
    this.mriCutawayOpen = forceState !== undefined ? forceState : !this.mriCutawayOpen;
    const open = this.mriCutawayOpen;

    if (this.mriOuterShellLeft) {
      gsap.to(this.mriOuterShellLeft.position, {
        x: open ? -0.94 : 0,
        y: open ? 0.10 : 0,
        duration: 0.85,
        ease: 'power3.inOut',
        overwrite: true,
      });
    }
    if (this.mriOuterShellRight) {
      gsap.to(this.mriOuterShellRight.position, {
        x: open ? 0.94 : 0,
        y: open ? 0.10 : 0,
        duration: 0.85,
        ease: 'power3.inOut',
        overwrite: true,
      });
    }
    if (this.mriQuenchTurret) {
      gsap.to(this.mriQuenchTurret.position, {
        y: open ? 2.78 : 2.42,
        duration: 0.75,
        ease: 'power3.inOut',
        overwrite: true,
      });
    }
    return this.mriCutawayOpen;
  }

  public isMriCutawayOpen(): boolean {
    return this.mriCutawayOpen;
  }

  public toggleMriVolumetricScan(forceState?: boolean): boolean {
    this.mriVolumetricScanActive =
      forceState !== undefined ? forceState : !this.mriVolumetricScanActive;
    this.mriScanGroup.visible = this.mriVolumetricScanActive;

    if (this.mriVolumetricScanActive) {
      this.mriAutoGlide = false;
      const proxy = { v: this.mriTableManualValue };
      gsap.to(proxy, {
        v: 0.82,
        duration: 0.85,
        ease: 'power2.inOut',
        onUpdate: () => this.setPrimaryControlValue(proxy.v, true),
      });
    }
    return this.mriVolumetricScanActive;
  }

  public isMriVolumetricScanActive(): boolean {
    return this.mriVolumetricScanActive;
  }

  public activateHotspot(id: string): ClinicalHotspotSpec {
    const list = MODALITY_HOTSPOTS[this.activeModality];
    const spec = list.find((h) => h.id === id) ?? list[0];

    switch (id) {
      // Ultrasound hotspots
      case 'us-probe':
        this.triggerSecondaryAction();
        break;
      case 'us-console':
        this.targetUserYaw = 0.42;
        this.targetUserPitch = 0.12;
        break;
      case 'us-cloud':
        this.usProbeHighlighted = true;
        if (this.usProbeHalo) this.usProbeHalo.visible = true;
        this.usCloudGroup.visible = true;
        this.usTelemetryGain = this.usTelemetryGain > 0.8 ? 0.45 : 0.96;
        break;

      // PET/CT hotspots
      case 'pet-ring': {
        const nextMorph = this.petMorphValue > 0.6 ? 0.16 : 0.88;
        const proxy = { v: this.petMorphValue };
        gsap.to(proxy, {
          v: nextMorph,
          duration: 0.75,
          ease: 'power2.inOut',
          onUpdate: () => this.setPrimaryControlValue(proxy.v, true),
        });
        break;
      }
      case 'pet-lor':
        this.triggerSecondaryAction();
        break;
      case 'pet-tandem':
        this.targetUserYaw = -0.62;
        this.targetUserPitch = 0.14;
        break;

      // CT hotspots
      case 'ct-rotor':
        this.ctRotorSpeedRatio = this.ctRotorSpeedRatio > 0.75 ? 0.25 : 0.95;
        break;
      case 'ct-security':
        this.targetUserYaw = 0.36;
        this.targetUserPitch = 0.06;
        break;
      case 'ct-sign':
        this.triggerSecondaryAction();
        break;

      // MR hotspots
      case 'mr-cryostat':
        this.toggleMriCutaway();
        break;
      case 'mr-table': {
        this.mriAutoGlide = false;
        const target = this.mriTableManualValue > 0.55 ? 0.12 : 0.82;
        const proxy = { v: this.mriTableManualValue };
        gsap.to(proxy, {
          v: target,
          duration: 0.8,
          ease: 'power2.inOut',
          onUpdate: () => this.setPrimaryControlValue(proxy.v, true),
        });
        break;
      }
      case 'mr-isocenter':
        this.toggleMriVolumetricScan();
        break;
      case 'mr-quench':
        this.triggerSecondaryAction();
        break;
    }
    return spec;
  }

  public getActiveHotspotsProjected(
    camera: THREE.Camera,
    viewportW: number,
    viewportH: number
  ): ProjectedClinicalHotspot[] {
    const specs = MODALITY_HOTSPOTS[this.activeModality] ?? [];
    return specs.map((spec) => {
      const anchor = this.hotspotAnchors.get(spec.id);
      if (!anchor) {
        return { ...spec, x: 0, y: 0, visible: false, active: false };
      }
      anchor.getWorldPosition(this.projTmp);
      this.projTmp.project(camera);

      const inFront = this.projTmp.z > -1 && this.projTmp.z < 1;
      const sx = (this.projTmp.x * 0.5 + 0.5) * viewportW;
      const sy = (-this.projTmp.y * 0.5 + 0.5) * viewportH;
      const onScreen = inFront && sx > 24 && sx < viewportW - 24 && sy > 70 && sy < viewportH - 60;

      let active = false;
      switch (spec.id) {
        case 'us-probe':
        case 'us-cloud':
          active = this.usProbeHighlighted;
          break;
        case 'pet-ring':
          active = this.petMorphValue > 0.6;
          break;
        case 'pet-lor':
          active = this.petShowVectors;
          break;
        case 'ct-rotor':
          active = this.ctRotorSpeedRatio > 0.75;
          break;
        case 'ct-sign':
          active = this.ctSignHighlighted;
          break;
        case 'mr-cryostat':
          active = this.mriCutawayOpen;
          break;
        case 'mr-table':
          active = this.mriTableManualValue > 0.65;
          break;
        case 'mr-isocenter':
          active = this.mriVolumetricScanActive;
          break;
        case 'mr-quench':
          active = this.mriShowFieldLines;
          break;
      }

      return { ...spec, x: sx, y: sy, visible: onScreen, active };
    });
  }

  public async setActiveModality(id: ModalityId): Promise<ModalitySpec> {
    this.activeModality = id;
    await this.ensureModalityLoaded(id);

    for (const [modId, group] of this.modalityContainers.entries()) {
      if (modId === id) {
        group.visible = true;
        group.scale.setScalar(0.88);
        gsap.to(group.scale, {
          x: 1,
          y: 1,
          z: 1,
          duration: 0.52,
          ease: 'power3.out',
          overwrite: true,
        });
      } else {
        group.visible = false;
      }
    }

    this.baseYaw = id === 'ultrasound' ? -0.50 : id === 'ct' ? -0.36 : -0.46;
    this.targetUserYaw = 0;
    this.targetUserPitch = 0.04;

    return MODALITIES.find((m) => m.id === id) ?? MODALITIES[0];
  }

  public getActiveModality(): ModalityId {
    return this.activeModality;
  }

  public setPrimaryControlValue(ratio: number, manualOverride = true): void {
    const clamped = THREE.MathUtils.clamp(ratio, 0, 1);
    switch (this.activeModality) {
      case 'mr':
        this.mriTableManualValue = clamped;
        if (manualOverride) {
          this.mriAutoGlide = false;
        }
        if (this.mriPatientTable) {
          this.mriPatientTable.position.z = -1.18 * clamped;
        }
        break;
      case 'ct':
        this.ctRotorSpeedRatio = clamped;
        break;
      case 'pet-ct':
        this.petMorphValue = clamped;
        this.applyPetMorphState();
        break;
      case 'ultrasound':
        this.usTelemetryGain = clamped;
        break;
    }
  }

  public getPrimaryControlValue(): number {
    switch (this.activeModality) {
      case 'mr':
        return this.mriTableManualValue;
      case 'ct':
        return this.ctRotorSpeedRatio;
      case 'pet-ct':
        return this.petMorphValue;
      case 'ultrasound':
        return this.usTelemetryGain;
    }
  }

  public setMriAutoGlide(enabled: boolean): void {
    this.mriAutoGlide = enabled;
  }

  public isMriAutoGlide(): boolean {
    return this.mriAutoGlide;
  }

  public isSecondaryActive(): boolean {
    switch (this.activeModality) {
      case 'mr':
        return this.mriShowFieldLines;
      case 'ct':
        return this.ctSignHighlighted;
      case 'pet-ct':
        return this.petShowVectors;
      case 'ultrasound':
        return this.usProbeHighlighted;
    }
  }

  public triggerSecondaryAction(): boolean {
    switch (this.activeModality) {
      case 'mr':
        this.mriShowFieldLines = !this.mriShowFieldLines;
        this.mriFieldGroup.visible = this.mriShowFieldLines;
        return this.mriShowFieldLines;
      case 'ct':
        this.ctSignHighlighted = !this.ctSignHighlighted;
        if (this.ctWarningSign) {
          const s = this.ctSignHighlighted ? 1.32 : 1.0;
          gsap.to(this.ctWarningSign.scale, {
            x: s,
            y: s,
            z: s,
            duration: 0.4,
            ease: 'back.out(2)',
          });
        }
        return this.ctSignHighlighted;
      case 'pet-ct':
        this.petShowVectors = !this.petShowVectors;
        this.petReconGroup.visible = this.petShowVectors;
        return this.petShowVectors;
      case 'ultrasound':
        this.usProbeHighlighted = !this.usProbeHighlighted;
        if (this.usProbeHalo) this.usProbeHalo.visible = this.usProbeHighlighted;
        this.usCloudGroup.visible = this.usProbeHighlighted;
        return this.usProbeHighlighted;
    }
  }

  private applyPetMorphState(): void {
    const m = this.petMorphValue;
    if (this.petDetectorRing) {
      const radialExpand = 1 + m * 0.48;
      this.petDetectorRing.scale.set(radialExpand, radialExpand, 1 + m * 0.25);
      this.petDetectorRing.position.z = -0.18 + m * 0.42;
    }
    this.petReconGroup.scale.setScalar(0.55 + m * 0.85);
    this.petReconGroup.position.z = -0.18 + m * 0.42;
  }

  public update(elapsed: number, delta: number, onSliderSync?: (val: number) => void): void {
    if (!this.root.visible) return;

    const lerpFactor = Math.min(1, delta * 9.0);
    this.currentUserYaw += (this.targetUserYaw - this.currentUserYaw) * lerpFactor;
    this.currentUserPitch += (this.targetUserPitch - this.currentUserPitch) * lerpFactor;
    this.currentUserZoom += (this.targetUserZoom - this.currentUserZoom) * lerpFactor;

    this.turntable.rotation.y = this.baseYaw + this.currentUserYaw;
    this.turntable.rotation.x = this.currentUserPitch;
    this.turntable.scale.setScalar(this.currentUserZoom);

    if (this.activeModality === 'mr') {
      if (this.mriAutoGlide && this.mriPatientTable) {
        const autoProgress = (Math.sin(elapsed * 0.85) + 1) * 0.5;
        this.mriTableManualValue = autoProgress;
        this.mriPatientTable.position.z = -1.18 * autoProgress;
        onSliderSync?.(autoProgress);
      } else {
        onSliderSync?.(this.mriTableManualValue);
      }

      if (this.mriFieldGroup.visible) {
        this.mriFieldGroup.rotation.z = elapsed * 0.28;
        if (this.mriFluxPoints && this.mriFluxCurves.length > 0) {
          const perLoop = Math.floor(54 / this.mriFluxCurves.length);
          let pIdx = 0;
          for (let l = 0; l < this.mriFluxCurves.length; l += 1) {
            const curve = this.mriFluxCurves[l];
            for (let k = 0; k < perLoop; k += 1) {
              const t = (elapsed * 0.34 + k / perLoop + l * 0.11) % 1;
              const pt = curve.getPoint(t);
              const i3 = pIdx * 3;
              this.mriFluxPositions[i3] = pt.x;
              this.mriFluxPositions[i3 + 1] = pt.y;
              this.mriFluxPositions[i3 + 2] = pt.z;
              pIdx += 1;
            }
          }
          const attr = this.mriFluxPoints.geometry.getAttribute('position') as THREE.BufferAttribute;
          attr.needsUpdate = true;
        }
      }

      if (this.mriVolumetricScanActive) {
        const sweepZ = Math.sin(elapsed * 2.4) * 0.52;
        if (this.mriSweepLaser) {
          this.mriSweepLaser.position.z = sweepZ;
          this.mriSweepLaser.rotation.z = elapsed * 1.8;
        }
        if (this.mriScanLight) {
          this.mriScanLight.position.z = sweepZ;
          this.mriScanLight.intensity = 3.6 + Math.sin(elapsed * 5.0) * 1.1;
        }
        for (let i = 0; i < this.mriSlicePlanes.length; i += 1) {
          const slice = this.mriSlicePlanes[i];
          const dist = Math.abs(slice.position.z - sweepZ);
          const mat = slice.material as THREE.MeshBasicMaterial;
          mat.opacity = 0.28 + Math.max(0, 1 - dist * 2.2) * 0.62;
          slice.rotation.z = Math.sin(elapsed * 0.7 + i) * 0.08;
        }
      }
    }

    if (this.activeModality === 'ct') {
      if (this.ctGantryRotor) {
        const radPerSec = 0.6 + this.ctRotorSpeedRatio * 7.2;
        this.ctGantryRotor.rotation.z += delta * radPerSec;
      }
      if (this.ctLaserPlane) {
        const mat = this.ctLaserPlane.material as THREE.MeshBasicMaterial;
        mat.opacity = 0.09 + Math.sin(elapsed * 3.2) * 0.05;
      }
    }

    if (this.activeModality === 'pet-ct') {
      if (this.petDetectorRing) {
        this.petDetectorRing.rotation.z = elapsed * (0.25 + this.petMorphValue * 0.65);
      }
      if (this.petReconGroup.visible) {
        this.petReconGroup.rotation.z = -elapsed * 0.35;
      }
    }

    if (this.activeModality === 'ultrasound') {
      const gain = 0.3 + this.usTelemetryGain * 0.9;
      if (this.usProbe && this.usProbeHighlighted) {
        this.usProbe.position.y = 1.28 + Math.sin(elapsed * 2.2) * 0.035;
      }
      if (this.usProbeHalo) {
        this.usProbeHalo.rotation.z = elapsed * 0.9;
        this.usProbeHalo.scale.setScalar(0.92 + Math.sin(elapsed * 3.0) * 0.12);
      }
      for (let i = 0; i < this.usAcousticWaves.length; i += 1) {
        const w = this.usAcousticWaves[i];
        const phase = (elapsed * 0.9 * gain + i * 0.25) % 1;
        w.scale.setScalar(0.65 + phase * 1.15);
        const mat = w.material as THREE.MeshBasicMaterial;
        mat.opacity = (1 - phase) * 0.65 * gain;
      }
      if (this.usTelemetryCurve && this.usTelemetryPoints) {
        const count = 28;
        for (let i = 0; i < count; i += 1) {
          const t = (elapsed * 0.42 * gain + i / count) % 1;
          const pt = this.usTelemetryCurve.getPoint(t);
          const i3 = i * 3;
          this.usTelemetryPositions[i3] = pt.x;
          this.usTelemetryPositions[i3 + 1] = pt.y;
          this.usTelemetryPositions[i3 + 2] = pt.z;
        }
        const attr = this.usTelemetryPoints.geometry.getAttribute('position') as THREE.BufferAttribute;
        attr.needsUpdate = true;
      }
    }
  }
}
