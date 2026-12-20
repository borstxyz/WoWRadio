<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue';
import { RouterLink } from 'vue-router';
import { Check, Heart, Pause, Play, Share2, Sparkles } from 'lucide-vue-next';
import type { EnrichedTrack } from '@/types';
import { usePlayerStore } from '@/stores/player';
import { useFavoritesStore } from '@/stores/favorites';
import { formatDuration, toThumbUrl } from '@/utils/format';
import { buildShortShareUrl, copyShareUrl } from '@/utils/share';

const props = withDefaults(
  defineProps<{
    track: EnrichedTrack;
    queue?: EnrichedTrack[];
    showLocation?: boolean;
    index?: number;
  }>(),
  {
    showLocation: false,
  },
);

const playerStore = usePlayerStore();
const favoritesStore = useFavoritesStore();

const isCurrent = computed(() => playerStore.currentTrack?.id === props.track.id);
const isPlayingThis = computed(() => isCurrent.value && playerStore.isPlaying);
const isFavorite = computed(() => favoritesStore.isTrackFavorite(props.track.id));
const copied = ref(false);
let copiedTimer: number | null = null;

function handlePlay(): void {
  if (isCurrent.value) {
    playerStore.togglePlay();
  } else {
    playerStore.playTrack(props.track, props.queue ?? [props.track]);
  }
}

async function handleShare(): Promise<void> {
  const url = buildShortShareUrl(props.track.id);
  const ok = await copyShareUrl(url);
  if (!ok) return;
  copied.value = true;
  if (copiedTimer !== null) window.clearTimeout(copiedTimer);
  copiedTimer = window.setTimeout(() => {
    copied.value = false;
  }, 2000);
}

onBeforeUnmount(() => {
  if (copiedTimer !== null) window.clearTimeout(copiedTimer);
});
</script>

<template>
  <div
    class="group flex items-center gap-3 px-3 py-2.5 rounded-md border transition-colors duration-150 cursor-pointer"
    :class="
      isCurrent
        ? 'bg-gradient-to-r from-wow-accent/18 via-wow-surface-850 to-wow-surface-900 border-wow-accent-mid/80 shadow-[inset_0_1px_0_var(--wow-inset-light)]'
        : 'bg-black/35 hover:bg-wow-surface-850 border-wow-border/25 hover:border-wow-border-strong/70'
    "
    @click="handlePlay"
  >
    <!-- Play/Pause or Equalizer Button -->
    <button
      type="button"
      class="w-9 h-9 rounded-full flex items-center justify-center shrink-0 transition-all cursor-pointer"
      :class="
        isCurrent
          ? 'wow-gold-button'
          : 'bg-black/45 border border-wow-border/40 text-wow-accent-light group-hover:border-wow-accent-light group-hover:bg-wow-accent/20'
      "
      :aria-label="isPlayingThis ? `Pause ${track.title}` : `Play ${track.title}`"
      @click.stop="handlePlay"
    >
      <Pause v-if="isPlayingThis" class="w-4 h-4 fill-current" />
      <Play v-else class="w-4 h-4 fill-current ml-0.5" />
    </button>

    <!-- Optional location thumbnail -->
    <img
      v-if="showLocation"
      :src="toThumbUrl(track.locationThumbnail)"
      :alt="track.locationName"
      loading="lazy"
      decoding="async"
      class="w-10 h-10 rounded-md object-cover border border-wow-border/45 shrink-0 hidden sm:block"
    />

    <!-- Track Title & Subtitle -->
    <div class="min-w-0 flex-1">
      <div class="flex items-center gap-2">
        <p
          class="font-display text-sm font-semibold truncate"
          :class="isCurrent ? 'text-wow-accent-bright' : 'text-wow-text-heading group-hover:text-wow-text-bright'"
        >
          {{ track.title }}
        </p>
        <span
          v-if="track.isAmbientLoop"
          class="hidden sm:inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] uppercase tracking-wider bg-wow-accent/12 text-wow-accent-mid border border-wow-accent/25 shrink-0"
          title="Long-form ambient soundscape"
        >
          <Sparkles class="w-2.5 h-2.5" />
          Ambience
        </span>
      </div>

      <p class="text-xs text-wow-text-muted truncate mt-0.5">
        <template v-if="showLocation">
          <RouterLink
            :to="`/location/${track.locationSlug}`"
            class="text-wow-accent hover:underline"
            @click.stop
          >
            {{ track.locationName }}
          </RouterLink>
          <span class="mx-1.5 text-wow-text-faint">•</span>
          <span>{{ track.expansionShortName }}</span>
          <span class="mx-1.5 text-wow-text-faint hidden md:inline">•</span>
        </template>
        <span :class="showLocation ? 'hidden md:inline' : ''">
          {{ track.subtitle }}
        </span>
      </p>
    </div>

    <!-- Category & Mood pills -->
    <div class="hidden lg:flex items-center gap-2 shrink-0">
      <span
        class="px-2.5 py-1 rounded-md text-[11px] font-display tracking-wide bg-black/40 border border-wow-border/25 text-wow-text-soft"
      >
        {{ track.categoryName }}
      </span>
      <span class="text-xs text-wow-text-dim w-32 text-right truncate">
        {{ track.mood }}
      </span>
    </div>

    <!-- Duration, Share & Favorite -->
    <div class="flex items-center gap-1.5 sm:gap-2 shrink-0">
      <span class="text-xs font-mono text-wow-text-dim tabular-nums mr-1">
        {{ formatDuration(track.durationSeconds) }}
      </span>
      <button
        type="button"
        class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-display tracking-wide border transition-all cursor-pointer"
        :class="
          copied
            ? 'border-emerald-500/70 bg-emerald-500/20 text-emerald-200'
            : 'border-wow-border/55 bg-black/50 text-wow-accent-light hover:border-wow-accent-mid hover:bg-wow-accent/15 hover:text-wow-accent-bright'
        "
        :title="copied ? 'Share link copied!' : 'Copy short share link'"
        :aria-label="copied ? 'Share link copied' : `Share ${track.title}`"
        @click.stop="handleShare"
      >
        <Check v-if="copied" class="w-3.5 h-3.5 shrink-0" />
        <Share2 v-else class="w-3.5 h-3.5 shrink-0" />
        <span class="hidden sm:inline">{{ copied ? 'Copied!' : 'Share' }}</span>
      </button>
      <button
        type="button"
        class="p-1.5 rounded-full hover:bg-white/5 transition-colors cursor-pointer"
        :class="isFavorite ? 'text-rose-500' : 'text-wow-text-faint hover:text-wow-accent-light'"
        :title="isFavorite ? 'Remove from favorites' : 'Add to favorites'"
        @click.stop="favoritesStore.toggleTrackFavorite(track.id)"
      >
        <Heart class="w-4 h-4" :class="{ 'fill-current': isFavorite }" />
      </button>
    </div>
  </div>
</template>
