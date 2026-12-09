import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { Inbox } from "@/components/inbox/Inbox";
import { at, makeTicket } from "@/lib/inbox/test-fixtures";
import { getMutation, setQueryResult } from "@/lib/test-convex";
import type { ConvexTicket, Platform } from "@/lib/types";
import { SideMenu } from "./SideMenu";

vi.mock("next/navigation", () => ({ usePathname: () => "/" }));

function ticket(id: string, description: string, platform: Platform["_id"], hour: number): ConvexTicket {
  return makeTicket({
    _id: id,
    description,
    platformId: platform,
    _creationTime: at(`2026-11-17T${String(hour).padStart(2, "0")}:00:00+01:00`),
  });
}

// Three unread tickets: two from GEOtracking, one from SimpleSERP.
const tickets = [
  ticket("a", "Kortet vises ikke", "pl_geotracking", 11),
  ticket("b", "Eksport fejler", "pl_geotracking", 10),
  ticket("c", "Søgning er langsom", "pl_simpleserp", 9),
];

/** The tickets with some marked read, as Convex returns them after tickets.markRead. */
function withRead(...ids: string[]) {
  return tickets.map((item) => (ids.includes(item._id) ? { ...item, isRead: true } : item));
}

beforeEach(() => {
  setQueryResult("tickets:getAll", tickets);
});

// Both components read the same Convex query, so they always show the same tickets.
function app(inboxKey = "first") {
  return (
    <>
      <SideMenu />
      <Inbox key={inboxKey} />
    </>
  );
}

function menuItem(name: RegExp) {
  return within(screen.getByRole("navigation", { name: "Hovedmenu" })).getByRole("link", { name });
}

/** The ticket's row in the list (the open ticket's text also shows in the panel). */
function row(description: string) {
  const list = screen.getByRole("list", { name: "Feedback" });
  return within(list).getByText(description).closest("button") as HTMLButtonElement;
}

describe("side menu and inbox together", () => {
  it("starts with counts from the unread tickets", () => {
    render(app());
    expect(menuItem(/Organic Growth/).textContent).toContain("3 nye");
    expect(menuItem(/GEOtracking/).textContent).toContain("2 nye");
    expect(menuItem(/SimpleSERP/).textContent).toContain("1 ny");
  });

  it("lowers the counts in the menu and the list once Convex has the ticket as read (US1-5, SC-007)", async () => {
    const { rerender } = render(app());
    await userEvent.click(row("Kortet vises ikke"));
    expect(getMutation("tickets:markRead")).toHaveBeenCalledWith({ id: "a", isRead: true });

    // Convex pushes the changed tickets to every component that reads them.
    setQueryResult("tickets:getAll", withRead("a"));
    rerender(app());
    expect(menuItem(/Organic Growth/).textContent).toContain("2 nye");
    expect(menuItem(/GEOtracking/).textContent).toContain("1 ny");
    expect(within(row("Kortet vises ikke")).queryByText("Ny")).toBeNull();
  });

  it("hides a platform's count when its last unread ticket is read (FR-005)", () => {
    setQueryResult("tickets:getAll", withRead("c"));
    render(app());
    expect(menuItem(/SimpleSERP/).textContent).toBe("SimpleSERP");
    expect(menuItem(/Organic Growth/).textContent).toContain("2 nye");
  });

  it("resets the inbox view when the inbox remounts, while the menu keeps its counts (US1-6, US1-7)", async () => {
    const { rerender } = render(app("first"));
    await userEvent.click(row("Eksport fejler"));
    await userEvent.click(screen.getByRole("button", { name: /^Færdig \d/ }));
    expect(screen.getByRole("button", { name: /^Færdig \d/ }).getAttribute("aria-pressed")).toBe("true");

    // A new inbox: like going to another page and back.
    rerender(app("second"));

    expect(screen.getByRole("button", { name: /^Alle \d/ }).getAttribute("aria-pressed")).toBe("true");
    expect(screen.getByText("Vælg en feedback i listen for at se detaljerne.")).toBeTruthy();
    expect(menuItem(/Organic Growth/).textContent).toContain("3 nye");
  });
});
