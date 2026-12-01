/*
 * Shared data types for the admin app (Constitution II: one source of types).
 *
 * Shaped like documents in the planned Convex `feedback` table. Once `convex/schema.ts`
 * exists, replace these with `Doc<"feedback">` from `convex/_generated/dataModel` and
 * delete this module.
 */

/** Shaped like a document in the planned Convex `categories` table (spec 006). */
export type Category = {
  _id: string;
  _creationTime: number; // Time the category was added, in milliseconds since epoch.
  workspaceId: string;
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
  name: string;
  slug: string;
  sortOrder: number;
}

export type Sender = {
  name?: string;
  email: string;
  userId: string;
  company: string;
  plan: string;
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
  platforms: Platform[]; // Connected platforms, in display order.
};

export type AdminUser = {
  _id: string;
  name: string;
  role: string;
  workspaceId: string;
};

export type Feedback = {
  _id: string;
  _creationTime: number; // Time the feedback was sent, in milliseconds since epoch.
  number: number; // Human-readable number, the one admins see and say out loud
  category: Category["_id"]; // The category's `_id`; becomes `categoryId: Id<"categories">` with Convex (spec 006, research R4).
  description: string; // Untrusted user input: always render as plain text.
  status: FeedbackStatus;
  isRead: boolean;
  githubIssueCreated: boolean;
  completedAt?: number; // Time the ticket was completed (status done), in milliseconds since epoch. Spec 005.
  reply?: Reply;
  sender: Sender;
  context: FeedbackContext;
  attachments: Attachment[];
};

// ------------------------ Not present in database ------------------------
export type FeedbackContext = {
  platform: Platform;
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