import type { QueryCtx } from "../_generated/server";

// The admin who is using the app, or null. Temporary: the first admin user until login exists.
// Every function that needs the current admin calls this, so only this function changes then,
// to find the admin with ctx.auth.
export async function getCurrentAdmin(ctx: QueryCtx) {
    return await ctx.db.query("adminUsers").first();
}
