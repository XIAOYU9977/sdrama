/**
 * Anime API Client
 * Handles requests for Anime using the api-short.stor.co.id/api/anime endpoints
 */

import { ENV } from "./_core/env";
import type { PaginatedResponse } from "@shared/types";

const BASE_URL = "https://api-short.stor.co.id";

interface FetchOptions {
  method?: string;
  headers?: Record<string, string>;
  body?: unknown;
}

interface CacheEntry<T> {
  data: T;
  expiry: number;
}
const apiCache = new Map<string, CacheEntry<any>>();

function getCache<T>(key: string): T | null {
  const entry = apiCache.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expiry) {
    apiCache.delete(key);
    return null;
  }
  return entry.data;
}

function setCache(key: string, data: any, ttlSec: number) {
  apiCache.set(key, { data, expiry: Date.now() + ttlSec * 1000 });
}

async function animeFetch<T>(
  path: string,
  options: FetchOptions = {}
): Promise<T> {
  const url = `${BASE_URL}${path}`;
  const apiKey = process.env.SDRAMA_API_KEY;

  if (!apiKey) {
    throw new Error("SDRAMA_API_KEY environment variable is not set");
  }

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    Authorization: `Bearer ${apiKey}`,
    ...options.headers,
  };

  const response = await fetch(url, {
    method: options.method || "GET",
    headers,
    body: options.body ? JSON.stringify(options.body) : undefined,
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Anime API error: ${response.status} - ${error}`);
  }

  const data = await response.json();
  return data;
}

async function animeFetchCached<T>(
  path: string,
  options: FetchOptions = {},
  ttlSec = 300 // 5 minutes default
): Promise<T> {
  const isGet = !options.method || options.method === "GET";
  const cacheKey = path;
  
  if (isGet) {
    const cached = getCache<T>(cacheKey);
    if (cached) return cached;
  }

  let lastError = null;
  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      const data = await animeFetch<T>(path, options);
      if (isGet) {
        setCache(cacheKey, data, ttlSec);
      }
      return data;
    } catch (err: any) {
      lastError = err;
      console.error(`Anime API attempt ${attempt} failed for ${path}:`, err.message);
      if (attempt < 2) await new Promise(res => setTimeout(res, 500));
    }
  }
  throw lastError;
}

export async function getAnimeList(params: {
  page?: number;
  per_page?: number;
  genre?: string;
  origin?: string;
  status?: string;
  season?: string;
  year?: number;
  sort_by?: string;
}): Promise<PaginatedResponse<any>> {
  const searchParams = new URLSearchParams();

  if (params.page) searchParams.append("page", String(params.page));
  if (params.per_page) searchParams.append("per_page", String(params.per_page));
  if (params.genre) searchParams.append("genre", params.genre);
  if (params.origin) searchParams.append("origin", params.origin);
  if (params.status) searchParams.append("status", params.status);
  if (params.season) searchParams.append("season", params.season);
  if (params.year) searchParams.append("year", String(params.year));
  if (params.sort_by) searchParams.append("sort_by", params.sort_by);

  const path = `/api/anime?${searchParams.toString()}`;
  return animeFetchCached<PaginatedResponse<any>>(path, {}, 300); // 5 min cache
}

export async function getPopularAnime(params: {
  origin?: string;
  page?: number;
  per_page?: number;
}): Promise<PaginatedResponse<any>> {
  const searchParams = new URLSearchParams();
  if (params.origin) searchParams.append("origin", params.origin);
  if (params.page) searchParams.append("page", String(params.page));
  if (params.per_page) searchParams.append("per_page", String(params.per_page));

  const path = `/api/anime/popular?${searchParams.toString()}`;
  return animeFetchCached<PaginatedResponse<any>>(path, {}, 1800); // 30 min cache
}

export async function getLatestAnime(params: {
  page?: number;
  per_page?: number;
}): Promise<PaginatedResponse<any>> {
  const searchParams = new URLSearchParams();
  if (params.page) searchParams.append("page", String(params.page));
  if (params.per_page) searchParams.append("per_page", String(params.per_page));

  const path = `/api/anime/latest?${searchParams.toString()}`;
  return animeFetchCached<PaginatedResponse<any>>(path, {}, 300); // 5 min cache
}

export async function getSeasonAnime(params: {
  season?: string;
  year?: number;
  page?: number;
  per_page?: number;
}): Promise<PaginatedResponse<any>> {
  const searchParams = new URLSearchParams();
  if (params.season) searchParams.append("season", params.season);
  if (params.year) searchParams.append("year", String(params.year));
  if (params.page) searchParams.append("page", String(params.page));
  if (params.per_page) searchParams.append("per_page", String(params.per_page));

  const path = `/api/anime/season?${searchParams.toString()}`;
  return animeFetchCached<PaginatedResponse<any>>(path, {}, 1800); // 30 min cache
}

export async function getUpcomingAnime(params: {
  page?: number;
  per_page?: number;
}): Promise<PaginatedResponse<any>> {
  const searchParams = new URLSearchParams();
  if (params.page) searchParams.append("page", String(params.page));
  if (params.per_page) searchParams.append("per_page", String(params.per_page));

  const path = `/api/anime/upcoming?${searchParams.toString()}`;
  return animeFetchCached<PaginatedResponse<any>>(path, {}, 1800); // 30 min cache
}

export async function getSpotlightAnime(): Promise<PaginatedResponse<any>> {
  const path = `/api/anime/spotlight`;
  return animeFetchCached<PaginatedResponse<any>>(path, {}, 1800); // 30 min cache
}

export async function searchAnime(params: {
  q: string;
  page?: number;
  per_page?: number;
}): Promise<PaginatedResponse<any>> {
  const searchParams = new URLSearchParams();
  searchParams.append("q", params.q);
  if (params.page) searchParams.append("page", String(params.page));
  if (params.per_page) searchParams.append("per_page", String(params.per_page));

  const path = `/api/anime/search?${searchParams.toString()}`;
  return animeFetchCached<PaginatedResponse<any>>(path, {}, 600); // 10 min cache
}

export async function getAnimeGenres(): Promise<{ data: string[] }> {
  const path = `/api/anime/genres`;
  return animeFetchCached<{ data: string[] }>(path, {}, 86400); // 24 hours cache
}

export async function getAnimeDetail(id: string): Promise<any> {
  const path = `/api/anime/${id}`;
  const response = await animeFetchCached<{ data: any }>(path, {}, 60);
  return response.data;
}

export async function getAnimeEpisodes(
  id: string,
  params: {
    page?: number;
    per_page?: number;
  }
): Promise<PaginatedResponse<any>> {
  const searchParams = new URLSearchParams();
  if (params.page) searchParams.append("page", String(params.page));
  if (params.per_page) searchParams.append("per_page", String(params.per_page));

  const path = `/api/anime/${id}/episodes?${searchParams.toString()}`;
  return animeFetchCached<PaginatedResponse<any>>(path, {}, 60);
}

export async function getAnimeEpisodeDetail(
  id: string,
  episode: number | string,
  params?: {
    expires_in?: number;
  }
): Promise<any> {
  const searchParams = new URLSearchParams();
  if (params?.expires_in) searchParams.append("expires_in", String(params.expires_in));

  const path = `/api/anime/${id}/episodes/${episode}?${searchParams.toString()}`;
  const response = await animeFetchCached<{ data: any }>(path, {}, 60);
  return response.data;
}
