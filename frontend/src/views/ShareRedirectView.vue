<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { useRoute, useRouter, RouterLink } from 'vue-router';
import { ArrowLeft } from 'lucide-vue-next';
import { getTrackShareCode } from '@wowradio/shared';
import { useContentStore } from '@/stores/content';
import { usePlayerStore } from '@/stores/player';
import { parseShareTimestamp } from '@/utils/share';
import LoadingRune from '@/components/common/LoadingRune.vue';

const route = useRoute();
const router = useRouter();
const contentStore = useContentStore();
const playerStore = usePlayerStore();

const notFound = ref(false);
const code = computed(() => String(route.params.code ?? '').trim());
const startSeconds = computed(() => parseShareTimestamp(route.query.t));

function resolveShareLink(): void {
  if (!contentStore.isInitialized) return;

  const targetCode = code.value;
  if (!targetCode) {
    notFound.value = true;
    return;
  }

  const track = contentStore.tracks.find((t) => getTrackShareCode(t.id) === targetCode);
  if (!track) {
    notFound.value = true;
    return;
  }

  const locationTracks = contentStore.getTracksForLocation(track.locationSlug);
  playerStore.selectTrack(
    track,
    locationTracks.length > 0 ? locationTracks : [track],
    startSeconds.value,
  );
  router.replace(`/location/${track.locationSlug}`);
}

watch(
  [() => contentStore.isInitialized, code, startSeconds],
  () => {
    resolveShareLink();
  },
  { immediate: true },
);
</script>

<template>
  <section class="max-w-xl mx-auto px-4 pt-20 pb-36 text-center">
    <LoadingRune v-if="!notFound" />

    <div v-else class="wow-classic-frame rounded-lg p-8">
      <h1 class="font-ornate text-2xl sm:text-3xl text-wow-text-heading">
        Shared Track Not Found
      </h1>
      <p class="mt-3 text-sm text-wow-text-muted">
        This share link (<span class="font-mono text-wow-accent-light">{{ code }}</span>) does not
        match any ambient track in the current archives.
      </p>
      <RouterLink
        to="/zones"
        class="mt-6 inline-flex items-center gap-2.5 px-5 py-2.5 rounded-md wow-hero-button font-sans text-sm font-bold tracking-wide"
      >
        <ArrowLeft class="w-4 h-4" />
        Browse Zones
      </RouterLink>
    </div>
  </section>
</template>
