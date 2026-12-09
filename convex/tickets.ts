import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

export const getAll = query({
  args: {},
  handler: async (ctx) => {
    const tickets = await ctx.db.query("tickets").collect(); // We fetch all the ticekts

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
    await ctx.db.patch("tickets", id, { isRead: args.isRead }); // We set the isRead to the argument that we send in the actual component
  }
})
// Marks that a GitHub issue was created for the ticket. No real GitHub call yet.
// A ticket that is not done moves to "in progress", as the work has now started.
export const createIssue = mutation({
  args: { id: v.id("tickets") },
  handler: async (ctx, args) => {
    const ticket = await ctx.db.get("tickets", args.id);
    if (!ticket) throw new Error("Unknown ticket");
    if (ticket.githubIssueCreated) throw new Error("An issue already exists for this ticket");

    await ctx.db.patch("tickets", args.id, {
      githubIssueCreated: true,
      status: ticket.status === "done" ? "done" : "in_progress",
    });
  },
});
