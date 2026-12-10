import { setupConvexAuthServer } from "@convex-dev/auth/ssr";
import { api } from "../../../convex/_generated/api";

// Runs on the Next.js server. Sign-in, refresh and sign-out go through the app/auth/* routes,
// so the refresh token stays in an httpOnly cookie that browser JavaScript can't read.
export const auth = setupConvexAuthServer({
  convexUrl: process.env.NEXT_PUBLIC_CONVEX_URL!,
  refreshSession: api.auth.refreshSession,
  signOut: api.auth.signOut,
  // The functions that may log someone in. Sending the link is a normal mutation, so it's not here.
  signIn: [api.auth.signInWithEmailMagicLink],
  cookieOptions: { secure: process.env.NODE_ENV === "production" },
});
