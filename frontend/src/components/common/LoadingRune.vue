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
    <div class="relative w-20 h-20 flex items-center justify-center">
      <div
        class="absolute inset-0 rounded-full border-2 border-wow-accent/25 border-t-wow-accent-light animate-spin"
      ></div>
      <div
        class="absolute inset-1.5 rounded-full border border-wow-accent/40 border-b-wow-accent-dark animate-spin"
        style="animation-direction: reverse; animation-duration: 1.8s"
      ></div>
      <img
        src="/branding/wowradio-mark.png"
        alt="WoWRadio"
        class="w-12 h-12 object-contain drop-shadow-[0_0_14px_var(--wow-glow-strong)] animate-pulse"
      />
    </div>
    <p class="mt-4 font-display text-sm tracking-widest uppercase text-wow-accent">
      {{ label }}
    </p>
  </div>
</template>
