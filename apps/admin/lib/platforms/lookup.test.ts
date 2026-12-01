import { describe, expect, it } from "vitest";
import { mockPlatforms } from "@/lib/mock-platforms";
import { getPlatform, getPlatformBySlug, sortPlatforms } from "./lookup";

const [geotracking, simpleserp] = mockPlatforms;

describe("platform lookup", () => {
  it("sorts by sortOrder", () => {
    expect(sortPlatforms([{ ...geotracking, sortOrder: 3 }, simpleserp]).map((p) => p.slug)).toEqual([
      "simpleserp",
      "geotracking",
    ]);
  });

  it("finds a platform by id", () => {
    expect(getPlatform(mockPlatforms, "pl_simpleserp")).toBe(simpleserp);
    expect(getPlatform(mockPlatforms, "nope")).toBeUndefined();
  });

  it.each(["geotracking", "simpleserp"])("finds %s by slug", (slug) => {
    expect(getPlatformBySlug(mockPlatforms, slug)?.slug).toBe(slug);
  });

  it.each(["foo", "", "GEOtracking"])("finds nothing for %j", (slug) => {
    expect(getPlatformBySlug(mockPlatforms, slug)).toBeUndefined();
  });
});
