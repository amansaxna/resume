import * as THREE from 'three/webgpu';
import { GLTFLoader, type GLTF } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';

export class AssetManager {
  private loader = new GLTFLoader();
  private dracoLoader = new DRACOLoader();
  private cache = new Map<string, Promise<GLTF>>();
  private loadedCount = 0;
  private totalTracked = 0;
  private onProgressCb?: (ratio: number, label: string) => void;

  constructor(onProgress?: (ratio: number, label: string) => void) {
    this.onProgressCb = onProgress;
    this.dracoLoader.setDecoderPath('./draco/');
    this.loader.setDRACOLoader(this.dracoLoader);
  }

  public loadGLB(url: string, label = url): Promise<GLTF> {
    const existing = this.cache.get(url);
    if (existing) return existing;

    this.totalTracked += 1;
    const promise = new Promise<GLTF>((resolve, reject) => {
      this.loader.load(
        url,
        (gltf) => {
          this.loadedCount += 1;
          const ratio = this.totalTracked > 0 ? this.loadedCount / this.totalTracked : 1;
          this.onProgressCb?.(Math.min(1, ratio), label);
          resolve(gltf);
        },
        undefined,
        (err) => {
          console.warn(`[AssetManager] Failed loading ${url}:`, err);
          reject(err);
        }
      );
    });

    this.cache.set(url, promise);
    return promise;
  }

  public async loadNormalizedClone(url: string, targetExtent = 2.0, label?: string): Promise<THREE.Group> {
    const gltf = await this.loadGLB(url, label);
    const clone = gltf.scene.clone(true);
    const box = new THREE.Box3().setFromObject(clone);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);

    const maxDim = Math.max(size.x, size.y, size.z, 0.0001);
    const scale = targetExtent / maxDim;

    const wrapper = new THREE.Group();
    clone.position.set(-center.x * scale, -center.y * scale, -center.z * scale);
    clone.scale.setScalar(scale);
    wrapper.add(clone);
    return wrapper;
  }

  public static disposeObject(root: THREE.Object3D): void {
    root.traverse((obj) => {
      const mesh = obj as THREE.Mesh;
      if (mesh.geometry) {
        mesh.geometry.dispose();
      }
      if (mesh.material) {
        const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
        for (const m of mats) {
          m.dispose();
        }
      }
    });
  }
}
