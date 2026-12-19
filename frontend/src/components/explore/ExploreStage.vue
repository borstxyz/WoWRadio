<script setup lang="ts">
import { computed } from 'vue';
import type { Location } from '@/types';
import ParticleCanvas from './ParticleCanvas.vue';

const props = defineProps<{
  location: Location | null;
  particleId?: string;
}>();

const artworkStyle = computed(() => {
  if (!props.location?.artworkFilter) return undefined;
  return { filter: props.location.artworkFilter };
});

const glowStyle = computed(() => {
  const glow = props.location?.theme.glow ?? 'var(--wow-glow)';
  const vignette = props.location?.theme.vignette ?? 'rgba(10, 9, 7, 0.8)';
  return {
    background: `
      radial-gradient(ellipse 68% 55% at 50% 34%, ${glow} 0%, transparent 68%),
      radial-gradient(ellipse at center, transparent 28%, ${vignette} 100%),
      linear-gradient(180deg, rgba(10, 9, 7, 0.62) 0%, rgba(10, 9, 7, 0.22) 38%, rgba(10, 9, 7, 0.72) 82%, var(--wow-bg) 100%)
    `,
  };
});
</script>

<template>
  <div class="fixed inset-0 z-0 overflow-hidden bg-wow-bg select-none pointer-events-none">
    <!-- Smooth crossfade between Azeroth location landscapes -->
    <Transition name="artwork-crossfade">
      <div
        v-if="location"
        :key="location.slug"
        class="absolute inset-0"
      >
        <img
          :src="location.artwork"
          :alt="location.name"
          :style="artworkStyle"
          class="w-full h-full object-cover animate-ken-burns opacity-90"
        />
      </div>
    </Transition>

    <!-- Dynamic atmospheric vignette & color-graded lighting matching the selected zone -->
    <div
      class="absolute inset-0 transition-all duration-1000"
      :style="glowStyle"
    ></div>

    <!-- Subtle environmental particles powered by @tsparticles -->
    <ParticleCanvas
      v-if="location"
      :preset="location.particlePreset"
      :id="particleId ?? 'explore-stage'"
    />
  </div>
</template>
