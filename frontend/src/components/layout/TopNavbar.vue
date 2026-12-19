<script setup lang="ts">
import { ref } from 'vue';
import { RouterLink, useRoute } from 'vue-router';
import {
  Compass,
  Heart,
  Layers,
  Map,
  Menu,
  Radio,
  Search,
  Skull,
  Swords,
  X,
} from 'lucide-vue-next';
import { useFavoritesStore } from '@/stores/favorites';
import ThemeSwitcher from './ThemeSwitcher.vue';

defineEmits<{
  openSearch: [];
}>();

const route = useRoute();
const favoritesStore = useFavoritesStore();
const mobileMenuOpen = ref(false);

const navLinks = [
  { label: 'Explore', to: '/', icon: Compass, exact: true },
  { label: 'Expansions', to: '/expansions', icon: Layers, exact: false },
  { label: 'Zones', to: '/zones', icon: Map, exact: false },
  { label: 'Dungeons', to: '/dungeons', icon: Swords, exact: false },
  { label: 'Raids', to: '/raids', icon: Skull, exact: false },
  { label: 'Favorites', to: '/favorites', icon: Heart, exact: false },
];

function isActive(link: { to: string; exact: boolean }): boolean {
  if (link.exact) return route.path === link.to;
  return route.path.startsWith(link.to);
}
</script>

<template>
  <header
    class="sticky top-0 z-40 border-b border-wow-border-strong/30 bg-gradient-to-b from-wow-bg/95 via-wow-surface-950/90 to-wow-surface-950/75 backdrop-blur-xl transition-colors duration-300"
  >
    <div class="max-w-[1600px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3 sm:gap-4">
      <!-- Brand Emblem -->
      <RouterLink to="/" class="flex items-center gap-3 group shrink-0">
        <div
          class="w-10 h-10 rounded-xl bg-gradient-to-br from-wow-accent-mid via-wow-accent-dark to-wow-border-dim p-[1.5px] shadow-[0_0_20px_var(--wow-glow)] group-hover:shadow-[0_0_26px_var(--wow-glow-strong)] transition-all duration-300"
        >
          <div
            class="w-full h-full rounded-[10px] bg-gradient-to-b from-wow-surface-850 to-wow-surface-950 flex items-center justify-center"
          >
            <Radio class="w-5 h-5 text-wow-accent-light" />
          </div>
        </div>
        <div class="leading-tight">
          <span class="block font-ornate text-base sm:text-lg tracking-wider wow-text-gold font-bold">
            WoWRadio
          </span>
          <span class="hidden sm:block text-[10px] font-display uppercase tracking-[0.22em] text-wow-text-dim">
            Azeroth Ambient Portal
          </span>
        </div>
      </RouterLink>

      <!-- Desktop Navigation -->
      <nav class="hidden lg:flex items-center gap-1">
        <RouterLink
          v-for="link in navLinks"
          :key="link.to"
          :to="link.to"
          class="relative inline-flex items-center gap-2 px-3.5 py-2 rounded-xl font-display text-xs uppercase tracking-wider transition-all"
          :class="
            isActive(link)
              ? 'text-wow-text-bright bg-wow-accent/16 border border-wow-accent-mid/50 shadow-[inset_0_1px_0_var(--wow-inset-light)]'
              : 'text-wow-text-soft hover:text-wow-text-bright hover:bg-white/5 border border-transparent'
          "
        >
          <component :is="link.icon" class="w-3.5 h-3.5 text-wow-accent" />
          <span>{{ link.label }}</span>
          <span
            v-if="link.to === '/favorites' && favoritesStore.totalFavoritesCount > 0"
            class="ml-0.5 px-1.5 py-0.2 rounded-full text-[10px] font-sans bg-wow-accent/25 text-wow-accent-bright"
          >
            {{ favoritesStore.totalFavoritesCount }}
          </span>
        </RouterLink>
      </nav>

      <!-- Right: Theme Switcher, Quick Search & Mobile Menu -->
      <div class="flex items-center gap-2">
        <ThemeSwitcher />

        <button
          type="button"
          class="inline-flex items-center gap-2 px-2.5 sm:px-3 py-2 rounded-xl wow-stone-button text-xs cursor-pointer"
          @click="$emit('openSearch')"
        >
          <Search class="w-3.5 h-3.5 text-wow-accent" />
          <span class="hidden md:inline text-wow-text-soft">Search Azeroth...</span>
          <kbd
            class="hidden xl:inline-block px-1.5 py-0.5 text-[10px] font-mono rounded bg-black/50 border border-wow-border/30 text-wow-text-dim"
          >
            Ctrl K
          </kbd>
        </button>

        <button
          type="button"
          class="lg:hidden p-2 rounded-xl wow-stone-button text-wow-accent-light cursor-pointer"
          :aria-label="mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'"
          @click="mobileMenuOpen = !mobileMenuOpen"
        >
          <X v-if="mobileMenuOpen" class="w-5 h-5" />
          <Menu v-else class="w-5 h-5" />
        </button>
      </div>
    </div>

    <!-- Mobile Navigation Drawer -->
    <div
      v-if="mobileMenuOpen"
      class="lg:hidden border-t border-wow-border-strong/25 bg-wow-surface-950/98 backdrop-blur-xl px-4 py-3 space-y-1"
    >
      <RouterLink
        v-for="link in navLinks"
        :key="link.to"
        :to="link.to"
        class="flex items-center justify-between px-3.5 py-2.5 rounded-xl font-display text-xs uppercase tracking-wider transition-colors"
        :class="
          isActive(link)
            ? 'text-wow-text-bright bg-wow-accent/18 border border-wow-accent-mid/45'
            : 'text-wow-text-soft hover:text-wow-text-bright hover:bg-white/5'
        "
        @click="mobileMenuOpen = false"
      >
        <span class="inline-flex items-center gap-2.5">
          <component :is="link.icon" class="w-4 h-4 text-wow-accent" />
          {{ link.label }}
        </span>
        <span
          v-if="link.to === '/favorites' && favoritesStore.totalFavoritesCount > 0"
          class="px-2 py-0.5 rounded-full text-[10px] bg-wow-accent/25 text-wow-accent-bright"
        >
          {{ favoritesStore.totalFavoritesCount }}
        </span>
      </RouterLink>
    </div>
  </header>
</template>
