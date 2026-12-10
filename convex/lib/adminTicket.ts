import type { Id } from "../_generated/dataModel";
import type { QueryCtx } from "../_generated/server";
import { getCurrentAdmin } from "./currentAdmin";

// The logged-in admin and one of their tickets, for the mutations that change a ticket. Throws
// when nobody is logged in, or the ticket doesn't exist or belongs to another workspace (a ticket
// belongs to a platform, which belongs to a workspace). Both cases give the same error, so a
// caller can't tell another workspace's ticket ids from ids that don't exist.
export async function getAdminTicket(ctx: QueryCtx, ticketId: Id<"tickets">) {
    const admin = await getCurrentAdmin(ctx);
    const ticket = await ctx.db.get("tickets", ticketId);
    const platform = ticket ? await ctx.db.get("platforms", ticket.platformId) : null;
    if (!admin || !ticket || !platform || platform.workspaceId !== admin.workspaceId) {
        throw new Error("Unknown ticket");
    }
    return { admin, ticket };
}
