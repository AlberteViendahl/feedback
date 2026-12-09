import { query } from "./_generated/server";
import { getCurrentAdmin } from "./lib/currentAdmin";

// The admin who is using the app (see lib/currentAdmin.ts).
export const getCurrent = query({
    args: {},
    handler: async (ctx) => {
        return await getCurrentAdmin(ctx);
    },
});
