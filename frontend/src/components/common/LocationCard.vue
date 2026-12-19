<script setup lang="ts">
import { computed } from 'vue';
import { RouterLink } from 'vue-router';
import { Heart, Music, Pause, Play } from 'lucide-vue-next';
import type { Location } from '@/types';
import { useContentStore } from '@/stores/content';
import { usePlayerStore } from '@/stores/player';
import { useFavoritesStore } from '@/stores/favorites';
import ExpansionBadge from './ExpansionBadge.vue';

const props = defineProps<{
  location: Location;
}>();

const contentStore = useContentStore();
const playerStore = usePlayerStore();
const favoritesStore = useFavoritesStore();

const categoryName = computed(
  () => contentStore.getCategoryById(props.location.categoryId)?.shortName ?? props.location.categoryId,
);

const isFavorite = computed(() => favoritesStore.isLocationFavorite(props.location.slug));

const isCurrentLocationPlaying = computed(
  () =>
    playerStore.isPlaying && playerStore.currentTrack?.locationSlug === props.location.slug,
);

function handleQuickPlay(e: MouseEvent): void {
  e.preventDefault();
  e.stopPropagation();

  if (playerStore.currentTrack?.locationSlug === props.location.slug) {
    playerStore.togglePlay();
    return;
  }

  const tracks = contentStore.getTracksForLocation(props.location.slug);
  if (tracks.length > 0) {
    playerStore.playTrack(tracks[0], tracks);
  }
}

function handleToggleFavorite(e: MouseEvent): void {
  e.preventDefault();
  e.stopPropagation();
  favoritesStore.toggleLocationFavorite(props.location.slug);
}
</script>

<template>
  <RouterLink
    :to="`/location/${location.slug}`"
    class="group wow-parchment-card rounded-2xl overflow-hidden flex flex-col hover:-translate-y-1"
  >
    <!-- Artwork Frame -->
    <div class="relative aspect-[16/10] overflow-hidden bg-black">
      <img
        :src="location.artwork"
        :alt="location.name"
        :style="location.artworkFilter ? { filter: location.artworkFilter } : undefined"
        loading="lazy"
        class="w-full h-full object-cover transition-transform duration-700 group-hover:scale-108"
      />
      <div
        class="absolute inset-0 bg-gradient-to-t from-wow-surface-950 via-wow-surface-950/25 to-transparent"
      ></div>

      <!-- Top Row Badges -->
      <div class="absolute top-3 inset-x-3 flex items-center justify-between gap-2">
        <ExpansionBadge :expansion-id="location.expansionId" compact />
        <button
          type="button"
          class="w-8 h-8 rounded-full bg-black/55 backdrop-blur-md border border-wow-border-strong/35 flex items-center justify-center transition-all cursor-pointer"
          :class="
            isFavorite
              ? 'text-rose-500 border-rose-500/60'
              : 'text-wow-text-soft hover:text-wow-text-bright hover:border-wow-accent-light/70'
          "
          :title="isFavorite ? 'Remove location from favorites' : 'Save location to favorites'"
          @click="handleToggleFavorite"
        >
          <Heart class="w-4 h-4" :class="{ 'fill-current': isFavorite }" />
        </button>
      </div>

      <!-- Bottom Quick-Play Overlay -->
      <div class="absolute bottom-3 inset-x-3 flex items-end justify-between gap-2">
        <span
          class="px-2.5 py-0.5 rounded-md text-[10px] font-display uppercase tracking-widest bg-black/65 border border-wow-border/35 text-wow-text backdrop-blur-sm"
        >
          {{ categoryName }}
        </span>

        <button
          type="button"
          class="w-10 h-10 rounded-full wow-gold-button flex items-center justify-center shadow-xl opacity-95 group-hover:scale-105 cursor-pointer"
          :title="isCurrentLocationPlaying ? 'Pause' : `Play ${location.name}`"
          @click="handleQuickPlay"
        >
          <Pause v-if="isCurrentLocationPlaying" class="w-4 h-4 fill-current" />
          <Play v-else class="w-4 h-4 fill-current ml-0.5" />
        </button>
      </div>
    </div>

    <!-- Card Body -->
    <div class="p-4 flex-1 flex flex-col">
      <div class="flex items-start justify-between gap-2">
        <h3
          class="font-display text-base sm:text-lg font-semibold text-wow-text-heading group-hover:text-wow-accent-bright transition-colors leading-snug"
        >
          {{ location.name }}
        </h3>
        <span
          v-if="location.levelRange"
          class="shrink-0 text-[11px] font-mono text-wow-text-dim mt-0.5"
        >
          Lv {{ location.levelRange }}
        </span>
      </div>

      <p class="text-xs text-wow-text-dim mt-0.5">{{ location.region }}</p>

      <p class="mt-2.5 font-lore text-sm text-wow-text-soft/90 line-clamp-2 leading-relaxed flex-1">
        {{ location.summary }}
      </p>

      <div
        class="mt-3.5 pt-3 border-t border-wow-border/20 flex items-center justify-between text-[11px] text-wow-text-dim"
      >
        <span class="inline-flex items-center gap-1.5 text-wow-accent">
          <Music class="w-3.5 h-3.5" />
          <span>
            {{ location.tracks.length }} {{ location.tracks.length === 1 ? 'Track' : 'Tracks' }}
          </span>
        </span>
        <span class="uppercase tracking-wider font-display text-[10px] text-wow-text-dim">
          {{ location.faction }}
        </span>
      </div>
    </div>
  </RouterLink>
</template>
