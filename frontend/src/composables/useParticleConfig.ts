import type { ISourceOptions } from '@tsparticles/engine';
import type { ParticlePreset } from '@/types';

/**
 * Lightweight, GPU-friendly particle presets tuned for smooth playback
 * (detectRetina disabled, 30 fps cap, no wobble, low particle counts).
 */
export function buildParticleOptions(preset: ParticlePreset): ISourceOptions {
  const base: ISourceOptions = {
    fullScreen: { enable: false },
    fpsLimit: 30,
    detectRetina: false,
    pauseOnBlur: true,
    pauseOnOutsideViewport: true,
    background: { color: { value: 'transparent' } },
    interactivity: {
      events: {
        onHover: { enable: false },
        onClick: { enable: false },
      },
    },
  };

  switch (preset) {
    case 'sunbeams':
      return {
        ...base,
        particles: {
          number: { value: 18, density: { enable: true } },
          color: { value: ['#ffe680', '#f8b700', '#fff4c2'] },
          shape: { type: 'circle' },
          opacity: { value: { min: 0.14, max: 0.5 } },
          size: { value: { min: 1.5, max: 3.8 } },
          move: {
            enable: true,
            speed: { min: 0.25, max: 0.7 },
            direction: 'top-right',
            random: true,
            outModes: { default: 'out' },
          },
        },
      };

    case 'spores':
      return {
        ...base,
        particles: {
          number: { value: 20, density: { enable: true } },
          color: { value: ['#7cc8d6', '#a7c4d4', '#86c4a8'] },
          shape: { type: 'circle' },
          opacity: { value: { min: 0.15, max: 0.55 } },
          size: { value: { min: 2, max: 4.5 } },
          move: {
            enable: true,
            speed: { min: 0.3, max: 0.8 },
            direction: 'top',
            random: true,
            outModes: { default: 'out' },
          },
        },
      };

    case 'snow':
      return {
        ...base,
        particles: {
          number: { value: 26, density: { enable: true } },
          color: { value: ['#ffffff', '#dbeafe', '#e2e8f0'] },
          shape: { type: 'circle' },
          opacity: { value: { min: 0.2, max: 0.65 } },
          size: { value: { min: 1.5, max: 3.5 } },
          move: {
            enable: true,
            speed: { min: 0.6, max: 1.4 },
            direction: 'bottom-left',
            random: true,
            outModes: { default: 'out' },
          },
        },
      };

    case 'frost':
      return {
        ...base,
        particles: {
          number: { value: 28, density: { enable: true } },
          color: { value: ['#e0f2fe', '#bfdbfe', '#ffffff'] },
          shape: { type: 'circle' },
          opacity: { value: { min: 0.2, max: 0.65 } },
          size: { value: { min: 1.2, max: 3.2 } },
          move: {
            enable: true,
            speed: { min: 1.1, max: 2.2 },
            direction: 'bottom-left',
            random: true,
            outModes: { default: 'out' },
          },
        },
      };

    case 'embers':
      return {
        ...base,
        particles: {
          number: { value: 22, density: { enable: true } },
          color: { value: ['#ff9e3d', '#f97316', '#f8b700'] },
          shape: { type: 'circle' },
          opacity: { value: { min: 0.22, max: 0.78 } },
          size: { value: { min: 1.5, max: 3.5 } },
          move: {
            enable: true,
            speed: { min: 0.7, max: 1.8 },
            direction: 'top',
            random: true,
            outModes: { default: 'out' },
          },
        },
      };

    case 'arcane':
      return {
        ...base,
        particles: {
          number: { value: 18, density: { enable: true } },
          color: { value: ['#c4b5fd', '#e9d5ff', '#ffe680'] },
          shape: { type: 'circle' },
          opacity: { value: { min: 0.16, max: 0.6 } },
          size: { value: { min: 1.5, max: 3.5 } },
          move: {
            enable: true,
            speed: { min: 0.3, max: 0.85 },
            direction: 'none',
            random: true,
            outModes: { default: 'out' },
          },
        },
      };

    case 'rain':
      return {
        ...base,
        particles: {
          number: { value: 26, density: { enable: true } },
          color: { value: ['#cbd5e1', '#94a3b8'] },
          shape: { type: 'circle' },
          opacity: { value: { min: 0.14, max: 0.4 } },
          size: { value: { min: 1, max: 2 } },
          move: {
            enable: true,
            speed: { min: 3.2, max: 5.2 },
            direction: 'bottom',
            straight: true,
            outModes: { default: 'out' },
          },
        },
      };

    case 'leaves':
      return {
        ...base,
        particles: {
          number: { value: 16, density: { enable: true } },
          color: { value: ['#e59d3d', '#c96f2d', '#f2c977'] },
          shape: { type: 'circle' },
          opacity: { value: { min: 0.22, max: 0.65 } },
          size: { value: { min: 2, max: 4.5 } },
          move: {
            enable: true,
            speed: { min: 0.45, max: 1.2 },
            direction: 'bottom-right',
            random: true,
            outModes: { default: 'out' },
          },
        },
      };

    case 'mist':
    default:
      return {
        ...base,
        particles: {
          number: { value: 12, density: { enable: true } },
          color: { value: ['#cbd5e1', '#d9a959'] },
          shape: { type: 'circle' },
          opacity: { value: { min: 0.06, max: 0.2 } },
          size: { value: { min: 6, max: 14 } },
          move: {
            enable: true,
            speed: { min: 0.18, max: 0.45 },
            direction: 'right',
            random: true,
            outModes: { default: 'out' },
          },
        },
      };
  }
}
