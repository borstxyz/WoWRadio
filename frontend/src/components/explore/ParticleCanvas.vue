<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import type { ParticlePreset } from '@/types';
import { buildParticleOptions } from '@/composables/useParticleConfig';

const props = withDefaults(
  defineProps<{
    preset: ParticlePreset;
    id?: string;
  }>(),
  {
    id: 'wowradio-particles',
  },
);

const shouldRender = ref(true);

function updateVisibility(): void {
  const prefersReduced =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const tabHidden = typeof document !== 'undefined' && document.visibilityState === 'hidden';
  shouldRender.value = !prefersReduced && !tabHidden;
}

onMounted(() => {
  updateVisibility();
  document.addEventListener('visibilitychange', updateVisibility);
});

onBeforeUnmount(() => {
  document.removeEventListener('visibilitychange', updateVisibility);
});

const options = computed(() => buildParticleOptions(props.preset));
</script>

<template>
  <div v-if="shouldRender" class="absolute inset-0 pointer-events-none overflow-hidden">
    <vue-particles
      :id="`${id}-${preset}`"
      :key="`${id}-${preset}`"
      :options="options"
      class="w-full h-full"
    />
  </div>
</template>
