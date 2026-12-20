export type ExpansionId = 'classic' | 'tbc' | 'wotlk';

export type CategoryId =
  | 'zones-landscapes'
  | 'cities'
  | 'dungeons'
  | 'raids'
  | 'special-ambience';

export type ParticlePreset =
  | 'sunbeams'
  | 'spores'
  | 'snow'
  | 'embers'
  | 'mist'
  | 'arcane'
  | 'rain'
  | 'leaves'
  | 'frost';

export interface ThemePalette {
  primary: string;
  secondary: string;
  accent: string;
  glow: string;
  vignette: string;
}

export interface Expansion {
  id: ExpansionId;
  slug: ExpansionId;
  name: string;
  shortName: string;
  subtitle: string;
  releaseYear: number;
  description: string;
  loreQuote: string;
  bannerArtwork: string;
  emblemIcon: string;
  particlePreset: ParticlePreset;
  theme: ThemePalette;
  locationCount?: number;
  trackCount?: number;
}

export interface Category {
  id: CategoryId;
  slug: CategoryId;
  name: string;
  shortName: string;
  description: string;
  icon: string;
}

export interface Track {
  id: string;
  title: string;
  subtitle: string;
  youtubeId: string;
  categoryId: CategoryId;
  durationSeconds: number;
  mood: string;
  composer: string;
  isAmbientLoop: boolean;
  tags: string[];
  description?: string;
}

export interface Location {
  id: string;
  slug: string;
  name: string;
  expansionId: ExpansionId;
  categoryId: CategoryId;
  region: string;
  faction: 'Alliance' | 'Horde' | 'Contested' | 'Sanctuary' | 'Neutral';
  levelRange?: string;
  featuredInExplore: boolean;
  exploreOrder?: number;
  summary: string;
  loreQuote: string;
  atmosphereDescription: string;
  artwork: string;
  thumbnail: string;
  artworkFilter?: string;
  particlePreset: ParticlePreset;
  theme: ThemePalette;
  tracks: Track[];
}

export interface EnrichedTrack extends Track {
  locationId: string;
  locationSlug: string;
  locationName: string;
  locationArtwork: string;
  locationThumbnail: string;
  expansionId: ExpansionId;
  expansionName: string;
  expansionShortName: string;
  categoryName: string;
}

export interface CatalogOverview {
  expansions: Expansion[];
  categories: Category[];
  featuredLocations: Location[];
  stats: {
    totalExpansions: number;
    totalLocations: number;
    totalTracks: number;
  };
}

export interface SearchResults {
  query: string;
  locations: Location[];
  tracks: EnrichedTrack[];
}

export interface ApiResponse<T> {
  data: T;
  meta?: Record<string, unknown>;
}

export { getTrackShareCode } from './shareCode.js';
