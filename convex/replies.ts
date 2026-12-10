import { v } from "convex/values";
import { mutation } from "./_generated/server";
import { getAdminTicket } from "./lib/adminTicket";

// The reply is written as the logged-in admin, to one of their own tickets.
export const create = mutation({
    args: {
        text: v.string(),
        ticketId: v.id("tickets")
    },
    handler: async(ctx, args) => {
        if(args.text.trim() === "") throw new Error("Reply text cant be empty")
            
        const { admin, ticket } = await getAdminTicket(ctx, args.ticketId);

        const replies = await ctx.db.query("replies").withIndex("by_ticketId", (q) => q.eq("ticketId", ticket._id)).first();
        if(replies) throw new Error("Reply already exists");

        await ctx.db.insert("replies", {
            ...args,
            adminUserId: admin._id,
            text: args.text.trim()
        })

        await ctx.db.patch("tickets", ticket._id, {
            status: "done", 
            completedAt: Date.now()
        })
    }
})