<script setup lang="ts">
import { computed } from 'vue';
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

const options = computed(() => buildParticleOptions(props.preset));
</script>

<template>
  <div class="absolute inset-0 pointer-events-none overflow-hidden">
    <vue-particles
      :id="`${id}-${preset}`"
      :key="`${id}-${preset}`"
      :options="options"
      class="w-full h-full"
    />
  </div>
</template>
