/**
 * Unified type exports
 * Import shared types from this single entry point.
 */

export type * from "../drizzle/schema";
export * from "./_core/errors";

/**
 * SDrama API Types
 */

export interface Drama {
  id: number;
  provider_id: number;
  external_id: string;
  title: string;
  cover_url: string;
  introduction: string;
  chapter_count: number;
  play_count: number;
  shelf_time: string;
  is_dubbed: boolean;
  language: string;
  raw_data?: Record<string, unknown>;
  created_at: string;
  updated_at: string;
  provider_slug: string;
  provider_name: string;
}

export interface Tag {
  id: number;
  name: string;
  en_name: string;
  drama_count?: number;
}

export interface Episode {
  id: number;
  drama_id: number;
  external_id: string;
  episode_index: number;
  episode_name: string;
  video_url: string;
  subtitle_url: string;
  subtitles: Array<{
    lang: string;
    url: string;
  }>;
  qualities: Record<string, string>;
  status: string;
  released_at: string;
  created_at: string;
}

export interface DramaDetail {
  drama: Drama;
  tags: Tag[];
  episodes: Episode[];
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: {
    page: number;
    per_page: number;
    total: number;
    total_pages: number;
  };
}

export interface Provider {
  slug: string;
  name: string;
  drama_count: number;
  episode_count: number;
  episodes_published: number;
  episodes_pending: number;
  episodes_no_source: number;
}

export interface ApiStatus {
  providers: Provider[];
  totals: {
    providers: number;
    dramas: number;
    episodes: number;
    episodes_published: number;
    episodes_pending: number;
    episodes_no_source: number;
  };
}

export interface AlphabetCount {
  letter: string;
  count: number;
}
