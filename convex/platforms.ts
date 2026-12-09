import { query } from "./_generated/server";
import { getCurrentAdmin } from "./lib/currentAdmin";

// The current admin's platforms, in menu order. Empty when there is no admin.
export const getAll = query({
    args: {},
    handler: async (ctx) => {
        const admin = await getCurrentAdmin(ctx);
        if (!admin) return [];

        const platforms = await ctx.db
            .query("platforms")
            .withIndex("by_workspaceId", (q) => q.eq("workspaceId", admin.workspaceId))
            .collect();

        return platforms.sort((a, b) => a.sortOrder - b.sortOrder);
    },
});
