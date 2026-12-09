"use client";

import { useLayoutEffect, useReducer } from "react";
import { getCategory } from "@/lib/categories/state";
import { useCategories } from "@/lib/categories/use-categories";
import { getSearchWords } from "@/lib/inbox/search";
import { getPlatform } from "@/lib/platforms/lookup";
import { usePlatforms } from "@/lib/platforms/use-platforms";
import { getCounts, getSelectedTicket, getVisibleTickets } from "@/lib/inbox/select";
import { createInitialView, inboxViewReducer } from "@/lib/inbox/state";
import { useNow } from "@/lib/inbox/use-now";
import { getKeyNumbers } from "@/lib/tickets/key-numbers";
import { useCreateIssue } from "@/lib/tickets/useCreateIssue";
import { useCreateReply } from "@/lib/replies/useCreateReply";
import { useCurrentAdmin } from "@/lib/admin-users/useCurrentAdmin";
import { useTickets } from "@/lib/tickets/use-tickets";
import type { Platform } from "@/lib/types";
import { KeyNumbers } from "./KeyNumbers/KeyNumbers";
import { SearchBar } from "./SearchBar/SearchBar";
import { Toolbar } from "./Toolbar/Toolbar";
import { TicketDetail } from "./TicketDetail/TicketDetail";
import { TicketList } from "./TicketList/TicketList";


type InboxProps = {
  /** Show only this platform's tickets (on a platform page); without it, all of the workspace's. */
  platformId?: Platform["_id"];
};

/**
 * The inbox, reading tickets from Convex and changing them through Convex mutations. Only the
 * view (search, filters, open ticket, draft, notice) is kept here, and it resets whenever the
 * inbox is hidden or remounts.
 */
export function Inbox({ platformId }: InboxProps) {
  const allTickets = useTickets();
  const sendReply = useCreateReply();
  const admin = useCurrentAdmin();
  const createIssue = useCreateIssue();
  const categories = useCategories() ?? [];
  const platforms = usePlatforms() ?? [];
  const [view, dispatch] = useReducer(inboxViewReducer, undefined, createInitialView);
  const now = useNow();

  // With Cache Components, Next.js hides this page with <Activity> when the admin navigates
  // away, instead of unmounting it. Reset the view as it is hidden, so it starts fresh on return
  // (spec 002 FR-017, spec 003 FR-015, research R9). Ticket changes live in Convex.
  useLayoutEffect(() => () => dispatch({ type: "reset" }), []);

  if(allTickets === undefined){
    return (
    <>
      Indlæser…
    </>
    )
  }

  // Everything below (list, counts, key numbers, search, the open ticket) sees only these.
  const tickets =
    platformId === undefined ? allTickets : allTickets.filter((ticket) => ticket.platformId === platformId);

  const selected = getSelectedTicket(tickets, view, platforms);
  const selectedCategory = selected ? getCategory(categories, selected.categoryId) : undefined;
  const selectedPlatform = selected ? getPlatform(platforms, selected.platformId) : undefined;

  function handleSelect(id: string) {
    dispatch({ type: "select", id });
  }

  async function handleSendReply() {
    const text = view.replyDraft.trim();
    
    if (!selected || !admin || selected.replies.length > 0 || text === "") return;

    try {
      await sendReply({ticketId: selected._id, text, adminUserId: admin._id});
      dispatch({ type: "showNotice", notice: "reply-sent" });
    } catch {
      dispatch({ type: "showNotice", notice: "reply-failed" });
    }
  }

  async function handleCreateIssue() {
    if (!selected || selected.githubIssueCreated) return;
    try {
      await createIssue({ id: selected._id });
      dispatch({ type: "showNotice", notice: "issue-created" });
    } catch {
      dispatch({ type: "showNotice", notice: "issue-failed" });
    }
  }

  return (
    <>
      {/* Outside the section, so the bar can run edge to edge above it (spec 003, research R6). */}
      <SearchBar value={view.search} onChange={(value) => dispatch({ type: "setSearch", value })} />
      <section className="inbox" aria-label="Feedback-indbakke">
        {/* Counts every ticket, so search and filters never change it (spec 005 FR-007). */}
        <KeyNumbers numbers={getKeyNumbers(tickets, categories, now)} />
        <Toolbar
          categories={categories}
          statusFilter={view.statusFilter}
          categoryFilter={view.categoryFilter}
          sortOrder={view.sortOrder}
          counts={getCounts(tickets, view, platforms)}
          onStatusFilterChange={(value) => dispatch({ type: "setStatusFilter", value })}
          onCategoryFilterChange={(value) => dispatch({ type: "setCategoryFilter", value })}
          onSortOrderChange={(value) => dispatch({ type: "setSortOrder", value })}
        />
        <div className="inbox__columns">
          <div className="card inbox__panel">
            <TicketList
              categories={categories}
              platforms={platforms}
              tickets={getVisibleTickets(tickets, view, platforms)}
              selectedId={view.selectedId}
              now={now}
              isSearching={getSearchWords(view.search).length > 0}
              onSelect={handleSelect}
            />
          </div>
          <div className="card inbox__panel">
            <TicketDetail
              ticket={selected}
              category={selectedCategory}
              platform={selectedPlatform}
              replyDraft={view.replyDraft}
              notice={view.notice}
              onReplyDraftChange={(text) => dispatch({ type: "editReply", text })}
              onSendReply={handleSendReply}
              onCreateIssue={handleCreateIssue}
            />
          </div>
        </div>
      </section>
    </>
  );
}
