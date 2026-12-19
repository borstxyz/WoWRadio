<script setup lang="ts">
import { Compass, Castle, Swords, Skull, Sparkles, LayoutGrid } from 'lucide-vue-next';
import type { Category, CategoryId } from '@/types';

defineProps<{
  categories: Category[];
  modelValue: CategoryId | 'all';
  showAllOption?: boolean;
  counts?: Partial<Record<CategoryId | 'all', number>>;
}>();

defineEmits<{
  'update:modelValue': [value: CategoryId | 'all'];
}>();

function iconFor(id: string) {
  switch (id) {
    case 'zones-landscapes':
      return Compass;
    case 'cities':
      return Castle;
    case 'dungeons':
      return Swords;
    case 'raids':
      return Skull;
    case 'special-ambience':
      return Sparkles;
    default:
      return LayoutGrid;
  }
}
</script>

<template>
  <div class="flex flex-wrap items-center gap-2">
    <button
      v-if="showAllOption"
      type="button"
      class="inline-flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-display uppercase tracking-wider border transition-colors cursor-pointer"
      :class="
        modelValue === 'all'
          ? 'wow-gold-button font-bold'
          : 'wow-stone-button'
      "
      @click="$emit('update:modelValue', 'all')"
    >
      <LayoutGrid class="w-3.5 h-3.5" />
      <span>All</span>
      <span v-if="counts?.all !== undefined" class="opacity-75 text-[11px]">
        ({{ counts.all }})
      </span>
    </button>

    <button
      v-for="cat in categories"
      :key="cat.id"
      type="button"
      class="inline-flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-display uppercase tracking-wider border transition-colors cursor-pointer"
      :class="
        modelValue === cat.id
          ? 'wow-gold-button font-bold'
          : 'wow-stone-button'
      "
      @click="$emit('update:modelValue', cat.id)"
    >
      <component :is="iconFor(cat.id)" class="w-3.5 h-3.5" />
      <span>{{ cat.name }}</span>
      <span v-if="counts?.[cat.id] !== undefined" class="opacity-75 text-[11px]">
        ({{ counts[cat.id] }})
      </span>
    </button>
  </div>
</template>
