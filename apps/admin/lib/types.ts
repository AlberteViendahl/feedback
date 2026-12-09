/*
 * Shared data types for the admin app (Constitution II: one source of types).
 *
 * Shaped like documents in the Convex tables in `convex/schema.ts`. Replace these with
 * `Doc<"tickets">` and friends from `convex/_generated/dataModel` and delete this module.
 */

import type { FunctionReturnType } from "convex/server";
import type { api } from "../../../convex/_generated/api";

/** Shaped like a document in the planned Convex `categories` table (spec 006). */
export type Category = {
  _id: string;
  _creationTime: number; // Time the category was added, in milliseconds since epoch.
  workspaceId: string; // An ID from the workspace that we are in
  name: string; // Untrusted user input: always render as plain text. 
  icon: CategoryIcon;
  color: CategoryColor;
  isEnabled: boolean; // On: the (future) AI may choose this category. Spec 006.
};

export type FeedbackStatus = "open" | "in_progress" | "done";

// export type Platform = "geotracking" | "simpleserp";

export type Platform = {
  _id: string;
  _creationTime: number;
  workspaceId: string;
  name: string;
  slug: string;
  sortOrder: number;
}

export type Sender = {
  workspaceId: string;
  name?: string;
  email: string;
  userId: string;
  company: string;
  plan?: string;
};

export type Attachment =
  | { kind: "image"; fileName: string; sizeBytes: number }
  | { kind: "video"; fileName: string; durationSeconds: number };

export type Reply = {
  text: string;
  sentAt: number;
};

export type Workspace = {
  _id: string;
  name: string;
};

export type AdminUser = {
  _id: string;
  name: string;
  role: string;
  workspaceId: string;
};

export type Ticket = {
  _id: string;
  _creationTime: number; // Time the feedback was sent, in milliseconds since epoch.
  number: number; // Human-readable number, the one admins see and say out loud
  category?: Category["_id"]; // The category's `_id`; becomes `categoryId: Id<"categories">` with Convex (spec 006, research R4).
  platformId: Platform["_id"]; // The platform it was sent from.
  description: string; // Untrusted user input: always render as plain text.
  status: FeedbackStatus;
  isRead: boolean;
  githubIssueCreated: boolean;
  completedAt?: number; // Time the ticket was completed (status done), in milliseconds since epoch. Spec 005.
  reply?: Reply;
  senderId: string;
  sender: Sender | null;
  context: FeedbackContext;
  attachments: Attachment[];
  // ----------------
  pageUrl: string;
  os: string;
  screenWidth: string;
  screenHeight: string;
  browser: string;
};

/** One ticket as returned by the Convex `getAll` query, with its sender attached. */
export type ConvexTicket = FunctionReturnType<typeof api.tickets.getAll>[number];

// ------------------------ Not present in database ------------------------
export type FeedbackContext = {
  pageUrl: string; // Untrusted: only linked after an http/https check.
  browser: string;
  os: string;
  screenWidth: number;
  screenHeight: number;
};

export type CategoryIcon =
  | "lightbulb"
  | "bug"
  | "message"
  | "inbox"
  | "paperclip"
  | "branch"
  | "progress";

export type CategoryColor =
  | "red"
  | "orange"
  | "yellow"
  | "green"
  | "teal"
  | "blue"
  | "purple"
  | "pink";