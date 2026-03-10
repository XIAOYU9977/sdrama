import { describe, it, expect } from "vitest";
import { getPopularDramas, getTrendingDramas, getTags } from "./sdrama";

describe("SDrama API Client", () => {
  it("should fetch popular dramas successfully", async () => {
    const result = await getPopularDramas({ per_page: 5 });

    expect(result).toBeDefined();
    expect(result.data).toBeDefined();
    expect(Array.isArray(result.data)).toBe(true);
    expect(result.meta).toBeDefined();
    expect(result.meta.page).toBe(1);
    expect(result.meta.per_page).toBeLessThanOrEqual(5);

    if (result.data.length > 0) {
      const drama = result.data[0];
      expect(drama.id).toBeDefined();
      expect(drama.title).toBeDefined();
      expect(drama.cover_url).toBeDefined();
    }
  });

  it("should fetch trending dramas successfully", async () => {
    const result = await getTrendingDramas({ per_page: 5 });

    expect(result).toBeDefined();
    expect(result.data).toBeDefined();
    expect(Array.isArray(result.data)).toBe(true);
    expect(result.meta).toBeDefined();
  });

  it("should fetch tags successfully", async () => {
    const result = await getTags();

    expect(result).toBeDefined();
    expect(result.data).toBeDefined();
    expect(Array.isArray(result.data)).toBe(true);

    if (result.data.length > 0) {
      const tag = result.data[0];
      expect(tag.id).toBeDefined();
      expect(tag.name).toBeDefined();
    }
  });
});
