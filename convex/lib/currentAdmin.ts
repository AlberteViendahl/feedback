import { getAuthUserId } from "@convex-dev/auth/server";
import type { QueryCtx } from "../_generated/server";

// The logged-in admin, or null when nobody is logged in. Every function that needs the current
// admin calls this. users.onSignIn links an admin user to their login on the first sign-in.
export async function getCurrentAdmin(ctx: QueryCtx) {
    const userId = await getAuthUserId(ctx);
    if (userId === null) return null;
    return await ctx.db
        .query("adminUsers")
        .withIndex("by_userId", (q) => q.eq("userId", userId))
        .unique();
}
