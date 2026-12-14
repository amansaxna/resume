import * as THREE from 'three/webgpu';
import gsap from 'gsap';
import { TECH_NODES, type TechNode } from '../data/portfolioData';
import { createTechMedallionTexture } from '../data/techIcons';

interface NodeVisual {
  data: TechNode;
  group: THREE.Group;
  medallionPivot: THREE.Group;
  puckMesh: THREE.Mesh;
  faceMat: THREE.MeshBasicMaterial;
  puckMat: THREE.MeshStandardMaterial;
  frameMesh: THREE.Mesh;
  frameMaterial: THREE.MeshBasicMaterial;
  basePosition: THREE.Vector3;
  baseScale: number;
}

interface EdgeVisual {
  fromId: string;
  toId: string;
  line: THREE.Line;
  material: THREE.LineBasicMaterial;
  fromVec: THREE.Vector3;
  toVec: THREE.Vector3;
}

export class TechEcosystemTrack {
  public readonly root = new THREE.Group();

  private nodes = new Map<string, NodeVisual>();
  private pickTargets: THREE.Object3D[] = [];
  private edges: EdgeVisual[] = [];
  private packetPoints: THREE.Points | null = null;
  private packetPositions!: Float32Array;
  private packetRoutePairs: { a: THREE.Vector3; b: THREE.Vector3; speed: number; offset: number }[] = [];

  private selectedNodeId = 'python';
  private hoveredNodeId: string | null = null;
  private onSelectCallback?: (node: TechNode) => void;

  constructor(onSelect?: (node: TechNode) => void) {
    this.onSelectCallback = onSelect;
    this.root.position.set(4.18, -0.05, -38.0);
    this.buildArchitectureLayers();
  }

  private buildArchitectureLayers(): void {
    const layerYValues = [1.54, 0.64, -0.27, -1.20, -2.10];
    for (const ly of layerYValues) {
      const ringGeo = new THREE.RingGeometry(2.65, 2.70, 64);
      const ringMat = new THREE.MeshBasicMaterial({
        color: 0x334155,
        transparent: true,
        opacity: 0.22,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.rotation.x = Math.PI * 0.5;
      ring.position.y = ly;
      this.root.add(ring);
    }

    const puckGeo = new THREE.CylinderGeometry(0.35, 0.37, 0.10, 40);
    puckGeo.rotateX(Math.PI * 0.5);
    const faceGeo = new THREE.CircleGeometry(0.34, 40);

    for (const item of TECH_NODES) {
      const group = new THREE.Group();
      const [px, py, pz] = item.position;
      const basePos = new THREE.Vector3(px * 0.50, py * 0.78, pz);
      group.position.copy(basePos);

      const medallionPivot = new THREE.Group();
      group.add(medallionPivot);

      const col = new THREE.Color(item.color);
      const puckMat = new THREE.MeshStandardMaterial({
        color: 0x1e293b,
        emissive: col,
        emissiveIntensity: 0.28,
        roughness: 0.24,
        metalness: 0.82,
      });

      const puckMesh = new THREE.Mesh(puckGeo, puckMat);
      puckMesh.userData.techNodeId = item.id;
      medallionPivot.add(puckMesh);

      // Solid opaque CircleGeometry face (zero alpha ghosting; dimmed cleanly via color tint!)
      const iconTex = createTechMedallionTexture(item.id, item.color);
      const faceMat = new THREE.MeshBasicMaterial({
        map: iconTex,
        color: 0xffffff,
        transparent: false,
      });

      const frontFace = new THREE.Mesh(faceGeo, faceMat);
      frontFace.position.z = 0.053;
      frontFace.userData.techNodeId = item.id;
      medallionPivot.add(frontFace);

      const backFace = new THREE.Mesh(faceGeo, faceMat);
      backFace.rotation.y = Math.PI;
      backFace.position.z = -0.053;
      backFace.userData.techNodeId = item.id;
      medallionPivot.add(backFace);

      const frameGeo = new THREE.RingGeometry(0.41, 0.445, 36);
      const frameMat = new THREE.MeshBasicMaterial({
        color: col,
        transparent: true,
        opacity: 0.48,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const frameMesh = new THREE.Mesh(frameGeo, frameMat);
      group.add(frameMesh);

      this.root.add(group);
      this.pickTargets.push(puckMesh, frontFace);
      this.nodes.set(item.id, {
        data: item,
        group,
        medallionPivot,
        puckMesh,
        faceMat,
        puckMat,
        frameMesh,
        frameMaterial: frameMat,
        basePosition: basePos,
        baseScale: 1.0,
      });
    }

    const seenPairs = new Set<string>();
    for (const item of TECH_NODES) {
      const src = this.nodes.get(item.id);
      if (!src) continue;
      for (const targetId of item.connectedTechIds) {
        const dst = this.nodes.get(targetId);
        if (!dst) continue;
        const pairKey = [item.id, targetId].sort().join('::');
        if (seenPairs.has(pairKey)) continue;
        seenPairs.add(pairKey);

        const lineGeo = new THREE.BufferGeometry().setFromPoints([src.basePosition, dst.basePosition]);
        const lineMat = new THREE.LineBasicMaterial({
          color: 0x55d6d2,
          transparent: true,
          opacity: 0.24,
        });
        const line = new THREE.Line(lineGeo, lineMat);
        this.root.add(line);

        this.edges.push({
          fromId: item.id,
          toId: targetId,
          line,
          material: lineMat,
          fromVec: src.basePosition.clone(),
          toVec: dst.basePosition.clone(),
        });

        this.packetRoutePairs.push({
          a: src.basePosition.clone(),
          b: dst.basePosition.clone(),
          speed: 0.35 + (this.packetRoutePairs.length % 5) * 0.09,
          offset: (this.packetRoutePairs.length * 0.27) % 1,
        });
      }
    }

    const packetCount = this.packetRoutePairs.length;
    this.packetPositions = new Float32Array(packetCount * 3);
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(this.packetPositions, 3));
    const pMat = new THREE.PointsMaterial({
      color: 0x99f6e4,
      size: 0.11,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.packetPoints = new THREE.Points(pGeo, pMat);
    this.root.add(this.packetPoints);

    this.selectNode(this.selectedNodeId, false);
  }

  public getPickTargets(): THREE.Object3D[] {
    return this.pickTargets;
  }

  public getSelectedNode(): TechNode {
    return this.nodes.get(this.selectedNodeId)?.data ?? TECH_NODES[0];
  }

  public setHoveredNode(nodeId: string | null): void {
    if (this.hoveredNodeId === nodeId) return;
    const prev = this.hoveredNodeId ? this.nodes.get(this.hoveredNodeId) : undefined;
    this.hoveredNodeId = nodeId;
    const next = nodeId ? this.nodes.get(nodeId) : undefined;

    if (prev) {
      gsap.to(prev.group.scale, {
        x: prev.baseScale,
        y: prev.baseScale,
        z: prev.baseScale,
        duration: 0.22,
        ease: 'power2.out',
        overwrite: true,
      });
    }
    if (next) {
      const hoverScale = next.baseScale * 1.10;
      gsap.to(next.group.scale, {
        x: hoverScale,
        y: hoverScale,
        z: hoverScale,
        duration: 0.22,
        ease: 'back.out(2)',
        overwrite: true,
      });
    }
  }

  public selectNode(nodeId: string, emit = true): TechNode | null {
    const target = this.nodes.get(nodeId);
    if (!target) return null;

    this.selectedNodeId = nodeId;

    const relatedIds = new Set<string>(target.data.connectedTechIds);
    for (const candidate of TECH_NODES) {
      if (candidate.connectedTechIds.includes(nodeId)) {
        relatedIds.add(candidate.id);
      }
      if (candidate.layer === 5 && candidate.projectIds.some((pid) => target.data.projectIds.includes(pid))) {
        relatedIds.add(candidate.id);
      }
    }

    const colBright = new THREE.Color(0xffffff);
    const colNeighbor = new THREE.Color(0xdbeafe);
    const colDim = new THREE.Color(0x64748b);

    for (const [id, visual] of this.nodes.entries()) {
      const isPrimary = id === nodeId;
      const isRelated = relatedIds.has(id);

      const targetScale = isPrimary ? 1.42 : isRelated ? 1.10 : 0.86;
      visual.baseScale = targetScale;

      const targetEmissive = isPrimary ? 0.95 : isRelated ? 0.45 : 0.10;
      const targetTint = isPrimary ? colBright : isRelated ? colNeighbor : colDim;
      const targetFrameOpacity = isPrimary ? 0.98 : isRelated ? 0.56 : 0.16;

      gsap.to(visual.group.scale, {
        x: targetScale,
        y: targetScale,
        z: targetScale,
        duration: 0.42,
        ease: 'power3.out',
        overwrite: true,
      });
      gsap.to(visual.puckMat, {
        emissiveIntensity: targetEmissive,
        duration: 0.38,
        overwrite: true,
      });
      gsap.to(visual.faceMat.color, {
        r: targetTint.r,
        g: targetTint.g,
        b: targetTint.b,
        duration: 0.38,
        overwrite: true,
      });
      gsap.to(visual.frameMaterial, {
        opacity: targetFrameOpacity,
        duration: 0.38,
        overwrite: true,
      });
    }

    for (const edge of this.edges) {
      const touchesPrimary = edge.fromId === nodeId || edge.toId === nodeId;
      edge.material.color.setHex(touchesPrimary ? 0x7ef3ef : 0x334155);
      gsap.to(edge.material, {
        opacity: touchesPrimary ? 0.88 : 0.14,
        duration: 0.35,
        overwrite: true,
      });
    }

    if (emit) {
      this.onSelectCallback?.(target.data);
    }
    return target.data;
  }

  public update(elapsed: number): void {
    if (!this.root.visible) return;
    let idx = 0;
    for (const [id, visual] of this.nodes.entries()) {
      const floatY = Math.sin(elapsed * 1.25 + idx * 0.6) * 0.048;
      visual.group.position.y = visual.basePosition.y + floatY;

      const tiltAmp = id === this.selectedNodeId ? 0.20 : 0.12;
      visual.medallionPivot.rotation.y = -0.18 + Math.sin(elapsed * 1.1 + idx * 0.8) * tiltAmp;
      visual.medallionPivot.rotation.x = Math.cos(elapsed * 0.85 + idx * 0.7) * 0.08;

      visual.frameMesh.rotation.y = -0.18 + Math.cos(elapsed * 0.8 + idx) * 0.16;
      visual.frameMesh.rotation.z = -elapsed * 0.45;
      idx += 1;
    }

    if (this.packetPoints) {
      for (let i = 0; i < this.packetRoutePairs.length; i += 1) {
        const route = this.packetRoutePairs[i];
        const t = (elapsed * route.speed + route.offset) % 1;
        const i3 = i * 3;
        this.packetPositions[i3] = THREE.MathUtils.lerp(route.a.x, route.b.x, t);
        this.packetPositions[i3 + 1] = THREE.MathUtils.lerp(route.a.y, route.b.y, t);
        this.packetPositions[i3 + 2] = THREE.MathUtils.lerp(route.a.z, route.b.z, t);
      }
      const attr = this.packetPoints.geometry.getAttribute('position') as THREE.BufferAttribute;
      attr.needsUpdate = true;
    }
  }
}
