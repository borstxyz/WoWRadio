import { defineStore } from 'pinia';
import { ref } from 'vue';
import type { ExpansionId } from '@/types';

export const useExploreStore = defineStore('explore', () => {
  const activeLocationSlug = ref<string>('elwynn-forest');
  const filterExpansion = ref<ExpansionId | 'all'>('all');
  const zenMode = ref<boolean>(false);

  function selectLocation(slug: string): void {
    activeLocationSlug.value = slug;
  }

  function setExpansionFilter(expansion: ExpansionId | 'all'): void {
    filterExpansion.value = expansion;
  }

  function toggleZenMode(): void {
    zenMode.value = !zenMode.value;
  }

  return {
    activeLocationSlug,
    filterExpansion,
    zenMode,
    selectLocation,
    setExpansionFilter,
    toggleZenMode,
  };
});
