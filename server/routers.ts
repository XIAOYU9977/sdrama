import { COOKIE_NAME } from "../shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router } from "./_core/trpc";
import { z } from "zod";
import {
  getDramas,
  getPopularDramas,
  getTrendingDramas,
  getDramaDetail,
  getDramaEpisodes,
  searchDramas,
  getAlphabetDramas,
  getProviders,
  getTags,
  getApiStatus,
} from "./sdrama";

import {
  getMovieboxList,
  getPopularMoviebox,
  getTrendingMoviebox,
  searchMoviebox,
  getMovieboxDetail,
  getMovieboxEpisodes,
} from "./moviebox";

import {
  getAnimeList,
  getPopularAnime,
  getLatestAnime,
  getSeasonAnime,
  getUpcomingAnime,
  getSpotlightAnime,
  searchAnime,
  getAnimeGenres,
  getAnimeDetail,
  getAnimeEpisodes,
  getAnimeEpisodeDetail,
} from "./anime";

import { getWatchHistory, upsertWatchHistory } from "./db";

export const appRouter = router({
  // if you need to use socket.io, read and register route in server/_core/index.ts, all api should start with '/api/' so that the gateway can route correctly
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  drama: router({
    // Get paginated list of dramas with optional filters
    list: publicProcedure
      .input(
        z.object({
          page: z.number().default(1),
          per_page: z.number().default(20),
          provider: z.string().optional(),
          tag: z.string().optional(),
          language: z.string().optional(),
          sort_by: z.string().optional(),
          sort_order: z.string().optional(),
        })
      )
      .query(({ input }) => getDramas(input)),

    // Get popular dramas
    popular: publicProcedure
      .input(
        z.object({
          page: z.number().default(1),
          per_page: z.number().default(20),
          provider: z.string().optional(),
        })
      )
      .query(({ input }) => getPopularDramas(input)),

    // Get trending dramas
    trending: publicProcedure
      .input(
        z.object({
          page: z.number().default(1),
          per_page: z.number().default(20),
          provider: z.string().optional(),
        })
      )
      .query(({ input }) => getTrendingDramas(input)),

    // Get drama detail with tags and episodes
    detail: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(({ input }) => getDramaDetail(input.id)),

    // Get paginated episodes for a drama
    episodes: publicProcedure
      .input(
        z.object({
          dramaId: z.number(),
          page: z.number().default(1),
          per_page: z.number().default(20),
          status: z.string().optional(),
        })
      )
      .query(({ input }) =>
        getDramaEpisodes(input.dramaId, {
          page: input.page,
          per_page: input.per_page,
          status: input.status,
        })
      ),

    // Search dramas
    search: publicProcedure
      .input(
        z.object({
          q: z.string(),
          page: z.number().default(1),
          per_page: z.number().default(20),
          provider: z.string().optional(),
          tag: z.string().optional(),
          language: z.string().optional(),
          sort_by: z.string().optional(),
          sort_order: z.string().optional(),
        })
      )
      .query(({ input }) => searchDramas(input)),

    // Get alphabet dramas
    alphabet: publicProcedure
      .input(
        z.object({
          letter: z.string().optional(),
          page: z.number().default(1),
          per_page: z.number().default(20),
        })
      )
      .query(({ input }) => getAlphabetDramas(input)),
  }),

  moviebox: router({
    list: publicProcedure
      .input(
        z.object({
          type: z.string().optional(),
          page: z.number().default(1),
          per_page: z.number().default(20),
          language: z.string().optional(),
          tag: z.string().optional(),
          sort_by: z.string().optional(),
          sort_order: z.string().optional(),
        })
      )
      .query(({ input }) => getMovieboxList(input)),

    popular: publicProcedure
      .input(
        z.object({
          type: z.string().optional(),
          language: z.string().optional(),
        })
      )
      .query(({ input }) => getPopularMoviebox(input)),

    trending: publicProcedure
      .input(
        z.object({
          type: z.string().optional(),
          language: z.string().optional(),
        })
      )
      .query(({ input }) => getTrendingMoviebox(input)),

    search: publicProcedure
      .input(
        z.object({
          q: z.string(),
          type: z.string().optional(),
          language: z.string().optional(),
        })
      )
      .query(({ input }) => searchMoviebox(input)),

    detail: publicProcedure
      .input(
        z.object({
          id: z.number(),
          expires_in: z.number().optional(),
        })
      )
      .query(({ input }) => getMovieboxDetail(input.id, input.expires_in)),

    episodes: publicProcedure
      .input(
        z.object({
          id: z.number(),
          page: z.number().default(1),
          per_page: z.number().default(20),
          expires_in: z.number().optional(),
        })
      )
      .query(({ input }) => getMovieboxEpisodes(input.id, {
        page: input.page,
        per_page: input.per_page,
        expires_in: input.expires_in
      })),
  }),

  anime: router({
    list: publicProcedure
      .input(
        z.object({
          page: z.number().default(1),
          per_page: z.number().default(20),
          genre: z.string().optional(),
          origin: z.string().optional(),
          status: z.string().optional(),
          season: z.string().optional(),
          year: z.number().optional(),
          sort_by: z.string().optional(),
        })
      )
      .query(({ input }) => getAnimeList(input)),

    popular: publicProcedure
      .input(
        z.object({
          origin: z.string().optional(),
          page: z.number().default(1),
          per_page: z.number().default(20),
        })
      )
      .query(({ input }) => getPopularAnime(input)),

    latest: publicProcedure
      .input(
        z.object({
          page: z.number().default(1),
          per_page: z.number().default(20),
        })
      )
      .query(({ input }) => getLatestAnime(input)),

    season: publicProcedure
      .input(
        z.object({
          season: z.string().optional(),
          year: z.number().optional(),
          page: z.number().default(1),
          per_page: z.number().default(20),
        })
      )
      .query(({ input }) => getSeasonAnime(input)),

    upcoming: publicProcedure
      .input(
        z.object({
          page: z.number().default(1),
          per_page: z.number().default(20),
        })
      )
      .query(({ input }) => getUpcomingAnime(input)),

    spotlight: publicProcedure.query(() => getSpotlightAnime()),

    search: publicProcedure
      .input(
        z.object({
          q: z.string(),
          page: z.number().default(1),
          per_page: z.number().default(20),
        })
      )
      .query(({ input }) => searchAnime(input)),

    genres: publicProcedure.query(() => getAnimeGenres()),

    detail: publicProcedure
      .input(z.object({ id: z.string() }))
      .query(({ input }) => getAnimeDetail(input.id)),

    episodes: publicProcedure
      .input(
        z.object({
          id: z.string(),
          page: z.number().default(1),
          per_page: z.number().default(20),
        })
      )
      .query(({ input }) => getAnimeEpisodes(input.id, input)),

    episodeDetail: publicProcedure
      .input(
        z.object({
          id: z.string(),
          episode: z.number(),
          expires_in: z.number().optional(),
        })
      )
      .query(({ input }) => getAnimeEpisodeDetail(input.id, String(input.episode), { expires_in: input.expires_in })),
  }),

  history: router({
    getList: publicProcedure
      .input(
        z.object({
          page: z.number().default(1),
          per_page: z.number().default(20),
        })
      )
      .query(async ({ ctx, input }) => {
        if (!ctx.user) return { data: [], meta: { page: 1, per_page: 20, total: 0, total_pages: 0 } };
        return getWatchHistory(ctx.user.id, input.page, input.per_page);
      }),

    upsertProgress: publicProcedure
      .input(
        z.object({
          mediaType: z.enum(["drama", "movie", "series"]),
          mediaId: z.number(),
          title: z.string(),
          coverUrl: z.string().optional(),
          episodeIndex: z.number(),
          progressSeconds: z.number(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        if (!ctx.user) return { success: false, error: "Not logged in" };
        await upsertWatchHistory({
          userId: ctx.user.id,
          mediaType: input.mediaType,
          mediaId: input.mediaId,
          title: input.title,
          coverUrl: input.coverUrl ?? null,
          episodeIndex: input.episodeIndex,
          progressSeconds: input.progressSeconds,
        });
        return { success: true };
      }),
  }),

  metadata: router({
    // Get all providers
    providers: publicProcedure.query(() => getProviders()),

    // Get all tags
    tags: publicProcedure.query(() => getTags()),

    // Get API status
    status: publicProcedure.query(() => getApiStatus()),
  }),
});

export type AppRouter = typeof appRouter;
