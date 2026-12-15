import * as THREE from 'three/webgpu';
import { WebGLRenderer } from 'three';

export type RenderBackendKind = 'webgpu' | 'webgl2-node' | 'webgl2-classic' | 'fallback-2d';

export class RendererManager {
  public canvas: HTMLCanvasElement;
  public backendKind: RenderBackendKind = 'fallback-2d';
  public supportsNodeMaterials = false;
  private webgpuRenderer: THREE.WebGPURenderer | null = null;
  private classicRenderer: WebGLRenderer | null = null;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
  }

  public async init(): Promise<RenderBackendKind> {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    // 1. Primary path: Three.js WebGPURenderer (auto-selects native WebGPU or WebGL 2 node backend)
    try {
      const hasWebGPU = typeof navigator !== 'undefined' && 'gpu' in navigator;
      const renderer = new THREE.WebGPURenderer({
        canvas: this.canvas,
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
        forceWebGL: !hasWebGPU,
      });
      await renderer.init();
      renderer.setPixelRatio(dpr);
      renderer.setSize(window.innerWidth, window.innerHeight, false);
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.12;

      this.webgpuRenderer = renderer;
      this.supportsNodeMaterials = true;
      const backendName = (renderer as unknown as { backend?: { constructor?: { name?: string } } })
        .backend?.constructor?.name ?? '';
      this.backendKind = hasWebGPU && !backendName.toLowerCase().includes('webgl')
        ? 'webgpu'
        : 'webgl2-node';
      return this.backendKind;
    } catch (err) {
      console.warn('[RendererManager] WebGPURenderer unavailable, falling back to classic WebGL2:', err);
    }

    // 2. Secondary path: Classic Three.js WebGLRenderer (WebGL 2)
    try {
      const glRenderer = new WebGLRenderer({
        canvas: this.canvas,
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
      glRenderer.setPixelRatio(dpr);
      glRenderer.setSize(window.innerWidth, window.innerHeight, false);
      glRenderer.toneMapping = THREE.ACESFilmicToneMapping;
      glRenderer.toneMappingExposure = 1.12;
      this.classicRenderer = glRenderer;
      this.supportsNodeMaterials = false;
      this.backendKind = 'webgl2-classic';
      return this.backendKind;
    } catch (err) {
      console.warn('[RendererManager] WebGL unavailable, activating lightweight CSS atmospheric fallback:', err);
      this.backendKind = 'fallback-2d';
      return this.backendKind;
    }
  }

  public render(scene: THREE.Scene, camera: THREE.Camera): void {
    if (this.webgpuRenderer) {
      this.webgpuRenderer.render(scene, camera);
    } else if (this.classicRenderer) {
      this.classicRenderer.render(scene as unknown as import('three').Scene, camera as unknown as import('three').Camera);
    }
  }

  public resize(width: number, height: number): void {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (this.webgpuRenderer) {
      this.webgpuRenderer.setPixelRatio(dpr);
      this.webgpuRenderer.setSize(width, height, false);
    } else if (this.classicRenderer) {
      this.classicRenderer.setPixelRatio(dpr);
      this.classicRenderer.setSize(width, height, false);
    }
  }

  public getBackendLabel(): string {
    switch (this.backendKind) {
      case 'webgpu':
        return 'WEBGPU + TSL';
      case 'webgl2-node':
        return 'WEBGL2 + TSL';
      case 'webgl2-classic':
        return 'WEBGL2';
      default:
        return 'CSS FALLBACK';
    }
  }

  public dispose(): void {
    this.webgpuRenderer?.dispose();
    this.classicRenderer?.dispose();
  }
}
