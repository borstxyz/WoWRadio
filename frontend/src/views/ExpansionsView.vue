<script setup lang="ts">
import { RouterLink } from 'vue-router';
import { ArrowRight, Flame, MapPin, Music, Play, Shield, Snowflake } from 'lucide-vue-next';
import { toThumbUrl } from '@/utils/format';
import { useContentStore } from '@/stores/content';
import { usePlayerStore } from '@/stores/player';
import type { ExpansionId } from '@/types';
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
</script>

<template>
  <section class="max-w-[1600px] mx-auto px-4 sm:px-6 pt-8 sm:pt-12 pb-36">
    <!-- Header -->
    <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-6 mb-10">
      <div class="max-w-3xl">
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

      <img
        src="/branding/wowradio-mark.png"
        alt="WoWRadio"
        class="hidden lg:block w-24 h-24 xl:w-28 xl:h-28 shrink-0 object-contain drop-shadow-[0_8px_28px_rgba(0,0,0,0.8)]"
      />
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
        class="group relative rounded-lg overflow-hidden wow-parchment-card flex flex-col hover:-translate-y-0.5"
      >
        <!-- Artwork Header -->
        <div class="relative aspect-[16/10] overflow-hidden border-b border-wow-border/40 bg-black">
          <img
            :src="toThumbUrl(exp.bannerArtwork)"
            :alt="exp.name"
            loading="lazy"
            decoding="async"
            class="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
          <div
            class="absolute inset-0 bg-gradient-to-t from-wow-surface-950 via-wow-surface-950/35 to-transparent"
          ></div>

          <div class="absolute top-3 left-3 flex items-center gap-2">
            <span
              class="w-8 h-8 rounded-md bg-black/80 border border-wow-border-strong/65 flex items-center justify-center text-wow-accent-light"
            >
              <component :is="iconFor(exp.emblemIcon)" class="w-4 h-4" />
            </span>
            <span
              class="px-2 py-0.5 rounded bg-black/80 border border-wow-border/45 font-mono text-xs text-wow-text"
            >
              {{ exp.releaseYear }}
            </span>
          </div>

          <button
            type="button"
            class="absolute bottom-3 right-3 inline-flex items-center gap-2 px-3 py-1.5 rounded-md wow-gold-button font-display text-[11px] uppercase tracking-wider font-bold cursor-pointer"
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
