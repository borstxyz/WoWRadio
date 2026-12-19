<script setup lang="ts">
import { computed } from 'vue';
import { RouterLink } from 'vue-router';
import { Compass, Heart, MapPin, Music, Play, Shuffle } from 'lucide-vue-next';
import { useContentStore } from '@/stores/content';
import { useFavoritesStore } from '@/stores/favorites';
import { usePlayerStore } from '@/stores/player';
import type { EnrichedTrack, Location } from '@/types';
import TrackListItem from '@/components/common/TrackListItem.vue';
import LocationCard from '@/components/common/LocationCard.vue';

const contentStore = useContentStore();
const favoritesStore = useFavoritesStore();
const playerStore = usePlayerStore();

const favoriteTracks = computed<EnrichedTrack[]>(() =>
  favoritesStore.favoriteTrackIds
    .map((id) => contentStore.getTrackById(id))
    .filter((t): t is EnrichedTrack => t !== undefined),
);

const favoriteLocations = computed<Location[]>(() =>
  favoritesStore.favoriteLocationSlugs
    .map((slug) => contentStore.getLocationBySlug(slug))
    .filter((l): l is Location => l !== undefined),
);

function playFavoriteTracks(shuffled = false): void {
  if (favoriteTracks.value.length === 0) return;
  const queue = shuffled
    ? [...favoriteTracks.value].sort(() => Math.random() - 0.5)
    : favoriteTracks.value;
  playerStore.playTrack(queue[0], queue);
}
</script>

<template>
  <section class="max-w-[1600px] mx-auto px-4 sm:px-6 py-8 sm:py-12 pb-36 space-y-12">
    <!-- Header -->
    <div class="flex flex-col md:flex-row md:items-end justify-between gap-6">
      <div class="max-w-2xl">
        <p class="font-display text-xs uppercase tracking-[0.26em] text-wow-accent">
          Personal Hearthstone Collection
        </p>
        <h1 class="mt-2 font-ornate text-3xl sm:text-5xl wow-text-gold font-bold">
          Your Favorites
        </h1>
        <p class="mt-3 font-lore text-lg text-wow-text-soft">
          Return immediately to your cherished Azeroth soundscapes and beloved locations. Saved
          automatically in your browser.
        </p>
      </div>

      <div v-if="favoriteTracks.length > 0" class="flex flex-wrap items-center gap-3">
        <button
          type="button"
          class="inline-flex items-center gap-2 px-5 py-3 rounded-xl wow-gold-button font-display text-xs uppercase tracking-widest font-bold cursor-pointer"
          @click="playFavoriteTracks(false)"
        >
          <Play class="w-4 h-4 fill-current" />
          <span>Play Favorites</span>
        </button>
        <button
          type="button"
          class="inline-flex items-center gap-2 px-4 py-3 rounded-xl wow-stone-button font-display text-xs uppercase tracking-widest cursor-pointer"
          @click="playFavoriteTracks(true)"
        >
          <Shuffle class="w-4 h-4 text-wow-accent" />
          <span>Shuffle</span>
        </button>
      </div>
    </div>

    <!-- Empty State -->
    <div
      v-if="favoriteTracks.length === 0 && favoriteLocations.length === 0"
      class="wow-panel rounded-2xl p-12 text-center max-w-2xl mx-auto"
    >
      <div
        class="w-14 h-14 mx-auto rounded-full bg-wow-accent/15 border border-wow-accent-mid/45 flex items-center justify-center text-wow-accent-light mb-4"
      >
        <Heart class="w-6 h-6" />
      </div>
      <h2 class="font-display text-xl text-wow-text-heading">Your Hearthstone List Is Empty</h2>
      <p class="mt-2 text-sm text-wow-text-muted max-w-md mx-auto leading-relaxed">
        Tap the heart icon on any track or Azeroth location to save it here for instant late-night
        listening.
      </p>
      <div class="mt-6 flex flex-wrap justify-center gap-3">
        <RouterLink
          to="/"
          class="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl wow-gold-button font-display text-xs uppercase tracking-widest font-bold"
        >
          <Compass class="w-4 h-4" />
          <span>Explore Azeroth</span>
        </RouterLink>
        <RouterLink
          to="/expansions"
          class="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl wow-stone-button font-display text-xs uppercase tracking-widest"
        >
          <span>Browse Expansions</span>
        </RouterLink>
      </div>
    </div>

    <!-- Saved Tracks -->
    <div v-if="favoriteTracks.length > 0" class="wow-panel rounded-2xl p-5 sm:p-7">
      <div class="flex items-center gap-2.5 mb-5">
        <Music class="w-5 h-5 text-wow-accent" />
        <h2 class="font-display text-lg sm:text-xl text-wow-text-heading">
          Favorite Tracks ({{ favoriteTracks.length }})
        </h2>
      </div>
      <div class="space-y-2.5">
        <TrackListItem
          v-for="track in favoriteTracks"
          :key="track.id"
          :track="track"
          :queue="favoriteTracks"
          show-location
        />
      </div>
    </div>

    <!-- Saved Locations -->
    <div v-if="favoriteLocations.length > 0">
      <div class="flex items-center gap-2.5 mb-5">
        <MapPin class="w-5 h-5 text-wow-accent" />
        <h2 class="font-display text-lg sm:text-xl text-wow-text-heading">
          Favorite Locations ({{ favoriteLocations.length }})
        </h2>
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 sm:gap-6">
        <LocationCard v-for="loc in favoriteLocations" :key="loc.id" :location="loc" />
      </div>
    </div>
  </section>
</template>
