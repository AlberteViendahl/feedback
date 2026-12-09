import type { AdminUser, Category, ConvexTicket, Platform, Workspace } from "@/lib/types";

// Small, readable tickets, platforms and categories for unit and component tests. The app reads
// all of these from Convex; tests use these fixed ones instead, with short readable ids.

export const at = (iso: string) => Date.parse(iso);

type Reply = ConvexTicket["replies"][number];

/**
 * What a test may set on a ticket. Ids are plain strings ("t1", "bug"), so tests stay readable;
 * a Convex id is a string too, so the cast in makeTicket only tells TypeScript to trust that.
 * `sender` replaces the default sender (its _id and workspace are filled in); `attachments` and
 * `replies` take only the fields a test cares about.
 */
type TicketInput = Partial<
  Omit<ConvexTicket, "_id" | "categoryId" | "platformId" | "senderId" | "sender" | "attachments" | "replies">
> & {
  _id: string;
  categoryId?: string;
  platformId?: string;
  sender?: { name?: string; email: string; userId: string; company: string; plan?: string };
  attachments?: { kind: "image" | "video"; fileName: string; sizeBytes?: number; durationSeconds?: number }[];
  replies?: { text: string; _creationTime?: number }[];
};

/** A ticket shaped like one from the Convex getAll query, with readable defaults. */
export function makeTicket({ sender, attachments = [], replies = [], ...overrides }: TicketInput): ConvexTicket {
  const _id = overrides._id;
  return {
    _creationTime: at("2026-11-17T10:00:00+01:00"),
    number: 1000,
    categoryId: "bug",
    platformId: "pl_geotracking",
    senderId: "sender_anna",
    description: "Noget virker ikke",
    status: "open",
    isRead: false,
    githubIssueCreated: false,
    pageUrl: "https://app.geotracking.dk/overview",
    browser: "Chrome 130",
    os: "macOS",
    screenWidth: 1440,
    screenHeight: 900,
    ...overrides,
    sender: {
      _id: "sender_anna",
      _creationTime: 0,
      workspaceId: "ws_organic_growth",
      ...(sender ?? {
        name: "Anna Holm",
        email: "anna@company.dk",
        userId: "4821",
        company: "Company ApS",
        plan: "Pro",
      }),
    },
    attachments: attachments.map((attachment, index) => ({
      _id: `${_id}-attachment-${index}`,
      _creationTime: 0,
      ticketId: _id,
      storageId: "storage",
      sizeBytes: 0,
      ...attachment,
    })),
    replies: replies.map((reply, index) => makeReply(reply.text, reply._creationTime ?? 0, _id, index)),
  } as unknown as ConvexTicket;
}

/** A reply row, as in a ticket's `replies`. */
export function makeReply(text: string, sentAt: number, ticketId = "t", index = 0): Reply {
  return {
    _id: `${ticketId}-reply-${index}`,
    _creationTime: sentAt,
    ticketId,
    adminUserId: "admin_oskar",
    text,
  } as unknown as Reply;
}

/** Five tickets: every category and status, sent one hour apart (t1 newest). */
export const fixtureTickets: ConvexTicket[] = [
  makeTicket({ _id: "t1", number: 1005, _creationTime: at("2026-11-17T11:00:00+01:00"), categoryId: "bug", status: "open", description: "Første fejl" }),
  makeTicket({ _id: "t2", number: 1004, _creationTime: at("2026-11-17T10:00:00+01:00"), categoryId: "idea", status: "open", isRead: true, description: "Et forslag" }),
  makeTicket({ _id: "t3", number: 1003, _creationTime: at("2026-11-17T09:00:00+01:00"), categoryId: "bug", status: "done", completedAt: at("2026-11-17T09:30:00+01:00"), isRead: true, description: "Løst fejl" }),
  makeTicket({ _id: "t4", number: 1002, _creationTime: at("2026-11-17T08:00:00+01:00"), categoryId: "general", status: "in_progress", isRead: true, githubIssueCreated: true, description: "Generel ros" }),
  makeTicket({ _id: "t5", number: 1001, _creationTime: at("2026-11-17T07:00:00+01:00"), categoryId: "idea", status: "done", completedAt: at("2026-11-17T07:30:00+01:00"), isRead: true, description: "Gammelt forslag" }),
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

/** The test workspace, in the shape of a Convex `workspaces` row. */
export const fixtureWorkspace: Workspace = { _id: "ws_organic_growth", name: "Organic Growth" };

/** The test admin, in the shape of a Convex `adminUsers` row. */
export const fixtureAdmin: AdminUser = {
  _id: "admin_hussein",
  name: "Hussein",
  role: "Admin",
  workspaceId: "ws_organic_growth",
};
