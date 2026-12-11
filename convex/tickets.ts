import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { getAdminTicket } from "./lib/adminTicket";
import { getCurrentAdmin } from "./lib/currentAdmin";

export const getAll = query({
  args: {},
  handler: async (ctx) => {
    // Only the current admin's workspace. A ticket has no workspaceId of its own: it belongs to a
    // platform, which belongs to a workspace. So we fetch the workspace's platforms first, then
    // each platform's tickets.
    const admin = await getCurrentAdmin(ctx);
    if (!admin) return [];

    const platforms = await ctx.db
      .query("platforms")
      .withIndex("by_workspaceId", (q) => q.eq("workspaceId", admin.workspaceId))
      .collect();

    const ticketsPerPlatform = await Promise.all(
      platforms.map((platform) =>
        ctx.db
          .query("tickets")
          .withIndex("by_platformId", (q) => q.eq("platformId", platform._id))
          .collect()
      )
    );
    const tickets = ticketsPerPlatform.flat(); // One list instead of one list per platform

    return await Promise.all(
      tickets.map(async (ticket) => {// We map through the tickets
        const sender = await ctx.db.get("senders", ticket.senderId); // For each ticket, we query the sender by using tickets senderID
        
        if (!sender) throw new Error(`Ticket ${ticket._id} has no sender`);
        
        const attachments = await ctx.db.query("attachments")
        .withIndex("by_ticketId", (q) => q.eq("ticketId", ticket._id))
        .collect()

        const replies = await ctx.db.query("replies")
        .withIndex("by_ticketId", (q) => q.eq("ticketId", ticket._id))
        .collect()

        return { ...ticket, sender, attachments, replies }; // Then we reutrn the ticketObject with the sender
      })
    );
  },
});

// A new ticket from the feedback widget. The server sets the number, status and flags;
// the AI sets categoryId later.
export const create = mutation({
  args: {
    platformId: v.id("platforms"),
    senderId: v.id("senders"),
    description: v.string(),
    pageUrl: v.string(),
    browser: v.string(),
    os: v.string(),
    screenWidth: v.number(),
    screenHeight: v.number(),
  },
  handler: async (ctx, args) => {
    const platform = await ctx.db.get(args.platformId);
    const sender = await ctx.db.get(args.senderId);
    if (!platform || !sender) throw new Error("Unknown platform or sender");
    if (sender.workspaceId !== platform.workspaceId) {
      throw new Error("The sender belongs to another workspace");
    }

    // The newest ticket has the highest number. A mutation is one transaction, so two
    // tickets sent at the same moment can't get the same number.
    const newest = await ctx.db.query("tickets").order("desc").first();

    return await ctx.db.insert("tickets", {
      ...args,
      number: (newest?.number ?? 0) + 1,
      status: "open",
      isRead: false,
      githubIssueCreated: false,
    });
  },
});

export const markRead = mutation({ // We create a function for marking tickets as read
  args: { id: v.id("tickets"), isRead: v.boolean() },
  handler: async (ctx, args) => {
    const { id } = args; // We get the id from args
    await getAdminTicket(ctx, id); // Only the logged-in admin's own tickets
    await ctx.db.patch("tickets", id, { isRead: args.isRead }); // We set the isRead to the argument that we send in the actual component
  }
})
// Marks that a GitHub issue was created for the ticket. No real GitHub call yet.
// A ticket that is not done moves to "in progress", as the work has now started.
export const createIssue = mutation({
  args: { id: v.id("tickets") },
  handler: async (ctx, args) => {
    const { ticket } = await getAdminTicket(ctx, args.id); // Only the logged-in admin's own tickets
    if (ticket.githubIssueCreated) throw new Error("An issue already exists for this ticket");

    await ctx.db.patch("tickets", args.id, {
      githubIssueCreated: true,
      status: ticket.status === "done" ? "done" : "in_progress",
    });
  },
});
