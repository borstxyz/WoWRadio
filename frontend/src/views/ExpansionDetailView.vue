<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { useRoute, RouterLink } from 'vue-router';
import { ArrowLeft, Play, Shuffle } from 'lucide-vue-next';
import { useContentStore } from '@/stores/content';
import { usePlayerStore } from '@/stores/player';
import { useExploreStore } from '@/stores/explore';
import type { CategoryId, ExpansionId } from '@/types';
import ParticleCanvas from '@/components/explore/ParticleCanvas.vue';
import CategoryTabs from '@/components/common/CategoryTabs.vue';
import LocationCard from '@/components/common/LocationCard.vue';
import LoadingRune from '@/components/common/LoadingRune.vue';

const route = useRoute();
const contentStore = useContentStore();
const playerStore = usePlayerStore();
const exploreStore = useExploreStore();

const selectedCategory = ref<CategoryId | 'all'>('all');

const expansionSlug = computed(() => String(route.params.slug ?? 'classic') as ExpansionId);
const expansion = computed(() => contentStore.getExpansionById(expansionSlug.value));

watch(expansionSlug, () => {
  selectedCategory.value = 'all';
});

const allExpansionLocations = computed(() =>
  contentStore.getLocationsByExpansion(expansionSlug.value),
);

const filteredLocations = computed(() => {
  if (selectedCategory.value === 'all') return allExpansionLocations.value;
  return contentStore.getLocationsByCategory(selectedCategory.value, expansionSlug.value);
});

const categoryCounts = computed<Partial<Record<CategoryId | 'all', number>>>(() => {
  const counts: Partial<Record<CategoryId | 'all', number>> = {
    all: allExpansionLocations.value.length,
  };
  for (const cat of contentStore.categories) {
    counts[cat.id] = contentStore.getLocationsByCategory(cat.id, expansionSlug.value).length;
  }
  return counts;
});

function playExpansionTracks(shuffled = false): void {
  const tracks = contentStore.tracks.filter((t) => t.expansionId === expansionSlug.value);
  if (tracks.length === 0) return;
  if (shuffled) {
    const copy = [...tracks].sort(() => Math.random() - 0.5);
    playerStore.playTrack(copy[0], copy);
  } else {
    playerStore.playTrack(tracks[0], tracks);
  }
}
</script>

<template>
  <section class="pb-36">
    <LoadingRune v-if="contentStore.isLoading && !contentStore.isInitialized" />

    <div v-else-if="!expansion" class="max-w-xl mx-auto px-4 py-20 text-center">
      <h1 class="font-ornate text-2xl text-wow-text-heading">Realm Not Found</h1>
      <p class="mt-2 text-sm text-wow-text-muted">
        This expansion portal does not exist in the current archives.
      </p>
      <RouterLink
        to="/expansions"
        class="mt-6 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl wow-gold-button font-display text-xs uppercase tracking-widest font-bold"
      >
        <ArrowLeft class="w-4 h-4" />
        Back to Expansions
      </RouterLink>
    </div>

    <template v-else>
      <!-- Atmospheric Expansion Banner -->
      <div class="relative overflow-hidden border-b border-wow-border-strong/30">
        <img
          :src="expansion.bannerArtwork"
          :alt="expansion.name"
          decoding="async"
          class="absolute inset-0 w-full h-full object-cover opacity-50"
        />
        <div
          class="absolute inset-0"
          :style="{
            background: `linear-gradient(180deg, rgba(12,10,8,0.48) 0%, ${expansion.theme.vignette} 85%, var(--wow-bg) 100%)`,
          }"
        ></div>
        <ParticleCanvas
          v-if="exploreStore.particlesEnabled"
          :preset="expansion.particlePreset"
          :id="`exp-banner-${expansion.id}`"
        />

        <div class="relative z-10 max-w-[1600px] mx-auto px-4 sm:px-6 py-12 sm:py-16">
          <p
            class="font-display text-xs uppercase tracking-[0.26em]"
            :style="{ color: expansion.theme.accent }"
          >
            {{ expansion.releaseYear }} • {{ expansion.subtitle }}
          </p>
          <h1
            class="mt-2 font-ornate text-3xl sm:text-5xl lg:text-6xl font-bold text-wow-text-bright drop-shadow-[0_6px_26px_rgba(0,0,0,0.85)]"
          >
            {{ expansion.name }}
          </h1>
          <p class="mt-4 max-w-2xl font-lore text-lg text-wow-text leading-relaxed">
            {{ expansion.description }}
          </p>

          <div class="mt-6 flex flex-wrap items-center gap-3">
            <button
              type="button"
              class="inline-flex items-center gap-2.5 px-6 py-3 rounded-xl wow-gold-button font-display text-xs uppercase tracking-widest font-bold cursor-pointer"
              @click="playExpansionTracks(false)"
            >
              <Play class="w-4 h-4 fill-current" />
              <span>Play {{ expansion.shortName }} Radio</span>
            </button>
            <button
              type="button"
              class="inline-flex items-center gap-2 px-5 py-3 rounded-xl wow-stone-button font-display text-xs uppercase tracking-widest cursor-pointer"
              @click="playExpansionTracks(true)"
            >
              <Shuffle class="w-4 h-4 text-wow-accent" />
              <span>Shuffle Realm</span>
            </button>
          </div>
        </div>
      </div>

      <!-- Category Tabs + Location Grid -->
      <div class="max-w-[1600px] mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-8">
        <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 class="font-display text-lg sm:text-xl text-wow-text-heading tracking-wide">
              Browse by Category
            </h2>
            <p class="text-xs text-wow-text-dim mt-0.5">
              Select a category, then enter any zone, city, dungeon, or raid to explore its tracks
            </p>
          </div>

          <CategoryTabs
            v-model="selectedCategory"
            :categories="contentStore.categories"
            show-all-option
            :counts="categoryCounts"
          />
        </div>

        <div
          v-if="filteredLocations.length === 0"
          class="wow-panel rounded-2xl p-10 text-center text-sm text-wow-text-muted"
        >
          No locations found in this category for {{ expansion.name }}.
        </div>

        <div v-else class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 sm:gap-6">
          <LocationCard v-for="loc in filteredLocations" :key="loc.id" :location="loc" />
        </div>
      </div>
    </template>
  </section>
</template>
