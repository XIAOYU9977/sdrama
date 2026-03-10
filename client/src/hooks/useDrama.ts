import { trpc } from "@/lib/trpc";

export function usePopularDramas(page = 1, perPage = 20) {
  return trpc.drama.popular.useQuery({ page, per_page: perPage });
}

export function useTrendingDramas(page = 1, perPage = 20) {
  return trpc.drama.trending.useQuery({ page, per_page: perPage });
}

export function useDramaList(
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

export function useDramaDetail(dramaId: number) {
  return trpc.drama.detail.useQuery({ id: dramaId });
}

export function useDramaEpisodes(dramaId: number, page = 1, perPage = 20) {
  return trpc.drama.episodes.useQuery({
    dramaId,
    page,
    per_page: perPage,
  });
}

export function useSearchDramas(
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
  return trpc.drama.search.useQuery({
    q: query,
    page,
    per_page: perPage,
    ...filters,
  });
}

export function useAlphabetDramas(letter?: string, page = 1, perPage = 20) {
  return trpc.drama.alphabet.useQuery({
    letter,
    page,
    per_page: perPage,
  });
}

export function useProviders() {
  return trpc.metadata.providers.useQuery();
}

export function useTags() {
  return trpc.metadata.tags.useQuery();
}

export function useApiStatus() {
  return trpc.metadata.status.useQuery();
}
