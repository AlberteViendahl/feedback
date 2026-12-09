import { render, screen, within } from "@testing-library/react";
import { Activity } from "react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { at, fixtureCategories, fixtureTickets, makeReply, makeTicket } from "@/lib/inbox/test-fixtures";
import { getMutation, setQueryResult } from "@/lib/test-convex";
import { Inbox } from "./Inbox";

// Only the system clock is faked (no fake timers), so userEvent keeps working.
beforeEach(() => {
  vi.setSystemTime(at("2026-11-17T11:42:00+01:00"));
});

afterEach(() => {
  vi.useRealTimers();
});

function renderInbox(tickets = fixtureTickets) {
  setQueryResult("tickets:getAll", tickets);
  render(<Inbox />);
  return { list: screen.getByRole("list", { name: "Feedback" }) };
}

/** The fixture tickets with one changed, as Convex returns them after a mutation. */
function ticketsWith(id: string, changes: Partial<(typeof fixtureTickets)[number]>) {
  return fixtureTickets.map((ticket) => (ticket._id === id ? { ...ticket, ...changes } : ticket));
}

function rowTitles(list: HTMLElement) {
  return within(list)
    .getAllByRole("button")
    .map((row) => row.querySelector(".text-title")?.textContent);
}

describe("Inbox – scanning the list (US1)", () => {
  it("lists every ticket, newest first", () => {
    const { list } = renderInbox();
    expect(rowTitles(list)).toEqual(fixtureTickets.map((ticket) => ticket.description));
  });

  it("marks unread tickets with Ny", () => {
    const { list } = renderInbox();
    const unread = fixtureTickets.filter((ticket) => !ticket.isRead).length;
    expect(within(list).getAllByText("Ny")).toHaveLength(unread);
  });

  it("shows relative times once the current time is known", () => {
    const { list } = renderInbox();
    expect(within(list).getByText("42 min siden")).toBeTruthy();
  });

  it("has no 'new feedback arrived' banner (FR-007)", () => {
    renderInbox();
    expect(screen.queryByText(/ny feedback|new feedback/i)).toBeNull();
  });

  it("starts with nothing selected", () => {
    renderInbox();
    expect(screen.getByText("Vælg en feedback i listen for at se detaljerne.")).toBeTruthy();
  });

  it("puts the list in a scroll container inside a fixed-height card (US1-5, FR-023)", () => {
    // jsdom does not lay out pages; this checks the structure. Scrolling is checked by hand
    // in quickstart.md.
    const { list } = renderInbox();
    const scroller = list.closest(".inbox__scroll");
    expect(scroller?.className).toContain("overflow-y-auto");
    expect(scroller?.parentElement?.className).toContain("inbox__panel");
  });
});

function rowFor(list: HTMLElement, description: string) {
  return within(list).getByText(description).closest("button") as HTMLButtonElement;
}

describe("Inbox – reading a ticket (US2)", () => {
  it("opens a clicked ticket in the panel and highlights its row", async () => {
    const { list } = renderInbox();
    await userEvent.click(rowFor(list, "Første fejl"));

    expect(screen.getByRole("heading", { name: "#FB-1005" })).toBeTruthy();
    expect(rowFor(list, "Første fejl").getAttribute("aria-current")).toBe("true");
  });

  it("asks Convex to mark an opened unread ticket as read", async () => {
    const { list } = renderInbox();
    await userEvent.click(rowFor(list, "Første fejl"));
    expect(getMutation("tickets:markRead")).toHaveBeenCalledWith({ id: "t1", isRead: true });
  });

  it("shows no Ny on a ticket Convex reports as read", () => {
    const { list } = renderInbox(ticketsWith("t1", { isRead: true }));
    expect(within(rowFor(list, "Første fejl")).queryByText("Ny")).toBeNull();
  });

  it.each(["{Enter}", " "])("opens a focused row with %s", async (key) => {
    const { list } = renderInbox();
    rowFor(list, "Et forslag").focus();
    await userEvent.keyboard(key);
    expect(screen.getByRole("heading", { name: "#FB-1004" })).toBeTruthy();
  });
});

describe("Inbox – filtering and sorting (US3)", () => {
  it("lists only done tickets under Færdig", async () => {
    const { list } = renderInbox();
    await userEvent.click(screen.getByRole("button", { name: "Færdig 2" }));
    expect(rowTitles(list)).toEqual(["Løst fejl", "Gammelt forslag"]);
  });

  it("filters by category and updates both counts", async () => {
    const { list } = renderInbox();
    await userEvent.selectOptions(screen.getByRole("combobox", { name: /Kategori/ }), "Fejl");

    expect(rowTitles(list)).toEqual(["Første fejl", "Løst fejl"]);
    expect(screen.getByRole("button", { name: "Alle 2" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Færdig 1" })).toBeTruthy();
  });

  it("reverses the order with the sort toggle", async () => {
    const { list } = renderInbox();
    await userEvent.click(screen.getByRole("button", { name: "Nyeste først" }));
    expect(rowTitles(list)).toEqual(fixtureTickets.map((ticket) => ticket.description).reverse());
  });

  it("empties the panel when a filter hides the open ticket", async () => {
    const { list } = renderInbox();
    await userEvent.click(rowFor(list, "Første fejl"));
    await userEvent.click(screen.getByRole("button", { name: "Færdig 2" }));
    expect(screen.getByText("Vælg en feedback i listen for at se detaljerne.")).toBeTruthy();
  });

  it("shows the empty message when nothing matches", async () => {
    renderInbox();
    await userEvent.selectOptions(screen.getByRole("combobox", { name: /Kategori/ }), "Generel feedback");
    await userEvent.click(screen.getByRole("button", { name: "Færdig 0" }));
    expect(screen.getByText("Ingen feedback matcher filtrene.")).toBeTruthy();
  });
});

describe("Inbox – replying and escalating (US4)", () => {
  async function openTicket(description: string) {
    const { list } = renderInbox();
    await userEvent.click(rowFor(list, description));
    return list;
  }

  it("sends the edited reply to Convex once, as the current admin, and confirms it", async () => {
    await openTicket("Første fejl");
    const field = screen.getByRole("textbox");
    await userEvent.clear(field);
    await userEvent.type(field, "Tak, vi kigger på det.");
    await userEvent.click(screen.getByRole("button", { name: "Færdig/send" }));

    expect(getMutation("replies:create")).toHaveBeenCalledTimes(1);
    expect(getMutation("replies:create")).toHaveBeenCalledWith({
      ticketId: "t1",
      text: "Tak, vi kigger på det.",
      adminUserId: "admin_hussein",
    });
    expect(screen.getByRole("status").textContent).toBe("Svaret er sendt.");
  });

  it("says so when Convex refuses the reply", async () => {
    getMutation("replies:create").mockRejectedValueOnce(new Error("Reply already exists"));
    await openTicket("Første fejl");
    await userEvent.click(screen.getByRole("button", { name: "Færdig/send" }));
    expect(screen.getByRole("status").textContent).toBe("Svaret kunne ikke sendes. Prøv igen.");
  });

  it("shows an answered ticket's reply read-only, and the ticket as done (US4-3)", async () => {
    const answered = ticketsWith("t1", {
      isRead: true,
      status: "done",
      completedAt: at("2026-11-17T11:42:00+01:00"),
      replies: [makeReply("Tak, vi kigger på det.", at("2026-11-17T11:42:00+01:00"), "t1")],
    });
    const { list } = renderInbox(answered);
    await userEvent.click(rowFor(list, "Første fejl"));

    expect(screen.getByRole("heading", { name: "Sendt svar · 17. nov. 2026, 11.42" })).toBeTruthy();
    expect(screen.getByText("Tak, vi kigger på det.")).toBeTruthy();
    expect(screen.queryByRole("textbox")).toBeNull();
    expect(screen.queryByRole("button", { name: "Færdig/send" })).toBeNull();
    expect(within(rowFor(list, "Første fejl")).getByText("Færdig")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Færdig 3" })).toBeTruthy();
  });

  it("cannot send a blank reply", async () => {
    await openTicket("Første fejl");
    await userEvent.clear(screen.getByRole("textbox"));
    expect((screen.getByRole("button", { name: "Færdig/send" }) as HTMLButtonElement).disabled).toBe(true);
  });

  it("counts a done ticket under Færdig within the selected category", async () => {
    renderInbox(ticketsWith("t1", { status: "done" }));
    await userEvent.selectOptions(screen.getByRole("combobox", { name: /Kategori/ }), "Fejl");
    expect(screen.getByRole("button", { name: "Færdig 2" })).toBeTruthy();
  });

  it("asks Convex to create one GitHub issue and confirms it", async () => {
    await openTicket("Et forslag");
    await userEvent.click(screen.getByRole("button", { name: "Opret GitHub-issue" }));

    expect(getMutation("tickets:createIssue")).toHaveBeenCalledTimes(1);
    expect(getMutation("tickets:createIssue")).toHaveBeenCalledWith({ id: "t2" });
    expect(screen.getByRole("status").textContent).toBe("GitHub-issue er oprettet.");
  });

  it("says so when Convex refuses the issue", async () => {
    getMutation("tickets:createIssue").mockRejectedValueOnce(new Error("An issue already exists"));
    await openTicket("Et forslag");
    await userEvent.click(screen.getByRole("button", { name: "Opret GitHub-issue" }));
    expect(screen.getByRole("status").textContent).toBe("GitHub-issue kunne ikke oprettes. Prøv igen.");
  });

  it("shows a ticket with an issue as I gang, without the issue button", async () => {
    const { list } = renderInbox(ticketsWith("t2", { githubIssueCreated: true, status: "in_progress" }));
    await userEvent.click(rowFor(list, "Et forslag"));
    expect(within(rowFor(list, "Et forslag")).getByText("I gang")).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Opret GitHub-issue" })).toBeNull();
  });

  it("keeps a done ticket done when an issue is created", async () => {
    const list = await openTicket("Løst fejl");
    await userEvent.click(screen.getByRole("button", { name: "Opret GitHub-issue" }));
    expect(within(rowFor(list, "Løst fejl")).getByText("Færdig")).toBeTruthy();
  });
});

describe("Inbox – searching (spec 003, US1)", () => {
  const searchField = () => screen.getByRole("searchbox", { name: "Søg i feedback" });

  it("puts the search bar directly before the inbox, outside it (research R6)", () => {
    renderInbox();
    const inbox = screen.getByRole("region", { name: "Feedback-indbakke" });
    expect(inbox.previousElementSibling).toBe(screen.getByRole("search"));
  });

  it("narrows the list while typing, without Enter (US1-1)", async () => {
    const { list } = renderInbox();
    await userEvent.type(searchField(), "forslag");
    expect(rowTitles(list)).toEqual(["Et forslag", "Gammelt forslag"]);
  });

  it("ignores case, including Danish letters (US1-3)", async () => {
    const { list } = renderInbox();
    await userEvent.type(searchField(), "FØRSTE");
    expect(rowTitles(list)).toEqual(["Første fejl"]);
  });

  it("needs every word to match (US1-4)", async () => {
    const { list } = renderInbox();
    await userEvent.type(searchField(), "første fejl");
    expect(rowTitles(list)).toEqual(["Første fejl"]);

    await userEvent.clear(searchField());
    await userEvent.type(searchField(), "fejl forslag");
    expect(screen.queryByRole("list", { name: "Feedback" })).toBeNull();
  });

  it("combines with the category and Færdig filters and the counts follow (US1-5)", async () => {
    renderInbox();
    await userEvent.selectOptions(screen.getByRole("combobox", { name: /Kategori/ }), "Fejl");
    await userEvent.type(searchField(), "fejl");
    expect(screen.getByRole("button", { name: "Alle 2" })).toBeTruthy();
    await userEvent.click(screen.getByRole("button", { name: "Færdig 1" }));

    const list = screen.getByRole("list", { name: "Feedback" });
    expect(rowTitles(list)).toEqual(["Løst fejl"]);
  });

  it("says when the search finds nothing, and treats spaces as no search (US1-6)", async () => {
    renderInbox();
    await userEvent.type(searchField(), "zzz");
    expect(screen.getByText("Ingen feedback matcher søgningen.")).toBeTruthy();

    await userEvent.clear(searchField());
    await userEvent.type(searchField(), "   ");
    expect(rowTitles(screen.getByRole("list", { name: "Feedback" }))).toHaveLength(fixtureTickets.length);
    expect(screen.queryByText(/Ingen feedback matcher/)).toBeNull();
  });

  it("restores the list on Escape and keeps the filters (US1-7)", async () => {
    const { list } = renderInbox();
    await userEvent.click(screen.getByRole("button", { name: "Færdig 2" }));
    await userEvent.type(searchField(), "løst");
    expect(rowTitles(list)).toEqual(["Løst fejl"]);

    await userEvent.keyboard("{Escape}");
    expect((searchField() as HTMLInputElement).value).toBe("");
    expect(rowTitles(list)).toEqual(["Løst fejl", "Gammelt forslag"]);
    expect(screen.getByRole("button", { name: "Færdig 2" }).getAttribute("aria-pressed")).toBe("true");
  });

  it("hides the open ticket while the search does not match it, and shows it again after (US1-8)", async () => {
    const { list } = renderInbox();
    await userEvent.click(rowFor(list, "Første fejl"));
    await userEvent.type(searchField(), "forslag");
    expect(screen.getByText("Vælg en feedback i listen for at se detaljerne.")).toBeTruthy();

    await userEvent.clear(searchField());
    expect(screen.getByRole("heading", { name: "#FB-1005" })).toBeTruthy();
  });

  it("marks nothing as read (FR-014)", async () => {
    const { list } = renderInbox();
    await userEvent.type(searchField(), "første");
    await userEvent.clear(searchField());
    expect(within(rowFor(list, "Første fejl")).getByText("Ny")).toBeTruthy();
  });

  it("starts empty again when the inbox remounts (FR-015)", async () => {
    const { rerender } = render(<Inbox key="first" />);
    await userEvent.type(searchField(), "forslag");

    rerender(<Inbox key="second" />);
    expect((searchField() as HTMLInputElement).value).toBe("");
    expect(rowTitles(screen.getByRole("list", { name: "Feedback" }))).toHaveLength(fixtureTickets.length);
  });

  it("starts fresh when Next.js hides the page and shows it again (FR-015, spec 002 FR-017)", async () => {
    // With Cache Components, Next.js hides a page you navigate away from with <Activity>
    // instead of unmounting it (research R9).
    function Page({ mode }: { mode: "visible" | "hidden" }) {
      return (
        <Activity mode={mode}>
          <Inbox />
        </Activity>
      );
    }
    const { rerender } = render(<Page mode="visible" />);
    await userEvent.type(searchField(), "første");
    await userEvent.click(rowFor(screen.getByRole("list", { name: "Feedback" }), "Første fejl"));
    await userEvent.click(screen.getByRole("button", { name: "Færdig 0" }));

    rerender(<Page mode="hidden" />);
    rerender(<Page mode="visible" />);

    expect((searchField() as HTMLInputElement).value).toBe("");
    expect(screen.getByRole("button", { name: "Alle 5" }).getAttribute("aria-pressed")).toBe("true");
    expect(rowTitles(screen.getByRole("list", { name: "Feedback" }))).toHaveLength(fixtureTickets.length);
    expect(screen.getByText("Vælg en feedback i listen for at se detaljerne.")).toBeTruthy();
  });

  it("finds and shows markup in feedback as plain text (Principle III)", async () => {
    const markup = "<img src=x onerror=alert(1)>";
    const { list } = renderInbox([...fixtureTickets, makeTicket({ _id: "x1", number: 1099, description: markup })]);
    await userEvent.type(searchField(), "<img");
    expect(rowTitles(list)).toEqual([markup]);
    expect(document.querySelector("img[src='x']")).toBeNull();
  });
});

describe("Inbox – key numbers (spec 005)", () => {
  /** The number on each card: new, in progress, done, bugs. */
  function cardNumbers() {
    const row = screen.getByRole("list", { name: "Nøgletal" });
    return within(row)
      .getAllByRole("listitem")
      .map((card) => card.querySelector(".text-stat")?.textContent);
  }

  it("counts new and in-progress tickets (US1)", () => {
    renderInbox();
    expect(cardNumbers().slice(0, 2)).toEqual(["1", "2"]);
  });

  it("counts an opened (read) ticket as in progress, not new (US1)", () => {
    renderInbox(ticketsWith("t1", { isRead: true }));
    expect(cardNumbers().slice(0, 2)).toEqual(["0", "3"]);
  });

  it("counts a ticket answered just now as done, not in progress (US2)", () => {
    renderInbox(ticketsWith("t4", { status: "done", completedAt: at("2026-11-17T11:40:00+01:00") }));
    expect(cardNumbers().slice(1, 3)).toEqual(["1", "3"]);
  });

  it("does nothing when a card is clicked (US4)", async () => {
    const { list } = renderInbox();
    await userEvent.click(rowFor(list, "Et forslag"));
    const before = { rows: rowTitles(list), detail: screen.getByRole("heading", { level: 2 }).textContent };
    const row = screen.getByRole("list", { name: "Nøgletal" });
    for (const card of within(row).getAllByRole("listitem")) await userEvent.click(card);
    expect(rowTitles(list)).toEqual(before.rows);
    expect(screen.getByRole("heading", { level: 2 }).textContent).toBe(before.detail);
  });

  it("ignores search and the category filter (FR-007)", async () => {
    renderInbox();
    const before = cardNumbers();
    await userEvent.type(screen.getByRole("searchbox", { name: "Søg i feedback" }), "forslag");
    await userEvent.selectOptions(screen.getByRole("combobox", { name: /Kategori/ }), "Fejl");
    expect(cardNumbers()).toEqual(before);
  });
});

describe("Inbox – categories from settings (spec 006)", () => {
  const categorySelect = () => screen.getByRole("combobox", { name: /Kategori/ }) as HTMLSelectElement;

  it("offers a category added in settings in the filter, after the others (FR-018)", async () => {
    setQueryResult("categories:getAll", [
      ...fixtureCategories,
      { ...fixtureCategories[0], _id: "c1", name: "Forbedring", icon: "inbox", color: "blue" },
    ]);
    renderInbox();
    expect(Array.from(categorySelect().options).map((option) => option.textContent)).toEqual([
      "Alle",
      "Fejl",
      "Forslag",
      "Generel feedback",
      "Forbedring",
    ]);

    await userEvent.selectOptions(categorySelect(), "Forbedring");
    expect(screen.getByText("Ingen feedback matcher filtrene.")).toBeTruthy();
  });

  it("is unchanged when a category is switched off (FR-017)", async () => {
    setQueryResult(
      "categories:getAll",
      fixtureCategories.map((category) => (category._id === "bug" ? { ...category, isEnabled: false } : category)),
    );
    const { list } = renderInbox();
    expect(within(list).getAllByText("Første fejl")).toHaveLength(1);
    await userEvent.selectOptions(categorySelect(), "Fejl");
    expect(rowTitles(list)).toEqual(["Første fejl", "Løst fejl"]);
  });
});
