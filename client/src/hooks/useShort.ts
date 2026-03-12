/**
 * Short Drama Provider Hooks
 * Dedicated hooks for Short Drama content, separate from Movies, Series, and Anime.
 * Uses the sdrama API (drama endpoints) under the hood.
 */
import { trpc } from "@/lib/trpc";

export function useShortList(
  page = 1,
  perPage = 20,
  filters?: {
    provider?: string;
    tag?: string;
    language?: string;
    sort_by?: string;
    sort_order?: string;
  }
) {
  return trpc.drama.list.useQuery({
    page,
    per_page: perPage,
    ...filters,
  });
}

export function usePopularShorts(page = 1, perPage = 20) {
  return trpc.drama.popular.useQuery({ page, per_page: perPage });
}

export function useTrendingShorts(page = 1, perPage = 20) {
  return trpc.drama.trending.useQuery({ page, per_page: perPage });
}

export function useShortDetail(id: number) {
  return trpc.drama.detail.useQuery({ id });
}

export function useShortEpisodes(id: number, page = 1, perPage = 20) {
  return trpc.drama.episodes.useQuery({
    dramaId: id,
    page,
    per_page: perPage,
  });
}

export function useSearchShorts(
  query: string,
  page = 1,
  perPage = 20,
  filters?: {
    provider?: string;
    tag?: string;
    language?: string;
    sort_by?: string;
    sort_order?: string;
  }
) {
  return trpc.drama.search.useQuery(
    {
      q: query,
      page,
      per_page: perPage,
      ...filters,
    },
    { enabled: !!query }
  );
}
