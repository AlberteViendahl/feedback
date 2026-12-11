import { ConvexError, v } from "convex/values";
import { components } from "./_generated/api";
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

// Convex Auth calls this on every sign-in, right after createUser on the first one. Only an
// invited address may log in: it must belong to an admin user. Throwing refuses the sign-in,
// and on a first sign-in it also removes the user that createUser just made.
export const onSignIn = internalMutation({
  args: {
    method: v.object({ name: v.literal("emailMagicLink"), profile: v.object({}) }),
    userId: v.id("users"),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    const email = await ctx.runQuery(components.authEmail.verifiedEmails.getPrimaryEmail, {
      userId: args.userId,
    });
    if (email === null) throw new ConvexError("Not invited");

    const admin = await ctx.db
      .query("adminUsers")
      .withIndex("by_email", (q) => q.eq("email", email.toLowerCase()))
      .unique();
    if (!admin) throw new ConvexError("Not invited");

    // First login: link the admin user to the login.
    if (admin.userId === undefined) {
      await ctx.db.patch("adminUsers", admin._id, { userId: args.userId });
    } else if (admin.userId !== args.userId) {
      throw new ConvexError("This admin user belongs to another login");
    }
    return null;
  },
});
