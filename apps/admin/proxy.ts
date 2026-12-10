import { convexAuthNextjsProxy, nextjsProxyRedirect } from "@/lib/convexAuth";

// Pages a logged-out person may see. Every other page needs a login.
const publicPages = ["/login", "/sign-in-with-link", "/logged-out"];

// Runs before every page request (Next.js only finds this file next to app/).
export default convexAuthNextjsProxy(async (request, { isAuthenticated }) => {
  const isPublicPage = publicPages.includes(request.nextUrl.pathname);
  const authed = await isAuthenticated();

  if (!isPublicPage && !authed) {
    return nextjsProxyRedirect(request, "/login");
  }
  if (request.nextUrl.pathname === "/login" && authed) {
    return nextjsProxyRedirect(request, "/");
  }
});

export const config = {
  // Everything except the /auth routes (they set their own cookies), Next.js internals
  // and the icons in public/, which the login page also needs.
  matcher: ["/((?!auth(?:/|$)|_next/static|_next/image|favicon.ico|icons/).*)"],
};
