import { trpc } from "@/lib/trpc";

export function useMovieboxList(
  page = 1,
  perPage = 20,
  filters?: {
    type?: string;
    language?: string;
    tag?: string;
    sort_by?: string;
    sort_order?: string;
  }
) {
  return trpc.moviebox.list.useQuery({
    page,
    per_page: perPage,
    ...filters,
  });
}

export function usePopularMoviebox(type?: string, language?: string) {
  return trpc.moviebox.popular.useQuery({ type, language });
}

export function useTrendingMoviebox(type?: string, language?: string) {
  return trpc.moviebox.trending.useQuery({ type, language });
}

export function useMovieboxDetail(id: number) {
  return trpc.moviebox.detail.useQuery({ id });
}

export function useMovieboxEpisodes(id: number, page = 1, perPage = 20) {
  return trpc.moviebox.episodes.useQuery({ id, page, per_page: perPage });
}

export function useSearchMoviebox(
  query: string,
  type?: string,
  language?: string
) {
  return trpc.moviebox.search.useQuery({ q: query, type, language }, {
    enabled: !!query
  });
}
