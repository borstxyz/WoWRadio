<script setup lang="ts">
import { computed } from 'vue';
import type { ExpansionId, Location } from '@/types';
import { useExploreStore } from '@/stores/explore';
import ExpansionBadge from '@/components/common/ExpansionBadge.vue';

const props = defineProps<{
  locations: Location[];
  activeSlug: string;
}>();

const emit = defineEmits<{
  select: [location: Location];
}>();

const exploreStore = useExploreStore();

const filterTabs: { id: ExpansionId | 'all'; label: string }[] = [
  { id: 'all', label: 'All Realms' },
  { id: 'classic', label: 'Classic' },
  { id: 'tbc', label: 'Burning Crusade' },
  { id: 'wotlk', label: 'Wrath of the Lich King' },
];

const visibleLocations = computed(() => {
  if (exploreStore.filterExpansion === 'all') return props.locations;
  return props.locations.filter((l) => l.expansionId === exploreStore.filterExpansion);
});
</script>

<template>
  <div class="wow-panel-glass rounded-2xl p-3.5 sm:p-4">
    <div class="flex flex-wrap items-center justify-between gap-2 mb-3">
      <div class="flex items-center gap-2">
        <span class="w-2 h-2 rounded-full bg-wow-accent-light shadow-[0_0_10px_var(--wow-glow-strong)]"></span>
        <span class="font-display text-xs uppercase tracking-[0.2em] text-wow-accent-light">
          Journey Across Azeroth
        </span>
      </div>

      <div class="flex flex-wrap items-center gap-1.5">
        <button
          v-for="tab in filterTabs"
          :key="tab.id"
          type="button"
          class="px-2.5 py-1 rounded-lg font-display text-[10px] sm:text-[11px] uppercase tracking-wider border transition-all cursor-pointer"
          :class="
            exploreStore.filterExpansion === tab.id
              ? 'border-wow-accent-light/75 bg-wow-accent/25 text-wow-text-bright'
              : 'border-wow-border/25 bg-black/35 text-wow-text-muted hover:text-wow-text-heading hover:border-wow-border/50'
          "
          @click="exploreStore.setExpansionFilter(tab.id)"
        >
          {{ tab.label }}
        </button>
      </div>
    </div>

    <!-- Horizontal Scrollable Realm Cards -->
    <div class="flex gap-3 overflow-x-auto pb-1.5 snap-x">
      <button
        v-for="loc in visibleLocations"
        :key="loc.slug"
        type="button"
        class="snap-start relative shrink-0 w-44 sm:w-52 aspect-[16/9] rounded-xl overflow-hidden border-2 text-left transition-all duration-300 group cursor-pointer"
        :class="
          loc.slug === activeSlug
            ? 'border-wow-accent-light shadow-[0_0_24px_var(--wow-glow)] scale-[1.01]'
            : 'border-wow-border/30 hover:border-wow-accent/75 opacity-80 hover:opacity-100'
        "
        @click="emit('select', loc)"
      >
        <img
          :src="loc.thumbnail"
          :alt="loc.name"
          :style="loc.artworkFilter ? { filter: loc.artworkFilter } : undefined"
          class="w-full h-full object-cover group-hover:scale-108 transition-transform duration-700"
        />
        <div
          class="absolute inset-0 bg-gradient-to-t from-black/90 via-black/35 to-transparent"
        ></div>

        <div class="absolute top-2 left-2">
          <ExpansionBadge :expansion-id="loc.expansionId" compact />
        </div>

        <div class="absolute bottom-2 inset-x-2.5">
          <p class="font-display text-xs sm:text-sm font-semibold text-wow-text-bright truncate drop-shadow">
            {{ loc.name }}
          </p>
          <p class="text-[10px] text-wow-text-soft truncate">
            {{ loc.tracks.length }} {{ loc.tracks.length === 1 ? 'track' : 'tracks' }} • {{ loc.region }}
          </p>
        </div>
      </button>
    </div>
  </div>
</template>
