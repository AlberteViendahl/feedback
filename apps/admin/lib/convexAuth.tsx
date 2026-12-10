import { setupConvexAuthNextjs } from "@convex-dev/auth/ssr/nextjs";
import { api } from "../../../convex/_generated/api";

// The Next.js parts of login: the proxy (refreshes the token and redirects before a page
// renders), reading the token in Server Components, and the provider that hands the login
// to the browser. The sign-in, refresh and sign-out routes live in app/auth/ (lib/serverAuth.ts).
export const {
  convexAuthNextjsProxy,
  nextjsProxyRedirect,
  convexAuthNextjsAccessToken,
  isAuthenticatedNextjs,
  ConvexAuthNextjsServerProvider,
} = setupConvexAuthNextjs({
  convexUrl: process.env.NEXT_PUBLIC_CONVEX_URL!,
  refreshSession: api.auth.refreshSession,
  isAuthenticated: api.auth.isAuthenticated,
});
