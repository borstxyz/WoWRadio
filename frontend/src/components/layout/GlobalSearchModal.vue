<script setup lang="ts">
import { ref, watch, nextTick } from 'vue';
import { useRouter } from 'vue-router';
import { useDebounceFn } from '@vueuse/core';
import { MapPin, Music, Play, Search, X } from 'lucide-vue-next';
import { apiClient } from '@/api/client';
import { usePlayerStore } from '@/stores/player';
import { toThumbUrl } from '@/utils/format';
import type { EnrichedTrack, SearchResults } from '@/types';
import ExpansionBadge from '@/components/common/ExpansionBadge.vue';

const props = defineProps<{
  open: boolean;
}>();

const emit = defineEmits<{
  close: [];
}>();

const router = useRouter();
const playerStore = usePlayerStore();
const inputRef = ref<HTMLInputElement | null>(null);
const query = ref('');
const isSearching = ref(false);
const results = ref<SearchResults>({ query: '', locations: [], tracks: [] });

const runSearch = useDebounceFn(async (q: string) => {
  if (!q.trim()) {
    results.value = { query: '', locations: [], tracks: [] };
    isSearching.value = false;
    return;
  }
  isSearching.value = true;
  try {
    results.value = await apiClient.search(q);
  } catch {
    results.value = { query: q, locations: [], tracks: [] };
  } finally {
    isSearching.value = false;
  }
}, 220);

watch(query, (val) => {
  runSearch(val);
});

watch(
  () => props.open,
  async (isOpen) => {
    if (isOpen) {
      await nextTick();
      inputRef.value?.focus();
    } else {
      query.value = '';
      results.value = { query: '', locations: [], tracks: [] };
    }
  },
);

function goToLocation(slug: string): void {
  emit('close');
  router.push(`/location/${slug}`);
}

function playSearchedTrack(track: EnrichedTrack): void {
  playerStore.playTrack(track, results.value.tracks);
  emit('close');
}
</script>

<template>
  <Teleport to="body">
    <Transition name="page-fade">
      <div
        v-if="open"
        class="fixed inset-0 z-[70] bg-black/80 flex items-start justify-center pt-16 sm:pt-24 px-4"
        @click.self="emit('close')"
      >
        <div class="wow-classic-frame rounded-lg w-full max-w-2xl overflow-hidden shadow-2xl">
          <!-- Search Header -->
          <div class="flex items-center gap-3 px-4 py-3.5 border-b border-wow-border/30">
            <Search class="w-5 h-5 text-wow-accent shrink-0" />
            <input
              ref="inputRef"
              v-model="query"
              type="text"
              placeholder="Search Elwynn Forest, Zangarmarsh, Grizzly Hills, Karazhan, Ulduar..."
              class="w-full bg-transparent text-sm sm:text-base text-wow-text-heading placeholder:text-wow-text-dim focus:outline-none"
              @keydown.esc="emit('close')"
            />
            <button
              type="button"
              class="p-1.5 rounded-lg text-wow-text-dim hover:text-wow-text-bright hover:bg-white/5 cursor-pointer"
              @click="emit('close')"
            >
              <X class="w-4 h-4" />
            </button>
          </div>

          <!-- Results -->
          <div class="max-h-[65vh] overflow-y-auto p-4 space-y-5">
            <div v-if="!query.trim()" class="py-7 text-center">
              <img
                src="/branding/wowradio-mark.png"
                alt="WoWRadio"
                class="w-16 h-16 sm:w-20 sm:h-20 mx-auto mb-3.5 object-contain drop-shadow-[0_6px_20px_rgba(0,0,0,0.8)]"
              />
              <p class="font-display text-sm text-wow-accent tracking-wide">
                Explore the Archives of Classic, TBC & Wrath of the Lich King
              </p>
              <p class="text-xs text-wow-text-dim mt-1.5">
                Type a zone, capital city, dungeon, raid, or mood (e.g. "rain", "nyckelharpa", "tavern").
              </p>
            </div>

            <div v-else-if="isSearching" class="py-8 text-center text-xs text-wow-text-muted">
              Searching Azeroth...
            </div>

            <div
              v-else-if="results.locations.length === 0 && results.tracks.length === 0"
              class="py-8 text-center"
            >
              <p class="font-display text-sm text-wow-text">No matches found for "{{ query }}"</p>
              <p class="text-xs text-wow-text-dim mt-1">
                Try searching for Elwynn, Duskwood, Nagrand, Dalaran, or Molten Core.
              </p>
            </div>

            <template v-else>
              <!-- Matching Locations -->
              <div v-if="results.locations.length > 0">
                <h4
                  class="font-display text-[11px] uppercase tracking-widest text-wow-accent mb-2.5 flex items-center gap-1.5"
                >
                  <MapPin class="w-3.5 h-3.5" />
                  Locations ({{ results.locations.length }})
                </h4>
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <button
                    v-for="loc in results.locations.slice(0, 6)"
                    :key="loc.id"
                    type="button"
                    class="flex items-center gap-3 p-2.5 rounded-xl bg-black/35 hover:bg-wow-accent/15 border border-wow-border/20 hover:border-wow-accent-mid/50 text-left transition-all cursor-pointer"
                    @click="goToLocation(loc.slug)"
                  >
                    <img
                      :src="toThumbUrl(loc.thumbnail)"
                      :alt="loc.name"
                      loading="lazy"
                      decoding="async"
                      class="w-11 h-11 rounded-md object-cover border border-wow-border/45 shrink-0"
                    />
                    <div class="min-w-0">
                      <p class="font-display text-sm text-wow-text-heading truncate">{{ loc.name }}</p>
                      <div class="mt-0.5 flex items-center gap-1.5">
                        <ExpansionBadge :expansion-id="loc.expansionId" compact />
                      </div>
                    </div>
                  </button>
                </div>
              </div>

              <!-- Matching Tracks -->
              <div v-if="results.tracks.length > 0">
                <h4
                  class="font-display text-[11px] uppercase tracking-widest text-wow-accent mb-2.5 flex items-center gap-1.5"
                >
                  <Music class="w-3.5 h-3.5" />
                  Tracks ({{ results.tracks.length }})
                </h4>
                <div class="space-y-1.5">
                  <button
                    v-for="track in results.tracks.slice(0, 8)"
                    :key="track.id"
                    type="button"
                    class="w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl bg-black/30 hover:bg-wow-accent/15 border border-wow-border/15 hover:border-wow-accent-mid/45 text-left transition-all cursor-pointer"
                    @click="playSearchedTrack(track)"
                  >
                    <div class="flex items-center gap-3 min-w-0">
                      <span
                        class="w-7 h-7 rounded-full bg-wow-accent/20 border border-wow-accent-mid/50 flex items-center justify-center text-wow-accent-light shrink-0"
                      >
                        <Play class="w-3.5 h-3.5 fill-current ml-0.5" />
                      </span>
                      <div class="min-w-0">
                        <p class="font-display text-xs sm:text-sm text-wow-text-heading truncate">
                          {{ track.title }}
                        </p>
                        <p class="text-[11px] text-wow-text-dim truncate">
                          {{ track.locationName }} • {{ track.expansionShortName }}
                        </p>
                      </div>
                    </div>
                    <span class="text-[11px] text-wow-accent shrink-0 hidden sm:inline">
                      {{ track.mood }}
                    </span>
                  </button>
                </div>
              </div>
            </template>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>
