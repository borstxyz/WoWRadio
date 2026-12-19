<script setup lang="ts">
import { RouterLink } from 'vue-router';
import { ArrowRight, Flame, MapPin, Music, Play, Shield, Snowflake } from 'lucide-vue-next';
import { useContentStore } from '@/stores/content';
import { usePlayerStore } from '@/stores/player';
import type { Expansion, ExpansionId } from '@/types';
import LoadingRune from '@/components/common/LoadingRune.vue';
import ErrorBanner from '@/components/common/ErrorBanner.vue';

const contentStore = useContentStore();
const playerStore = usePlayerStore();

function iconFor(emblem: string) {
  switch (emblem) {
    case 'flame':
      return Flame;
    case 'snowflake':
      return Snowflake;
    default:
      return Shield;
  }
}

function playExpansionRadio(e: MouseEvent, expId: ExpansionId): void {
  e.preventDefault();
  e.stopPropagation();
  const expTracks = contentStore.tracks.filter((t) => t.expansionId === expId);
  if (expTracks.length > 0) {
    playerStore.playTrack(expTracks[0], expTracks);
  }
}

function expansionBorderAccent(exp: Expansion) {
  return {
    borderColor: `${exp.theme.primary}66`,
    boxShadow: `0 20px 50px rgba(0, 0, 0, 0.7), 0 0 36px ${exp.theme.glow}`,
  };
}
</script>

<template>
  <section class="max-w-[1600px] mx-auto px-4 sm:px-6 py-8 sm:py-12 pb-36">
    <!-- Header -->
    <div class="max-w-3xl mb-10">
      <p class="font-display text-xs uppercase tracking-[0.26em] text-wow-accent">
        Three Iconic Eras of Azeroth
      </p>
      <h1 class="mt-2 font-ornate text-3xl sm:text-5xl wow-text-gold font-bold">
        Expansions
      </h1>
      <p class="mt-3 font-lore text-lg text-wow-text-soft leading-relaxed">
        Step through the portals of Classic Azeroth, shattered Outland, and the frozen reaches of
        Northrend. Each expansion carries its own painterly atmosphere, zones, cities, dungeons,
        and legendary raid scores.
      </p>
    </div>

    <LoadingRune v-if="contentStore.isLoading && !contentStore.isInitialized" />
    <ErrorBanner
      v-else-if="contentStore.error"
      :message="contentStore.error"
      @retry="contentStore.initialize(true)"
    />

    <!-- Three Expansion Portals -->
    <div v-else class="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8">
      <RouterLink
        v-for="exp in contentStore.expansions"
        :key="exp.id"
        :to="`/expansions/${exp.slug}`"
        class="group relative rounded-2xl overflow-hidden border bg-wow-surface-950 flex flex-col transition-transform duration-500 hover:-translate-y-1.5"
        :style="expansionBorderAccent(exp)"
      >
        <!-- Artwork Header -->
        <div class="relative aspect-[16/10] overflow-hidden">
          <img
            :src="exp.bannerArtwork"
            :alt="exp.name"
            class="w-full h-full object-cover transition-transform duration-700 group-hover:scale-108"
          />
          <div
            class="absolute inset-0 bg-gradient-to-t from-wow-surface-950 via-wow-surface-950/35 to-transparent"
          ></div>

          <div class="absolute top-4 left-4 flex items-center gap-2">
            <span
              class="w-9 h-9 rounded-xl bg-black/65 backdrop-blur-md border flex items-center justify-center"
              :style="{ borderColor: `${exp.theme.primary}80`, color: exp.theme.accent }"
            >
              <component :is="iconFor(exp.emblemIcon)" class="w-5 h-5" />
            </span>
            <span
              class="px-2.5 py-1 rounded-lg bg-black/65 backdrop-blur-md border border-white/10 font-mono text-xs text-wow-text"
            >
              {{ exp.releaseYear }}
            </span>
          </div>

          <button
            type="button"
            class="absolute bottom-4 right-4 inline-flex items-center gap-2 px-3.5 py-2 rounded-xl wow-gold-button font-display text-[11px] uppercase tracking-wider font-bold cursor-pointer"
            @click="playExpansionRadio($event, exp.id)"
          >
            <Play class="w-3.5 h-3.5 fill-current" />
            <span>Play Radio</span>
          </button>
        </div>

        <!-- Body -->
        <div class="p-6 flex-1 flex flex-col">
          <p
            class="font-display text-[11px] uppercase tracking-[0.2em]"
            :style="{ color: exp.theme.accent }"
          >
            {{ exp.subtitle }}
          </p>
          <h2 class="mt-1.5 font-ornate text-2xl font-bold text-wow-text-bright group-hover:text-white">
            {{ exp.name }}
          </h2>

          <p class="mt-3 text-sm text-wow-text-muted leading-relaxed flex-1">
            {{ exp.description }}
          </p>

          <blockquote
            class="mt-4 pt-4 border-t border-wow-border/20 font-lore italic text-sm text-wow-text/85"
          >
            "{{ exp.loreQuote }}"
          </blockquote>

          <div class="mt-5 flex items-center justify-between text-xs text-wow-text-muted">
            <div class="flex items-center gap-4">
              <span class="inline-flex items-center gap-1.5">
                <MapPin class="w-3.5 h-3.5 text-wow-accent" />
                {{ exp.locationCount }} Locations
              </span>
              <span class="inline-flex items-center gap-1.5">
                <Music class="w-3.5 h-3.5 text-wow-accent" />
                {{ exp.trackCount }} Tracks
              </span>
            </div>

            <span
              class="inline-flex items-center gap-1 font-display uppercase tracking-wider text-wow-accent-light group-hover:translate-x-1 transition-transform"
            >
              Enter
              <ArrowRight class="w-3.5 h-3.5" />
            </span>
          </div>
        </div>
      </RouterLink>
    </div>
  </section>
</template>
