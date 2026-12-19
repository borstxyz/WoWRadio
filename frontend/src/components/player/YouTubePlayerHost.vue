<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue';
import { ExternalLink, Loader2, X, Youtube } from 'lucide-vue-next';
import { usePlayerStore } from '@/stores/player';
import {
  getYouTubePosterUrl,
  loadYouTubeIframeAPI,
  mapYouTubeErrorCode,
  type YTPlayerInstance,
} from '@/composables/useYouTubePlayer';

const playerStore = usePlayerStore();
const containerRef = ref<HTMLElement | null>(null);
let playerInstance: YTPlayerInstance | null = null;
let pollTimer: number | null = null;
let initStarted = false;

const posterUrl = computed(() =>
  playerStore.currentTrack ? getYouTubePosterUrl(playerStore.currentTrack.youtubeId) : null,
);

const showPoster = computed(
  () =>
    !!posterUrl.value &&
    (!playerStore.isPlayerReady || playerStore.isBuffering || !playerStore.isPlaying),
);

async function initYouTubePlayer(): Promise<void> {
  if (initStarted || !containerRef.value) return;
  initStarted = true;

  try {
    const YT = await loadYouTubeIframeAPI();
    if (!containerRef.value) return;

    playerInstance = new YT.Player(containerRef.value, {
      host: 'https://www.youtube-nocookie.com',
      width: '320',
      height: '180',
      playerVars: {
        autoplay: 0,
        controls: 1,
        modestbranding: 1,
        iv_load_policy: 3,
        rel: 0,
        playsinline: 1,
        enablejsapi: 1,
        origin: window.location.origin,
      },
      events: {
        onReady: (event) => {
          playerStore.attachPlayer(event.target);
        },
        onStateChange: (event) => {
          playerStore.handleStateChange(event.data);
        },
        onError: (event) => {
          playerStore.handlePlayerError(mapYouTubeErrorCode(event.data));
        },
      },
    });

    pollTimer = window.setInterval(() => {
      if (playerStore.isPlaying && document.visibilityState === 'visible') {
        playerStore.syncTiming();
      }
    }, 1000);
  } catch (err) {
    initStarted = false;
    playerStore.handlePlayerError(
      err instanceof Error ? err.message : 'Unable to initialize the YouTube IFrame Player.',
    );
  }
}

// Lazy-load YouTube IFrame API only once the user starts playback or opens the Video panel
watch(
  () => playerStore.shouldMountPlayer,
  (shouldMount) => {
    if (shouldMount) {
      initYouTubePlayer();
    }
  },
  { immediate: true },
);

onBeforeUnmount(() => {
  if (pollTimer !== null) {
    window.clearInterval(pollTimer);
  }
  playerStore.detachPlayer();
  playerInstance?.destroy();
  playerInstance = null;
});
</script>

<template>
  <!-- Globally mounted persistent YouTube IFrame host (lazy-initialized on first play/open). -->
  <div
    v-show="playerStore.showYouTubePanel || playerStore.shouldMountPlayer"
    class="fixed z-40 right-4 bottom-24 transition-opacity duration-200"
    :class="
      playerStore.showYouTubePanel
        ? 'opacity-100 pointer-events-auto'
        : 'opacity-0 pointer-events-none invisible'
    "
    :aria-hidden="!playerStore.showYouTubePanel"
  >
    <div class="wow-classic-frame rounded-lg overflow-hidden w-[348px] max-w-[calc(100vw-2rem)]">
      <div
        class="flex items-center justify-between px-3 py-2 border-b border-wow-border/45 bg-wow-surface-950"
      >
        <div class="flex items-center gap-2 min-w-0">
          <Youtube class="w-4 h-4 text-wow-accent shrink-0" />
          <span class="font-display text-xs tracking-wider uppercase text-wow-accent-light truncate">
            Zone Video Stream
          </span>
        </div>
        <div class="flex items-center gap-2">
          <a
            v-if="playerStore.currentTrack"
            :href="`https://www.youtube.com/watch?v=${playerStore.currentTrack.youtubeId}`"
            target="_blank"
            rel="noopener noreferrer"
            class="inline-flex items-center gap-1 text-[11px] text-wow-text-muted hover:text-wow-accent-light transition-colors"
            title="Watch on YouTube"
          >
            <span>YouTube</span>
            <ExternalLink class="w-3 h-3" />
          </a>
          <button
            type="button"
            class="p-1 rounded text-wow-text-muted hover:text-wow-text-bright hover:bg-white/5 transition-colors cursor-pointer"
            title="Close video viewer"
            @click="playerStore.toggleYouTubePanel()"
          >
            <X class="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <div class="p-2 bg-black">
        <div class="relative w-full aspect-video rounded overflow-hidden bg-black border border-wow-border/25">
          <div ref="containerRef" class="w-full h-full"></div>

          <!-- Instant thumbnail poster while YouTube API initializes or buffers -->
          <div
            v-if="showPoster"
            class="absolute inset-0 pointer-events-none flex items-center justify-center bg-black/70"
          >
            <img
              v-if="posterUrl"
              :src="posterUrl"
              :alt="playerStore.currentTrack?.title ?? 'Video preview'"
              class="absolute inset-0 w-full h-full object-cover opacity-55"
            />
            <div
              v-if="playerStore.isBuffering || !playerStore.isPlayerReady"
              class="relative z-10 inline-flex items-center gap-2 px-3 py-1.5 rounded bg-black/80 border border-wow-border/60 text-xs font-display text-wow-accent-light"
            >
              <Loader2 class="w-3.5 h-3.5 animate-spin" />
              <span>Loading stream...</span>
            </div>
          </div>
        </div>
      </div>

      <div
        v-if="playerStore.currentTrack"
        class="px-3 py-2 bg-wow-surface-950 border-t border-wow-border/30 flex items-center justify-between gap-2 text-[11px] text-wow-text-muted"
      >
        <span class="truncate">{{ playerStore.currentTrack.title }}</span>
        <span class="shrink-0 font-mono text-wow-accent/90">{{ playerStore.currentTrack.locationName }}</span>
      </div>
    </div>
  </div>
</template>
