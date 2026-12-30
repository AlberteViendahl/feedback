"use client";

import { useId, useState, type FormEvent } from "react";
import { useSendEmailMagicLink } from "@convex-dev/auth/methods/email-magic-link/react";
import { api } from "../../../../../convex/_generated/api";

/**
 * The /login form: the admin types their email and gets a sign-in link. The answer is the same
 * whether or not the address belongs to an admin, so the form does not reveal who has an account.
 */
export function LoginForm() {
  const id = useId();
  const { sendMagicLink, pending } = useSendEmailMagicLink(api.auth);
  const [email, setEmail] = useState("");
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    const result = await sendMagicLink({ email: email.trim() });
    if (result.success) {
      setSentTo(email.trim());
      return;
    }
    const userError = result.userError;
    if (userError.error === "INVALID_EMAIL")
      setError("Skriv en gyldig e-mailadresse.");
    else if (userError.error === "RATE_LIMITED") {
      const minutes = Math.ceil(userError.retryAfterMs / 60_000);
      setError(`Du har bedt om for mange links. Prøv igen om ${minutes} min.`);
    } else setError("Linket kunne ikke sendes. Prøv igen.");
  }

  if (sentTo !== null) {
    return (
      <div className="card message-card">
        <h1 className="text-display">Tjek din indbakke</h1>
        <p className="text-subtitle">
          Fik du ingen mail? Tjek at du skrev den rigtige e-mail, eller kontakt
          Keep for hjælp.
        </p>
        <button
          type="button"
          className="button"
          onClick={() => setSentTo(null)}
        >
          Brug en anden e-mail
        </button>
      </div>
    );
  }

  return (
    <form className="card message-card" onSubmit={handleSubmit}>
      <h1 className="text-display">Log ind</h1>
      <div className="w-full">
        <label htmlFor={`${id}-email`} className="text-title">
          E-mail
        </label>
        <input
          id={`${id}-email`}
          type="email"
          className="text-input"
          value={email}
          autoComplete="email"
          autoFocus
          required
          aria-invalid={error !== null || undefined}
          aria-describedby={error !== null ? `${id}-error` : undefined}
          onChange={(event) => setEmail(event.target.value)}
        />
        {error !== null && (
          <p id={`${id}-error`} className="modal__error" role="alert">
            {error}
          </p>
        )}
      </div>
      <button
        type="submit"
        className="button button--primary w-full justify-center"
        disabled={pending}
      >
        Send login-link
      </button>
    </form>
  );
}
