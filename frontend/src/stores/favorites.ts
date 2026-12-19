import { defineStore } from 'pinia';
import { computed } from 'vue';
import { useLocalStorage } from '@vueuse/core';

export const useFavoritesStore = defineStore('favorites', () => {
  const favoriteTrackIds = useLocalStorage<string[]>('wowradio:favorite-tracks', []);
  const favoriteLocationSlugs = useLocalStorage<string[]>('wowradio:favorite-locations', []);

  const totalFavoritesCount = computed(
    () => favoriteTrackIds.value.length + favoriteLocationSlugs.value.length,
  );

  function isTrackFavorite(trackId: string): boolean {
    return favoriteTrackIds.value.includes(trackId);
  }

  function toggleTrackFavorite(trackId: string): void {
    const idx = favoriteTrackIds.value.indexOf(trackId);
    if (idx >= 0) {
      favoriteTrackIds.value.splice(idx, 1);
    } else {
      favoriteTrackIds.value.unshift(trackId);
    }
  }

  function isLocationFavorite(slug: string): boolean {
    return favoriteLocationSlugs.value.includes(slug);
  }

  function toggleLocationFavorite(slug: string): void {
    const idx = favoriteLocationSlugs.value.indexOf(slug);
    if (idx >= 0) {
      favoriteLocationSlugs.value.splice(idx, 1);
    } else {
      favoriteLocationSlugs.value.unshift(slug);
    }
  }

  return {
    favoriteTrackIds,
    favoriteLocationSlugs,
    totalFavoritesCount,
    isTrackFavorite,
    toggleTrackFavorite,
    isLocationFavorite,
    toggleLocationFavorite,
  };
});
