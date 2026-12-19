<script setup lang="ts">
import { computed } from 'vue';
import type { ExpansionId, Location } from '@/types';
import { useExploreStore } from '@/stores/explore';
import { toThumbUrl } from '@/utils/format';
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
  <div class="wow-panel rounded-lg p-3 sm:p-3.5">
    <div class="flex flex-wrap items-center justify-between gap-2 mb-2.5">
      <div class="flex items-center gap-2">
        <span class="w-2 h-2 rotate-45 bg-wow-accent-mid shadow-[0_0_8px_var(--wow-glow-strong)]"></span>
        <span class="font-display text-xs uppercase tracking-[0.18em] text-wow-accent-light">
          Journey Across Azeroth
        </span>
      </div>

      <div class="flex flex-wrap items-center gap-1.5">
        <button
          v-for="tab in filterTabs"
          :key="tab.id"
          type="button"
          class="px-2.5 py-1 rounded text-[10px] sm:text-[11px] font-display uppercase tracking-wider border transition-colors cursor-pointer"
          :class="
            exploreStore.filterExpansion === tab.id
              ? 'border-wow-accent-mid bg-wow-accent/20 text-wow-accent-bright font-semibold'
              : 'border-wow-border/35 bg-black/40 text-wow-text-muted hover:text-wow-text-heading hover:border-wow-border'
          "
          @click="exploreStore.setExpansionFilter(tab.id)"
        >
          {{ tab.label }}
        </button>
      </div>
    </div>

    <!-- Horizontal Scrollable Realm Cards using lightweight 480x270 thumbnails -->
    <div class="flex gap-2.5 overflow-x-auto pb-1.5 snap-x">
      <button
        v-for="loc in visibleLocations"
        :key="loc.slug"
        type="button"
        class="snap-start relative shrink-0 w-42 sm:w-48 aspect-[16/9] rounded-md overflow-hidden border text-left transition-all duration-150 group cursor-pointer bg-black"
        :class="
          loc.slug === activeSlug
            ? 'border-wow-accent-mid ring-1 ring-wow-accent-mid/70 shadow-[0_0_16px_var(--wow-glow)]'
            : 'border-wow-border/45 hover:border-wow-accent-light opacity-85 hover:opacity-100'
        "
        @click="emit('select', loc)"
      >
        <img
          :src="toThumbUrl(loc.thumbnail)"
          :alt="loc.name"
          loading="lazy"
          decoding="async"
          class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
        <div
          class="absolute inset-0 bg-gradient-to-t from-black/92 via-black/30 to-transparent"
        ></div>

        <div class="absolute top-1.5 left-1.5">
          <ExpansionBadge :expansion-id="loc.expansionId" compact />
        </div>

        <div class="absolute bottom-1.5 inset-x-2">
          <p class="font-display text-xs font-semibold text-wow-text-bright truncate drop-shadow">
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
