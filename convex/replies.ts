import { v } from "convex/values";
import { mutation } from "./_generated/server";

export const create = mutation({
    args: {
        adminUserId: v.id("adminUsers"),
        text: v.string(),
        ticketId: v.id("tickets")
    },
    handler: async(ctx, args) => {
        if(args.text.trim() === "") throw new Error("Reply text cant be empty")
            
        const admin = await ctx.db.get(args.adminUserId);
        const ticket = await ctx.db.get(args.ticketId);
        

        if(!admin || !ticket) throw new Error("Unknown admin or ticket");

        const replies = await ctx.db.query("replies").withIndex("by_ticketId", (q) => q.eq("ticketId", ticket._id)).first();
        if(replies) throw new Error("Reply already exists");

        await ctx.db.insert("replies", {
            ...args,
            text: args.text.trim()
        })

        await ctx.db.patch("tickets", ticket._id, {
            status: "done", 
            completedAt: Date.now()
        })
    }
})