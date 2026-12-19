import { defineStore } from 'pinia';
import { ref } from 'vue';
import { useLocalStorage } from '@vueuse/core';
import type { ExpansionId } from '@/types';

export const useExploreStore = defineStore('explore', () => {
  const activeLocationSlug = ref<string>('elwynn-forest');
  const filterExpansion = ref<ExpansionId | 'all'>('all');
  const zenMode = ref<boolean>(false);
  const particlesEnabled = useLocalStorage<boolean>('wowradio:particles', true);

  function selectLocation(slug: string): void {
    activeLocationSlug.value = slug;
  }

  function setExpansionFilter(expansion: ExpansionId | 'all'): void {
    filterExpansion.value = expansion;
  }

  function toggleZenMode(): void {
    zenMode.value = !zenMode.value;
  }

  function toggleParticles(): void {
    particlesEnabled.value = !particlesEnabled.value;
  }

  return {
    activeLocationSlug,
    filterExpansion,
    zenMode,
    particlesEnabled,
    selectLocation,
    setExpansionFilter,
    toggleZenMode,
    toggleParticles,
  };
});
