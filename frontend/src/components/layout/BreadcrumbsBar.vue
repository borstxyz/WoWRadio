<script setup lang="ts">
import { computed } from 'vue';
import { RouterLink, useRoute } from 'vue-router';
import { ChevronRight, Home } from 'lucide-vue-next';
import { useContentStore } from '@/stores/content';
import type { BreadcrumbItem, ExpansionId } from '@/types';

const route = useRoute();
const contentStore = useContentStore();

const breadcrumbs = computed<BreadcrumbItem[]>(() => {
  const items: BreadcrumbItem[] = [{ label: 'Azeroth', to: '/' }];

  if (route.name === 'explore') {
    return [];
  }

  if (route.name === 'expansions') {
    items.push({ label: 'Expansions' });
  } else if (route.name === 'expansion-detail') {
    const slug = String(route.params.slug ?? '') as ExpansionId;
    const exp = contentStore.getExpansionById(slug);
    items.push({ label: 'Expansions', to: '/expansions' });
    items.push({ label: exp?.name ?? slug });
  } else if (route.name === 'location-detail') {
    const slug = String(route.params.slug ?? '');
    const loc = contentStore.getLocationBySlug(slug);
    if (loc) {
      const exp = contentStore.getExpansionById(loc.expansionId);
      const cat = contentStore.getCategoryById(loc.categoryId);
      items.push({ label: 'Expansions', to: '/expansions' });
      items.push({
        label: exp?.shortName ?? loc.expansionId,
        to: `/expansions/${loc.expansionId}`,
      });
      if (cat) {
        items.push({ label: cat.name });
      }
      items.push({ label: loc.name });
    } else {
      items.push({ label: slug });
    }
  } else if (route.name === 'zones') {
    items.push({ label: 'Zones & Landscapes' });
  } else if (route.name === 'dungeons') {
    items.push({ label: 'Dungeons' });
  } else if (route.name === 'raids') {
    items.push({ label: 'Raids' });
  } else if (route.name === 'cities') {
    items.push({ label: 'Cities' });
  } else if (route.name === 'favorites') {
    items.push({ label: 'Favorites' });
  }

  return items;
});
</script>

<template>
  <div
    v-if="breadcrumbs.length > 0"
    class="relative z-20 border-b border-wow-border/15 bg-wow-surface-950/75 backdrop-blur-md transition-colors duration-300"
  >
    <nav
      aria-label="Breadcrumb"
      class="max-w-[1600px] mx-auto px-4 sm:px-6 py-2.5 flex items-center flex-wrap gap-1.5 text-xs"
    >
      <template v-for="(crumb, idx) in breadcrumbs" :key="`${crumb.label}-${idx}`">
        <ChevronRight v-if="idx > 0" class="w-3.5 h-3.5 text-wow-text-faint shrink-0" />
        <RouterLink
          v-if="crumb.to && idx < breadcrumbs.length - 1"
          :to="crumb.to"
          class="inline-flex items-center gap-1.5 text-wow-text-muted hover:text-wow-accent-light transition-colors font-display tracking-wide"
        >
          <Home v-if="idx === 0" class="w-3.5 h-3.5 text-wow-accent" />
          <span>{{ crumb.label }}</span>
        </RouterLink>
        <span
          v-else
          class="font-display tracking-wide"
          :class="idx === breadcrumbs.length - 1 ? 'text-wow-text-heading font-semibold' : 'text-wow-text-dim'"
        >
          {{ crumb.label }}
        </span>
      </template>
    </nav>
  </div>
</template>
