export type {
  ApiResponse,
  CatalogOverview,
  Category,
  CategoryId,
  EnrichedTrack,
  Expansion,
  ExpansionId,
  Location,
  ParticlePreset,
  SearchResults,
  ThemePalette,
  Track,
} from '@wowradio/shared';

export type RepeatMode = 'off' | 'all' | 'one';

export interface BreadcrumbItem {
  label: string;
  to?: string;
}
