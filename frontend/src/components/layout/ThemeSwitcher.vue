<script setup lang="ts">
import { ref } from 'vue';
import { onClickOutside, useEventListener } from '@vueuse/core';
import { Check, ChevronDown, Crown, Flame, Palette, Shield } from 'lucide-vue-next';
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
    case 'shield':
      return Shield;
    case 'flame':
      return Flame;
    default:
      return Crown;
  }
}

function handlePickTheme(preset: ThemePresetMeta): void {
  themeStore.setTheme(preset.id);
  open.value = false;
}
</script>

<template>
  <div ref="dropdownRef" class="relative">
    <!-- Navbar Classic Banner Accent Trigger -->
    <button
      type="button"
      class="inline-flex items-center gap-2 px-2.5 sm:px-3 py-2 rounded-md wow-stone-button text-xs cursor-pointer"
      :aria-expanded="open"
      aria-haspopup="menu"
      title="Change WoW Classic banner accent"
      @click="open = !open"
    >
      <span
        class="w-2.5 h-2.5 rounded-sm rotate-45 shrink-0 ring-1 ring-white/25"
        :style="{ backgroundColor: themeStore.activePreset.swatches[1] }"
      ></span>
      <component
        :is="iconFor(themeStore.activePreset.icon)"
        class="w-3.5 h-3.5 text-wow-accent shrink-0"
      />
      <span class="hidden sm:inline font-sans text-[13px] font-semibold tracking-wide text-wow-text-heading">
        {{ themeStore.activePreset.shortName }}
      </span>
      <ChevronDown
        class="w-3.5 h-3.5 text-wow-text-dim transition-transform duration-150"
        :class="{ 'rotate-180': open }"
      />
    </button>

    <!-- Classic Banner Popover -->
    <Transition name="page-fade">
      <div
        v-if="open"
        role="menu"
        class="absolute right-0 mt-2 w-76 max-w-[calc(100vw-2rem)] wow-classic-frame rounded-lg p-3 z-50"
      >
        <div class="flex items-center justify-between px-1 pb-2 border-b border-wow-border/35">
          <div class="flex items-center gap-2">
            <Palette class="w-4 h-4 text-wow-accent" />
            <span class="font-display text-xs uppercase tracking-[0.16em] text-wow-accent-light">
              Classic Banner
            </span>
          </div>
          <span class="text-[10px] font-display uppercase tracking-wider text-wow-text-dim">
            UI Accent
          </span>
        </div>

        <div class="mt-2.5 space-y-1.5">
          <button
            v-for="preset in themeStore.presets"
            :key="preset.id"
            type="button"
            role="menuitemradio"
            :aria-checked="themeStore.activeTheme === preset.id"
            class="w-full text-left p-2.5 rounded-md border transition-colors cursor-pointer flex items-start gap-2.5"
            :class="
              themeStore.activeTheme === preset.id
                ? 'bg-wow-accent/14 border-wow-accent-mid'
                : 'bg-black/30 hover:bg-white/5 border-wow-border/25 hover:border-wow-border/60'
            "
            @click="handlePickTheme(preset)"
          >
            <div
              class="w-8 h-8 rounded-md border flex items-center justify-center shrink-0 mt-0.5"
              :style="{
                backgroundColor: preset.swatches[0],
                borderColor: preset.swatches[1],
                color: preset.swatches[2],
              }"
            >
              <component :is="iconFor(preset.icon)" class="w-4 h-4" />
            </div>

            <div class="min-w-0 flex-1">
              <div class="flex items-center justify-between gap-2">
                <p class="font-display text-xs font-semibold text-wow-text-heading truncate">
                  {{ preset.name }}
                </p>
                <div class="flex items-center gap-1 shrink-0">
                  <span
                    v-for="(swatch, idx) in preset.swatches"
                    :key="idx"
                    class="w-2.5 h-2.5 rounded-sm border border-white/25"
                    :style="{ backgroundColor: swatch }"
                  ></span>
                  <Check
                    v-if="themeStore.activeTheme === preset.id"
                    class="w-3.5 h-3.5 text-wow-accent-mid ml-0.5"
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
      </div>
    </Transition>
  </div>
</template>
