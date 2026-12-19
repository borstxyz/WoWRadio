<script setup lang="ts">
import { computed } from 'vue';
import type { Location } from '@/types';
import { useExploreStore } from '@/stores/explore';
import ParticleCanvas from './ParticleCanvas.vue';

const props = defineProps<{
  location: Location | null;
  particleId?: string;
}>();

const exploreStore = useExploreStore();

// Pure gradient color-grading overlay (replaces slow CSS hue-rotate filters on animated images)
const glowStyle = computed(() => {
  const glow = props.location?.theme.glow ?? 'var(--wow-glow)';
  const vignette = props.location?.theme.vignette ?? 'rgba(12, 10, 8, 0.8)';
  return {
    background: `
      radial-gradient(ellipse 68% 55% at 50% 34%, ${glow} 0%, transparent 66%),
      radial-gradient(ellipse at center, transparent 26%, ${vignette} 100%),
      linear-gradient(180deg, rgba(12, 10, 8, 0.62) 0%, rgba(12, 10, 8, 0.25) 40%, rgba(12, 10, 8, 0.78) 82%, var(--wow-bg) 100%)
    `,
  };
});
</script>

<template>
  <div class="fixed inset-0 z-0 overflow-hidden bg-wow-bg select-none pointer-events-none">
    <!-- Fast GPU-composited crossfade between Azeroth location landscapes -->
    <Transition name="artwork-crossfade">
      <div
        v-if="location"
        :key="location.slug"
        class="absolute inset-0"
      >
        <img
          :src="location.artwork"
          :alt="location.name"
          decoding="async"
          fetchpriority="high"
          class="w-full h-full object-cover animate-ken-burns opacity-90"
        />
      </div>
    </Transition>

    <!-- Atmospheric vignette & subtle zone tint overlay -->
    <div
      class="absolute inset-0 transition-opacity duration-500"
      :style="glowStyle"
    ></div>

    <!-- Lightweight environmental particles (can be toggled off for maximum FPS) -->
    <ParticleCanvas
      v-if="location && exploreStore.particlesEnabled"
      :preset="location.particlePreset"
      :id="particleId ?? 'explore-stage'"
    />
  </div>
</template>
