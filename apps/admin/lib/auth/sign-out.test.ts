import { afterEach, describe, expect, it, vi } from "vitest";
import { signOut } from "./sign-out";

afterEach(() => vi.unstubAllGlobals());

function stub(ok: boolean) {
  const fetch = vi.fn().mockResolvedValue({ ok });
  const assign = vi.fn();
  vi.stubGlobal("fetch", fetch);
  vi.stubGlobal("location", { assign });
  return { fetch, assign };
}

describe("signOut", () => {
  it("posts to /auth/signout, then loads /logged-out", async () => {
    const { fetch, assign } = stub(true);
    await signOut();
    expect(fetch).toHaveBeenCalledWith("/auth/signout", { method: "POST" });
    expect(assign).toHaveBeenCalledWith("/logged-out");
  });

  it("stays on the page when the sign-out fails", async () => {
    const { assign } = stub(false);
    await signOut();
    expect(assign).not.toHaveBeenCalled();
  });
});
