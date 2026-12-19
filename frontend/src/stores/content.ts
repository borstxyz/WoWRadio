import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { apiClient } from '@/api/client';
import type {
  Category,
  CategoryId,
  EnrichedTrack,
  Expansion,
  ExpansionId,
  Location,
} from '@/types';

export const useContentStore = defineStore('content', () => {
  const expansions = ref<Expansion[]>([]);
  const categories = ref<Category[]>([]);
  const locations = ref<Location[]>([]);
  const tracks = ref<EnrichedTrack[]>([]);

  const isLoading = ref(false);
  const isInitialized = ref(false);
  const error = ref<string | null>(null);

  const featuredLocations = computed(() =>
    locations.value
      .filter((loc) => loc.featuredInExplore)
      .sort((a, b) => (a.exploreOrder ?? 999) - (b.exploreOrder ?? 999)),
  );

  const stats = computed(() => ({
    totalExpansions: expansions.value.length,
    totalLocations: locations.value.length,
    totalTracks: tracks.value.length,
  }));

  async function initialize(force = false): Promise<void> {
    if (isInitialized.value && !force) return;
    isLoading.value = true;
    error.value = null;

    try {
      const [overview, allLocations, allTracks] = await Promise.all([
        apiClient.getOverview(),
        apiClient.getLocations(),
        apiClient.getTracks(),
      ]);

      expansions.value = overview.expansions;
      categories.value = overview.categories;
      locations.value = allLocations;
      tracks.value = allTracks;
      isInitialized.value = true;
    } catch (err) {
      error.value =
        err instanceof Error
          ? err.message
          : 'Failed to load Azeroth archives from the WoWRadio server.';
    } finally {
      isLoading.value = false;
    }
  }

  function getExpansionById(id: ExpansionId): Expansion | undefined {
    return expansions.value.find((e) => e.id === id);
  }

  function getCategoryById(id: CategoryId): Category | undefined {
    return categories.value.find((c) => c.id === id);
  }

  function getLocationBySlug(slug: string): Location | undefined {
    return locations.value.find((l) => l.slug === slug);
  }

  function getLocationsByExpansion(expansionId: ExpansionId): Location[] {
    return locations.value.filter((l) => l.expansionId === expansionId);
  }

  function getLocationsByCategory(categoryId: CategoryId, expansionId?: ExpansionId): Location[] {
    return locations.value.filter((l) => {
      const matchesExpansion = !expansionId || l.expansionId === expansionId;
      const matchesCategory =
        l.categoryId === categoryId || l.tracks.some((t) => t.categoryId === categoryId);
      return matchesExpansion && matchesCategory;
    });
  }

  function getTracksForLocation(locationSlug: string, categoryId?: CategoryId): EnrichedTrack[] {
    return tracks.value.filter(
      (t) => t.locationSlug === locationSlug && (!categoryId || t.categoryId === categoryId),
    );
  }

  function getTrackById(trackId: string): EnrichedTrack | undefined {
    return tracks.value.find((t) => t.id === trackId);
  }

  return {
    expansions,
    categories,
    locations,
    tracks,
    featuredLocations,
    stats,
    isLoading,
    isInitialized,
    error,
    initialize,
    getExpansionById,
    getCategoryById,
    getLocationBySlug,
    getLocationsByExpansion,
    getLocationsByCategory,
    getTracksForLocation,
    getTrackById,
  };
});
