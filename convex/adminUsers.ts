import { query } from "./_generated/server";

// The admin who is using the app. Temporary: returns the first admin user until login exists;
// then only this handler changes, to find the admin with ctx.auth.
export const getCurrent = query({
    args: {},
    handler: async (ctx) => {
        return await ctx.db.query("adminUsers").first();
    },
});
