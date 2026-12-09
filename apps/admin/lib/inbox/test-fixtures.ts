import type { Category, Platform, Ticket } from "@/lib/types";

// Small, readable tickets, platforms and categories for unit and component tests. The app reads
// all of these from Convex; tests use these fixed ones instead, with short readable ids.

export const at = (iso: string) => Date.parse(iso);

export function makeTicket(overrides: Partial<Ticket> & Pick<Ticket, "_id">): Ticket {
  return {
    _creationTime: at("2026-11-17T10:00:00+01:00"),
    number: 1000,
    category: "bug",
    platformId: "pl_geotracking",
    description: "Noget virker ikke",
    status: "open",
    isRead: false,
    githubIssueCreated: false,
    sender: {
      workspaceId: "ws_organic_growth",
      name: "Anna Holm",
      email: "anna@company.dk",
      userId: "4821",
      company: "Company ApS",
      plan: "Pro",
    },
    context: {
      pageUrl: "https://app.geotracking.dk/overview",
      browser: "Chrome 130",
      os: "macOS",
      screenWidth: 1440,
      screenHeight: 900,
    },
    attachments: [],
    ...overrides,
  };
}

/** Five tickets: every category and status, sent one hour apart (t1 newest). */
export const fixtureTickets: Ticket[] = [
  makeTicket({ _id: "t1", number: 1005, _creationTime: at("2026-11-17T11:00:00+01:00"), category: "bug", status: "open", description: "Første fejl" }),
  makeTicket({ _id: "t2", number: 1004, _creationTime: at("2026-11-17T10:00:00+01:00"), category: "idea", status: "open", isRead: true, description: "Et forslag" }),
  makeTicket({ _id: "t3", number: 1003, _creationTime: at("2026-11-17T09:00:00+01:00"), category: "bug", status: "done", completedAt: at("2026-11-17T09:30:00+01:00"), isRead: true, description: "Løst fejl" }),
  makeTicket({ _id: "t4", number: 1002, _creationTime: at("2026-11-17T08:00:00+01:00"), category: "general", status: "in_progress", isRead: true, githubIssueCreated: true, description: "Generel ros" }),
  makeTicket({ _id: "t5", number: 1001, _creationTime: at("2026-11-17T07:00:00+01:00"), category: "idea", status: "done", completedAt: at("2026-11-17T07:30:00+01:00"), isRead: true, description: "Gammelt forslag" }),
];

/** Two platforms of the test workspace, in the shape of Convex `platforms` rows. */
export const fixturePlatforms: Platform[] = [
  {
    _id: "pl_geotracking",
    _creationTime: at("2026-11-17T11:40:00+01:00"),
    workspaceId: "ws_organic_growth",
    name: "GEOtracking",
    slug: "geotracking",
    sortOrder: 1,
  },
  {
    _id: "pl_simpleserp",
    _creationTime: at("2026-11-17T11:40:00+01:00"),
    workspaceId: "ws_organic_growth",
    name: "SimpleSERP",
    slug: "simpleserp",
    sortOrder: 2,
  },
];

/** Three categories of the test workspace, in the shape of Convex `categories` rows. */
export const fixtureCategories: Category[] = [
  {
    _id: "bug",
    _creationTime: Date.UTC(2026, 9, 1, 9, 0),
    workspaceId: "ws_organic_growth",
    name: "Fejl",
    icon: "bug",
    color: "red",
    isEnabled: true,
  },
  {
    _id: "idea",
    _creationTime: Date.UTC(2026, 9, 1, 9, 1),
    workspaceId: "ws_organic_growth",
    name: "Forslag",
    icon: "lightbulb",
    color: "yellow",
    isEnabled: true,
  },
  {
    _id: "general",
    _creationTime: Date.UTC(2026, 9, 1, 9, 2),
    workspaceId: "ws_organic_growth",
    name: "Generel feedback",
    icon: "message",
    color: "teal",
    isEnabled: true,
  },
];
