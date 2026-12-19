<script setup lang="ts">
import { ref } from 'vue';
import { onClickOutside, useEventListener } from '@vueuse/core';
import { Check, ChevronDown, Flame, Palette, Shield, Snowflake, Sparkles } from 'lucide-vue-next';
import { useThemeStore, type ThemePresetMeta } from '@/stores/theme';

const themeStore = useThemeStore();
const open = ref(false);
const dropdownRef = ref<HTMLElement | null>(null);

onClickOutside(dropdownRef, () => {
  open.value = false;
});

useEventListener(window, 'keydown', (e: KeyboardEvent) => {
  if (e.key === 'Escape' && open.value) {
    open.value = false;
  }
});

function iconFor(icon: ThemePresetMeta['icon']) {
  switch (icon) {
    case 'flame':
      return Flame;
    case 'snowflake':
      return Snowflake;
    default:
      return Shield;
  }
}

function handlePickTheme(preset: ThemePresetMeta): void {
  themeStore.setTheme(preset.id);
}
</script>

<template>
  <div ref="dropdownRef" class="relative">
    <!-- Navbar Theme Switcher Trigger -->
    <button
      type="button"
      class="inline-flex items-center gap-2 px-2.5 sm:px-3 py-2 rounded-xl wow-stone-button text-xs cursor-pointer"
      :aria-expanded="open"
      aria-haspopup="menu"
      title="Change expansion theme"
      @click="open = !open"
    >
      <span
        class="w-2.5 h-2.5 rounded-full shrink-0 ring-2 ring-white/15 transition-colors duration-300"
        :style="{
          backgroundColor: themeStore.activePreset.swatches[2],
          boxShadow: `0 0 10px ${themeStore.activePreset.swatches[2]}`,
        }"
      ></span>
      <component
        :is="iconFor(themeStore.activePreset.icon)"
        class="w-3.5 h-3.5 text-wow-accent shrink-0"
      />
      <span class="hidden sm:inline font-display tracking-wide text-wow-text-soft">
        {{ themeStore.autoSyncExpansion ? 'Auto' : themeStore.activePreset.shortName }}
      </span>
      <ChevronDown
        class="w-3.5 h-3.5 text-wow-text-dim transition-transform duration-200"
        :class="{ 'rotate-180': open }"
      />
    </button>

    <!-- Theme Picker Popover -->
    <Transition name="page-fade">
      <div
        v-if="open"
        role="menu"
        class="absolute right-0 mt-2.5 w-80 max-w-[calc(100vw-2rem)] wow-panel rounded-2xl p-3.5 shadow-2xl z-50"
      >
        <div class="flex items-center justify-between px-1 pb-2.5 border-b border-wow-border/25">
          <div class="flex items-center gap-2">
            <Palette class="w-4 h-4 text-wow-accent" />
            <span class="font-display text-xs uppercase tracking-[0.18em] text-wow-accent-light">
              Realm Theme
            </span>
          </div>
          <span class="text-[10px] font-display uppercase tracking-wider text-wow-text-dim">
            Expansion Cover
          </span>
        </div>

        <!-- Three Expansion Theme Cards -->
        <div class="mt-2.5 space-y-2">
          <button
            v-for="preset in themeStore.presets"
            :key="preset.id"
            type="button"
            role="menuitemradio"
            :aria-checked="themeStore.activeTheme === preset.id"
            class="w-full text-left p-2.5 rounded-xl border transition-all cursor-pointer flex items-start gap-3"
            :class="
              themeStore.activeTheme === preset.id
                ? 'bg-wow-accent/14 border-wow-accent-light/70 shadow-[0_0_18px_var(--wow-glow-soft)]'
                : 'bg-black/30 hover:bg-white/5 border-wow-border/20 hover:border-wow-border/50'
            "
            @click="handlePickTheme(preset)"
          >
            <!-- Theme Icon Emblem -->
            <div
              class="w-9 h-9 rounded-lg border flex items-center justify-center shrink-0 mt-0.5"
              :style="{
                backgroundColor: preset.swatches[0],
                borderColor: `${preset.swatches[1]}cc`,
                color: preset.swatches[2],
              }"
            >
              <component :is="iconFor(preset.icon)" class="w-4 h-4" />
            </div>

            <!-- Theme Info + Palette Swatches -->
            <div class="min-w-0 flex-1">
              <div class="flex items-center justify-between gap-2">
                <p class="font-display text-xs font-semibold text-wow-text-heading truncate">
                  {{ preset.name }}
                </p>
                <div class="flex items-center gap-1 shrink-0">
                  <span
                    v-for="(swatch, idx) in preset.swatches"
                    :key="idx"
                    class="w-2.5 h-2.5 rounded-full border border-white/20"
                    :style="{ backgroundColor: swatch }"
                  ></span>
                  <Check
                    v-if="themeStore.activeTheme === preset.id"
                    class="w-3.5 h-3.5 text-wow-accent-light ml-1"
                  />
                </div>
              </div>
              <p class="text-[10px] uppercase tracking-wider font-display text-wow-text-dim mt-0.5">
                {{ preset.era }}
              </p>
              <p class="text-[11px] text-wow-text-muted leading-snug mt-1">
                {{ preset.description }}
              </p>
            </div>
          </button>
        </div>

        <!-- Optional Auto-Sync with Active Expansion -->
        <div class="mt-3 pt-2.5 border-t border-wow-border/25">
          <button
            type="button"
            class="w-full flex items-center justify-between gap-3 px-2.5 py-2 rounded-xl bg-black/30 hover:bg-white/5 border border-wow-border/20 transition-colors cursor-pointer"
            @click="themeStore.toggleAutoSync()"
          >
            <div class="flex items-center gap-2 text-left min-w-0">
              <Sparkles class="w-3.5 h-3.5 text-wow-accent shrink-0" />
              <div class="min-w-0">
                <p class="font-display text-[11px] text-wow-text-heading tracking-wide">
                  Auto-match Expansion
                </p>
                <p class="text-[10px] text-wow-text-dim truncate">
                  Shift colors as you explore realms
                </p>
              </div>
            </div>

            <span
              class="relative inline-flex h-5 w-9 shrink-0 rounded-full border transition-colors duration-200"
              :class="
                themeStore.autoSyncExpansion
                  ? 'bg-wow-accent/35 border-wow-accent-light'
                  : 'bg-black/50 border-wow-border/35'
              "
            >
              <span
                class="inline-block h-3.5 w-3.5 rounded-full my-auto transition-transform duration-200"
                :class="
                  themeStore.autoSyncExpansion
                    ? 'translate-x-4 bg-wow-accent-light shadow-[0_0_8px_var(--wow-glow-strong)]'
                    : 'translate-x-0.5 bg-wow-text-dim'
                "
              ></span>
            </span>
          </button>
        </div>
      </div>
    </Transition>
  </div>
</template>
