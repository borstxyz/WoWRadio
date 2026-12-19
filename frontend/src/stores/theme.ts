import { defineStore } from 'pinia';
import { computed, watch } from 'vue';
import { useLocalStorage } from '@vueuse/core';

export type ThemeId = 'classic' | 'alliance' | 'horde';

export interface ThemePresetMeta {
  id: ThemeId;
  name: string;
  shortName: string;
  era: string;
  description: string;
  icon: 'crown' | 'shield' | 'flame';
  swatches: [string, string, string]; // [surface, border/faction, gold accent]
}

export const THEME_PRESETS: ThemePresetMeta[] = [
  {
    id: 'horde',
    name: 'Horde Crimson',
    shortName: 'Horde',
    era: 'Orgrimmar • Iron & Blood',
    description: 'Warm forged iron and gold edged with the crimson banner of the Horde.',
    icon: 'flame',
    swatches: ['#211513', '#a62620', '#ffca4f'],
  },
  {
    id: 'classic',
    name: 'Classic Gold & Iron',
    shortName: 'Classic',
    era: '2004 • Hearth & Brass',
    description: 'Authentic WoW Classic iron frames, aged bronze trim, and Blizzard Quest Gold.',
    icon: 'crown',
    swatches: ['#1c1611', '#8c6b32', '#f8b700'],
  },
  {
    id: 'alliance',
    name: 'Alliance Royal',
    shortName: 'Alliance',
    era: 'Stormwind • Blue & Gold',
    description: 'Classic brass and gold paired with deep Stormwind slate and royal blue trim.',
    icon: 'shield',
    swatches: ['#161c28', '#2b62b3', '#ffd35c'],
  },
];

export const useThemeStore = defineStore('theme', () => {
  const selectedTheme = useLocalStorage<ThemeId>('wowradio:classic-accent', 'horde');

  const activeTheme = computed<ThemeId>(() => selectedTheme.value);

  const activePreset = computed<ThemePresetMeta>(
    () => THEME_PRESETS.find((t) => t.id === activeTheme.value) ?? THEME_PRESETS[0],
  );

  function setTheme(theme: ThemeId): void {
    selectedTheme.value = theme;
  }

  function applyThemeToDocument(theme: ThemeId): void {
    if (typeof document !== 'undefined') {
      document.documentElement.setAttribute('data-theme', theme);
    }
  }

  watch(
    activeTheme,
    (theme) => {
      applyThemeToDocument(theme);
    },
    { immediate: true },
  );

  return {
    selectedTheme,
    activeTheme,
    activePreset,
    presets: THEME_PRESETS,
    setTheme,
  };
});
