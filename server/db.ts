import { eq, desc, and } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users, watchHistory, InsertWatchHistory } from "../drizzle/schema";
import { ENV } from "./_core/env";

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = "admin";
      updateSet.role = "admin";
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db
    .select()
    .from(users)
    .where(eq(users.openId, openId))
    .limit(1);

  return result.length > 0 ? result[0] : undefined;
}

export async function upsertWatchHistory(data: InsertWatchHistory) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert watch history: database not available");
    return;
  }

  // Check if entry exists for this user + mediaType + mediaId
  const existing = await db
    .select()
    .from(watchHistory)
    .where(
      and(
        eq(watchHistory.userId, data.userId),
        eq(watchHistory.mediaType, data.mediaType),
        eq(watchHistory.mediaId, data.mediaId)
      )
    )
    .limit(1);

  if (existing.length > 0) {
    await db
      .update(watchHistory)
      .set({
        progressSeconds: data.progressSeconds,
        episodeIndex: data.episodeIndex,
        title: data.title,
        coverUrl: data.coverUrl,
        updatedAt: new Date(),
      })
      .where(eq(watchHistory.id, existing[0].id));
  } else {
    await db.insert(watchHistory).values(data);
  }
}

export async function getWatchHistory(userId: number, page: number = 1, perPage: number = 20) {
  const db = await getDb();
  if (!db) return { data: [], meta: { page, per_page: perPage, total: 0, total_pages: 0 } };

  const offset = (page - 1) * perPage;
  
  const results = await db
    .select()
    .from(watchHistory)
    .where(eq(watchHistory.userId, userId))
    .orderBy(desc(watchHistory.updatedAt))
    .limit(perPage)
    .offset(offset);

  // Ideally, do a count query for correct meta totals, but for now just mock the totals
  // or return a simpler view.
  return {
    data: results,
    // Provide a generic meta, assuming total is roughly page*perPage if full
    meta: {
      page,
      per_page: perPage,
      total: results.length === perPage ? page * perPage + 1 : (page - 1) * perPage + results.length,
      total_pages: results.length === perPage ? page + 1 : page,
    }
  };
}
