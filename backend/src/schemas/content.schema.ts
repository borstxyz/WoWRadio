import { z } from 'zod';

export const expansionIdSchema = z.enum(['classic', 'tbc', 'wotlk']);

export const categoryIdSchema = z.enum([
  'zones-landscapes',
  'cities',
  'dungeons',
  'raids',
  'special-ambience',
]);

export const particlePresetSchema = z.enum([
  'sunbeams',
  'spores',
  'snow',
  'embers',
  'mist',
  'arcane',
  'rain',
  'leaves',
  'frost',
]);

export const themePaletteSchema = z.object({
  primary: z.string(),
  secondary: z.string(),
  accent: z.string(),
  glow: z.string(),
  vignette: z.string(),
});

export const expansionSchema = z.object({
  id: expansionIdSchema,
  slug: expansionIdSchema,
  name: z.string().min(1),
  shortName: z.string().min(1),
  subtitle: z.string().min(1),
  releaseYear: z.number().int(),
  description: z.string().min(1),
  loreQuote: z.string().min(1),
  bannerArtwork: z.string().min(1),
  emblemIcon: z.string().min(1),
  particlePreset: particlePresetSchema,
  theme: themePaletteSchema,
});

export const categorySchema = z.object({
  id: categoryIdSchema,
  slug: categoryIdSchema,
  name: z.string().min(1),
  shortName: z.string().min(1),
  description: z.string().min(1),
  icon: z.string().min(1),
});

export const trackSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  subtitle: z.string().min(1),
  youtubeId: z
    .string()
    .regex(/^[a-zA-Z0-9_-]{11}$/, 'Must be a valid 11-character YouTube video ID'),
  categoryId: categoryIdSchema,
  durationSeconds: z.number().int().positive(),
  mood: z.string().min(1),
  composer: z.string().min(1),
  isAmbientLoop: z.boolean(),
  tags: z.array(z.string()),
  description: z.string().optional(),
});

export const locationSchema = z.object({
  id: z.string().min(1),
  slug: z.string().min(1),
  name: z.string().min(1),
  expansionId: expansionIdSchema,
  categoryId: categoryIdSchema,
  region: z.string().min(1),
  faction: z.enum(['Alliance', 'Horde', 'Contested', 'Sanctuary', 'Neutral']),
  levelRange: z.string().optional(),
  featuredInExplore: z.boolean(),
  exploreOrder: z.number().int().optional(),
  summary: z.string().min(1),
  loreQuote: z.string().min(1),
  atmosphereDescription: z.string().min(1),
  artwork: z.string().min(1),
  thumbnail: z.string().min(1),
  artworkFilter: z.string().optional(),
  particlePreset: particlePresetSchema,
  theme: themePaletteSchema,
  tracks: z.array(trackSchema).min(1),
});

export const expansionsFileSchema = z.array(expansionSchema);
export const categoriesFileSchema = z.array(categorySchema);
export const locationsFileSchema = z.array(locationSchema);
