import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { PlatformInbox } from "@/components/PlatformInbox/PlatformInbox";
import { fixtureTickets, makeTicket } from "@/lib/inbox/test-fixtures";
import { setQueryResult } from "@/lib/test-convex";
import PlatformPage from "./page";

function props(platform: string) {
  return { params: Promise.resolve({ platform }), searchParams: Promise.resolve({}) };
}

// Vitest cannot render a server component's <Suspense> around a promise, so the page is called
// as a function, and what its promise resolves to (PlatformInbox with the slug) is rendered.
// The platforms come from the test fixtures (GEOtracking and SimpleSERP); the fixture tickets are
// all from GEOtracking, so one SimpleSERP ticket is added.
async function renderPage(platform: string) {
  setQueryResult("tickets:getAll", [
    ...fixtureTickets,
    makeTicket({ _id: "s1", number: 2001, platformId: "pl_simpleserp", description: "Fra SimpleSERP" }),
  ]);
  const page = PlatformPage(props(platform));
  render(await page.props.children);
  return screen.getByRole("list", { name: "Feedback" });
}

const titles = (list: HTMLElement) =>
  within(list)
    .getAllByRole("button")
    .map((row) => row.querySelector(".text-title")?.textContent);

describe("platform page", () => {
  it("shows only the platform's own tickets", async () => {
    const list = await renderPage("simpleserp");
    expect(titles(list)).toEqual(["Fra SimpleSERP"]);
  });

  it("shows every ticket from the platform, and none from others", async () => {
    const list = await renderPage("geotracking");
    expect(titles(list)).toHaveLength(fixtureTickets.length);
    expect(within(list).queryByText("Fra SimpleSERP")).toBeNull();
  });

  it("counts only the platform's tickets in the filters", async () => {
    await renderPage("simpleserp");
    expect(screen.getByRole("button", { name: "Alle 1" })).toBeTruthy();
  });

  it("names the platform for screen readers and in the page title (US2-2)", async () => {
    await renderPage("simpleserp");
    expect(screen.getByRole("heading", { level: 1, name: "SimpleSERP" }).className).toContain("sr-only");
    expect(document.title).toBe("SimpleSERP · Feedback · Admin");
  });
});

describe("PlatformInbox", () => {
  it("shows nothing while the platforms load", () => {
    setQueryResult("platforms:getAll", undefined);
    const { container } = render(<PlatformInbox slug="geotracking" />);
    expect(container.innerHTML).toBe("");
  });

  it("rejects unknown platforms with notFound()", () => {
    expect(() => render(<PlatformInbox slug="foo" />)).toThrow();
  });
});
