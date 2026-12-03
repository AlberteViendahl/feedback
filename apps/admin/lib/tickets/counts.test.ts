import { describe, expect, it } from "vitest";
import { makeTicket } from "@/lib/inbox/test-fixtures";
import { mockPlatforms } from "@/lib/mock-platforms";
import type { Platform, Ticket } from "@/lib/types";
import { formatNewCount, getNewCounts } from "./counts";

function ticket(id: string, platformId: Platform["_id"], isRead: boolean): Ticket {
  return makeTicket({ _id: id, platformId, isRead });
}

describe("getNewCounts", () => {
  it("counts unread tickets per platform and in total", () => {
    const tickets = [
      ticket("a", "pl_geotracking", false),
      ticket("b", "pl_geotracking", false),
      ticket("c", "pl_geotracking", true),
      ticket("d", "pl_simpleserp", false),
    ];
    expect(getNewCounts(tickets, mockPlatforms)).toEqual({
      total: 3,
      byPlatform: { pl_geotracking: 2, pl_simpleserp: 1 },
    });
  });

  it("includes every platform, with 0 when it has no new tickets", () => {
    expect(getNewCounts([ticket("a", "pl_simpleserp", false)], mockPlatforms).byPlatform).toEqual({
      pl_geotracking: 0,
      pl_simpleserp: 1,
    });
  });

  it("is all zero when everything has been opened", () => {
    expect(getNewCounts([ticket("a", "pl_geotracking", true)], mockPlatforms)).toEqual({
      total: 0,
      byPlatform: { pl_geotracking: 0, pl_simpleserp: 0 },
    });
  });
});

describe("formatNewCount", () => {
  it.each([
    [0, null],
    [1, "1 ny"],
    [4, "4 nye"],
  ] as const)("formats %d as %j", (count, expected) => {
    expect(formatNewCount(count)).toBe(expected);
  });
});
