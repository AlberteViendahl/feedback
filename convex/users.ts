import { v } from "convex/values";
import { internalMutation } from "./_generated/server";

// Convex Auth calls this the first time someone opens a sign-in link for an address
// that has no user yet. Its internal which means that it cant be called from anywhere else so people cant create users (except for us)
export const createUser = internalMutation({
  args: {
    method: v.object({ name: v.literal("emailMagicLink"), profile: v.object({}) }),
  },
  returns: v.id("users"),
  handler: async (ctx) => {
    return await ctx.db.insert("users", {});
  },
});
