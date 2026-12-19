import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import type {
  CatalogOverview,
  Category,
  CategoryId,
  EnrichedTrack,
  Expansion,
  ExpansionId,
  Location,
  SearchResults,
} from '@wowradio/shared';
import {
  categoriesFileSchema,
  expansionsFileSchema,
  locationsFileSchema,
} from '../schemas/content.schema.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const DATA_DIR = join(__dirname, '..', '..', 'data');

function readJsonFile(relativePath: string): unknown {
  const fullPath = join(DATA_DIR, relativePath);
  const raw = readFileSync(fullPath, 'utf-8');
  return JSON.parse(raw);
}

class ContentService {
  private expansions: Expansion[] = [];
  private categories: Category[] = [];
  private locations: Location[] = [];
  private loaded = false;

  public load(): void {
    const rawExpansions = expansionsFileSchema.parse(readJsonFile('expansions.json'));
    const rawCategories = categoriesFileSchema.parse(readJsonFile('categories.json'));

    const allLocations: Location[] = [];
    for (const exp of rawExpansions) {
      const expLocations = locationsFileSchema.parse(
        readJsonFile(join('locations', `${exp.id}.json`)),
      );
      allLocations.push(...expLocations);
    }

    this.categories = rawCategories;
    this.locations = allLocations;
    this.expansions = rawExpansions.map((exp) => {
      const expLocs = allLocations.filter((loc) => loc.expansionId === exp.id);
      const trackCount = expLocs.reduce((sum, loc) => sum + loc.tracks.length, 0);
      return {
        ...exp,
        locationCount: expLocs.length,
        trackCount,
      };
    });

    this.loaded = true;
  }

  private ensureLoaded(): void {
    if (!this.loaded) {
      this.load();
    }
  }

  public getOverview(): CatalogOverview {
    this.ensureLoaded();
    const featuredLocations = this.locations
      .filter((loc) => loc.featuredInExplore)
      .sort((a, b) => (a.exploreOrder ?? 999) - (b.exploreOrder ?? 999));

    const totalTracks = this.locations.reduce((sum, loc) => sum + loc.tracks.length, 0);

    return {
      expansions: this.expansions,
      categories: this.categories,
      featuredLocations,
      stats: {
        totalExpansions: this.expansions.length,
        totalLocations: this.locations.length,
        totalTracks,
      },
    };
  }

  public getExpansions(): Expansion[] {
    this.ensureLoaded();
    return this.expansions;
  }

  public getExpansionBySlug(slug: string): Expansion | undefined {
    this.ensureLoaded();
    return this.expansions.find((e) => e.slug === slug);
  }

  public getCategories(): Category[] {
    this.ensureLoaded();
    return this.categories;
  }

  public getLocations(filters?: {
    expansion?: ExpansionId;
    category?: CategoryId;
    featured?: boolean;
    q?: string;
  }): Location[] {
    this.ensureLoaded();
    let result = [...this.locations];

    if (filters?.expansion) {
      result = result.filter((loc) => loc.expansionId === filters.expansion);
    }

    if (filters?.category) {
      result = result.filter(
        (loc) =>
          loc.categoryId === filters.category ||
          loc.tracks.some((t) => t.categoryId === filters.category),
      );
    }

    if (filters?.featured) {
      result = result
        .filter((loc) => loc.featuredInExplore)
        .sort((a, b) => (a.exploreOrder ?? 999) - (b.exploreOrder ?? 999));
    }

    if (filters?.q) {
      const needle = filters.q.trim().toLowerCase();
      result = result.filter(
        (loc) =>
          loc.name.toLowerCase().includes(needle) ||
          loc.region.toLowerCase().includes(needle) ||
          loc.summary.toLowerCase().includes(needle) ||
          loc.tracks.some(
            (t) =>
              t.title.toLowerCase().includes(needle) ||
              t.tags.some((tag) => tag.toLowerCase().includes(needle)),
          ),
      );
    }

    return result;
  }

  public getLocationBySlug(slug: string): Location | undefined {
    this.ensureLoaded();
    return this.locations.find((loc) => loc.slug === slug);
  }

  public getAllTracks(filters?: {
    expansion?: ExpansionId;
    category?: CategoryId;
    locationSlug?: string;
    q?: string;
  }): EnrichedTrack[] {
    this.ensureLoaded();
    const expMap = new Map(this.expansions.map((e) => [e.id, e]));
    const catMap = new Map(this.categories.map((c) => [c.id, c]));

    const enriched: EnrichedTrack[] = [];
    for (const loc of this.locations) {
      if (filters?.expansion && loc.expansionId !== filters.expansion) continue;
      if (filters?.locationSlug && loc.slug !== filters.locationSlug) continue;

      const exp = expMap.get(loc.expansionId);
      for (const track of loc.tracks) {
        if (filters?.category && track.categoryId !== filters.category) continue;
        const cat = catMap.get(track.categoryId);

        const item: EnrichedTrack = {
          ...track,
          locationId: loc.id,
          locationSlug: loc.slug,
          locationName: loc.name,
          locationArtwork: loc.artwork,
          locationThumbnail: loc.thumbnail,
          expansionId: loc.expansionId,
          expansionName: exp?.name ?? loc.expansionId,
          expansionShortName: exp?.shortName ?? loc.expansionId,
          categoryName: cat?.name ?? track.categoryId,
        };

        if (filters?.q) {
          const needle = filters.q.trim().toLowerCase();
          const match =
            item.title.toLowerCase().includes(needle) ||
            item.subtitle.toLowerCase().includes(needle) ||
            item.locationName.toLowerCase().includes(needle) ||
            item.expansionName.toLowerCase().includes(needle) ||
            item.mood.toLowerCase().includes(needle) ||
            item.tags.some((tag) => tag.toLowerCase().includes(needle));
          if (!match) continue;
        }

        enriched.push(item);
      }
    }

    return enriched;
  }

  public search(query: string): SearchResults {
    this.ensureLoaded();
    const q = query.trim();
    if (!q) {
      return { query: '', locations: [], tracks: [] };
    }
    return {
      query: q,
      locations: this.getLocations({ q }),
      tracks: this.getAllTracks({ q }),
    };
  }
}

export const contentService = new ContentService();
