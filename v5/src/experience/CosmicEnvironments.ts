import * as THREE from 'three/webgpu';
import { FICTIONAL_PLANETS, SPACE_COMPANIONS, type FictionalExoplanet } from '../data/companions';
import type { AssetManager } from './AssetManager';
import {
  createTSLAtmosphereMaterial,
  createTSLEnergyFlowMaterial,
  createTSLNebulaMaterial,
  createTSLStarfieldMaterial,
} from './TSLMaterials';

interface AsteroidInstanceState {
  basePos: THREE.Vector3;
  rotAxis: THREE.Vector3;
  rotSpeed: number;
  orbitSpeed: number;
  scale: THREE.Vector3;
  phase: number;
}

interface FleetShipState {
  mesh: THREE.Object3D;
  trail: THREE.Mesh;
  origin: THREE.Vector3;
  direction: THREE.Vector3;
  speed: number;
  cycleDuration: number;
  phaseOffset: number;
}

interface MechaActor {
  root: THREE.Object3D;
  torso: THREE.Object3D | null;
  armRight: THREE.Object3D | null;
  armLeft: THREE.Object3D | null;
  head: THREE.Object3D | null;
}

interface PlanetActor {
  group: THREE.Group;
  globe: THREE.Mesh;
  clouds: THREE.Mesh;
  moonsPivot: THREE.Group;
}

export class CosmicEnvironments {
  public readonly root = new THREE.Group();

  // Chapter-scoped visibility groups so distant 3D stages never photobomb active chapters
  public readonly heroGroup = new THREE.Group();
  public readonly galaxyBackdropGroup = new THREE.Group();
  public readonly asteroidBeltGroup = new THREE.Group();
  public readonly mechaGroup = new THREE.Group();
  public readonly fleetGroup = new THREE.Group();
  public readonly planetsGroup = new THREE.Group();

  private assets: AssetManager;
  private supportsNodes: boolean;

  private heroCoreCrystal: THREE.Object3D | null = null;
  private heroOuterGimbal: THREE.Object3D | null = null;
  private heroMidGimbal: THREE.Object3D | null = null;
  private heroSatelliteOrbit: THREE.Object3D | null = null;
  private galaxySpiralPoints: THREE.Points | null = null;
  private heroEscortShip: THREE.Object3D | null = null;

  private asteroidInstanced: THREE.InstancedMesh | null = null;
  private asteroidStates: AsteroidInstanceState[] = [];
  private nasaAsteroids: THREE.Object3D[] = [];
  private beltNavigatorShip: THREE.Object3D | null = null;
  private beltLoaded = false;

  private mechaA: MechaActor | null = null;
  private mechaB: MechaActor | null = null;
  private mechaImpactLight: THREE.PointLight | null = null;
  private mechaImpactHalo: THREE.Mesh | null = null;
  private mechaLoaded = false;

  private fleetShips: FleetShipState[] = [];
  private boltInstanced: THREE.InstancedMesh | null = null;
  private boltSeeds: { start: THREE.Vector3; vel: THREE.Vector3; phase: number }[] = [];
  private fleetLoaded = false;

  private planetActors: PlanetActor[] = [];
  private companionActors: { obj: THREE.Object3D; baseY: number; phase: number; chapterId: string }[] = [];
  private loadedCompanions = new Set<string>();

  private dummy = new THREE.Object3D();

  constructor(assets: AssetManager, supportsNodes: boolean) {
    this.assets = assets;
    this.supportsNodes = supportsNodes;

    this.root.add(this.galaxyBackdropGroup);
    this.root.add(this.heroGroup);
    this.root.add(this.asteroidBeltGroup);
    this.root.add(this.mechaGroup);
    this.root.add(this.fleetGroup);
    this.root.add(this.planetsGroup);
  }

  public async initInitialScenes(): Promise<void> {
    this.buildDeepSpaceStarfield();
    this.buildMilkyWayEnvironment();
    this.buildInstancedAsteroidBelt();
    this.buildAlienPlanets();

    await this.loadHeroSculpture();
    void this.ensureChapterAssets(0);
  }

  private buildDeepSpaceStarfield(): void {
    const starCount = 3200;
    const positions = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i += 1) {
      const i3 = i * 3;
      const radius = 16 + Math.random() * 68;
      const theta = Math.random() * Math.PI * 2;
      positions[i3] = Math.cos(theta) * radius + (Math.random() - 0.5) * 14;
      positions[i3 + 1] = Math.sin(theta) * radius * 0.68 + (Math.random() - 0.5) * 12;
      positions[i3 + 2] = 24 - Math.random() * 235;
    }

    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const starMat = createTSLStarfieldMaterial(this.supportsNodes);
    const stars = new THREE.Points(starGeo, starMat);
    stars.frustumCulled = false;
    this.root.add(stars);
  }

  private buildMilkyWayEnvironment(): void {
    const spiralCount = 2600;
    const pos = new Float32Array(spiralCount * 3);
    const cols = new Float32Array(spiralCount * 3);
    const cInner = new THREE.Color(0x7ef3ef);
    const cMid = new THREE.Color(0x7c7aff);
    const cOuter = new THREE.Color(0x1f3a68);
    const tmp = new THREE.Color();

    const branches = 4;
    for (let i = 0; i < spiralCount; i += 1) {
      const i3 = i * 3;
      const r = Math.pow(Math.random(), 1.35) * 15.5;
      const spinAngle = r * 0.62;
      const branchAngle = ((i % branches) / branches) * Math.PI * 2;
      const spread = 0.18 + r * 0.06;

      const rx = (Math.random() - 0.5) * spread;
      const ry = (Math.random() - 0.5) * (spread * 0.32);
      const rz = (Math.random() - 0.5) * spread;

      pos[i3] = Math.cos(branchAngle + spinAngle) * r + rx;
      pos[i3 + 1] = ry;
      pos[i3 + 2] = Math.sin(branchAngle + spinAngle) * r + rz;

      const t = Math.min(1, r / 15.5);
      if (t < 0.45) {
        tmp.copy(cInner).lerp(cMid, t / 0.45);
      } else {
        tmp.copy(cMid).lerp(cOuter, (t - 0.45) / 0.55);
      }
      cols[i3] = tmp.r;
      cols[i3 + 1] = tmp.g;
      cols[i3 + 2] = tmp.b;
    }

    const galGeo = new THREE.BufferGeometry();
    galGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    galGeo.setAttribute('color', new THREE.BufferAttribute(cols, 3));
    const galMat = new THREE.PointsMaterial({
      size: 0.12,
      vertexColors: true,
      transparent: true,
      opacity: 0.84,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    this.galaxySpiralPoints = new THREE.Points(galGeo, galMat);
    this.galaxySpiralPoints.position.set(4.8, 0.8, -11.5);
    this.galaxySpiralPoints.rotation.set(0.64, -0.22, -0.32);
    this.galaxyBackdropGroup.add(this.galaxySpiralPoints);

    const nebulaSpecs: { pos: [number, number, number]; scale: number; c1: number; c2: number; rotZ: number }[] = [
      { pos: [5.5, 1.5, -13], scale: 26, c1: 0x206f7c, c2: 0x4b3f99, rotZ: 0.2 },
      { pos: [-8.5, -2.4, -34], scale: 30, c1: 0x1c4b6e, c2: 0x3b2f80, rotZ: -0.5 },
      { pos: [-10.0, 3.2, -68], scale: 34, c1: 0x2a2f7a, c2: 0x195e63, rotZ: 0.7 },
      { pos: [8.0, 2.0, -98], scale: 32, c1: 0x312e81, c2: 0x0f766e, rotZ: -0.3 },
      { pos: [6.0, -1.5, -155], scale: 36, c1: 0x1e3a8a, c2: 0x4c1d95, rotZ: 0.4 },
    ];

    const planeGeo = new THREE.PlaneGeometry(1, 1, 1, 1);
    for (const n of nebulaSpecs) {
      const mat = createTSLNebulaMaterial(n.c1, n.c2, this.supportsNodes);
      const mesh = new THREE.Mesh(planeGeo, mat);
      mesh.position.set(...n.pos);
      mesh.scale.set(n.scale, n.scale * 0.68, 1);
      mesh.rotation.z = n.rotZ;
      this.root.add(mesh);
    }

    const silhouetteGeo = new THREE.SphereGeometry(1.65, 36, 36);
    const silhouetteMat = new THREE.MeshStandardMaterial({
      color: 0x080d1a,
      roughness: 0.65,
      metalness: 0.25,
    });
    const silPlanet = new THREE.Mesh(silhouetteGeo, silhouetteMat);
    silPlanet.position.set(10.2, 4.4, -21.0);
    const silAtmo = new THREE.Mesh(
      new THREE.SphereGeometry(1.82, 36, 36),
      createTSLAtmosphereMaterial(0x55d6d2, this.supportsNodes)
    );
    silPlanet.add(silAtmo);
    this.galaxyBackdropGroup.add(silPlanet);

    this.heroGroup.position.set(4.05, 0.18, 0.2);
  }

  private async loadHeroSculpture(): Promise<void> {
    try {
      const gltf = await this.assets.loadGLB('./models/hero_galaxy_core.glb', 'Hero Astrolabe Sculpture');
      const model = gltf.scene.clone(true);
      model.scale.setScalar(0.96);

      // Upgrade translucent glass shell to clearcoat physical glass for crisp studio reflections
      model.traverse((obj) => {
        const mesh = obj as THREE.Mesh;
        if (!mesh.isMesh) return;
        const mat = mesh.material as THREE.MeshStandardMaterial;
        if (mat && mat.name === 'TranslucentGlass') {
          mesh.material = new THREE.MeshPhysicalMaterial({
            color: 0x67e8f9,
            emissive: 0x0d4a56,
            emissiveIntensity: 0.35,
            roughness: 0.06,
            metalness: 0.12,
            clearcoat: 1.0,
            clearcoatRoughness: 0.08,
            ior: 1.48,
            transparent: true,
            opacity: 0.48,
            side: THREE.DoubleSide,
          });
        }
      });

      this.heroGroup.add(model);

      this.heroCoreCrystal = model.getObjectByName('Hero_CoreCrystal') ?? null;
      this.heroOuterGimbal = model.getObjectByName('Hero_OuterGimbal') ?? null;
      this.heroMidGimbal = model.getObjectByName('Hero_MidGimbal') ?? null;
      this.heroSatelliteOrbit = model.getObjectByName('Hero_SatelliteOrbit') ?? null;

      const coreLight = new THREE.PointLight(0x55d6d2, 4.8, 16, 1.5);
      this.heroGroup.add(coreLight);
    } catch (err) {
      console.warn('[CosmicEnvironments] Hero GLB fallback:', err);
    }

    try {
      const shipGltf = await this.assets.loadGLB('./models/starship_interceptor.glb', 'Interceptor Starship');
      const ship = shipGltf.scene.clone(true);
      ship.scale.setScalar(0.42);
      this.heroEscortShip = ship;
      this.heroGroup.add(ship);
    } catch {
      // Optional ship cameo
    }
  }

  private buildInstancedAsteroidBelt(): void {
    const count = 140;
    const rockGeo = new THREE.DodecahedronGeometry(0.32, 1);
    const posAttr = rockGeo.attributes.position;
    for (let i = 0; i < posAttr.count; i += 1) {
      const vx = posAttr.getX(i);
      const vy = posAttr.getY(i);
      const vz = posAttr.getZ(i);
      const n = 0.82 + 0.34 * Math.sin(vx * 7.1 + vy * 5.3 + vz * 9.7);
      posAttr.setXYZ(i, vx * n, vy * n * 0.86, vz * n);
    }
    rockGeo.computeVertexNormals();

    const rockMat = new THREE.MeshStandardMaterial({
      color: 0x3b4454,
      roughness: 0.78,
      metalness: 0.32,
      flatShading: true,
    });

    this.asteroidInstanced = new THREE.InstancedMesh(rockGeo, rockMat, count);
    this.asteroidInstanced.instanceMatrix.setUsage(THREE.DynamicDrawUsage);

    for (let i = 0; i < count; i += 1) {
      const angle = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.4;
      const ringRadius = 6.2 + Math.random() * 11.0;
      const bx = Math.cos(angle) * ringRadius;
      const by = Math.sin(angle) * (ringRadius * 0.48) + (Math.random() - 0.5) * 3.0;
      const bz = -24 - Math.random() * 22;

      const sBase = 0.42 + Math.pow(Math.random(), 2.0) * 1.7;
      const scale = new THREE.Vector3(
        sBase * (0.8 + Math.random() * 0.45),
        sBase * (0.7 + Math.random() * 0.4),
        sBase * (0.8 + Math.random() * 0.5)
      );

      this.asteroidStates.push({
        basePos: new THREE.Vector3(bx, by, bz),
        rotAxis: new THREE.Vector3(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).normalize(),
        rotSpeed: 0.18 + Math.random() * 0.42,
        orbitSpeed: 0.05 + Math.random() * 0.12,
        scale,
        phase: Math.random() * Math.PI * 2,
      });
    }

    this.asteroidBeltGroup.add(this.asteroidInstanced);
  }

  private async ensureAsteroidBeltModels(): Promise<void> {
    if (this.beltLoaded) return;
    this.beltLoaded = true;

    try {
      const placements: { pos: [number, number, number]; extent: number }[] = [
        { pos: [-6.4, 2.1, -28.5], extent: 1.95 },
        { pos: [7.8, -1.9, -34.0], extent: 2.35 },
        { pos: [-6.8, -2.2, -43.0], extent: 1.75 },
      ];
      for (const p of placements) {
        const bennu = await this.assets.loadNormalizedClone('./models/asteroid_rq36.glb', p.extent, 'NASA Bennu Asteroid');
        bennu.position.set(...p.pos);
        this.nasaAsteroids.push(bennu);
        this.asteroidBeltGroup.add(bennu);
      }
    } catch (err) {
      console.warn('[CosmicEnvironments] Bennu asteroid load skipped:', err);
    }

    try {
      const shipGltf = await this.assets.loadGLB('./models/starship_interceptor.glb', 'Belt Starship');
      const ship = shipGltf.scene.clone(true);
      ship.scale.setScalar(0.55);
      this.beltNavigatorShip = ship;
      this.asteroidBeltGroup.add(ship);
    } catch {
      // Optional
    }
  }

  private async ensureMechaEncounter(): Promise<void> {
    if (this.mechaLoaded) return;
    this.mechaLoaded = true;

    // Placed far in the deep-space horizon vista between Chapters 05 & 06 (never sitting on top of Chapter 04's clinical scanners!)
    this.mechaGroup.position.set(-11.8, 3.4, -98.5);

    try {
      const gltf = await this.assets.loadGLB('./models/mecha_sentinel.glb', 'Mecha Sentinel');
      const buildActor = (x: number, rotY: number, scale: number): MechaActor => {
        const clone = gltf.scene.clone(true);
        clone.position.set(x, 0, 0);
        clone.rotation.y = rotY;
        clone.scale.setScalar(scale);
        this.mechaGroup.add(clone);
        return {
          root: clone,
          torso: clone.getObjectByName('Mecha_Torso') ?? null,
          armRight: clone.getObjectByName('Mecha_ArmRight') ?? null,
          armLeft: clone.getObjectByName('Mecha_ArmLeft') ?? null,
          head: clone.getObjectByName('Mecha_Head') ?? null,
        };
      };

      this.mechaA = buildActor(-2.0, Math.PI * 0.42, 1.15);
      this.mechaB = buildActor(2.0, -Math.PI * 0.48, 1.15);

      this.mechaImpactLight = new THREE.PointLight(0x8b88ff, 0, 18, 1.5);
      this.mechaImpactLight.position.set(0, 2.0, 0.2);
      this.mechaGroup.add(this.mechaImpactLight);

      const haloGeo = new THREE.SphereGeometry(0.38, 16, 16);
      const haloMat = new THREE.MeshBasicMaterial({
        color: 0x7ef3ef,
        transparent: true,
        opacity: 0.0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      this.mechaImpactHalo = new THREE.Mesh(haloGeo, haloMat);
      this.mechaImpactHalo.position.set(0, 2.0, 0.2);
      this.mechaGroup.add(this.mechaImpactHalo);
    } catch (err) {
      console.warn('[CosmicEnvironments] Mecha encounter load skipped:', err);
    }
  }

  private async ensureSpaceshipWar(): Promise<void> {
    if (this.fleetLoaded) return;
    this.fleetLoaded = true;

    try {
      const gltf = await this.assets.loadGLB('./models/starship_interceptor.glb', 'Fleet Interceptor');
      const trailGeo = new THREE.CylinderGeometry(0.015, 0.085, 3.8, 10, 1, true);
      trailGeo.rotateX(Math.PI * 0.5);
      const trailMat = createTSLEnergyFlowMaterial(0x55d6d2, 0x7c7aff, this.supportsNodes);

      const lanes: { origin: [number, number, number]; dir: [number, number, number]; speed: number; dur: number; scale: number }[] = [
        { origin: [-14, 3.2, -84], dir: [1.0, -0.08, -0.25], speed: 5.4, dur: 6.2, scale: 0.65 },
        { origin: [14, -1.8, -89], dir: [-1.0, 0.12, -0.18], speed: 6.1, dur: 5.8, scale: 0.58 },
        { origin: [-13, -2.5, -97], dir: [0.95, 0.16, -0.32], speed: 5.8, dur: 6.5, scale: 0.72 },
        { origin: [13, 3.8, -106], dir: [-0.92, -0.14, -0.22], speed: 6.4, dur: 5.5, scale: 0.62 },
        { origin: [-12, 1.4, -114], dir: [0.96, 0.05, -0.28], speed: 5.2, dur: 6.4, scale: 0.55 },
      ];

      lanes.forEach((lane, idx) => {
        const holder = new THREE.Group();
        const ship = gltf.scene.clone(true);
        ship.scale.setScalar(lane.scale);
        holder.add(ship);

        const trail = new THREE.Mesh(trailGeo, trailMat);
        trail.position.set(0, 0, -2.2 * lane.scale);
        holder.add(trail);

        const dirVec = new THREE.Vector3(...lane.dir).normalize();
        const lookTarget = new THREE.Vector3(...lane.origin).add(dirVec);
        holder.position.set(...lane.origin);
        holder.lookAt(lookTarget);

        this.fleetGroup.add(holder);
        this.fleetShips.push({
          mesh: holder,
          trail,
          origin: new THREE.Vector3(...lane.origin),
          direction: dirVec,
          speed: lane.speed,
          cycleDuration: lane.dur,
          phaseOffset: idx * 1.35,
        });
      });

      const boltCount = 18;
      const boltGeo = new THREE.BoxGeometry(0.055, 0.055, 1.2);
      const boltMat = new THREE.MeshBasicMaterial({
        color: 0x7ef3ef,
        transparent: true,
        opacity: 0.72,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      this.boltInstanced = new THREE.InstancedMesh(boltGeo, boltMat, boltCount);
      this.boltInstanced.instanceMatrix.setUsage(THREE.DynamicDrawUsage);

      for (let i = 0; i < boltCount; i += 1) {
        const leftToRight = i % 2 === 0;
        const sx = leftToRight ? -11 - (i % 4) * 1.8 : 11 + (i % 4) * 1.8;
        const sy = -2.8 + ((i * 1.37) % 6.4);
        const sz = -85 - i * 1.65;
        const vx = leftToRight ? 13.5 : -13.5;
        const vy = leftToRight ? -0.6 : 0.6;
        this.boltSeeds.push({
          start: new THREE.Vector3(sx, sy, sz),
          vel: new THREE.Vector3(vx, vy, -1.2),
          phase: i * 0.41,
        });
      }
      this.fleetGroup.add(this.boltInstanced);
    } catch (err) {
      console.warn('[CosmicEnvironments] Fleet scene load skipped:', err);
    }
  }

  /**
   * Deterministic 3D spherical FBM value noise so equirectangular planet textures wrap seamlessly at longitude +/-PI.
   */
  private hash3(ix: number, iy: number, iz: number, seed: number): number {
    const h = Math.sin(ix * 127.1 + iy * 311.7 + iz * 74.7 + seed * 19.19) * 43758.5453;
    return h - Math.floor(h);
  }

  private noise3(x: number, y: number, z: number, seed: number): number {
    const ix = Math.floor(x);
    const iy = Math.floor(y);
    const iz = Math.floor(z);
    const fx = x - ix;
    const fy = y - iy;
    const fz = z - iz;
    const ux = fx * fx * (3 - 2 * fx);
    const uy = fy * fy * (3 - 2 * fy);
    const uz = fz * fz * (3 - 2 * fz);

    const c000 = this.hash3(ix, iy, iz, seed);
    const c100 = this.hash3(ix + 1, iy, iz, seed);
    const c010 = this.hash3(ix, iy + 1, iz, seed);
    const c110 = this.hash3(ix + 1, iy + 1, iz, seed);
    const c001 = this.hash3(ix, iy, iz + 1, seed);
    const c101 = this.hash3(ix + 1, iy, iz + 1, seed);
    const c011 = this.hash3(ix, iy + 1, iz + 1, seed);
    const c111 = this.hash3(ix + 1, iy + 1, iz + 1, seed);

    const x00 = c000 + (c100 - c000) * ux;
    const x10 = c010 + (c110 - c010) * ux;
    const x01 = c001 + (c101 - c001) * ux;
    const x11 = c011 + (c111 - c011) * ux;

    const y0 = x00 + (x10 - x00) * uy;
    const y1 = x01 + (x11 - x01) * uy;
    return y0 + (y1 - y0) * uz;
  }

  private fbm3(x: number, y: number, z: number, seed: number): number {
    let val = 0;
    let amp = 0.52;
    let freq = 2.1;
    for (let o = 0; o < 5; o += 1) {
      val += amp * this.noise3(x * freq, y * freq, z * freq, seed + o * 13);
      freq *= 2.05;
      amp *= 0.5;
    }
    return val;
  }

  private createFbmPlanetTextures(
    planet: FictionalExoplanet,
    seed: number
  ): { colorMap: THREE.CanvasTexture; roughnessMap: THREE.CanvasTexture; cloudMap: THREE.CanvasTexture } {
    const W = 768;
    const H = 384;

    const colorCanvas = document.createElement('canvas');
    colorCanvas.width = W;
    colorCanvas.height = H;
    const cCtx = colorCanvas.getContext('2d')!;

    const roughCanvas = document.createElement('canvas');
    roughCanvas.width = W;
    roughCanvas.height = H;
    const rCtx = roughCanvas.getContext('2d')!;

    const cloudCanvas = document.createElement('canvas');
    cloudCanvas.width = W;
    cloudCanvas.height = H;
    const clCtx = cloudCanvas.getContext('2d')!;

    const cImg = cCtx.createImageData(W, H);
    const rImg = rCtx.createImageData(W, H);
    const clImg = clCtx.createImageData(W, H);

    const cOcean = new THREE.Color(planet.palette.ocean);
    const cShallow = new THREE.Color(planet.palette.atmosphere).lerp(cOcean, 0.55);
    const cLand = new THREE.Color(planet.palette.land);
    const cHigh = new THREE.Color(planet.palette.highlight);
    const cIce = new THREE.Color(0xf1f5f9);
    const tmp = new THREE.Color();

    for (let py = 0; py < H; py += 1) {
      const v = py / (H - 1);
      const phi = v * Math.PI;
      const sinPhi = Math.sin(phi);
      const cosPhi = Math.cos(phi);
      const polarFactor = Math.pow(Math.abs(cosPhi), 4.6);

      for (let px = 0; px < W; px += 1) {
        const u = px / W;
        const theta = u * Math.PI * 2;
        const sx = sinPhi * Math.cos(theta);
        const sy = cosPhi;
        const sz = sinPhi * Math.sin(theta);

        const elevation = this.fbm3(sx, sy, sz, seed);
        const idx = (py * W + px) * 4;

        let roughByte = 64; // smooth specular ocean (~0.25)
        if (polarFactor + elevation * 0.25 > 0.92) {
          tmp.copy(cIce);
          roughByte = 195;
        } else if (elevation < 0.47) {
          const depthT = THREE.MathUtils.clamp((elevation - 0.24) / 0.23, 0, 1);
          tmp.copy(cOcean).lerp(cShallow, Math.pow(depthT, 1.8));
          roughByte = 58;
        } else if (elevation < 0.64) {
          const landT = (elevation - 0.47) / 0.17;
          tmp.copy(cLand).lerp(cHigh, landT * 0.45);
          roughByte = 205;
          // Subtle coastal orbital relay light clusters
          if (elevation > 0.475 && elevation < 0.495 && this.hash3(px, py, seed, 7) > 0.96) {
            tmp.setHex(0xfde68a);
          }
        } else {
          const peakT = THREE.MathUtils.clamp((elevation - 0.64) / 0.22, 0, 1);
          tmp.copy(cLand).lerp(cHigh, 0.45 + peakT * 0.55);
          roughByte = 225;
        }

        cImg.data[idx] = Math.round(tmp.r * 255);
        cImg.data[idx + 1] = Math.round(tmp.g * 255);
        cImg.data[idx + 2] = Math.round(tmp.b * 255);
        cImg.data[idx + 3] = 255;

        rImg.data[idx] = roughByte;
        rImg.data[idx + 1] = roughByte;
        rImg.data[idx + 2] = roughByte;
        rImg.data[idx + 3] = 255;

        // Swirling atmospheric cloud bands
        const swirl = this.fbm3(sx * 1.4 + sy * 0.8, sy * 2.2, sz * 1.4, seed + 91);
        const cloudAlpha = THREE.MathUtils.clamp((swirl - 0.50) * 3.1, 0, 1) * 185;
        clImg.data[idx] = 246;
        clImg.data[idx + 1] = 250;
        clImg.data[idx + 2] = 255;
        clImg.data[idx + 3] = Math.round(cloudAlpha);
      }
    }

    cCtx.putImageData(cImg, 0, 0);
    rCtx.putImageData(rImg, 0, 0);
    clCtx.putImageData(clImg, 0, 0);

    const colorMap = new THREE.CanvasTexture(colorCanvas);
    colorMap.colorSpace = THREE.SRGBColorSpace;
    colorMap.wrapS = THREE.RepeatWrapping;

    const roughnessMap = new THREE.CanvasTexture(roughCanvas);
    roughnessMap.wrapS = THREE.RepeatWrapping;

    const cloudMap = new THREE.CanvasTexture(cloudCanvas);
    cloudMap.colorSpace = THREE.SRGBColorSpace;
    cloudMap.wrapS = THREE.RepeatWrapping;

    return { colorMap, roughnessMap, cloudMap };
  }

  private createBandedRingTexture(hexColor: string): THREE.CanvasTexture {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 16;
    const ctx = c.getContext('2d')!;
    const base = new THREE.Color(hexColor);
    for (let x = 0; x < 256; x += 1) {
      const u = x / 255;
      const edgeFade = Math.sin(u * Math.PI);
      const cassiniGap = u > 0.56 && u < 0.63 ? 0.08 : 1.0;
      const fineBands = 0.55 + 0.45 * Math.sin(u * 68.0) * Math.cos(u * 29.0);
      const alpha = edgeFade * cassiniGap * fineBands * 0.75;
      ctx.fillStyle = `rgba(${Math.round(base.r * 255)}, ${Math.round(base.g * 255)}, ${Math.round(base.b * 255)}, ${alpha.toFixed(3)})`;
      ctx.fillRect(x, 0, 1, 16);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  private buildAlienPlanets(): void {
    FICTIONAL_PLANETS.forEach((spec, idx) => {
      const group = new THREE.Group();
      group.position.set(...spec.worldPosition);

      const { colorMap, roughnessMap, cloudMap } = this.createFbmPlanetTextures(spec, 17 + idx * 37);
      const globeGeo = new THREE.SphereGeometry(spec.radius, 56, 40);
      const globeMat = new THREE.MeshStandardMaterial({
        map: colorMap,
        roughnessMap,
        roughness: 1.0,
        metalness: 0.08,
      });
      const globe = new THREE.Mesh(globeGeo, globeMat);
      globe.rotation.z = 0.22;
      group.add(globe);

      const clouds = new THREE.Mesh(
        new THREE.SphereGeometry(spec.radius * 1.018, 48, 36),
        new THREE.MeshStandardMaterial({
          map: cloudMap,
          transparent: true,
          opacity: 0.82,
          roughness: 0.9,
          depthWrite: false,
        })
      );
      clouds.rotation.z = 0.22;
      group.add(clouds);

      const atmoGeo = new THREE.SphereGeometry(spec.radius * 1.085, 44, 32);
      const atmoHex = parseInt(spec.palette.atmosphere.replace('#', ''), 16);
      const atmoMat = createTSLAtmosphereMaterial(atmoHex, this.supportsNodes);
      const atmo = new THREE.Mesh(atmoGeo, atmoMat);
      group.add(atmo);

      if (spec.hasRings && spec.palette.ringColor) {
        const innerR = spec.radius * 1.34;
        const outerR = spec.radius * 2.08;
        const ringGeo = new THREE.RingGeometry(innerR, outerR, 84);
        const pos = ringGeo.attributes.position;
        const uvAttr = ringGeo.attributes.uv;
        for (let i = 0; i < pos.count; i += 1) {
          const vx = pos.getX(i);
          const vy = pos.getY(i);
          const radialU = (Math.hypot(vx, vy) - innerR) / (outerR - innerR);
          uvAttr.setXY(i, radialU, 0.5);
        }
        const ringMat = new THREE.MeshBasicMaterial({
          map: this.createBandedRingTexture(spec.palette.ringColor),
          side: THREE.DoubleSide,
          transparent: true,
          depthWrite: false,
        });
        const ring = new THREE.Mesh(ringGeo, ringMat);
        ring.rotation.set(Math.PI * 0.42, 0.18, -0.22);
        group.add(ring);
      }

      const moonsPivot = new THREE.Group();
      for (let m = 0; m < spec.moonCount; m += 1) {
        const moonGeo = new THREE.SphereGeometry(0.18 + m * 0.07, 24, 18);
        const moonMat = new THREE.MeshStandardMaterial({
          color: 0x94a3b8,
          roughness: 0.78,
          metalness: 0.2,
        });
        const moon = new THREE.Mesh(moonGeo, moonMat);
        const dist = spec.radius * (1.65 + m * 0.55);
        const ang = m * 2.4;
        moon.position.set(Math.cos(ang) * dist, (m - 0.5) * 0.38, Math.sin(ang) * dist);
        moonsPivot.add(moon);
      }
      group.add(moonsPivot);

      this.planetsGroup.add(group);
      this.planetActors.push({ group, globe, clouds, moonsPivot });
    });
  }

  private async ensureCompanionsForChapter(chapterId: string): Promise<void> {
    const matches = SPACE_COMPANIONS.filter((c) => c.chapterId === chapterId);
    for (const c of matches) {
      if (this.loadedCompanions.has(c.id)) continue;
      this.loadedCompanions.add(c.id);
      try {
        const obj = await this.assets.loadNormalizedClone(c.modelPath, c.scale, c.name);
        obj.position.set(...c.worldPosition);
        const parentGroup =
          chapterId === 'technology'
            ? this.asteroidBeltGroup
            : chapterId === 'identity'
              ? this.galaxyBackdropGroup
              : this.planetsGroup;
        parentGroup.add(obj);
        this.companionActors.push({
          obj,
          baseY: c.worldPosition[1],
          phase: this.companionActors.length * 1.3,
          chapterId,
        });
      } catch (err) {
        console.warn(`[CosmicEnvironments] Companion ${c.id} skipped:`, err);
      }
    }
  }

  public async ensureChapterAssets(chapterIndex: number): Promise<void> {
    if (chapterIndex >= 1) {
      void this.ensureCompanionsForChapter('identity');
      void this.ensureAsteroidBeltModels();
      void this.ensureCompanionsForChapter('technology');
    }
    if (chapterIndex >= 3) {
      void this.ensureSpaceshipWar();
      void this.ensureMechaEncounter();
    }
    if (chapterIndex >= 5) {
      void this.ensureCompanionsForChapter('beyond');
      void this.ensureCompanionsForChapter('contact');
    }
  }

  public update(elapsed: number): void {
    if (this.heroGroup.visible) {
      if (this.heroCoreCrystal) {
        this.heroCoreCrystal.rotation.y = elapsed * 0.36;
        this.heroCoreCrystal.rotation.x = Math.sin(elapsed * 0.45) * 0.16;
      }
      if (this.heroOuterGimbal) {
        this.heroOuterGimbal.rotation.z = elapsed * 0.22;
        this.heroOuterGimbal.rotation.y = Math.cos(elapsed * 0.22) * 0.34;
      }
      if (this.heroMidGimbal) {
        this.heroMidGimbal.rotation.x = -elapsed * 0.28;
        this.heroMidGimbal.rotation.z = elapsed * 0.15;
      }
      if (this.heroSatelliteOrbit) {
        this.heroSatelliteOrbit.rotation.y = elapsed * 0.34;
      }
      if (this.heroEscortShip) {
        const a = elapsed * 0.42;
        const r = 3.55;
        const nx = Math.cos(a) * r;
        const nz = Math.sin(a) * r;
        const ny = Math.sin(a * 2.0) * 0.55;
        this.heroEscortShip.position.set(nx, ny, nz);
        this.heroEscortShip.lookAt(
          this.heroGroup.position.x + Math.cos(a + 0.15) * r,
          this.heroGroup.position.y + Math.sin((a + 0.15) * 2.0) * 0.55,
          this.heroGroup.position.z + Math.sin(a + 0.15) * r
        );
      }
    }

    if (this.galaxySpiralPoints && this.galaxyBackdropGroup.visible) {
      this.galaxySpiralPoints.rotation.y = -0.22 + elapsed * 0.032;
    }

    if (this.asteroidBeltGroup.visible) {
      if (this.asteroidInstanced) {
        for (let i = 0; i < this.asteroidStates.length; i += 1) {
          const st = this.asteroidStates[i];
          const driftX = Math.cos(elapsed * st.orbitSpeed + st.phase) * 0.42;
          const driftY = Math.sin(elapsed * st.orbitSpeed + st.phase) * 0.28;
          this.dummy.position.set(st.basePos.x + driftX, st.basePos.y + driftY, st.basePos.z);
          this.dummy.quaternion.setFromAxisAngle(st.rotAxis, elapsed * st.rotSpeed + st.phase);
          this.dummy.scale.copy(st.scale);
          this.dummy.updateMatrix();
          this.asteroidInstanced.setMatrixAt(i, this.dummy.matrix);
        }
        this.asteroidInstanced.instanceMatrix.needsUpdate = true;
      }

      for (let i = 0; i < this.nasaAsteroids.length; i += 1) {
        const rock = this.nasaAsteroids[i];
        rock.rotation.y = elapsed * (0.14 + i * 0.04);
        rock.rotation.x = elapsed * 0.08;
      }

      if (this.beltNavigatorShip) {
        const t = (elapsed * 0.16) % 1;
        const sx = -9.5 + t * 19.0;
        const sy = 2.4 + Math.sin(t * Math.PI * 2) * 1.1;
        const sz = -26.0 - t * 14.0;
        this.beltNavigatorShip.position.set(sx, sy, sz);
        this.beltNavigatorShip.lookAt(sx + 1.9, sy + Math.cos(t * Math.PI * 2) * 0.35, sz - 1.6);
      }
    }

    if (this.mechaGroup.visible && this.mechaA && this.mechaB) {
      const duelPhase = elapsed * 1.1;
      const lungeA = Math.sin(duelPhase) * 0.35;
      const lungeB = -Math.sin(duelPhase) * 0.35;

      this.mechaA.root.position.x = -2.0 + Math.max(0, lungeA) * 0.5;
      this.mechaA.root.position.y = Math.sin(elapsed * 0.9) * 0.2;
      this.mechaB.root.position.x = 2.0 + Math.min(0, lungeB) * 0.5;
      this.mechaB.root.position.y = Math.cos(elapsed * 0.9) * 0.2;

      if (this.mechaA.armRight) this.mechaA.armRight.rotation.x = -0.55 + Math.sin(duelPhase) * 0.46;
      if (this.mechaA.armLeft) this.mechaA.armLeft.rotation.z = -0.25 + Math.cos(duelPhase) * 0.18;
      if (this.mechaB.armRight) this.mechaB.armRight.rotation.x = -0.55 - Math.sin(duelPhase) * 0.46;
      if (this.mechaB.armLeft) this.mechaB.armLeft.rotation.z = 0.25 - Math.cos(duelPhase) * 0.18;

      const clash = Math.pow(Math.max(0, Math.sin(duelPhase)), 10);
      if (this.mechaImpactLight) {
        this.mechaImpactLight.intensity = clash * 5.5;
      }
      if (this.mechaImpactHalo) {
        const mat = this.mechaImpactHalo.material as THREE.MeshBasicMaterial;
        mat.opacity = clash * 0.38;
        this.mechaImpactHalo.scale.setScalar(0.8 + clash * 1.8);
      }
    }

    if (this.fleetGroup.visible) {
      for (const ship of this.fleetShips) {
        const cycleT = ((elapsed + ship.phaseOffset) % ship.cycleDuration) / ship.cycleDuration;
        const dist = cycleT * ship.speed * ship.cycleDuration;
        ship.mesh.position.copy(ship.origin).addScaledVector(ship.direction, dist);
        const warpEdge = cycleT < 0.12 ? cycleT / 0.12 : cycleT > 0.88 ? (1 - cycleT) / 0.12 : 1;
        ship.mesh.scale.set(warpEdge, warpEdge, 1 + (1 - warpEdge) * 2.4);
      }

      if (this.boltInstanced) {
        for (let i = 0; i < this.boltSeeds.length; i += 1) {
          const b = this.boltSeeds[i];
          const bt = (elapsed * 0.85 + b.phase) % 1.8;
          this.dummy.position.copy(b.start).addScaledVector(b.vel, bt);
          this.dummy.lookAt(this.dummy.position.clone().add(b.vel));
          this.dummy.scale.set(1, 1, 1);
          this.dummy.updateMatrix();
          this.boltInstanced.setMatrixAt(i, this.dummy.matrix);
        }
        this.boltInstanced.instanceMatrix.needsUpdate = true;
      }
    }

    if (this.planetsGroup.visible) {
      for (const p of this.planetActors) {
        p.globe.rotation.y = elapsed * 0.065;
        p.clouds.rotation.y = elapsed * 0.088;
        p.moonsPivot.rotation.y = elapsed * 0.2;
      }
    }

    for (const c of this.companionActors) {
      c.obj.position.y = c.baseY + Math.sin(elapsed * 1.1 + c.phase) * 0.14;
      c.obj.rotation.y = Math.sin(elapsed * 0.45 + c.phase) * 0.48;
    }
  }
}
