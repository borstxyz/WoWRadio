<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { Play, Search, Shuffle } from 'lucide-vue-next';
import { useContentStore } from '@/stores/content';
import { usePlayerStore } from '@/stores/player';
import type { CategoryId, ExpansionId } from '@/types';
import LocationCard from '@/components/common/LocationCard.vue';
import LoadingRune from '@/components/common/LoadingRune.vue';
import ErrorBanner from '@/components/common/ErrorBanner.vue';

const props = defineProps<{
  categoryId: CategoryId;
  title: string;
  subtitle: string;
  eyebrow: string;
}>();

const contentStore = useContentStore();
const playerStore = usePlayerStore();

const selectedExpansion = ref<ExpansionId | 'all'>('all');
const localQuery = ref('');

watch(
  () => props.categoryId,
  () => {
    selectedExpansion.value = 'all';
    localQuery.value = '';
  },
);

const expansionPills: { id: ExpansionId | 'all'; label: string }[] = [
  { id: 'all', label: 'All Expansions' },
  { id: 'classic', label: 'WoW Classic' },
  { id: 'tbc', label: 'Burning Crusade' },
  { id: 'wotlk', label: 'Wrath of the Lich King' },
];

const locations = computed(() => {
  const exp = selectedExpansion.value === 'all' ? undefined : selectedExpansion.value;
  let list = contentStore.getLocationsByCategory(props.categoryId, exp);
  if (localQuery.value.trim()) {
    const q = localQuery.value.trim().toLowerCase();
    list = list.filter(
      (l) =>
        l.name.toLowerCase().includes(q) ||
        l.region.toLowerCase().includes(q) ||
        l.summary.toLowerCase().includes(q),
    );
  }
  return list;
});

function playCategoryRadio(shuffled = false): void {
  const exp = selectedExpansion.value === 'all' ? undefined : selectedExpansion.value;
  const matchingTracks = contentStore.tracks.filter(
    (t) => t.categoryId === props.categoryId && (!exp || t.expansionId === exp),
  );
  if (matchingTracks.length === 0) return;

  const queue = shuffled
    ? [...matchingTracks].sort(() => Math.random() - 0.5)
    : matchingTracks;
  playerStore.playTrack(queue[0], queue);
}
</script>

<template>
  <section class="max-w-[1600px] mx-auto px-4 sm:px-6 py-8 sm:py-12 pb-36">
    <!-- Page Header -->
    <div class="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
      <div class="max-w-2xl">
        <p class="font-display text-xs uppercase tracking-[0.26em] text-wow-accent">
          {{ eyebrow }}
        </p>
        <h1 class="mt-2 font-ornate text-3xl sm:text-5xl wow-text-gold font-bold">
          {{ title }}
        </h1>
        <p class="mt-3 font-lore text-lg text-wow-text-soft leading-relaxed">
          {{ subtitle }}
        </p>
      </div>

      <div class="flex flex-wrap items-center gap-3">
        <button
          type="button"
          class="inline-flex items-center gap-2 px-5 py-3 rounded-xl wow-gold-button font-display text-xs uppercase tracking-widest font-bold cursor-pointer"
          @click="playCategoryRadio(false)"
        >
          <Play class="w-4 h-4 fill-current" />
          <span>Play All {{ title }}</span>
        </button>
        <button
          type="button"
          class="inline-flex items-center gap-2 px-4 py-3 rounded-xl wow-stone-button font-display text-xs uppercase tracking-widest cursor-pointer"
          @click="playCategoryRadio(true)"
        >
          <Shuffle class="w-4 h-4 text-wow-accent" />
          <span>Shuffle</span>
        </button>
      </div>
    </div>

    <!-- Filter Bar -->
    <div
      class="wow-panel rounded-2xl p-4 mb-8 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4"
    >
      <div class="flex flex-wrap items-center gap-2">
        <button
          v-for="pill in expansionPills"
          :key="pill.id"
          type="button"
          class="px-3.5 py-2 rounded-xl font-display text-xs uppercase tracking-wider border transition-all cursor-pointer"
          :class="
            selectedExpansion === pill.id
              ? 'wow-gold-button font-bold'
              : 'wow-stone-button'
          "
          @click="selectedExpansion = pill.id"
        >
          {{ pill.label }}
        </button>
      </div>

      <div class="relative w-full md:w-72">
        <Search class="w-4 h-4 text-wow-text-dim absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          v-model="localQuery"
          type="text"
          :placeholder="`Filter ${title.toLowerCase()}...`"
          class="w-full pl-10 pr-4 py-2 rounded-xl bg-black/45 border border-wow-border/30 text-sm text-wow-text-heading placeholder:text-wow-text-dim focus:outline-none focus:border-wow-accent-light/70"
        />
      </div>
    </div>

    <LoadingRune v-if="contentStore.isLoading && !contentStore.isInitialized" />
    <ErrorBanner
      v-else-if="contentStore.error"
      :message="contentStore.error"
      @retry="contentStore.initialize(true)"
    />

    <div
      v-else-if="locations.length === 0"
      class="wow-panel rounded-2xl p-12 text-center"
    >
      <p class="font-display text-base text-wow-text-heading">No matching locations found</p>
      <p class="text-sm text-wow-text-dim mt-1">
        Try clearing your search filter or switching to All Expansions.
      </p>
    </div>

    <div
      v-else
      class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 sm:gap-6"
    >
      <LocationCard v-for="loc in locations" :key="loc.id" :location="loc" />
    </div>
  </section>
</template>
