import type {
  ApiResponse,
  CatalogOverview,
  Category,
  CategoryId,
  EnrichedTrack,
  Expansion,
  ExpansionId,
  Location,
  SearchResults,
} from '@/types';

const API_BASE = '/api';

async function request<T>(path: string, params?: Record<string, string | boolean | undefined>): Promise<T> {
  const url = new URL(`${API_BASE}${path}`, window.location.origin);
  if (params) {
    for (const [key, value] of Object.entries(params)) {
      if (value !== undefined && value !== '') {
        url.searchParams.set(key, String(value));
      }
    }
  }

  const response = await fetch(url.toString(), {
    headers: { Accept: 'application/json' },
  });

  if (!response.ok) {
    let message = `Failed to load ${path} (${response.status})`;
    try {
      const body = (await response.json()) as { error?: { message?: string } };
      if (body.error?.message) {
        message = body.error.message;
      }
    } catch {
      // ignore non-json error body
    }
    throw new Error(message);
  }

  const json = (await response.json()) as ApiResponse<T>;
  return json.data;
}

export const apiClient = {
  getOverview: () => request<CatalogOverview>('/overview'),
  getExpansions: () => request<Expansion[]>('/expansions'),
  getExpansionDetail: (slug: string, category?: CategoryId) =>
    request<{ expansion: Expansion; locations: Location[] }>(`/expansions/${slug}`, {
      category,
    }),
  getCategories: () => request<Category[]>('/categories'),
  getLocations: (filters?: {
    expansion?: ExpansionId;
    category?: CategoryId;
    featured?: boolean;
    q?: string;
  }) => request<Location[]>('/locations', filters),
  getLocationDetail: (slug: string) =>
    request<{ location: Location; expansion?: Expansion; tracks: EnrichedTrack[] }>(
      `/locations/${slug}`,
    ),
  getTracks: (filters?: {
    expansion?: ExpansionId;
    category?: CategoryId;
    location?: string;
    q?: string;
  }) => request<EnrichedTrack[]>('/tracks', filters),
  search: (q: string) => request<SearchResults>('/search', { q }),
};
