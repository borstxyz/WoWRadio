<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue';
import { RouterLink } from 'vue-router';
import {
  AlertCircle,
  Check,
  Heart,
  Loader2,
  Pause,
  Play,
  Repeat,
  Repeat1,
  Share2,
  Shuffle,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  Youtube,
} from 'lucide-vue-next';
import { usePlayerStore } from '@/stores/player';
import { useFavoritesStore } from '@/stores/favorites';
import { useContentStore } from '@/stores/content';
import { formatDuration, toThumbUrl } from '@/utils/format';
import { buildShortShareUrl, copyShareUrl } from '@/utils/share';

const playerStore = usePlayerStore();
const favoritesStore = useFavoritesStore();
const contentStore = useContentStore();

const totalDuration = computed(
  () => playerStore.duration || playerStore.currentTrack?.durationSeconds || 0,
);

const isFavorite = computed(() =>
  playerStore.currentTrack ? favoritesStore.isTrackFavorite(playerStore.currentTrack.id) : false,
);

const copied = ref(false);
let copiedTimer: number | null = null;

async function handleShareCurrent(): Promise<void> {
  if (!playerStore.currentTrack) return;
  const url = buildShortShareUrl(playerStore.currentTrack.id, playerStore.currentTime);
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

function handleSeek(event: Event): void {
  const input = event.target as HTMLInputElement;
  const pct = Number(input.value);
  if (totalDuration.value > 0) {
    playerStore.seekTo((pct / 100) * totalDuration.value);
  }
}

function handleVolumeInput(event: Event): void {
  const input = event.target as HTMLInputElement;
  playerStore.setVolume(Number(input.value));
}

function handleQuickStart(): void {
  if (playerStore.currentTrack) {
    playerStore.togglePlay();
    return;
  }
  const elwynnTracks = contentStore.getTracksForLocation('elwynn-forest');
  const first = elwynnTracks[0] ?? contentStore.tracks[0];
  if (first) {
    playerStore.playTrack(first, elwynnTracks.length ? elwynnTracks : contentStore.tracks);
  }
}
</script>

<template>
  <footer
    class="fixed bottom-0 inset-x-0 z-50 border-t border-wow-border-strong/65 bg-gradient-to-b from-wow-surface-900 via-wow-surface-950 to-wow-bg shadow-[0_-10px_32px_rgba(0,0,0,0.88)]"
  >
    <!-- Subtle top brass/faction highlight line -->
    <div class="wow-trim-line"></div>

    <!-- Error notice ribbon if YouTube reports a playback issue -->
    <div
      v-if="playerStore.errorMessage"
      class="bg-red-950/90 border-b border-red-600/50 px-4 py-1.5 flex items-center justify-center gap-2 text-xs text-red-100"
    >
      <AlertCircle class="w-3.5 h-3.5 shrink-0 text-red-400" />
      <span class="truncate">{{ playerStore.errorMessage }}</span>
      <button
        type="button"
        class="underline text-wow-accent-light hover:text-white ml-2 cursor-pointer"
        @click="playerStore.nextTrack()"
      >
        Skip track
      </button>
    </div>

    <div class="max-w-[1600px] mx-auto px-3 sm:px-6 py-2.5 sm:py-3">
      <div class="grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2.5 md:gap-4">
        <!-- Left: Active Location Thumbnail & Track Metadata -->
        <div class="flex items-center gap-3 min-w-0">
          <RouterLink
            v-if="playerStore.currentTrack"
            :to="`/location/${playerStore.currentTrack.locationSlug}`"
            class="relative w-12 h-12 sm:w-14 sm:h-14 rounded-lg overflow-hidden border border-wow-border-strong/50 shrink-0 group shadow-lg"
          >
            <img
              :src="toThumbUrl(playerStore.currentTrack.locationThumbnail)"
              :alt="playerStore.currentTrack.locationName"
              decoding="async"
              class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
            <div
              v-if="playerStore.isPlaying"
              class="absolute inset-0 bg-black/35 flex items-end justify-center gap-[3px] pb-2"
            >
              <span class="w-[3px] h-3.5 bg-wow-accent-light rounded-full origin-bottom animate-sound-bar-1"></span>
              <span class="w-[3px] h-5 bg-wow-accent-light rounded-full origin-bottom animate-sound-bar-2"></span>
              <span class="w-[3px] h-3 bg-wow-accent-light rounded-full origin-bottom animate-sound-bar-3"></span>
            </div>
          </RouterLink>

          <div
            v-else
            class="w-12 h-12 sm:w-14 sm:h-14 rounded-lg border border-wow-border/40 bg-gradient-to-b from-wow-surface-850/90 to-wow-surface-950 p-1 flex items-center justify-center shrink-0 shadow-lg"
          >
            <img
              src="/branding/wowradio-mark.png"
              alt="WoWRadio"
              class="w-full h-full object-contain drop-shadow-[0_2px_8px_rgba(0,0,0,0.75)]"
            />
          </div>

          <div class="min-w-0 flex-1">
            <template v-if="playerStore.currentTrack">
              <div class="flex items-center gap-2">
                <p
                  class="font-display text-xs sm:text-sm font-semibold text-wow-text-heading truncate leading-tight"
                >
                  {{ playerStore.currentTrack.title }}
                </p>
                <button
                  type="button"
                  class="md:hidden inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-display border transition-colors shrink-0 cursor-pointer"
                  :class="
                    copied
                      ? 'border-emerald-500/70 bg-emerald-500/20 text-emerald-200'
                      : 'border-wow-border/55 bg-black/45 text-wow-accent-light hover:border-wow-accent-mid'
                  "
                  :title="copied ? 'Share link copied!' : 'Copy short share link'"
                  @click="handleShareCurrent"
                >
                  <Check v-if="copied" class="w-3 h-3" />
                  <Share2 v-else class="w-3 h-3" />
                  <span>{{ copied ? 'Copied' : 'Share' }}</span>
                </button>
                <button
                  type="button"
                  class="p-1 rounded-full hover:bg-white/5 transition-colors shrink-0 cursor-pointer"
                  :class="isFavorite ? 'text-rose-500' : 'text-wow-text-dim hover:text-wow-accent-light'"
                  :title="isFavorite ? 'Remove from favorites' : 'Save track to favorites'"
                  @click="favoritesStore.toggleTrackFavorite(playerStore.currentTrack.id)"
                >
                  <Heart class="w-3.5 h-3.5" :class="{ 'fill-current': isFavorite }" />
                </button>
              </div>
              <div class="flex items-center gap-1.5 text-[11px] sm:text-xs text-wow-text-muted truncate mt-0.5">
                <RouterLink
                  :to="`/expansions/${playerStore.currentTrack.expansionId}`"
                  class="text-wow-accent hover:text-wow-accent-light transition-colors truncate"
                >
                  {{ playerStore.currentTrack.expansionShortName }}
                </RouterLink>
                <span class="text-wow-text-faint">•</span>
                <RouterLink
                  :to="`/location/${playerStore.currentTrack.locationSlug}`"
                  class="hover:text-wow-text-heading transition-colors truncate"
                >
                  {{ playerStore.currentTrack.locationName }}
                </RouterLink>
              </div>
            </template>
            <template v-else>
              <p class="font-display text-xs sm:text-sm text-wow-text-soft truncate">
                Ready to Enter Azeroth
              </p>
              <p class="text-[11px] text-wow-text-dim truncate">
                Press Play or choose any zone to begin listening
              </p>
            </template>
          </div>
        </div>

        <!-- Center: Transport Controls + Progress Bar -->
        <div class="flex flex-col items-center gap-1.5 w-full md:w-[420px] lg:w-[500px]">
          <div class="flex items-center gap-3 sm:gap-4">
            <button
              type="button"
              class="p-1.5 rounded-full transition-colors cursor-pointer"
              :class="
                playerStore.shuffle
                  ? 'text-wow-accent-light bg-wow-accent/15'
                  : 'text-wow-text-dim hover:text-wow-text'
              "
              title="Toggle Shuffle"
              @click="playerStore.toggleShuffle()"
            >
              <Shuffle class="w-4 h-4" />
            </button>

            <button
              type="button"
              class="p-1.5 rounded-full text-wow-text-soft hover:text-wow-text-bright disabled:opacity-35 transition-colors cursor-pointer"
              :disabled="!playerStore.hasTrack"
              title="Previous Track"
              @click="playerStore.prevTrack()"
            >
              <SkipBack class="w-4 h-4 sm:w-5 sm:h-5" />
            </button>

            <button
              type="button"
              class="w-10 h-10 sm:w-11 sm:h-11 rounded-full wow-gold-button flex items-center justify-center cursor-pointer"
              :title="playerStore.isPlaying ? 'Pause' : 'Play'"
              @click="handleQuickStart"
            >
              <Loader2 v-if="playerStore.isBuffering" class="w-5 h-5 animate-spin" />
              <Pause v-else-if="playerStore.isPlaying" class="w-5 h-5 fill-current" />
              <Play v-else class="w-5 h-5 fill-current ml-0.5" />
            </button>

            <button
              type="button"
              class="p-1.5 rounded-full text-wow-text-soft hover:text-wow-text-bright disabled:opacity-35 transition-colors cursor-pointer"
              :disabled="!playerStore.hasTrack"
              title="Next Track"
              @click="playerStore.nextTrack()"
            >
              <SkipForward class="w-4 h-4 sm:w-5 sm:h-5" />
            </button>

            <button
              type="button"
              class="p-1.5 rounded-full transition-colors cursor-pointer"
              :class="
                playerStore.repeatMode !== 'off'
                  ? 'text-wow-accent-light bg-wow-accent/15'
                  : 'text-wow-text-dim hover:text-wow-text'
              "
              :title="`Repeat: ${playerStore.repeatMode}`"
              @click="playerStore.cycleRepeatMode()"
            >
              <Repeat1 v-if="playerStore.repeatMode === 'one'" class="w-4 h-4" />
              <Repeat v-else class="w-4 h-4" />
            </button>
          </div>

          <!-- Progress Bar -->
          <div class="w-full flex items-center gap-2.5 text-[11px] font-mono text-wow-text-dim">
            <span class="w-11 text-right tabular-nums">
              {{ formatDuration(playerStore.currentTime) }}
            </span>
            <div class="relative flex-1 flex items-center">
              <div class="w-full h-[5px] rounded-full bg-wow-surface-track overflow-hidden pointer-events-none absolute">
                <div
                  class="h-full bg-gradient-to-r from-wow-accent-dark via-wow-accent to-wow-accent-bright transition-[width] duration-300"
                  :style="{ width: `${playerStore.progressPercent}%` }"
                ></div>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                step="0.2"
                :value="playerStore.progressPercent"
                :disabled="!playerStore.hasTrack"
                aria-label="Track progress"
                class="wow-range relative w-full z-10"
                @input="handleSeek"
              />
            </div>
            <span class="w-11 tabular-nums">
              {{ formatDuration(totalDuration) }}
            </span>
          </div>
        </div>

        <!-- Right: Share, Volume & Official YouTube Stream Viewer Toggle -->
        <div class="hidden md:flex items-center justify-end gap-2.5">
          <button
            v-if="playerStore.currentTrack"
            type="button"
            class="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs border transition-colors cursor-pointer shrink-0"
            :class="
              copied
                ? 'border-emerald-500/70 bg-emerald-500/20 text-emerald-200'
                : 'border-wow-border/55 bg-black/45 text-wow-accent-light hover:text-wow-accent-bright hover:border-wow-accent-mid hover:bg-wow-accent/15'
            "
            :title="
              copied
                ? 'Short share link copied!'
                : playerStore.currentTime > 15
                  ? `Copy share link at ${formatDuration(playerStore.currentTime)}`
                  : 'Copy short share link'
            "
            @click="handleShareCurrent"
          >
            <Check v-if="copied" class="w-3.5 h-3.5" />
            <Share2 v-else class="w-3.5 h-3.5" />
            <span class="font-display tracking-wide">{{ copied ? 'Copied!' : 'Share' }}</span>
          </button>

          <button
            type="button"
            class="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs border transition-colors cursor-pointer shrink-0"
              :class="
                playerStore.showYouTubePanel
                  ? 'border-wow-accent-mid bg-wow-accent/20 text-wow-accent-bright'
                  : 'border-wow-border/45 bg-black/45 text-wow-text-soft hover:text-wow-accent-light hover:border-wow-border-strong'
              "
              title="Show or hide official YouTube video player"
              @click="playerStore.toggleYouTubePanel()"
            >
              <Youtube class="w-4 h-4 text-wow-accent" />
              <span class="font-display tracking-wide">Video</span>
            </button>

          <div class="flex items-center gap-2 w-32">
            <button
              type="button"
              class="p-1 text-wow-text-muted hover:text-wow-accent-light transition-colors cursor-pointer"
              :title="playerStore.isMuted ? 'Unmute' : 'Mute'"
              @click="playerStore.toggleMute()"
            >
              <VolumeX v-if="playerStore.isMuted || playerStore.volume === 0" class="w-4 h-4" />
              <Volume2 v-else class="w-4 h-4" />
            </button>
            <input
              type="range"
              min="0"
              max="100"
              :value="playerStore.isMuted ? 0 : playerStore.volume"
              aria-label="Volume"
              class="wow-range w-full"
              @input="handleVolumeInput"
            />
          </div>
        </div>
      </div>
    </div>
  </footer>
</template>
