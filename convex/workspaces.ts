import { query } from "./_generated/server";
import { getCurrentAdmin } from "./lib/currentAdmin";

export const getCurrent = query({
    args: {},
    handler: async (ctx) => {
        const admin = await getCurrentAdmin(ctx); // We guse the getCurrentAdmin helper function to get the correct worksapce 
        if (!admin) return null;

        return await ctx.db.get("workspaces", admin.workspaceId);
    },
});
