import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { signOut } from "@/lib/auth/sign-out";
import { UserBlock } from "./UserBlock";

vi.mock("@/lib/auth/sign-out", () => ({ signOut: vi.fn() }));

const user = { _id: "u", name: "hussein", role: "Admin", workspaceId: "ws" };

describe("UserBlock", () => {
  it("shows the initial, name, role and workspace", () => {
    render(<UserBlock user={{ ...user, name: "Hussein" }} workspaceName="Organic Growth" />);
    expect(screen.getByText("H")).toBeTruthy();
    expect(screen.getByText("Hussein")).toBeTruthy();
    expect(screen.getByText("Admin · Organic Growth")).toBeTruthy();
  });

  it("upper-cases the initial", () => {
    render(<UserBlock user={user} workspaceName="Organic Growth" />);
    expect(screen.getByText("H")).toBeTruthy();
  });

  it("logs out with the button labelled Log ud", async () => {
    render(<UserBlock user={user} workspaceName="Organic Growth" />);
    await userEvent.click(screen.getByRole("button", { name: "Log ud" }));
    expect(signOut).toHaveBeenCalledOnce();
  });
});
