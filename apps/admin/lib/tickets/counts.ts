import type { Platform, ConvexTicket } from "@/lib/types";

/** New (unopened) feedback per platform and for the whole workspace. */
export type NewCounts = {
  total: number;
  /** Keyed by the platform's `_id`. */
  byPlatform: Record<Platform["_id"], number>;
};

export function getNewCounts(tickets: ConvexTicket[], platforms: Platform[]): NewCounts {
  const byPlatform: Record<Platform["_id"], number> = Object.fromEntries(
    platforms.map((platform) => [platform._id, 0]),
  );
  for (const ticket of tickets) {
    if (!ticket.isRead && ticket.platformId in byPlatform) byPlatform[ticket.platformId] += 1;
  }
  const total = Object.values(byPlatform).reduce((sum, count) => sum + count, 0);
  return { total, byPlatform };
}

/** "1 ny" / "4 nye"; null for 0 so the UI can hide it (FR-005). */
export function formatNewCount(count: number): string | null {
  if (count === 0) return null;
  return count === 1 ? "1 ny" : `${count} nye`;
}
