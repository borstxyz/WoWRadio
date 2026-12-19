<script setup lang="ts">
import { computed, watch } from 'vue';
import { RouterLink } from 'vue-router';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Compass,
  Eye,
  EyeOff,
  Heart,
  Music,
  Pause,
  Play,
  Sparkles,
  Youtube,
} from 'lucide-vue-next';
import { useContentStore } from '@/stores/content';
import { useExploreStore } from '@/stores/explore';
import { usePlayerStore } from '@/stores/player';
import { useFavoritesStore } from '@/stores/favorites';
import type { Location } from '@/types';
import ExploreStage from '@/components/explore/ExploreStage.vue';
import ZoneCarousel from '@/components/explore/ZoneCarousel.vue';
import ExpansionBadge from '@/components/common/ExpansionBadge.vue';
import TrackListItem from '@/components/common/TrackListItem.vue';
import LoadingRune from '@/components/common/LoadingRune.vue';
import ErrorBanner from '@/components/common/ErrorBanner.vue';

const contentStore = useContentStore();
const exploreStore = useExploreStore();
const playerStore = usePlayerStore();
const favoritesStore = useFavoritesStore();

const exploreLocations = computed(() =>
  contentStore.featuredLocations.length > 0
    ? contentStore.featuredLocations
    : contentStore.locations,
);

const activeLocation = computed<Location | null>(() => {
  return (
    contentStore.getLocationBySlug(exploreStore.activeLocationSlug) ??
    exploreLocations.value[0] ??
    null
  );
});

const activeExpansion = computed(() =>
  activeLocation.value ? contentStore.getExpansionById(activeLocation.value.expansionId) : null,
);

const activeCategory = computed(() =>
  activeLocation.value ? contentStore.getCategoryById(activeLocation.value.categoryId) : null,
);

const activeLocationTracks = computed(() =>
  activeLocation.value ? contentStore.getTracksForLocation(activeLocation.value.slug) : [],
);

const isCurrentLocationPlaying = computed(
  () =>
    !!activeLocation.value &&
    playerStore.isPlaying &&
    playerStore.currentTrack?.locationSlug === activeLocation.value.slug,
);

const isFavoriteLocation = computed(() =>
  activeLocation.value ? favoritesStore.isLocationFavorite(activeLocation.value.slug) : false,
);

// Keep explore selection valid when content loads
watch(
  exploreLocations,
  (list) => {
    if (list.length > 0 && !contentStore.getLocationBySlug(exploreStore.activeLocationSlug)) {
      exploreStore.selectLocation(list[0].slug);
    }
  },
  { immediate: true },
);

function handleSelectLocation(loc: Location): void {
  exploreStore.selectLocation(loc.slug);
}

function stepLocation(delta: number): void {
  const list =
    exploreStore.filterExpansion === 'all'
      ? exploreLocations.value
      : exploreLocations.value.filter((l) => l.expansionId === exploreStore.filterExpansion);
  if (list.length === 0) return;
  const idx = list.findIndex((l) => l.slug === activeLocation.value?.slug);
  const nextIdx = (idx + delta + list.length) % list.length;
  exploreStore.selectLocation(list[nextIdx].slug);
}

function handleHeroPlay(): void {
  if (!activeLocation.value) return;

  if (playerStore.currentTrack?.locationSlug === activeLocation.value.slug) {
    playerStore.togglePlay();
    return;
  }

  const tracks = activeLocationTracks.value;
  if (tracks.length > 0) {
    playerStore.playTrack(tracks[0], tracks);
  }
}

function syncToNowPlaying(): void {
  if (playerStore.currentTrack) {
    exploreStore.selectLocation(playerStore.currentTrack.locationSlug);
  }
}
</script>

<template>
  <section class="relative min-h-[calc(100vh-4rem)] flex flex-col justify-between pb-32 md:pb-28">
    <!-- Fullscreen Atmospheric Azeroth Backdrop + Dynamic Particles -->
    <ExploreStage :location="activeLocation" particle-id="explore-home" />

    <!-- Loading / Error Fallbacks -->
    <div v-if="contentStore.isLoading && !contentStore.isInitialized" class="relative z-10 my-auto">
      <LoadingRune />
    </div>

    <div v-else-if="contentStore.error" class="relative z-10 my-auto px-4">
      <ErrorBanner :message="contentStore.error" @retry="contentStore.initialize(true)" />
    </div>

    <!-- Immersive Explore Mode Foreground -->
    <div
      v-else-if="activeLocation"
      class="relative z-10 flex-1 flex flex-col justify-between max-w-[1600px] w-full mx-auto px-4 sm:px-6 pt-5 sm:pt-8 gap-6"
    >
      <!-- Top Utility Strip: Atmosphere Status + FX & Scenic Toggles -->
      <div class="flex flex-wrap items-center justify-between gap-2.5">
        <div
          class="inline-flex items-center gap-2 px-3 py-1.5 rounded-md wow-panel text-xs"
        >
          <Sparkles class="w-3.5 h-3.5 text-wow-accent" />
          <span class="font-display uppercase tracking-[0.16em] text-wow-accent-light">
            Explore Mode
          </span>
          <span class="text-wow-text-faint">|</span>
          <span class="text-wow-text-soft">{{ activeLocation.region }}</span>
        </div>

        <div class="flex items-center gap-2">
          <button
            v-if="
              playerStore.currentTrack &&
              playerStore.currentTrack.locationSlug !== activeLocation.slug
            "
            type="button"
            class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md wow-stone-button text-xs text-wow-accent-light cursor-pointer"
            @click="syncToNowPlaying"
          >
            <Music class="w-3.5 h-3.5" />
            <span class="hidden sm:inline">Jump to Playing:</span>
            <span class="font-semibold">{{ playerStore.currentTrack.locationName }}</span>
          </button>

          <button
            type="button"
            class="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md wow-stone-button text-xs cursor-pointer"
            :class="exploreStore.particlesEnabled ? 'text-wow-accent-light' : 'text-wow-text-dim'"
            :title="exploreStore.particlesEnabled ? 'Disable ambient particles for max FPS' : 'Enable ambient particles'"
            @click="exploreStore.toggleParticles()"
          >
            <Sparkles class="w-3.5 h-3.5" />
            <span class="hidden sm:inline">
              {{ exploreStore.particlesEnabled ? 'FX On' : 'FX Off' }}
            </span>
          </button>

          <button
            type="button"
            class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md wow-stone-button text-xs text-wow-text-soft hover:text-wow-text-bright cursor-pointer"
            :title="exploreStore.zenMode ? 'Show interface overlays' : 'Hide overlays for pure landscape immersion'"
            @click="exploreStore.toggleZenMode()"
          >
            <EyeOff v-if="!exploreStore.zenMode" class="w-3.5 h-3.5 text-wow-accent" />
            <Eye v-else class="w-3.5 h-3.5 text-wow-accent-light" />
            <span class="hidden sm:inline">
              {{ exploreStore.zenMode ? 'Show HUD' : 'Scenic View' }}
            </span>
          </button>
        </div>
      </div>

      <!-- Centerpiece Stage: Location Hero + Active Zone Ambience Tracks -->
      <Transition name="page-fade" mode="out-in">
        <div
          v-if="!exploreStore.zenMode"
          :key="activeLocation.slug"
          class="grid grid-cols-1 lg:grid-cols-12 items-end gap-6 lg:gap-8 my-auto py-2"
        >
          <!-- Left Column: Location Identity, Lore & Prominent Play CTA -->
          <div class="lg:col-span-7 space-y-5">
            <div class="flex flex-wrap items-center gap-2.5">
              <ExpansionBadge :expansion-id="activeLocation.expansionId" />
              <span
                v-if="activeCategory"
                class="px-2 py-0.5 rounded text-[11px] font-display uppercase tracking-wider border border-wow-border/50 bg-black/75 text-wow-text"
              >
                {{ activeCategory.name }}
              </span>
              <span
                v-if="activeLocation.levelRange"
                class="px-2.5 py-0.5 rounded-full text-[11px] font-mono border border-white/10 bg-black/45 text-wow-text-muted"
              >
                Levels {{ activeLocation.levelRange }}
              </span>
            </div>

            <div>
              <p
                v-if="activeExpansion"
                class="font-display text-xs sm:text-sm uppercase tracking-[0.26em] text-wow-accent-mid drop-shadow"
              >
                {{ activeExpansion.name }}
              </p>
              <h1
                class="mt-1.5 font-ornate text-4xl sm:text-5xl lg:text-6xl font-bold tracking-wide text-wow-text-bright drop-shadow-[0_6px_28px_rgba(0,0,0,0.85)] leading-[1.08]"
              >
                {{ activeLocation.name }}
              </h1>
            </div>

            <blockquote
              class="font-lore italic text-lg sm:text-xl text-wow-text-heading/95 border-l-2 border-wow-accent-mid/80 pl-4 max-w-2xl drop-shadow-[0_2px_10px_rgba(0,0,0,0.9)]"
            >
              "{{ activeLocation.loreQuote }}"
            </blockquote>

            <p class="text-sm sm:text-base text-wow-text-soft max-w-2xl leading-relaxed drop-shadow">
              {{ activeLocation.atmosphereDescription }}
            </p>

            <!-- Primary Action Controls -->
            <div class="flex flex-wrap items-center gap-2.5 pt-1">
              <button
                type="button"
                class="inline-flex items-center gap-2.5 px-6 py-3 rounded-md wow-gold-button font-display text-sm uppercase tracking-[0.14em] font-bold cursor-pointer"
                @click="handleHeroPlay"
              >
                <Pause v-if="isCurrentLocationPlaying" class="w-4 h-4 fill-current" />
                <Play v-else class="w-4 h-4 fill-current ml-0.5" />
                <span>
                  {{ isCurrentLocationPlaying ? 'Pause Ambience' : `Listen to ${activeLocation.name}` }}
                </span>
              </button>

              <button
                type="button"
                class="inline-flex items-center gap-2 px-3.5 py-3 rounded-md wow-stone-button text-xs font-display uppercase tracking-wider cursor-pointer"
                :class="playerStore.showYouTubePanel ? 'border-wow-accent-mid text-wow-accent-bright' : ''"
                @click="playerStore.toggleYouTubePanel()"
              >
                <Youtube class="w-4 h-4 text-wow-accent" />
                <span>Video</span>
              </button>

              <button
                type="button"
                class="inline-flex items-center gap-2 px-3.5 py-3 rounded-md wow-stone-button text-xs font-display uppercase tracking-wider cursor-pointer"
                :class="isFavoriteLocation ? 'border-rose-500/70 text-rose-200' : ''"
                @click="favoritesStore.toggleLocationFavorite(activeLocation.slug)"
              >
                <Heart class="w-4 h-4" :class="{ 'fill-current text-rose-500': isFavoriteLocation }" />
                <span>{{ isFavoriteLocation ? 'Saved' : 'Favorite' }}</span>
              </button>

              <RouterLink
                :to="`/location/${activeLocation.slug}`"
                class="inline-flex items-center gap-2 px-3.5 py-3 rounded-md wow-stone-button text-xs font-display uppercase tracking-wider"
              >
                <Compass class="w-4 h-4 text-wow-accent" />
                <span>Details</span>
                <ArrowRight class="w-3.5 h-3.5" />
              </RouterLink>

              <!-- Prev / Next Zone Stepper -->
              <div class="inline-flex items-center gap-1.5 ml-auto sm:ml-1">
                <button
                  type="button"
                  class="p-2.5 rounded-md wow-stone-button text-wow-accent-light cursor-pointer"
                  title="Previous featured realm"
                  @click="stepLocation(-1)"
                >
                  <ChevronLeft class="w-4 h-4" />
                </button>
                <button
                  type="button"
                  class="p-2.5 rounded-md wow-stone-button text-wow-accent-light cursor-pointer"
                  title="Next featured realm"
                  @click="stepLocation(1)"
                >
                  <ChevronRight class="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          <!-- Right Column: Curated Soundscapes (Quest Log Panel) -->
          <div class="lg:col-span-5">
            <div class="wow-classic-frame rounded-lg p-4">
              <div class="flex items-center justify-between gap-2 pb-3 mb-3 border-b border-wow-border/35">
                <div>
                  <h2 class="font-display text-sm uppercase tracking-[0.16em] text-wow-accent-mid">
                    Zone Soundscapes
                  </h2>
                  <p class="text-xs text-wow-text-muted mt-0.5">
                    Select any track to begin ambient playback
                  </p>
                </div>
                <span
                  class="px-2 py-0.5 rounded bg-black/55 border border-wow-border/45 text-[11px] font-mono text-wow-accent-light"
                >
                  {{ activeLocationTracks.length }}
                  {{ activeLocationTracks.length === 1 ? 'Track' : 'Tracks' }}
                </span>
              </div>

              <div class="space-y-1.5 max-h-[280px] overflow-y-auto pr-1">
                <TrackListItem
                  v-for="track in activeLocationTracks"
                  :key="track.id"
                  :track="track"
                  :queue="activeLocationTracks"
                />
              </div>
            </div>
          </div>
        </div>

        <!-- Scenic / Zen Mode Minimal Overlay -->
        <div v-else key="zen-overlay" class="my-auto flex flex-col items-center text-center py-12">
          <img
            src="/branding/wowradio-mark.png"
            alt="WoWRadio"
            class="w-20 h-20 sm:w-24 sm:h-24 mb-5 object-contain opacity-95 drop-shadow-[0_8px_28px_rgba(0,0,0,0.9)]"
          />
          <p class="font-display text-xs uppercase tracking-[0.3em] text-wow-accent-light/90">
            {{ activeExpansion?.name }}
          </p>
          <h1
            class="mt-2 font-ornate text-4xl sm:text-6xl text-wow-text-bright drop-shadow-[0_6px_30px_rgba(0,0,0,0.9)]"
          >
            {{ activeLocation.name }}
          </h1>
          <button
            type="button"
            class="mt-6 w-16 h-16 rounded-full wow-gold-button flex items-center justify-center cursor-pointer"
            @click="handleHeroPlay"
          >
            <Pause v-if="isCurrentLocationPlaying" class="w-7 h-7 fill-current" />
            <Play v-else class="w-7 h-7 fill-current ml-1" />
          </button>
        </div>
      </Transition>

      <!-- Bottom Docked Interactive Azeroth Zone Switcher -->
      <div v-if="!exploreStore.zenMode">
        <ZoneCarousel
          :locations="exploreLocations"
          :active-slug="activeLocation.slug"
          @select="handleSelectLocation"
        />
      </div>
    </div>
  </section>
</template>
