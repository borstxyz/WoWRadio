<script setup lang="ts">
withDefaults(
  defineProps<{
    label?: string;
  }>(),
  {
    label: 'Summoning the archives of Azeroth...',
  },
);
</script>

<template>
  <div class="flex flex-col items-center justify-center py-20 px-4 text-center">
    <div class="relative w-14 h-14 flex items-center justify-center">
      <div
        class="absolute inset-0 rounded-full border-2 border-wow-accent/25 border-t-wow-accent-light animate-spin"
      ></div>
      <div
        class="absolute inset-2 rounded-full border border-wow-accent/40 border-b-wow-accent-dark animate-spin"
        style="animation-direction: reverse; animation-duration: 1.6s"
      ></div>
      <div class="w-2.5 h-2.5 rounded-full bg-wow-accent-light shadow-[0_0_16px_var(--wow-glow-strong)]"></div>
    </div>
    <p class="mt-4 font-display text-sm tracking-widest uppercase text-wow-accent">
      {{ label }}
    </p>
  </div>
</template>
