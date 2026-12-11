import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { LoginForm } from "./LoginForm";

const sendMagicLink = vi.fn();
vi.mock("@convex-dev/auth/methods/email-magic-link/react", () => ({
  useSendEmailMagicLink: () => ({ sendMagicLink, pending: false }),
}));

async function submit(email: string) {
  const user = userEvent.setup();
  render(<LoginForm />);
  await user.type(screen.getByLabelText("E-mail"), email);
  await user.click(screen.getByRole("button", { name: "Send login-link" }));
}

describe("LoginForm", () => {
  beforeEach(() => sendMagicLink.mockReset());

  it("sends a link to the typed email without showing the adress", async () => {
    sendMagicLink.mockResolvedValue({ success: true });
    await submit(" oskar@organicgrowth.dk ");

    expect(sendMagicLink).toHaveBeenCalledWith({ email: "oskar@organicgrowth.dk" });
    expect(screen.getByRole("heading", { name: "Tjek din indbakke" })).toBeTruthy();
    expect(screen.queryByText(/oskar@organicgrowth\.dk/)).toBeNull();
  });

  it("does not say whether the email belongs to an admin", async () => {
    sendMagicLink.mockResolvedValue({ success: true });
    await submit("ukendt@example.com");

    expect(screen.getByText(/kontakt Keep for hjælp/)).toBeTruthy();
  });

  it("goes back to the form to use another email", async () => {
    sendMagicLink.mockResolvedValue({ success: true });
    await submit("oskar@organicgrowth.dk");
    await userEvent.setup().click(screen.getByRole("button", { name: "Brug en anden e-mail" }));

    expect(screen.getByRole("heading", { name: "Log ind" })).toBeTruthy();
  });

  it("shows an error for an invalid address", async () => {
    sendMagicLink.mockResolvedValue({ success: false, userError: { error: "INVALID_EMAIL" } });
    await submit("oskar@organicgrowth.dk");

    expect(screen.getByRole("alert").textContent).toBe("Skriv en gyldig e-mailadresse.");
  });

  it("says how long to wait after too many links", async () => {
    sendMagicLink.mockResolvedValue({
      success: false,
      userError: { error: "RATE_LIMITED", retryAfterMs: 150_000 },
    });
    await submit("oskar@organicgrowth.dk");

    expect(screen.getByRole("alert").textContent).toBe(
      "Du har bedt om for mange links. Prøv igen om 3 min.",
    );
  });
});
