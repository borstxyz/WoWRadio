import { createRouter, createWebHistory } from 'vue-router';
import ExploreView from '@/views/ExploreView.vue';
import ExpansionsView from '@/views/ExpansionsView.vue';
import ExpansionDetailView from '@/views/ExpansionDetailView.vue';
import CatalogView from '@/views/CatalogView.vue';
import LocationDetailView from '@/views/LocationDetailView.vue';
import FavoritesView from '@/views/FavoritesView.vue';
import ShareRedirectView from '@/views/ShareRedirectView.vue';

export const router = createRouter({
  history: createWebHistory(),
  scrollBehavior(_to, _from, savedPosition) {
    if (savedPosition) return savedPosition;
    return { top: 0, behavior: 'smooth' };
  },
  routes: [
    {
      path: '/',
      name: 'explore',
      component: ExploreView,
      meta: { title: 'Explore Azeroth — WoWRadio' },
    },
    {
      path: '/expansions',
      name: 'expansions',
      component: ExpansionsView,
      meta: { title: 'Expansions — WoWRadio' },
    },
    {
      path: '/expansions/:slug',
      name: 'expansion-detail',
      component: ExpansionDetailView,
      meta: { title: 'Expansion Archive — WoWRadio' },
    },
    {
      path: '/zones',
      name: 'zones',
      component: CatalogView,
      props: {
        categoryId: 'zones-landscapes',
        eyebrow: 'Wilderness & Horizons',
        title: 'Zones & Landscapes',
        subtitle:
          'From sun-dappled Elwynn Forest and bioluminescent Zangarmarsh to the snow-swept peaks of Grizzly Hills and Icecrown.',
      },
      meta: { title: 'Zones & Landscapes — WoWRadio' },
    },
    {
      path: '/cities',
      name: 'cities',
      component: CatalogView,
      props: {
        categoryId: 'cities',
        eyebrow: 'Capitals & Sanctuaries',
        title: 'Cities',
        subtitle:
          'Grand brass fanfares, roaring subterranean forges, Naaru sanctuaries, and floating spires of magic.',
      },
      meta: { title: 'Cities — WoWRadio' },
    },
    {
      path: '/dungeons',
      name: 'dungeons',
      component: CatalogView,
      props: {
        categoryId: 'dungeons',
        eyebrow: 'Five-Player Strongholds',
        title: 'Dungeons',
        subtitle:
          'Step into torchlit mines, shadowed scarlet cloisters, submerged naga vaults, and cliffside Vrykul keeps.',
      },
      meta: { title: 'Dungeons — WoWRadio' },
    },
    {
      path: '/raids',
      name: 'raids',
      component: CatalogView,
      props: {
        categoryId: 'raids',
        eyebrow: 'Legendary Encounters',
        title: 'Raids',
        subtitle:
          'Monumental orchestral suites from Molten Core, Karazhan, Black Temple, Ulduar, and Icecrown Citadel.',
      },
      meta: { title: 'Raids — WoWRadio' },
    },
    {
      path: '/location/:slug',
      name: 'location-detail',
      component: LocationDetailView,
      meta: { title: 'Location Archive — WoWRadio' },
    },
    {
      path: '/share/:code',
      name: 'share-track',
      component: ShareRedirectView,
      meta: { title: 'Opening Shared Ambience — WoWRadio' },
    },
    {
      path: '/favorites',
      name: 'favorites',
      component: FavoritesView,
      meta: { title: 'Favorites — WoWRadio' },
    },
    {
      path: '/:pathMatch(.*)*',
      redirect: '/',
    },
  ],
});

router.afterEach((to) => {
  if (typeof to.meta.title === 'string') {
    document.title = to.meta.title;
  }
});
