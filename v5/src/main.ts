import './styles/main.css';
import { ExperienceManager } from './experience/ExperienceManager';
import { UIManager } from './ui/UIManager';

async function bootstrap(): Promise<void> {
  const canvas = document.getElementById('experience-canvas') as HTMLCanvasElement | null;
  if (!canvas) {
    throw new Error('Missing #experience-canvas element');
  }

  let ui: UIManager | null = null;

  const experience = new ExperienceManager(canvas, {
    onLoadProgress: (ratio, label) => {
      ui?.updatePreloader(ratio, label);
    },
    onChapterChange: (chapterIdx, localProgress, _overallProgress, isReturnWarp) => {
      ui?.updateChapterProgress(chapterIdx, localProgress, isReturnWarp);
    },
    onTechNodeSelect: (node) => {
      ui?.renderTechInspector(node);
    },
    onSliderSync: (ratio) => {
      ui?.syncSliderReadouts(ratio);
    },
    onHotspotsUpdate: (hotspots, showPins) => {
      ui?.updateHotspotsOverlay(hotspots, showPins);
    },
    onPlaygroundExitRequest: () => {
      ui?.exitClinicalPlayground();
    },
  });

  ui = new UIManager(experience);
  ui.init();

  try {
    const backend = await experience.init();
    ui.setRendererBadge(experience.rendererManager.getBackendLabel(), backend === 'fallback-2d');
  } catch (err) {
    console.error('[Aman Saxena Portfolio v5] 3D initialization error:', err);
    ui.setRendererBadge('CSS FALLBACK', true);
  } finally {
    window.setTimeout(() => ui?.hidePreloader(), 500);
  }
}

void bootstrap();
