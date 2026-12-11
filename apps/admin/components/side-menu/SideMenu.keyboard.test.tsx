import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { SideMenu } from "./SideMenu";

// FR-014 / SC-006: every menu item and the log-out button is reachable with Tab, in visual order.
// Native links and buttons handle Enter themselves.

// The workspace (Organic Growth) and admin (Hussein) come from the test fixtures.

describe("SideMenu – keyboard only", () => {
  it("reaches every item and the log-out button with Tab, in order", async () => {
    render(
      <SideMenu activeHref="/" />,
    );

    const expected: [string | RegExp, string][] = [
      [/Feedback · Admin/, "/"],
      [/Organic Growth/, "/"],
      [/GEOtracking/, "/platforms/geotracking"],
      [/SimpleSERP/, "/platforms/simpleserp"],
      ["Indstillinger", "/settings"],
    ];

    for (const [name, href] of expected) {
      await userEvent.tab();
      const focused = document.activeElement as HTMLElement;
      expect(focused).toBe(screen.getByRole("link", { name }));
      expect(focused.tagName).toBe("A");
      expect(focused.getAttribute("href")).toBe(href);
    }
    await userEvent.tab();
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Log ud" }));
  });
});
