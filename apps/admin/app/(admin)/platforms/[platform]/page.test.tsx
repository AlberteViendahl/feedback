import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { PlatformHeading } from "@/components/PlatformHeading/PlatformHeading";
import { setQueryResult } from "@/lib/test-convex";
import PlatformPage from "./page";

function props(platform: string) {
  return { params: Promise.resolve({ platform }), searchParams: Promise.resolve({}) };
}

// Vitest cannot render a server component's <Suspense> around a promise, so the page is called
// as a function, and what its promise resolves to (PlatformHeading with the slug) is rendered.
// The platforms come from the test fixtures (GEOtracking and SimpleSERP).
async function renderPage(platform: string) {
  const page = PlatformPage(props(platform));
  render(await page.props.children);
}

describe("platform page", () => {
  it("states which platform it is (US2-2)", async () => {
    await renderPage("geotracking");
    expect(screen.getByRole("heading", { level: 1, name: "GEOtracking" })).toBeTruthy();
    expect(screen.getByText("Denne side er tom indtil videre.")).toBeTruthy();
  });

  it("uses the platform name as page title", async () => {
    await renderPage("simpleserp");
    expect(document.title).toBe("SimpleSERP · Feedback · Admin");
  });
});

describe("PlatformHeading", () => {
  it("shows nothing while the platforms load", () => {
    setQueryResult("platforms:getAll", undefined);
    const { container } = render(<PlatformHeading slug="geotracking" />);
    expect(container.innerHTML).toBe("");
  });

  it("rejects unknown platforms with notFound()", () => {
    expect(() => render(<PlatformHeading slug="foo" />)).toThrow();
  });
});
