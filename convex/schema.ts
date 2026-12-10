import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

// The allowed category icons and colours, named so that convex/categories.ts can check its
// arguments against the very same lists.
export const categoryIcon = v.union(
    v.literal("lightbulb"),
    v.literal("bug"),
    v.literal("message"),
    v.literal("inbox"),
    v.literal("paperclip"),
    v.literal("branch"),
    v.literal("progress"),
);

export const categoryColor = v.union(
    v.literal("red"),
    v.literal("orange"),
    v.literal("yellow"),
    v.literal("green"),
    v.literal("blue"),
    v.literal("pink"),
    v.literal("purple"),
    v.literal("teal"),
);

export default defineSchema({

    categories: defineTable({
        // Convex handles _id automatically,
        // Convex handles _creationtime automatically,
        workspaceId: v.id("workspaces"),
        name: v.string(),
        icon: categoryIcon,
        color: categoryColor,
        isEnabled: v.boolean(),
    }).index("by_workspaceId", ["workspaceId"]),

    platforms: defineTable({
        // Convex handles _id automatically,
        // Convex handles _creationtime automatically,
        workspaceId: v.id("workspaces"),
        name: v.string(),
        slug: v.string(),
        sortOrder: v.number(),
    }).index("by_workspaceId", ["workspaceId"]),

    senders: defineTable({
        // Convex handles _id automatically,
        // Convex handles _creationtime automatically,
        workspaceId: v.id("workspaces"),
        name: v.optional(v.string()), // Not every platform sends a name.
        email: v.string(),
        userId: v.string(), // The person's id on the customer's own platform, not Convex's.
        company: v.string(),
        plan: v.optional(v.string()),
    }).index("by_workspaceId_and_userId", ["workspaceId", "userId"]),

    attachments: defineTable({
        ticketId: v.id("tickets"),
        storageId: v.id("_storage"), // Points to the file itself in Convex's file storage. _storage is Convex's own built-in table of stored files, so we don't define it yourself.
        kind: v.union(v.literal("image"), v.literal("video")),
        fileName: v.string(),
        sizeBytes: v.number(),
        durationSeconds: v.optional(v.number()),
    }).index("by_ticketId", ["ticketId"]),

    replies: defineTable({
        // Convex handles _id automatically,
        // Convex handles _creationtime automatically, which is when the reply was sent.
        ticketId: v.id("tickets"),
        adminUserId: v.id("adminUsers"),
        text: v.string(),
    }).index("by_ticketId", ["ticketId"]),

    workspaces: defineTable({
        // Convex handles _id automatically,
        name: v.string(),
    }),

    // Login identities for Convex Auth. Empty on purpose: the email lives in the auth email component.
    users: defineTable({}),

    adminUsers: defineTable({
        // Convex handles _id automatically,
        // Convex handles _creationtime automatically,
        name: v.string(),
        role: v.string(),
        workspaceId: v.id("workspaces"),
        email: v.string(), // Lowercase. The invite: only this address may log in as this admin.
        userId: v.optional(v.id("users")), // The login, set the first time they log in.
    })
        .index("by_email", ["email"])
        .index("by_userId", ["userId"]),

    tickets: defineTable({
        // Convex handles _id automatically,
        // Convex handles _creationtime automatically,
        number: v.number(),
        categoryId: v.optional(v.id("categories")), // Empty until the AI has sorted the ticket.
        platformId: v.id("platforms"),
        senderId: v.id("senders"),
        description: v.string(),
        status: v.union( // typescript unions
            v.literal("open"),
            v.literal("in_progress"),
            v.literal("done")
        ),
        isRead: v.boolean(),
        githubIssueCreated: v.boolean(),
        completedAt: v.optional(v.number()),
        pageUrl: v.string(),
        browser: v.string(),
        os: v.string(),
        screenWidth: v.number(),
        screenHeight: v.number(),
    }).index("by_platformId", ["platformId"]),
});
