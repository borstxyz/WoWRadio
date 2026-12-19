import { defineStore } from 'pinia';
import { computed, ref, watch } from 'vue';
import { useLocalStorage } from '@vueuse/core';
import type { ExpansionId } from '@/types';

export type ThemeId = ExpansionId;

export interface ThemePresetMeta {
  id: ThemeId;
  name: string;
  shortName: string;
  era: string;
  description: string;
  icon: 'shield' | 'flame' | 'snowflake';
  swatches: [string, string, string]; // [surface, border, accent]
}

export const THEME_PRESETS: ThemePresetMeta[] = [
  {
    id: 'classic',
    name: 'WoW Classic',
    shortName: 'Classic',
    era: '2004 • Hearth & Bronze',
    description: 'Warm burnished gold, antique bronze borders, and dark carved stone.',
    icon: 'shield',
    swatches: ['#181410', '#b48a44', '#f0cf80'],
  },
  {
    id: 'tbc',
    name: 'The Burning Crusade',
    shortName: 'Burning Crusade',
    era: '2007 • Dark Portal Fel',
    description: 'Obsidian Outland basalt, glowing Fel emerald energy, and subtle Nether hues.',
    icon: 'flame',
    swatches: ['#0d1713', '#2f8f69', '#5df2a8'],
  },
  {
    id: 'wotlk',
    name: 'Wrath of the Lich King',
    shortName: 'Lich King',
    era: '2008 • Frostmourne Ice',
    description: 'Glacial saronite steel, Icecrown midnight stone, and arctic runic cyan.',
    icon: 'snowflake',
    swatches: ['#0c1420', '#3f78b0', '#7cc8fa'],
  },
];

export const useThemeStore = defineStore('theme', () => {
  // Default remains Classic (warm bronze/gold) in manual mode
  const selectedTheme = useLocalStorage<ThemeId>('wowradio:theme', 'classic');
  const autoSyncExpansion = useLocalStorage<boolean>('wowradio:theme-auto-sync', false);
  const contextExpansion = ref<ExpansionId>('classic');

  const activeTheme = computed<ThemeId>(() =>
    autoSyncExpansion.value ? contextExpansion.value : selectedTheme.value,
  );

  const activePreset = computed<ThemePresetMeta>(
    () => THEME_PRESETS.find((t) => t.id === activeTheme.value) ?? THEME_PRESETS[0],
  );

  function setTheme(theme: ThemeId): void {
    autoSyncExpansion.value = false;
    selectedTheme.value = theme;
  }

  function setAutoSync(enabled: boolean): void {
    autoSyncExpansion.value = enabled;
  }

  function toggleAutoSync(): void {
    autoSyncExpansion.value = !autoSyncExpansion.value;
  }

  function setContextExpansion(expansion: ExpansionId): void {
    contextExpansion.value = expansion;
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
    autoSyncExpansion,
    contextExpansion,
    activeTheme,
    activePreset,
    presets: THEME_PRESETS,
    setTheme,
    setAutoSync,
    toggleAutoSync,
    setContextExpansion,
  };
});
