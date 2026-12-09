import { afterEach, vi } from "vitest";
import { cleanup } from "@testing-library/react";
import { resetConvexMock } from "@/lib/test-convex";

// Components read Convex through useQuery and useMutation; in tests those answer from
// lib/test-convex.ts instead of a real backend.
vi.mock("convex/react", async (importOriginal) => ({
  ...(await importOriginal<typeof import("convex/react")>()),
  ...(await import("@/lib/test-convex")).convexReactMock,
}));

// jsdom 29 has HTMLDialogElement but not showModal()/close(); just enough for the add-category
// dialog (spec 006, research R8). Focus trapping and the inert page are checked by hand.
if (!HTMLDialogElement.prototype.showModal) {
  HTMLDialogElement.prototype.showModal = function (this: HTMLDialogElement) {
    this.open = true;
  };
}
if (!HTMLDialogElement.prototype.close) {
  HTMLDialogElement.prototype.close = function (this: HTMLDialogElement) {
    this.open = false;
    this.dispatchEvent(new Event("close"));
  };
}

// Without Vitest globals, Testing Library does not unmount between tests on its own.
afterEach(() => {
  cleanup();
  resetConvexMock();
});
