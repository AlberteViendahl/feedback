import type { Metadata } from "next";
import { Suspense } from "react";
import { LoggingIn, SignInWithLink } from "@/components/login/SignInWithLink/SignInWithLink";

// Where the emailed sign-in link lands (the `url` in convex/auth.ts). Outside (admin) and open
// without a login (proxy.ts). The code is in the URL, which Cache Components only lets us read
// inside Suspense.

export const metadata = {
  title: "Logger ind",
} satisfies Metadata;

export default function SignInWithLinkPage() {
  return (
    <main className="app-shell__content grid min-h-screen place-items-center">
      <Suspense fallback={<LoggingIn />}>
        <SignInWithLink />
      </Suspense>
    </main>
  );
}
