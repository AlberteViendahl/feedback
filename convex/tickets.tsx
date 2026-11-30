import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

export const tickets = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db.query("tickets").collect();
  },
});

export const create = mutation({
  args: { title: v.string() },
  handler: async (ctx, args) => {
    await ctx.db.insert("tickets", { title: args.title });
  },
});