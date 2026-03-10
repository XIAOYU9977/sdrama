/**
 * SDrama API Client
 * Handles all requests to the SDrama API with proper authentication
 */

import { ENV } from "./_core/env";
import type {
  Drama,
  PaginatedResponse,
  DramaDetail,
  Tag,
  AlphabetCount,
  ApiStatus,
} from "@shared/types";

const BASE_URL = "https://api-short.stor.co.id";

interface FetchOptions {
  method?: string;
  headers?: Record<string, string>;
  body?: unknown;
}

/**
 * Make authenticated request to SDrama API
 */
async function sdramaFetch<T>(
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
    throw new Error(`SDrama API error: ${response.status} - ${error}`);
  }

  const data = await response.json();
  return data;
}

/**
 * Get paginated list of dramas with optional filters
 */
export async function getDramas(params: {
  page?: number;
  per_page?: number;
  provider?: string;
  tag?: string;
  language?: string;
  sort_by?: string;
  sort_order?: string;
}): Promise<PaginatedResponse<Drama>> {
  const searchParams = new URLSearchParams();

  if (params.page) searchParams.append("page", String(params.page));
  if (params.per_page) searchParams.append("per_page", String(params.per_page));
  if (params.provider) searchParams.append("provider", params.provider);
  if (params.tag) searchParams.append("tag", params.tag);
  if (params.language) searchParams.append("language", params.language);
  if (params.sort_by) searchParams.append("sort_by", params.sort_by);
  if (params.sort_order) searchParams.append("sort_order", params.sort_order);

  const path = `/api/dramas?${searchParams.toString()}`;
  return sdramaFetch<PaginatedResponse<Drama>>(path);
}

/**
 * Get popular dramas
 */
export async function getPopularDramas(params: {
  page?: number;
  per_page?: number;
  provider?: string;
}): Promise<PaginatedResponse<Drama>> {
  const searchParams = new URLSearchParams();

  if (params.page) searchParams.append("page", String(params.page));
  if (params.per_page) searchParams.append("per_page", String(params.per_page));
  if (params.provider) searchParams.append("provider", params.provider);

  const path = `/api/dramas/popular?${searchParams.toString()}`;
  return sdramaFetch<PaginatedResponse<Drama>>(path);
}

/**
 * Get trending dramas
 */
export async function getTrendingDramas(params: {
  page?: number;
  per_page?: number;
  provider?: string;
}): Promise<PaginatedResponse<Drama>> {
  const searchParams = new URLSearchParams();

  if (params.page) searchParams.append("page", String(params.page));
  if (params.per_page) searchParams.append("per_page", String(params.per_page));
  if (params.provider) searchParams.append("provider", params.provider);

  const path = `/api/dramas/trending?${searchParams.toString()}`;
  return sdramaFetch<PaginatedResponse<Drama>>(path);
}

/**
 * Get drama detail with tags and episodes
 */
export async function getDramaDetail(dramaId: number): Promise<DramaDetail> {
  const path = `/api/dramas/${dramaId}`;
  const response = await sdramaFetch<{ data: DramaDetail }>(path);
  return response.data;
}

/**
 * Get paginated episodes for a drama
 */
export async function getDramaEpisodes(
  dramaId: number,
  params: {
    page?: number;
    per_page?: number;
    status?: string;
  }
): Promise<PaginatedResponse<any>> {
  const searchParams = new URLSearchParams();

  if (params.page) searchParams.append("page", String(params.page));
  if (params.per_page) searchParams.append("per_page", String(params.per_page));
  if (params.status) searchParams.append("status", params.status);

  const path = `/api/dramas/${dramaId}/episodes?${searchParams.toString()}`;
  return sdramaFetch<PaginatedResponse<any>>(path);
}

/**
 * Search dramas by query
 */
export async function searchDramas(params: {
  q: string;
  page?: number;
  per_page?: number;
  provider?: string;
  tag?: string;
  language?: string;
  sort_by?: string;
  sort_order?: string;
}): Promise<PaginatedResponse<Drama>> {
  const searchParams = new URLSearchParams();

  searchParams.append("q", params.q);
  if (params.page) searchParams.append("page", String(params.page));
  if (params.per_page) searchParams.append("per_page", String(params.per_page));
  if (params.provider) searchParams.append("provider", params.provider);
  if (params.tag) searchParams.append("tag", params.tag);
  if (params.language) searchParams.append("language", params.language);
  if (params.sort_by) searchParams.append("sort_by", params.sort_by);
  if (params.sort_order) searchParams.append("sort_order", params.sort_order);

  const path = `/api/search?${searchParams.toString()}`;
  return sdramaFetch<PaginatedResponse<Drama>>(path);
}

/**
 * Get alphabet counts or dramas by letter
 */
export async function getAlphabetDramas(params: {
  letter?: string;
  page?: number;
  per_page?: number;
}): Promise<
  | { data: AlphabetCount[] }
  | PaginatedResponse<Drama>
> {
  const searchParams = new URLSearchParams();

  if (params.letter) searchParams.append("letter", params.letter);
  if (params.page) searchParams.append("page", String(params.page));
  if (params.per_page) searchParams.append("per_page", String(params.per_page));

  const path = `/api/dramas/alphabet?${searchParams.toString()}`;
  return sdramaFetch<
    { data: AlphabetCount[] } | PaginatedResponse<Drama>
  >(path);
}

/**
 * Get all providers
 */
export async function getProviders(): Promise<{ data: any[] }> {
  const path = "/api/providers";
  return sdramaFetch<{ data: any[] }>(path);
}

/**
 * Get all tags
 */
export async function getTags(): Promise<{ data: Tag[] }> {
  const path = "/api/tags";
  return sdramaFetch<{ data: Tag[] }>(path);
}

/**
 * Get API status
 */
export async function getApiStatus(): Promise<{ data: ApiStatus }> {
  const path = "/api/status";
  return sdramaFetch<{ data: ApiStatus }>(path);
}
