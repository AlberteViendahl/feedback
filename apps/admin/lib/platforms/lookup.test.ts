import { describe, expect, it } from "vitest";
import { fixturePlatforms } from "@/lib/inbox/test-fixtures";
import { getPlatform, getPlatformBySlug, sortPlatforms } from "./lookup";

const [geotracking, simpleserp] = fixturePlatforms;

describe("platform lookup", () => {
  it("sorts by sortOrder", () => {
    expect(sortPlatforms([{ ...geotracking, sortOrder: 3 }, simpleserp]).map((p) => p.slug)).toEqual([
      "simpleserp",
      "geotracking",
    ]);
  });

  it("finds a platform by id", () => {
    expect(getPlatform(fixturePlatforms, "pl_simpleserp")).toBe(simpleserp);
    expect(getPlatform(fixturePlatforms, "nope")).toBeUndefined();
  });

  it.each(["geotracking", "simpleserp"])("finds %s by slug", (slug) => {
    expect(getPlatformBySlug(fixturePlatforms, slug)?.slug).toBe(slug);
  });

  it.each(["foo", "", "GEOtracking"])("finds nothing for %j", (slug) => {
    expect(getPlatformBySlug(fixturePlatforms, slug)).toBeUndefined();
  });
});
