import type { Platform } from "@/lib/types";

/** The platforms in menu order. */
export function sortPlatforms(platforms: Platform[]): Platform[] {
  return [...platforms].sort((a, b) => a.sortOrder - b.sortOrder);
}

export function getPlatform(platforms: Platform[], id: Platform["_id"]): Platform | undefined {
  return platforms.find((platform) => platform._id === id);
}

/** The platform behind a `/platforms/[slug]` URL. */
export function getPlatformBySlug(platforms: Platform[], slug: string): Platform | undefined {
  return platforms.find((platform) => platform.slug === slug);
}
