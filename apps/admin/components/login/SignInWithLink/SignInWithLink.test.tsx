import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { SignInWithLink } from "./SignInWithLink";

const replace = vi.fn();
let code: string | null = "abc123";
vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace }),
  useSearchParams: () => new URLSearchParams(code === null ? "" : `code=${code}`),
}));

const signIn = vi.fn();
vi.mock("@convex-dev/auth/methods/email-magic-link/react", () => ({
  useSignInWithEmailMagicLink: (_api: unknown, args: { emailCode: string }) => signIn(args),
}));

describe("SignInWithLink", () => {
  beforeEach(() => {
    replace.mockReset();
    signIn.mockReset();
    code = "abc123";
  });

  it("logs in with the code from the link", () => {
    signIn.mockReturnValue({ status: "loading" });
    render(<SignInWithLink />);

    expect(signIn).toHaveBeenCalledWith({ emailCode: "abc123" });
    expect(screen.getByRole("heading", { name: "Logger ind…" })).toBeTruthy();
  });

  it("goes to the inbox once logged in", () => {
    signIn.mockReturnValue({ status: "complete" });
    render(<SignInWithLink />);

    expect(replace).toHaveBeenCalledWith("/");
  });

  it("explains a link opened in another browser", () => {
    signIn.mockReturnValue({ status: "error", userError: { error: "MISSING_SECRET" } });
    render(<SignInWithLink />);

    expect(screen.getByText("Linket skal åbnes i den browser, hvor du bad om det.")).toBeTruthy();
    expect(screen.getByRole("link", { name: "Bed om et nyt link" }).getAttribute("href")).toBe("/login");
  });

  it("explains an expired or used link", () => {
    signIn.mockReturnValue({ status: "error", userError: { error: "INCORRECT_CODE" } });
    render(<SignInWithLink />);

    expect(screen.getByText("Linket er udløbet eller allerede brugt.")).toBeTruthy();
  });

  it("does not try to log in without a code", () => {
    code = null;
    render(<SignInWithLink />);

    expect(signIn).not.toHaveBeenCalled();
    expect(screen.getByText("Linket mangler sin kode. Bed om et nyt link.")).toBeTruthy();
  });
});
