import { v } from "convex/values";
import { components, internal } from "./_generated/api";
import { env, mutation, type MutationCtx } from "./_generated/server";
import { setupConvexAuth } from "@convex-dev/auth/server";
import {
  setupEmailMagicLink,
  type SendResult,
} from "@convex-dev/auth/methods/email-magic-link/server";

// The admin app's address; the emailed links point here.
const SITE_URL = env.SITE_URL ?? "http://localhost:3000";

const auth = setupConvexAuth({ component: components.auth });
export const { signOut, refreshSession, isAuthenticated } = auth;

const magicLink = setupEmailMagicLink(auth, {
  component: components.authEmail,
  emailSender: {
    kind: "resend",
    sendEmail: components.resend.lib.sendEmail,
    apiKey: env.RESEND_API_KEY,
    from: `${env.SENDER_NAME ?? "Feedback"} <${env.SENDER_EMAIL}>`,
  },
  url: `${SITE_URL}/sign-in-with-link`, 
}).attachUserCallbacks({
  createUser: internal.users.createUser,
  onSignIn: internal.users.onSignIn,
});
export const { signInWithEmailMagicLink } = magicLink;

// shortcut: runs the library's own send function through its private `_handler`, because the
// library has no hook to check the address before it emails. Replace when @convex-dev/auth gets one.
const sendLink = (
  magicLink.sendEmailMagicLink as unknown as {
    _handler: (ctx: MutationCtx, args: { email: string }) => Promise<SendResult>;
  }
)._handler;

/**
 * Sends a sign-in link, but only to an invited address (an adminUsers row). Anyone else gets no
 * email and the very same answer, with a fake browser secret in the same format, so the login
 * form can't be used to find out who is an admin.
 */
export const sendEmailMagicLink = mutation({
  args: { email: v.string() },
  handler: async (ctx, { email }): Promise<SendResult> => {
    const admin = await ctx.db
      .query("adminUsers")
      .withIndex("by_email", (q) => q.eq("email", email.trim().toLowerCase()))
      .unique();
    if (admin) return await sendLink(ctx, { email });
    return { success: true, browserSecret: randomToken() };
  },
});

/** 32 random bytes as base64url: the format of the library's real browser secret. */
function randomToken() {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  return btoa(String.fromCharCode(...bytes))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}
