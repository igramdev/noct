/**
 * Preset shader registry.
 *
 * To add a new preset:
 *   1. Create `presets/<name>.glsl`
 *   2. Add an `import` and an entry to `PRESETS` below
 *   3. The order in PRESETS is the order shown in the UI
 *
 * Shaders are loaded as raw strings via Vite's `?raw` import suffix.
 */

import tunnelSrc from './tunnel.glsl?raw';
import gridSrc from './grid.glsl?raw';
import plasmaSrc from './plasma.glsl?raw';
import circlesSrc from './circles.glsl?raw';
import noiseSrc from './noise.glsl?raw';
import liquidSrc from './liquid.glsl?raw';
import barsSrc from './bars.glsl?raw';
import spiralSrc from './spiral.glsl?raw';

export type Preset = {
  name: string;
  code: string;
};

export const PRESETS: readonly Preset[] = [
  { name: 'tunnel', code: tunnelSrc },
  { name: 'grid', code: gridSrc },
  { name: 'plasma', code: plasmaSrc },
  { name: 'circles', code: circlesSrc },
  { name: 'noise', code: noiseSrc },
  { name: 'liquid', code: liquidSrc },
  { name: 'bars', code: barsSrc },
  { name: 'spiral', code: spiralSrc },
] as const;

export const getPreset = (name: string): Preset | undefined =>
  PRESETS.find((p) => p.name === name);
