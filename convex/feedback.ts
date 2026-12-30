
import { v } from "convex/values";
import { mutation } from "./_generated/server";
import { api } from "./_generated/api";
import type { Id } from "./_generated/dataModel";

function checkSecret(secret: string) {
  if (
    !process.env.DEMO_FEEDBACK_SECRET ||
    secret !== process.env.DEMO_FEEDBACK_SECRET
  ) {
    throw new Error("Unauthorized");
  }
}

export const generateUploadUrl = mutation({
  args: {
    secret: v.string(),
  },
  handler: async (ctx, { secret }) => {
    checkSecret(secret);
    return await ctx.storage.generateUploadUrl();
  },
});

export const submit = mutation({
  args: {
    secret: v.string(),
    platformId: v.id("platforms"),
    senderId: v.id("senders"),
    description: v.string(),
    pageUrl: v.string(),
    browser: v.string(),
    os: v.string(),
    screenWidth: v.number(),
    screenHeight: v.number(),
    attachments: v.array(
      v.object({
        storageId: v.id("_storage"),
        kind: v.union(v.literal("image"), v.literal("video")),
        fileName: v.string(),
        sizeBytes: v.number(),
      })
    ),
  },

  handler: async (ctx, args): Promise<Id<"tickets">> => {
    checkSecret(args.secret);

    const { attachments, secret, ...ticket } = args;

    if (!ticket.description.trim()) {
      throw new Error("Feedback is required");
    }

    const ticketId = await ctx.runMutation(
      api.tickets.create,
      ticket
    );

    for (const attachment of attachments) {
      await ctx.db.insert("attachments", {
        ticketId,
        ...attachment,
      });
    }

    return ticketId;
  },
});
