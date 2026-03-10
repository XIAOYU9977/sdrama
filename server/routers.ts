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
