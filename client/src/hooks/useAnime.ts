import { useQuery } from "@tanstack/react-query";
import { trpc } from "@/lib/trpc";
import type { PaginatedResponse } from "@shared/types";

export function useAnimeList(params?: {
  page?: number;
  per_page?: number;
  genre?: string;
  origin?: string;
  status?: string;
  season?: string;
  year?: number;
  sort_by?: string;
}) {
  return trpc.anime.list.useQuery(params ?? {});
}

export function usePopularAnime(params?: {
  page?: number;
  per_page?: number;
  origin?: string;
}) {
  return trpc.anime.popular.useQuery(params ?? {});
}

export function useLatestAnime(page = 1, per_page = 20) {
  return trpc.anime.latest.useQuery({ page, per_page });
}

export function useSeasonAnime(season: string, year: number, page = 1, per_page = 20) {
  return trpc.anime.season.useQuery({ season, year, page, per_page });
}

export function useUpcomingAnime(page = 1, per_page = 20) {
  return trpc.anime.upcoming.useQuery({ page, per_page });
}

export function useSpotlightAnime() {
  return trpc.anime.spotlight.useQuery();
}

export function useSearchAnime(q: string, page = 1, per_page = 20) {
  return trpc.anime.search.useQuery(
    { q, page, per_page },
    {
      enabled: !!q && q.length > 0,
    }
  );
}

export function useAnimeGenres() {
  return trpc.anime.genres.useQuery(undefined, {
    staleTime: 1000 * 60 * 60 * 24, // 24 hours
  });
}

export function useAnimeDetail(id: string) {
  return trpc.anime.detail.useQuery(
    { id },
    {
      enabled: !!id,
    }
  );
}

export function useAnimeEpisodes(id: string, page = 1, per_page = 50) {
  return trpc.anime.episodes.useQuery(
    { id, page, per_page },
    {
      enabled: !!id,
    }
  );
}

export function useAnimeEpisodeDetail(id: string, episode: number | undefined, expires_in?: number) {
  return trpc.anime.episodeDetail.useQuery(
    { id, episode: episode as number, expires_in },
    {
      enabled: !!id && episode != null && episode !== 0,
      // Refetch when window regains focus to avoid expired URLs on long pauses
      refetchOnWindowFocus: true, 
      staleTime: 1000 * 50, // 50 seconds stale time (less than the 60s cache on server)
    }
  );
}
