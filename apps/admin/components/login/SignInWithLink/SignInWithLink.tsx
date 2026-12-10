"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  useSignInWithEmailMagicLink,
  type SignInState,
} from "@convex-dev/auth/methods/email-magic-link/react";
import { api } from "../../../../../convex/_generated/api";

function CompleteSignIn({ emailCode }: { emailCode: string }) {
  const router = useRouter();
  const state = useSignInWithEmailMagicLink(api.auth, { emailCode });

  useEffect(() => {
    // The login cookies are set now, so the proxy lets the inbox through.
    if (state.status === "complete") router.replace("/");
  }, [state.status, router]);

  if (state.status === "error") return <LinkError message={errorMessage(state)} />;
  return <LoggingIn />;
}

function errorMessage(state: Extract<SignInState, { status: "error" }>) {
  switch (state.userError.error) {
    case "MISSING_SECRET":
      return "Linket skal åbnes i den browser, hvor du bad om det.";
    case "INVALID_CHALLENGE":
    case "INCORRECT_CODE":
      return "Linket er udløbet eller allerede brugt.";
    default:
      // Also when the address has not been invited (users.onSignIn refuses it).
      return "Du kunne ikke logges ind. Brug den e-mail, du er inviteret med.";
  }
}

export function LoggingIn() {
  return (
    <div className="card message-card">
      <h1 className="text-display">Logger ind…</h1>
    </div>
  );
}

function LinkError({ message }: { message: string }) {
  return (
    <div className="card message-card">
      <h1 className="text-display">Du blev ikke logget ind</h1>
      <p className="text-subtitle">{message}</p>
      <Link href="/login" className="button">
        Bed om et nyt link
      </Link>
    </div>
  );
}

/** The page the emailed link opens: reads `code` from the URL and logs in with it. */
export function SignInWithLink() {
  const code = useSearchParams().get("code");
  if (!code) return <LinkError message="Linket mangler sin kode. Bed om et nyt link." />;
  return <CompleteSignIn emailCode={code} />;
}
