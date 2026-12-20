<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue';
import { useRoute, useRouter, RouterLink } from 'vue-router';
import { ArrowLeft, Check, Compass, Heart, Pause, Play, Share2, Shuffle, Sparkles } from 'lucide-vue-next';
import { useContentStore } from '@/stores/content';
import { usePlayerStore } from '@/stores/player';
import { useFavoritesStore } from '@/stores/favorites';
import { useExploreStore } from '@/stores/explore';
import type { CategoryId } from '@/types';
import { buildShortShareUrl, copyShareUrl } from '@/utils/share';
import ParticleCanvas from '@/components/explore/ParticleCanvas.vue';
import ExpansionBadge from '@/components/common/ExpansionBadge.vue';
import CategoryTabs from '@/components/common/CategoryTabs.vue';
import TrackListItem from '@/components/common/TrackListItem.vue';
import LocationCard from '@/components/common/LocationCard.vue';
import LoadingRune from '@/components/common/LoadingRune.vue';

const route = useRoute();
const router = useRouter();
const contentStore = useContentStore();
const playerStore = usePlayerStore();
const favoritesStore = useFavoritesStore();
const exploreStore = useExploreStore();

const selectedCategory = ref<CategoryId | 'all'>('all');

const slug = computed(() => String(route.params.slug ?? ''));
const location = computed(() => contentStore.getLocationBySlug(slug.value));
const expansion = computed(() =>
  location.value ? contentStore.getExpansionById(location.value.expansionId) : null,
);

watch(slug, () => {
  selectedCategory.value = 'all';
});

const allTracks = computed(() =>
  location.value ? contentStore.getTracksForLocation(location.value.slug) : [],
);

const availableCategories = computed(() => {
  const ids = new Set(allTracks.value.map((t) => t.categoryId));
  return contentStore.categories.filter((c) => ids.has(c.id));
});

const filteredTracks = computed(() => {
  if (selectedCategory.value === 'all') return allTracks.value;
  return allTracks.value.filter((t) => t.categoryId === selectedCategory.value);
});

const categoryCounts = computed<Partial<Record<CategoryId | 'all', number>>>(() => {
  const counts: Partial<Record<CategoryId | 'all', number>> = {
    all: allTracks.value.length,
  };
  for (const cat of availableCategories.value) {
    counts[cat.id] = allTracks.value.filter((t) => t.categoryId === cat.id).length;
  }
  return counts;
});

const relatedLocations = computed(() => {
  if (!location.value) return [];
  return contentStore
    .getLocationsByExpansion(location.value.expansionId)
    .filter((l) => l.slug !== location.value?.slug)
    .slice(0, 4);
});

const isPlayingHere = computed(
  () =>
    !!location.value &&
    playerStore.isPlaying &&
    playerStore.currentTrack?.locationSlug === location.value.slug,
);

const isFavorite = computed(() =>
  location.value ? favoritesStore.isLocationFavorite(location.value.slug) : false,
);

const shareCopied = ref(false);
let shareTimer: number | null = null;

async function handleShareLocation(): Promise<void> {
  if (!location.value) return;
  const activeHere =
    playerStore.currentTrack?.locationSlug === location.value.slug
      ? playerStore.currentTrack
      : null;
  const target = activeHere ?? allTracks.value[0];
  if (!target) return;
  const startAt = activeHere ? playerStore.currentTime : undefined;
  const ok = await copyShareUrl(buildShortShareUrl(target.id, startAt));
  if (!ok) return;
  shareCopied.value = true;
  if (shareTimer !== null) window.clearTimeout(shareTimer);
  shareTimer = window.setTimeout(() => {
    shareCopied.value = false;
  }, 2000);
}

onBeforeUnmount(() => {
  if (shareTimer !== null) window.clearTimeout(shareTimer);
});

function handlePlayAll(shuffled = false): void {
  const list = filteredTracks.value.length ? filteredTracks.value : allTracks.value;
  if (list.length === 0) return;

  if (!shuffled && playerStore.currentTrack?.locationSlug === location.value?.slug) {
    playerStore.togglePlay();
    return;
  }

  const queue = shuffled ? [...list].sort(() => Math.random() - 0.5) : list;
  playerStore.playTrack(queue[0], queue);
}

function openInExploreMode(): void {
  if (!location.value) return;
  exploreStore.selectLocation(location.value.slug);
  router.push('/');
}
</script>

<template>
  <section class="pb-36">
    <LoadingRune v-if="contentStore.isLoading && !contentStore.isInitialized" />

    <div v-else-if="!location" class="max-w-xl mx-auto px-4 py-20 text-center">
      <h1 class="font-ornate text-2xl text-wow-text-heading">Location Not Found</h1>
      <p class="mt-2 text-sm text-wow-text-muted">
        This corner of Azeroth could not be found in the current archives.
      </p>
      <RouterLink
        to="/zones"
        class="mt-6 inline-flex items-center gap-2.5 px-5 py-2.5 rounded-md wow-hero-button font-sans text-sm font-bold tracking-wide"
      >
        <ArrowLeft class="w-4 h-4" />
        Browse Zones
      </RouterLink>
    </div>

    <template v-else>
      <!-- Hero Landscape Banner -->
      <div class="relative overflow-hidden border-b border-wow-border-strong/50">
        <img
          :src="location.artwork"
          :alt="location.name"
          decoding="async"
          fetchpriority="high"
          class="absolute inset-0 w-full h-full object-cover animate-ken-burns opacity-75"
        />
        <div
          class="absolute inset-0"
          :style="{
            background: `
              radial-gradient(ellipse at 50% 25%, ${location.theme.glow}, transparent 68%),
              linear-gradient(180deg, rgba(12,10,8,0.45) 0%, ${location.theme.vignette} 80%, var(--wow-bg) 100%)
            `,
          }"
        ></div>
        <ParticleCanvas
          v-if="exploreStore.particlesEnabled"
          :preset="location.particlePreset"
          :id="`loc-hero-${location.slug}`"
        />

        <div class="relative z-10 max-w-[1600px] mx-auto px-4 sm:px-6 py-12 sm:py-18">
          <div class="flex flex-wrap items-center gap-2.5 mb-3">
            <ExpansionBadge :expansion-id="location.expansionId" />
            <span
              class="px-2.5 py-0.5 rounded-full text-[11px] font-display uppercase tracking-wider bg-black/50 border border-wow-border/35 text-wow-text"
            >
              {{ location.region }}
            </span>
            <span
              class="px-2.5 py-0.5 rounded-full text-[11px] font-display uppercase tracking-wider bg-black/50 border border-white/10 text-wow-text-soft"
            >
              {{ location.faction }}
            </span>
            <span
              v-if="location.levelRange"
              class="px-2.5 py-0.5 rounded-full text-[11px] font-mono bg-black/50 border border-white/10 text-wow-text-soft"
            >
              Lv {{ location.levelRange }}
            </span>
          </div>

          <h1
            class="font-ornate text-4xl sm:text-5xl lg:text-6xl font-bold text-wow-text-bright drop-shadow-[0_6px_28px_rgba(0,0,0,0.85)]"
          >
            {{ location.name }}
          </h1>

          <blockquote
            class="mt-4 font-lore italic text-lg sm:text-xl text-wow-text-heading border-l-2 border-wow-accent-mid/80 pl-4 max-w-2xl"
          >
            "{{ location.loreQuote }}"
          </blockquote>

          <p class="mt-3 text-sm sm:text-base text-wow-text-soft max-w-2xl leading-relaxed">
            {{ location.atmosphereDescription }}
          </p>

          <!-- Action Buttons -->
          <div class="mt-7 flex flex-wrap items-center gap-3">
            <button
              type="button"
              class="inline-flex items-center gap-3 px-5 py-3 rounded-md wow-hero-button font-sans text-sm font-bold tracking-wide cursor-pointer"
              @click="handlePlayAll(false)"
            >
              <Pause v-if="isPlayingHere" class="w-4 h-4 fill-current shrink-0" />
              <Play v-else class="w-4 h-4 fill-current ml-0.5 shrink-0" />
              <span>{{ isPlayingHere ? 'Pause' : `Play ${location.name}` }}</span>
            </button>

            <button
              type="button"
              class="inline-flex items-center gap-2 px-4 py-3.5 rounded-2xl wow-stone-button font-display text-xs uppercase tracking-wider cursor-pointer"
              @click="handlePlayAll(true)"
            >
              <Shuffle class="w-4 h-4 text-wow-accent" />
              <span>Shuffle</span>
            </button>

            <button
              type="button"
              class="inline-flex items-center gap-2 px-4 py-3.5 rounded-2xl wow-stone-button font-display text-xs uppercase tracking-wider cursor-pointer"
              :class="isFavorite ? 'border-rose-500/70 text-rose-200' : ''"
              @click="favoritesStore.toggleLocationFavorite(location.slug)"
            >
              <Heart class="w-4 h-4" :class="{ 'fill-current text-rose-500': isFavorite }" />
              <span>{{ isFavorite ? 'Favorited' : 'Save Location' }}</span>
            </button>

            <button
              type="button"
              class="inline-flex items-center gap-2 px-4 py-3.5 rounded-2xl font-display text-xs uppercase tracking-wider border transition-all cursor-pointer"
              :class="
                shareCopied
                  ? 'border-emerald-500/70 bg-emerald-500/20 text-emerald-200'
                  : 'wow-stone-button text-wow-accent-light hover:text-wow-accent-bright'
              "
              :title="shareCopied ? 'Short share link copied!' : 'Copy short share link for this zone'"
              @click="handleShareLocation"
            >
              <Check v-if="shareCopied" class="w-4 h-4" />
              <Share2 v-else class="w-4 h-4 text-wow-accent" />
              <span>{{ shareCopied ? 'Link Copied!' : 'Share' }}</span>
            </button>

            <button
              type="button"
              class="inline-flex items-center gap-2 px-4 py-3.5 rounded-2xl wow-stone-button font-display text-xs uppercase tracking-wider cursor-pointer"
              @click="openInExploreMode"
            >
              <Compass class="w-4 h-4 text-wow-accent-light" />
              <span>Open in Explore Mode</span>
            </button>
          </div>
        </div>
      </div>

      <!-- Tracks & Category Explorer -->
      <div class="max-w-[1600px] mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-12">
        <div class="wow-classic-frame rounded-lg p-5 sm:p-7">
          <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
            <div>
              <div class="flex items-center gap-2 text-wow-accent-light">
                <Sparkles class="w-4 h-4" />
                <h2 class="font-display text-lg sm:text-xl tracking-wide">
                  Music & Ambient Soundscapes
                </h2>
              </div>
              <p class="text-xs text-wow-text-dim mt-1">
                {{ expansion?.name }} → {{ location.name }}
              </p>
            </div>

            <CategoryTabs
              v-if="availableCategories.length > 1"
              v-model="selectedCategory"
              :categories="availableCategories"
              show-all-option
              :counts="categoryCounts"
            />
          </div>

          <div class="space-y-2.5">
            <TrackListItem
              v-for="track in filteredTracks"
              :key="track.id"
              :track="track"
              :queue="filteredTracks"
            />
          </div>
        </div>

        <!-- More from this Expansion -->
        <div v-if="relatedLocations.length > 0">
          <div class="flex items-center justify-between gap-4 mb-5">
            <h2 class="font-display text-xl text-wow-text-heading tracking-wide">
              More in {{ expansion?.name }}
            </h2>
            <RouterLink
              v-if="expansion"
              :to="`/expansions/${expansion.slug}`"
              class="text-xs font-display uppercase tracking-wider text-wow-accent hover:text-wow-accent-light"
            >
              View All →
            </RouterLink>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <LocationCard v-for="rel in relatedLocations" :key="rel.id" :location="rel" />
          </div>
        </div>
      </div>
    </template>
  </section>
</template>
