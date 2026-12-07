import type { Platform, ConvexTicket } from "@/lib/types";
import { getSearchWords, matchesSearch } from "./search";
import type { InboxView } from "./state";

/** Tickets in the chosen category that match the search; the scope of the list and its counts. */
function inScope(
  tickets: ConvexTicket[],
  view: Pick<InboxView, "categoryFilter" | "search">,
  platforms: Platform[],
): ConvexTicket[] {
  const words = getSearchWords(view.search);
  return tickets.filter(
    (ticket) =>
      (view.categoryFilter === "all" || ticket.categoryId === view.categoryFilter) &&
      matchesSearch(ticket, words, platforms),
  );
}

export function getVisibleTickets(tickets: ConvexTicket[], view: InboxView, platforms: Platform[]): ConvexTicket[] {
  const scoped = inScope(tickets, view, platforms);
  const byStatus =
    view.statusFilter === "done" ? scoped.filter((ticket) => ticket.status === "done") : scoped;
  const direction = view.sortOrder === "newest" ? -1 : 1;
  return [...byStatus].sort((a, b) => direction * (a._creationTime - b._creationTime));
}

/** Counts for the All/Done switch; both follow the current category filter and search. */
export function getCounts(
  tickets: ConvexTicket[],
  view: Pick<InboxView, "categoryFilter" | "search">,
  platforms: Platform[],
): { all: number; done: number } {
  const scoped = inScope(tickets, view, platforms);
  return {
    all: scoped.length,
    done: scoped.filter((ticket) => ticket.status === "done").length,
  };
}

/** The open ticket, or null when nothing is selected or a filter or the search hides it. */
export function getSelectedTicket(
  tickets: ConvexTicket[],
  view: InboxView,
  platforms: Platform[],
): ConvexTicket | null {
  return getVisibleTickets(tickets, view, platforms).find((ticket) => ticket._id === view.selectedId) ?? null;
}
