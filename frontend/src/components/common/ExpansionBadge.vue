<script setup lang="ts">
import { computed } from 'vue';
import type { ExpansionId } from '@/types';

const props = defineProps<{
  expansionId: ExpansionId;
  compact?: boolean;
}>();

const badgeMeta = computed(() => {
  switch (props.expansionId) {
    case 'classic':
      return {
        label: props.compact ? 'Classic' : 'WoW Classic',
        classes: 'border-[#d6aa4e]/55 bg-[#d6aa4e]/14 text-[#f5d88b]',
      };
    case 'tbc':
      return {
        label: props.compact ? 'TBC' : 'Burning Crusade',
        classes: 'border-[#45c49e]/55 bg-[#45c49e]/14 text-[#8ef7d2]',
      };
    case 'wotlk':
      return {
        label: props.compact ? 'WotLK' : 'Wrath of the Lich King',
        classes: 'border-[#6db4e8]/55 bg-[#6db4e8]/14 text-[#b5e0ff]',
      };
  }
});
</script>

<template>
  <span
    class="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] sm:text-[11px] font-display font-semibold tracking-wider uppercase border backdrop-blur-sm"
    :class="badgeMeta.classes"
  >
    {{ badgeMeta.label }}
  </span>
</template>
