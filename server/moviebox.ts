/**
 * Moviebox API Client
 * Handles requests for Movies and Series
 */

import { ENV } from "./_core/env";
import type { PaginatedResponse } from "@shared/types";

const BASE_URL = "https://api-short.stor.co.id";

interface FetchOptions {
  method?: string;
  headers?: Record<string, string>;
  body?: unknown;
}

/**
 * Simple Memory Cache to reduce API calls
 */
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

/**
 * Make authenticated request to Moviebox API
 */
async function movieboxFetch<T>(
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
    throw new Error(`Moviebox API error: ${response.status} - ${error}`);
  }

  const data = await response.json();
  return data;
}

/**
 * Cached Wrapper for movieboxFetch
 */
async function movieboxFetchCached<T>(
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

  // Retry logic for API calls
  let lastError = null;
  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      const data = await movieboxFetch<T>(path, options);
      if (isGet) {
        setCache(cacheKey, data, ttlSec);
      }
      return data;
    } catch (err: any) {
      lastError = err;
      console.error(`Moviebox API attempt ${attempt} failed for ${path}:`, err.message);
      if (attempt < 2) await new Promise(res => setTimeout(res, 500)); // wait before retry
    }
  }
  throw lastError;
}

export async function getMovieboxList(params: {
  type?: string;
  page?: number;
  per_page?: number;
  language?: string;
  tag?: string;
  sort_by?: string;
  sort_order?: string;
}): Promise<PaginatedResponse<any>> {
  const searchParams = new URLSearchParams();

  if (params.type) searchParams.append("type", params.type);
  if (params.page) searchParams.append("page", String(params.page));
  if (params.per_page) searchParams.append("per_page", String(params.per_page));
  if (params.language) searchParams.append("language", params.language);
  if (params.tag) searchParams.append("tag", params.tag);
  if (params.sort_by) searchParams.append("sort_by", params.sort_by);
  if (params.sort_order) searchParams.append("sort_order", params.sort_order);

  const path = `/api/moviebox?${searchParams.toString()}`;
  const response = await movieboxFetchCached<PaginatedResponse<any>>(path, {}, 300); // 5 min cache
  
  // Deduplicate items by ID to prevent duplicates from upstream API
  if (response.data) {
    const seen = new Set<number>();
    response.data = response.data.filter((item: any) => {
      if (seen.has(item.id)) return false;
      seen.add(item.id);
      return true;
    });
  }
  
  // local fix for sorting by vote_average: unrated movies to bottom
  if (params.sort_by === "vote_average" && response.data) {
    response.data.sort((a, b) => {
      // Handle parsed or unparsed raw_data containing tmdb
      const getRating = (item: any) => {
        let tmdb = item.raw_data?.tmdb;
        if (!tmdb && typeof item.raw_data === 'string') {
          try { tmdb = JSON.parse(item.raw_data).tmdb; } catch (e) {}
        }
        return typeof tmdb?.vote_average === 'number' ? tmdb.vote_average : 0;
      };
      const ratingA = getRating(a);
      const ratingB = getRating(b);
      
      if (ratingA === 0 && ratingB !== 0) return 1;
      if (ratingB === 0 && ratingA !== 0) return -1;
      
      return params.sort_order === "asc" ? ratingA - ratingB : ratingB - ratingA;
    });
  }
  
  return response;
}

export async function getPopularMoviebox(params: {
  type?: string;
  language?: string;
}): Promise<PaginatedResponse<any>> {
  const searchParams = new URLSearchParams();

  if (params.type) searchParams.append("type", params.type);
  if (params.language) searchParams.append("language", params.language);

  const path = `/api/moviebox/popular?${searchParams.toString()}`;
  return movieboxFetchCached<PaginatedResponse<any>>(path, {}, 1800); // 30 min cache
}

export async function getTrendingMoviebox(params: {
  type?: string;
  language?: string;
}): Promise<PaginatedResponse<any>> {
  const searchParams = new URLSearchParams();

  if (params.type) searchParams.append("type", params.type);
  if (params.language) searchParams.append("language", params.language);

  const path = `/api/moviebox/trending?${searchParams.toString()}`;
  return movieboxFetchCached<PaginatedResponse<any>>(path, {}, 1800); // 30 min cache
}

export async function searchMoviebox(params: {
  q: string;
  type?: string;
  language?: string;
}): Promise<PaginatedResponse<any>> {
  const searchParams = new URLSearchParams();

  searchParams.append("q", params.q);
  if (params.type) searchParams.append("type", params.type);
  if (params.language) searchParams.append("language", params.language);

  const path = `/api/moviebox/search?${searchParams.toString()}`;
  return movieboxFetchCached<PaginatedResponse<any>>(path, {}, 600); // 10 min cache
}

export async function getMovieboxDetail(id: number, expires_in?: number): Promise<any> {
  const searchParams = new URLSearchParams();
  if (expires_in) searchParams.append("expires_in", String(expires_in));
  
  const path = `/api/moviebox/${id}?${searchParams.toString()}`;
  // Reduced cache to 60s to prevent signed video URLs from expiring
  const response = await movieboxFetchCached<{ data: any }>(path, {}, 60); 
  
  // Safe parsing of raw_data if it comes as string for IDs without specific TMDB mapping
  if (response.data?.drama?.raw_data && typeof response.data.drama.raw_data === "string") {
    try {
      response.data.drama.raw_data = JSON.parse(response.data.drama.raw_data);
    } catch (e) {
      console.error("Failed to parse stringified raw_data for moviebox detail", id);
      response.data.drama.raw_data = {};
    }
  }

  return response.data;
}

export async function getMovieboxEpisodes(
  id: number,
  params: {
    page?: number;
    per_page?: number;
    expires_in?: number;
  }
): Promise<PaginatedResponse<any>> {
  const searchParams = new URLSearchParams();

  if (params.page) searchParams.append("page", String(params.page));
  if (params.per_page) searchParams.append("per_page", String(params.per_page));
  if (params.expires_in) searchParams.append("expires_in", String(params.expires_in));

  const path = `/api/moviebox/${id}/episodes?${searchParams.toString()}`;
  // Reduced cache to 60s to prevent signed video URLs from expiring
  return movieboxFetchCached<PaginatedResponse<any>>(path, {}, 60); 
}

/**
 * Server utility to export best available quality parsing, can also be utilized in client
 * 8. [FEATURE] Export fungsi untuk mendapatkan best available quality
 */
export function getBestAvailableQuality(qualities?: Record<string, string>, preferredFormat = "720p"): string | null {
  if (!qualities || Object.keys(qualities).length === 0) return null;
  // If preferred exists, grab it
  if (qualities[preferredFormat]) return qualities[preferredFormat];
  // Otherwise get max res
  const available = Object.keys(qualities).filter(k => k.endsWith("p")).sort((a, b) => {
     return parseInt(b) - parseInt(a);
  });
  if (available.length > 0) return qualities[available[0]];
  // Fallback map grab
  return Object.values(qualities)[0] || null;
}
