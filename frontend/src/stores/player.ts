import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { useLocalStorage } from '@vueuse/core';
import type { EnrichedTrack, RepeatMode } from '@/types';
import type { YTPlayerInstance } from '@/composables/useYouTubePlayer';

export const usePlayerStore = defineStore('player', () => {
  const queue = ref<EnrichedTrack[]>([]);
  const currentIndex = ref<number>(-1);
  const currentTrack = computed<EnrichedTrack | null>(() =>
    currentIndex.value >= 0 ? (queue.value[currentIndex.value] ?? null) : null,
  );

  const isPlaying = ref(false);
  const isBuffering = ref(false);
  const isPlayerReady = ref(false);
  const shouldMountPlayer = ref(false);
  const showYouTubePanel = ref(false);
  const errorMessage = ref<string | null>(null);

  const currentTime = ref(0);
  const duration = ref(0);

  const volume = useLocalStorage<number>('wowradio:volume', 75);
  const isMuted = useLocalStorage<boolean>('wowradio:muted', false);
  const shuffle = useLocalStorage<boolean>('wowradio:shuffle', false);
  const repeatMode = useLocalStorage<RepeatMode>('wowradio:repeat', 'all');

  let ytPlayer: YTPlayerInstance | null = null;
  let loadedYoutubeId: string | null = null;
  let pendingPlayYoutubeId: string | null = null;
  let pendingStartSeconds = 0;

  const hasTrack = computed(() => currentTrack.value !== null);
  const progressPercent = computed(() => {
    const total = duration.value || currentTrack.value?.durationSeconds || 0;
    if (total <= 0) return 0;
    return Math.min(100, Math.max(0, (currentTime.value / total) * 100));
  });

  function ensurePlayerRequested(): void {
    if (!shouldMountPlayer.value) {
      shouldMountPlayer.value = true;
    }
  }

  function attachPlayer(instance: YTPlayerInstance): void {
    ytPlayer = instance;
    isPlayerReady.value = true;
    applyVolumeToPlayer();

    if (pendingPlayYoutubeId) {
      const id = pendingPlayYoutubeId;
      const startAt = pendingStartSeconds;
      pendingPlayYoutubeId = null;
      pendingStartSeconds = 0;
      loadedYoutubeId = id;
      ytPlayer.loadVideoById(id, startAt);
    } else if (currentTrack.value && loadedYoutubeId !== currentTrack.value.youtubeId) {
      loadedYoutubeId = currentTrack.value.youtubeId;
      const startAt = pendingStartSeconds;
      pendingStartSeconds = 0;
      ytPlayer.cueVideoById(currentTrack.value.youtubeId, startAt);
    }
  }

  function detachPlayer(): void {
    ytPlayer = null;
    loadedYoutubeId = null;
    isPlayerReady.value = false;
  }

  function applyVolumeToPlayer(): void {
    if (!ytPlayer) return;
    ytPlayer.setVolume(volume.value);
    if (isMuted.value) {
      ytPlayer.mute();
    } else {
      ytPlayer.unMute();
    }
  }

  /**
   * Explicit user-initiated track playback (lazy-loads YouTube IFrame API on first play)
   */
  function playTrack(track: EnrichedTrack, trackQueue?: EnrichedTrack[]): void {
    errorMessage.value = null;
    ensurePlayerRequested();

    if (trackQueue && trackQueue.length > 0) {
      queue.value = [...trackQueue];
      const idx = queue.value.findIndex((t) => t.id === track.id);
      currentIndex.value = idx >= 0 ? idx : 0;
    } else {
      const existingIdx = queue.value.findIndex((t) => t.id === track.id);
      if (existingIdx >= 0) {
        currentIndex.value = existingIdx;
      } else {
        queue.value = [track];
        currentIndex.value = 0;
      }
    }

    currentTime.value = 0;
    duration.value = track.durationSeconds;
    pendingStartSeconds = 0;
    isBuffering.value = true;

    if (ytPlayer && isPlayerReady.value) {
      applyVolumeToPlayer();
      if (loadedYoutubeId === track.youtubeId) {
        ytPlayer.seekTo(0, true);
        ytPlayer.playVideo();
      } else {
        loadedYoutubeId = track.youtubeId;
        ytPlayer.loadVideoById(track.youtubeId, 0);
      }
    } else {
      pendingPlayYoutubeId = track.youtubeId;
    }
  }

  /**
   * Pre-select and optionally cue a track (e.g. from a /share/:code link) without
   * triggering blocked browser autoplay.
   */
  function selectTrack(
    track: EnrichedTrack,
    trackQueue?: EnrichedTrack[],
    startSeconds = 0,
  ): void {
    errorMessage.value = null;

    if (trackQueue && trackQueue.length > 0) {
      queue.value = [...trackQueue];
      const idx = queue.value.findIndex((t) => t.id === track.id);
      currentIndex.value = idx >= 0 ? idx : 0;
    } else {
      const existingIdx = queue.value.findIndex((t) => t.id === track.id);
      if (existingIdx >= 0) {
        currentIndex.value = existingIdx;
      } else {
        queue.value = [track];
        currentIndex.value = 0;
      }
    }

    const clampedStart =
      Number.isFinite(startSeconds) && startSeconds > 0
        ? Math.min(Math.floor(startSeconds), Math.max(0, track.durationSeconds - 1))
        : 0;

    isPlaying.value = false;
    isBuffering.value = false;
    currentTime.value = clampedStart;
    duration.value = track.durationSeconds;
    pendingStartSeconds = clampedStart;
    pendingPlayYoutubeId = null;

    if (ytPlayer && isPlayerReady.value) {
      applyVolumeToPlayer();
      loadedYoutubeId = track.youtubeId;
      ytPlayer.cueVideoById(track.youtubeId, clampedStart);
      pendingStartSeconds = 0;
    }
  }

  function togglePlay(): void {
    if (!currentTrack.value) return;
    errorMessage.value = null;
    ensurePlayerRequested();

    if (!ytPlayer || !isPlayerReady.value) {
      pendingPlayYoutubeId = currentTrack.value.youtubeId;
      isBuffering.value = true;
      return;
    }

    if (isPlaying.value) {
      ytPlayer.pauseVideo();
    } else {
      applyVolumeToPlayer();
      ytPlayer.playVideo();
    }
  }

  function nextTrack(): void {
    if (queue.value.length === 0) return;

    if (shuffle.value && queue.value.length > 1) {
      let randomIdx = currentIndex.value;
      while (randomIdx === currentIndex.value) {
        randomIdx = Math.floor(Math.random() * queue.value.length);
      }
      playTrack(queue.value[randomIdx], queue.value);
      return;
    }

    const nextIdx = currentIndex.value + 1;
    if (nextIdx < queue.value.length) {
      playTrack(queue.value[nextIdx], queue.value);
    } else if (repeatMode.value === 'all') {
      playTrack(queue.value[0], queue.value);
    } else {
      isPlaying.value = false;
      ytPlayer?.pauseVideo();
    }
  }

  function prevTrack(): void {
    if (queue.value.length === 0) return;

    // If more than 4 seconds in, restart current track
    if (currentTime.value > 4 && ytPlayer && isPlayerReady.value) {
      seekTo(0);
      return;
    }

    const prevIdx = currentIndex.value - 1;
    if (prevIdx >= 0) {
      playTrack(queue.value[prevIdx], queue.value);
    } else if (repeatMode.value === 'all') {
      playTrack(queue.value[queue.value.length - 1], queue.value);
    } else {
      seekTo(0);
    }
  }

  function seekTo(seconds: number): void {
    const clamped = Math.max(0, seconds);
    currentTime.value = clamped;
    if (ytPlayer && isPlayerReady.value) {
      ytPlayer.seekTo(clamped, true);
    }
  }

  function setVolume(newVolume: number): void {
    volume.value = Math.min(100, Math.max(0, Math.round(newVolume)));
    if (volume.value > 0 && isMuted.value) {
      isMuted.value = false;
    }
    applyVolumeToPlayer();
  }

  function toggleMute(): void {
    isMuted.value = !isMuted.value;
    applyVolumeToPlayer();
  }

  function toggleShuffle(): void {
    shuffle.value = !shuffle.value;
  }

  function cycleRepeatMode(): void {
    const order: RepeatMode[] = ['off', 'all', 'one'];
    const idx = order.indexOf(repeatMode.value);
    repeatMode.value = order[(idx + 1) % order.length];
  }

  function toggleYouTubePanel(): void {
    ensurePlayerRequested();
    showYouTubePanel.value = !showYouTubePanel.value;
  }

  function handleStateChange(stateCode: number): void {
    // YT.PlayerState: -1 unstarted, 0 ended, 1 playing, 2 paused, 3 buffering, 5 cued
    if (stateCode === 1) {
      isPlaying.value = true;
      isBuffering.value = false;
      errorMessage.value = null;
      syncTiming();
    } else if (stateCode === 2) {
      isPlaying.value = false;
      isBuffering.value = false;
    } else if (stateCode === 3) {
      isBuffering.value = true;
    } else if (stateCode === 0) {
      isPlaying.value = false;
      isBuffering.value = false;
      if (repeatMode.value === 'one' && currentTrack.value) {
        seekTo(0);
        ytPlayer?.playVideo();
      } else {
        nextTrack();
      }
    }
  }

  function handlePlayerError(message: string): void {
    isBuffering.value = false;
    isPlaying.value = false;
    errorMessage.value = message;
  }

  function syncTiming(): void {
    if (!ytPlayer || !isPlayerReady.value) return;
    try {
      const time = ytPlayer.getCurrentTime();
      const dur = ytPlayer.getDuration();
      if (Number.isFinite(time)) currentTime.value = time;
      if (Number.isFinite(dur) && dur > 0) duration.value = dur;
    } catch {
      // ignore transient player polling issues
    }
  }

  return {
    queue,
    currentIndex,
    currentTrack,
    isPlaying,
    isBuffering,
    isPlayerReady,
    shouldMountPlayer,
    showYouTubePanel,
    errorMessage,
    currentTime,
    duration,
    volume,
    isMuted,
    shuffle,
    repeatMode,
    hasTrack,
    progressPercent,
    attachPlayer,
    detachPlayer,
    playTrack,
    selectTrack,
    togglePlay,
    nextTrack,
    prevTrack,
    seekTo,
    setVolume,
    toggleMute,
    toggleShuffle,
    cycleRepeatMode,
    toggleYouTubePanel,
    handleStateChange,
    handlePlayerError,
    syncTiming,
  };
});
