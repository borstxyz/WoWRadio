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
        classes: 'border-[#c89d46]/70 bg-[#2b2010]/90 text-[#ffe680]',
      };
    case 'tbc':
      return {
        label: props.compact ? 'TBC' : 'Burning Crusade',
        classes: 'border-[#5a8c62]/70 bg-[#162418]/90 text-[#b7d9b8]',
      };
    case 'wotlk':
      return {
        label: props.compact ? 'WotLK' : 'Wrath of the Lich King',
        classes: 'border-[#52789e]/70 bg-[#121e2b]/90 text-[#bcd4eb]',
      };
  }
});
</script>

<template>
  <span
    class="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-display font-semibold tracking-wider uppercase border"
    :class="badgeMeta.classes"
  >
    {{ badgeMeta.label }}
  </span>
</template>
