import type { ISourceOptions } from '@tsparticles/engine';
import type { ParticlePreset } from '@/types';

export function buildParticleOptions(preset: ParticlePreset): ISourceOptions {
  const base: ISourceOptions = {
    fullScreen: { enable: false },
    fpsLimit: 60,
    detectRetina: true,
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
          number: { value: 42, density: { enable: true } },
          color: { value: ['#ffe8a6', '#f2c36b', '#fff6d6'] },
          shape: { type: 'circle' },
          opacity: {
            value: { min: 0.12, max: 0.65 },
            animation: { enable: true, speed: 0.7, sync: false },
          },
          size: { value: { min: 1.5, max: 4.5 } },
          move: {
            enable: true,
            speed: { min: 0.25, max: 0.85 },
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
          number: { value: 55, density: { enable: true } },
          color: { value: ['#38bdf8', '#7dd3fc', '#a78bfa', '#5eead4'] },
          shape: { type: 'circle' },
          opacity: {
            value: { min: 0.18, max: 0.82 },
            animation: { enable: true, speed: 1.1, sync: false },
          },
          size: {
            value: { min: 2, max: 5.5 },
            animation: { enable: true, speed: 1.4, sync: false },
          },
          move: {
            enable: true,
            speed: { min: 0.3, max: 1.0 },
            direction: 'top',
            random: true,
            straight: false,
            outModes: { default: 'out' },
          },
        },
      };

    case 'snow':
      return {
        ...base,
        particles: {
          number: { value: 70, density: { enable: true } },
          color: { value: ['#ffffff', '#dbeafe', '#e0f2fe'] },
          shape: { type: 'circle' },
          opacity: { value: { min: 0.2, max: 0.75 } },
          size: { value: { min: 1.5, max: 4 } },
          wobble: { enable: true, distance: 8, speed: 6 },
          move: {
            enable: true,
            speed: { min: 0.6, max: 1.7 },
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
          number: { value: 85, density: { enable: true } },
          color: { value: ['#e0f2fe', '#93c5fd', '#bae6fd', '#ffffff'] },
          shape: { type: 'circle' },
          opacity: { value: { min: 0.22, max: 0.8 } },
          size: { value: { min: 1.2, max: 3.8 } },
          move: {
            enable: true,
            speed: { min: 1.4, max: 3.4 },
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
          number: { value: 52, density: { enable: true } },
          color: { value: ['#ff9e3d', '#f97316', '#ef4444', '#fde047'] },
          shape: { type: 'circle' },
          opacity: {
            value: { min: 0.2, max: 0.9 },
            animation: { enable: true, speed: 1.4, sync: false },
          },
          size: { value: { min: 1.5, max: 4 } },
          wobble: { enable: true, distance: 10, speed: 8 },
          move: {
            enable: true,
            speed: { min: 0.8, max: 2.2 },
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
          number: { value: 48, density: { enable: true } },
          color: { value: ['#c084fc', '#e879f9', '#f5d0fe', '#fcd34d'] },
          shape: { type: 'circle' },
          opacity: {
            value: { min: 0.18, max: 0.78 },
            animation: { enable: true, speed: 1.2, sync: false },
          },
          size: { value: { min: 1.5, max: 4.2 } },
          move: {
            enable: true,
            speed: { min: 0.35, max: 1.1 },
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
          number: { value: 75, density: { enable: true } },
          color: { value: ['#93c5fd', '#bae6fd', '#cbd5e1'] },
          shape: { type: 'circle' },
          opacity: { value: { min: 0.14, max: 0.45 } },
          size: { value: { min: 1, max: 2.4 } },
          move: {
            enable: true,
            speed: { min: 3.5, max: 6.5 },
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
          number: { value: 36, density: { enable: true } },
          color: { value: ['#e59d3d', '#c96f2d', '#f2c977', '#a85a24'] },
          shape: { type: 'circle' },
          opacity: { value: { min: 0.2, max: 0.72 } },
          size: { value: { min: 2, max: 5 } },
          wobble: { enable: true, distance: 12, speed: 5 },
          move: {
            enable: true,
            speed: { min: 0.5, max: 1.5 },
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
          number: { value: 30, density: { enable: true } },
          color: { value: ['#94a3b8', '#cbd5e1', '#d9a959'] },
          shape: { type: 'circle' },
          opacity: {
            value: { min: 0.06, max: 0.28 },
            animation: { enable: true, speed: 0.45, sync: false },
          },
          size: { value: { min: 4, max: 16 } },
          move: {
            enable: true,
            speed: { min: 0.2, max: 0.6 },
            direction: 'right',
            random: true,
            outModes: { default: 'out' },
          },
        },
      };
  }
}
