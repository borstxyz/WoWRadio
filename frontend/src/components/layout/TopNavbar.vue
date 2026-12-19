<script setup lang="ts">
import { ref } from 'vue';
import { RouterLink, useRoute } from 'vue-router';
import {
  Compass,
  Heart,
  Layers,
  Map,
  Menu,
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
    class="sticky top-0 z-40 bg-gradient-to-b from-wow-surface-900 via-wow-surface-950 to-wow-bg border-b border-wow-border-strong/55 shadow-[0_6px_24px_rgba(0,0,0,0.75)]"
  >
    <div class="max-w-[1600px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3 sm:gap-4">
      <!-- Brand Emblem -->
      <RouterLink
        to="/"
        aria-label="WoWRadio — Azeroth Ambient Portal"
        class="flex items-center gap-2.5 sm:gap-3 group shrink-0"
      >
        <img
          src="/branding/wowradio-mark.png"
          alt="WoWRadio"
          class="h-11 w-11 sm:h-12 sm:w-12 object-contain drop-shadow-[0_2px_10px_rgba(0,0,0,0.75)] group-hover:drop-shadow-[0_0_16px_var(--wow-glow-strong)] group-hover:scale-105 transition-all duration-300"
        />
        <div class="leading-tight">
          <span class="block font-ornate text-base sm:text-lg tracking-wider wow-text-gold font-bold">
            WoWRadio
          </span>
          <span class="hidden sm:block text-[11px] font-sans font-medium tracking-wide text-wow-text-soft">
            Azeroth Ambient Portal
          </span>
        </div>
      </RouterLink>

      <!-- Desktop Navigation -->
      <nav class="hidden lg:flex items-center gap-1.5">
        <RouterLink
          v-for="link in navLinks"
          :key="link.to"
          :to="link.to"
          class="relative inline-flex items-center gap-2 px-3.5 py-2 rounded-md font-sans text-[13px] font-semibold tracking-wide transition-colors"
          :class="
            isActive(link)
              ? 'text-wow-accent-bright bg-wow-accent/18 border border-wow-accent-mid/75 shadow-[inset_0_1px_0_var(--wow-inset-light)]'
              : 'text-wow-text-heading/90 hover:text-white hover:bg-white/8 border border-transparent'
          "
        >
          <component
            :is="link.icon"
            class="w-4 h-4 shrink-0"
            :class="isActive(link) ? 'text-wow-accent-mid' : 'text-wow-accent/90'"
          />
          <span>{{ link.label }}</span>
          <span
            v-if="link.to === '/favorites' && favoritesStore.totalFavoritesCount > 0"
            class="ml-0.5 px-1.5 py-0.5 rounded text-[10px] font-bold leading-none bg-wow-accent/30 text-wow-accent-bright border border-wow-accent-mid/40"
          >
            {{ favoritesStore.totalFavoritesCount }}
          </span>
          <span
            v-if="isActive(link)"
            class="absolute inset-x-2 -bottom-[1px] h-[2px] rounded-full bg-wow-accent-mid"
          ></span>
        </RouterLink>
      </nav>

      <!-- Right: Theme Switcher, Quick Search & Mobile Menu -->
      <div class="flex items-center gap-2">
        <ThemeSwitcher />

        <button
          type="button"
          class="inline-flex items-center gap-2 px-3 py-2 rounded-md wow-stone-button text-[13px] font-sans font-medium cursor-pointer"
          @click="$emit('openSearch')"
        >
          <Search class="w-4 h-4 text-wow-accent" />
          <span class="hidden md:inline text-wow-text-heading">Search...</span>
          <kbd
            class="hidden xl:inline-block px-1.5 py-0.5 text-[10px] font-mono rounded bg-black/55 border border-wow-border/45 text-wow-text-soft"
          >
            Ctrl K
          </kbd>
        </button>

        <button
          type="button"
          class="lg:hidden p-2 rounded-md wow-stone-button text-wow-accent-light cursor-pointer"
          :aria-label="mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'"
          @click="mobileMenuOpen = !mobileMenuOpen"
        >
          <X v-if="mobileMenuOpen" class="w-5 h-5" />
          <Menu v-else class="w-5 h-5" />
        </button>
      </div>
    </div>

    <!-- Subtle heraldic trim bar -->
    <div class="wow-trim-line"></div>

    <!-- Mobile Navigation Drawer -->
    <div
      v-if="mobileMenuOpen"
      class="lg:hidden border-t border-wow-border/35 bg-wow-surface-950 px-4 py-3 space-y-1"
    >
      <RouterLink
        v-for="link in navLinks"
        :key="link.to"
        :to="link.to"
        class="flex items-center justify-between px-3.5 py-2.5 rounded-md font-sans text-sm font-semibold tracking-wide transition-colors"
        :class="
          isActive(link)
            ? 'text-wow-accent-bright bg-wow-accent/18 border border-wow-accent-mid/65'
            : 'text-wow-text-heading/90 hover:text-white hover:bg-white/8 border border-transparent'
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
