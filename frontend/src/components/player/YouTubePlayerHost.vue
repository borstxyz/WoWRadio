<script setup lang="ts">
import { onMounted, onBeforeUnmount, ref } from 'vue';
import { ExternalLink, X, Youtube } from 'lucide-vue-next';
import { usePlayerStore } from '@/stores/player';
import {
  loadYouTubeIframeAPI,
  mapYouTubeErrorCode,
  type YTPlayerInstance,
} from '@/composables/useYouTubePlayer';

const playerStore = usePlayerStore();
const containerRef = ref<HTMLElement | null>(null);
let playerInstance: YTPlayerInstance | null = null;
let pollTimer: number | null = null;

onMounted(async () => {
  try {
    const YT = await loadYouTubeIframeAPI();
    if (!containerRef.value) return;

    playerInstance = new YT.Player(containerRef.value, {
      width: '320',
      height: '180',
      playerVars: {
        autoplay: 0,
        controls: 1,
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
      if (playerStore.isPlaying) {
        playerStore.syncTiming();
      }
    }, 500);
  } catch (err) {
    playerStore.handlePlayerError(
      err instanceof Error ? err.message : 'Unable to initialize the YouTube IFrame Player.',
    );
  }
});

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
  <!-- Globally mounted persistent YouTube IFrame host. Never unmounted on route changes. -->
  <div
    class="fixed z-40 right-4 bottom-24 transition-all duration-300"
    :class="
      playerStore.showYouTubePanel
        ? 'opacity-100 translate-y-0 pointer-events-auto'
        : 'opacity-0 translate-y-6 pointer-events-none'
    "
    :aria-hidden="!playerStore.showYouTubePanel"
  >
    <div class="wow-panel rounded-xl overflow-hidden w-[336px] max-w-[calc(100vw-2rem)]">
      <div
        class="flex items-center justify-between px-3.5 py-2 border-b border-wow-border/30 bg-black/50"
      >
        <div class="flex items-center gap-2 min-w-0">
          <Youtube class="w-4 h-4 text-wow-accent-light shrink-0" />
          <span class="font-display text-xs tracking-wider uppercase text-wow-accent-light truncate">
            YouTube Stream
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
            title="Minimize YouTube viewer"
            @click="playerStore.toggleYouTubePanel()"
          >
            <X class="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <div class="p-2 bg-black">
        <div class="relative w-full aspect-video rounded-lg overflow-hidden bg-black">
          <div ref="containerRef" class="w-full h-full"></div>
        </div>
      </div>

      <div
        v-if="playerStore.currentTrack"
        class="px-3.5 py-2 bg-black/60 border-t border-wow-border/20 flex items-center justify-between gap-2 text-[11px] text-wow-text-muted"
      >
        <span class="truncate">{{ playerStore.currentTrack.title }}</span>
        <span class="shrink-0 text-wow-accent/90">ID: {{ playerStore.currentTrack.youtubeId }}</span>
      </div>
    </div>
  </div>
</template>
