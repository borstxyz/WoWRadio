<script setup lang="ts">
import { AlertTriangle, RotateCcw } from 'lucide-vue-next';

defineProps<{
  message: string;
}>();

defineEmits<{
  retry: [];
}>();
</script>

<template>
  <div class="wow-panel rounded-2xl p-6 sm:p-8 max-w-xl mx-auto my-12 text-center">
    <div
      class="w-12 h-12 mx-auto rounded-full bg-red-950/70 border border-red-500/50 flex items-center justify-center text-red-300 mb-4"
    >
      <AlertTriangle class="w-6 h-6" />
    </div>
    <h2 class="font-display text-lg text-wow-text-heading tracking-wide">
      Archive Connection Interrupted
    </h2>
    <p class="mt-2 text-sm text-wow-text-muted leading-relaxed">
      {{ message }}
    </p>
    <button
      type="button"
      class="mt-5 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl wow-gold-button font-display text-xs uppercase tracking-widest font-bold cursor-pointer"
      @click="$emit('retry')"
    >
      <RotateCcw class="w-4 h-4" />
      <span>Reconnect to Azeroth</span>
    </button>
  </div>
</template>
