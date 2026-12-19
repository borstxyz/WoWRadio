<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { RouterView, useRoute } from 'vue-router';
import { useEventListener } from '@vueuse/core';
import { useContentStore } from '@/stores/content';
import { useThemeStore } from '@/stores/theme';
import TopNavbar from '@/components/layout/TopNavbar.vue';
import BreadcrumbsBar from '@/components/layout/BreadcrumbsBar.vue';
import GlobalSearchModal from '@/components/layout/GlobalSearchModal.vue';
import YouTubePlayerHost from '@/components/player/YouTubePlayerHost.vue';
import PersistentPlayerBar from '@/components/player/PersistentPlayerBar.vue';

const route = useRoute();
const contentStore = useContentStore();
useThemeStore(); // ensure active WoW Classic accent attribute is applied immediately
const searchOpen = ref(false);

onMounted(() => {
  contentStore.initialize();
});

// Keyboard shortcut Ctrl+K / Cmd+K for quick Azeroth search
useEventListener(window, 'keydown', (e: KeyboardEvent) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    searchOpen.value = !searchOpen.value;
  }
});
</script>

<template>
  <div class="min-h-screen flex flex-col bg-wow-bg text-wow-text relative">
    <!-- Subtle WoW Classic ambient backdrop for catalog pages -->
    <div
      v-if="route.name !== 'explore'"
      class="fixed inset-0 z-0 pointer-events-none"
      style="
        background:
          radial-gradient(ellipse 80% 42% at 50% 0%, var(--wow-glow-soft), transparent 62%),
          radial-gradient(ellipse 55% 40% at 85% 95%, var(--wow-secondary-glow), transparent 60%),
          var(--wow-bg);
      "
    ></div>

    <!-- Top Classic WoW Navigation -->
    <TopNavbar @open-search="searchOpen = true" />

    <!-- Breadcrumbs (hidden on fullscreen Explore Mode) -->
    <BreadcrumbsBar />

    <!-- Main Content Views with Soft Transitions -->
    <main class="relative z-10 flex-1">
      <RouterView v-slot="{ Component }">
        <Transition name="page-fade" mode="out-in">
          <component :is="Component" />
        </Transition>
      </RouterView>
    </main>

    <!-- Global Search Modal -->
    <GlobalSearchModal :open="searchOpen" @close="searchOpen = false" />

    <!-- Globally Mounted Persistent YouTube IFrame Player (Never Interrupted on Navigation) -->
    <YouTubePlayerHost />

    <!-- Fixed Bottom Music Player Bar -->
    <PersistentPlayerBar />
  </div>
</template>
