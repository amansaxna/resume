/**
 * Configurable Environmental Personality, Companion Cameos & Fictional Worlds (Part 6 & Environment E).
 * Strictly contains documented builder artifacts (such as SpendZen's matte-obsidian cube mascot Nomi)
 * and fictional intergalactic environmental world-building. Zero private lifestyle data or invented bio traits.
 */

export interface SpaceCompanionCameo {
  id: string;
  name: string;
  role: string;
  modelPath: string;
  chapterId: string;
  worldPosition: [number, number, number];
  scale: number;
  easterEggNote: string;
}

export interface FictionalExoplanet {
  id: string;
  name: string;
  classification: string;
  sector: string;
  worldPosition: [number, number, number];
  radius: number;
  palette: {
    ocean: string;
    land: string;
    highlight: string;
    atmosphere: string;
    ringColor?: string;
  };
  hasRings: boolean;
  moonCount: number;
  lore: string;
}

export const SPACE_COMPANIONS: SpaceCompanionCameo[] = [
  {
    id: 'nomi-origin',
    name: 'Nomi (Matte-Obsidian Cube Mascot)',
    role: 'Zero-Permission Local-First Guardian (from SpendZen)',
    modelPath: './models/nomi_companion.glb',
    chapterId: 'identity',
    worldPosition: [3.2, 0.6, -15.5],
    scale: 0.75,
    easterEggNote: 'Nomi guards local-first packets: zero internet permissions granted, zero telemetry leaked.',
  },
  {
    id: 'voyager-relay',
    name: 'Deep-Space Telemetry Probe (Voyager Class)',
    role: 'Long-Haul Edge-to-Cloud Signal Relay',
    modelPath: './models/voyager_probe.glb',
    chapterId: 'technology',
    worldPosition: [-4.4, 2.2, -36.5],
    scale: 1.9,
    easterEggNote: 'NASA 3D Resources Public-Domain Voyager model drifting silently beside the 5-layer tech lattice.',
  },
  {
    id: 'astronaut-observer',
    name: 'EVA Systems Observer',
    role: 'Zero-G Field Diagnostics Cameo',
    modelPath: './models/astronaut_cameo.glb',
    chapterId: 'beyond',
    worldPosition: [-3.4, -0.4, -158.5],
    scale: 1.35,
    easterEggNote: 'Inspecting orbital welds in calm silence (Courtesy NASA 3D Resources).',
  },
  {
    id: 'juno-sentinel',
    name: 'Juno Polar Relay',
    role: 'Exoplanet Magnetosphere Mapper',
    modelPath: './models/juno_probe.glb',
    chapterId: 'contact',
    worldPosition: [-3.6, 1.9, -180.5],
    scale: 1.65,
    easterEggNote: 'Maintaining high-gain dish lock at the Aurelia-IX communication dock.',
  },
  {
    id: 'nomi-beyond',
    name: 'Nomi (SpendZen Mascot)',
    role: 'Zero-Permission Local-First Design Companion',
    modelPath: './models/nomi_companion.glb',
    chapterId: 'beyond',
    worldPosition: [1.1, -1.0, -157.5],
    scale: 0.68,
    easterEggNote: 'Matte-obsidian cube mascot designed for SpendZen, symbolizing zero outbound telemetry and calm local-first software craft.',
  },
];

export const FICTIONAL_PLANETS: FictionalExoplanet[] = [
  {
    id: 'vespera-prime',
    name: 'Vespera Prime',
    classification: 'Temperate Pelagic Archipelago World',
    sector: 'Sector 05 - Timeline Anchor',
    worldPosition: [-4.1, 0.7, -138.5],
    radius: 2.35,
    palette: {
      ocean: '#0b3559',
      land: '#2c8c78',
      highlight: '#9be8d8',
      atmosphere: '#55d6d2',
      ringColor: '#7c7aff',
    },
    hasRings: true,
    moonCount: 2,
    lore: 'Bioluminescent tidal basins and high-altitude silicate rings serving as the waypoint for chronological flight logs.',
  },
  {
    id: 'kaelen-reach',
    name: 'Kaelen Reach',
    classification: 'Sub-Glacial Basalt & Aurora Super-Terrestrial',
    sector: 'Sector 05B - Beyond Engineering',
    worldPosition: [3.6, 0.2, -160.5],
    radius: 1.95,
    palette: {
      ocean: '#1a1b3a',
      land: '#58539e',
      highlight: '#d6bcfa',
      atmosphere: '#8b88ff',
    },
    hasRings: false,
    moonCount: 1,
    lore: 'Quiet obsidian plateaus beneath perpetual ultraviolet polar auroras where Nomi and EVA probes keep watch.',
  },
  {
    id: 'aurelia-ix',
    name: 'Aurelia-IX',
    classification: 'Emerald-Steppe Relay World',
    sector: 'Sector 05C - Contact & Uplink Dock',
    worldPosition: [3.3, 0.1, -182.5],
    radius: 2.45,
    palette: {
      ocean: '#093b48',
      land: '#3d9970',
      highlight: '#eab308',
      atmosphere: '#55d6d2',
      ringColor: '#55d6d2',
    },
    hasRings: true,
    moonCount: 2,
    lore: 'Terminal relay harbour hosting deep-space communication arrays for direct collaboration transmissions.',
  },
];
