import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.stubEnv("NEXT_PUBLIC_CONVEX_URL", "https://test-123.convex.cloud");
const { ConvexClientProvider } = await import("./ConvexClientProvider");

describe("ConvexClientProvider", () => {
  it("renders its children", () => {
    render(<ConvexClientProvider><p>Indhold</p></ConvexClientProvider>);
    expect(screen.getByText("Indhold")).toBeTruthy();
  });
});
