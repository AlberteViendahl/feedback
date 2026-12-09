import { getPlatform } from "@/lib/platforms/lookup";
import type { Platform, ConvexTicket } from "@/lib/types";
import { formatTicketNumber, getPagePath } from "./format";

// Search for the inbox (spec 003, research R2). The admin's text is only ever compared with
// `includes`, never turned into a pattern, so every character matches itself.

/** The search as lower-case words; empty when the text is empty or only spaces. */
export function getSearchWords(search: string): string[] {
  return search
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .filter((word) => word !== "");
}

/** The details a search looks in, as shown in the inbox. One per line, so no word spans two. */
function getSearchText(ticket: ConvexTicket, platforms: Platform[]): string {
  const { sender } = ticket;
  return [
    ticket.description,
    formatTicketNumber(ticket.number),
    sender.name,
    sender.email,
    sender.company,
    getPlatform(platforms, ticket.platformId)?.name,
    getPagePath(ticket.pageUrl),
  ]
    .filter((detail) => detail !== undefined)
    .join("\n")
    .toLowerCase();
}

/** True when every word occurs somewhere in the ticket's searched details. */
export function matchesSearch(ticket: ConvexTicket, words: string[], platforms: Platform[]): boolean {
  if (words.length === 0) return true;
  const text = getSearchText(ticket, platforms);
  return words.every((word) => text.includes(word));
}
