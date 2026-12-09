import { formatRelativeTime, formatShortDate, getPagePath } from "@/lib/inbox/format";
import type { Category, Platform, ConvexTicket } from "@/lib/types";
import { CATEGORY_ICONS } from "@/components/Icons/category-icons";
import { PaperclipIcon } from "@/components/Icons/PaperclipIcon";
import { StatusBadge } from "../StatusBadge/StatusBadge";

type TicketRowProps = {
  ticket: ConvexTicket;
  /** The ticket's category; undefined shows no category icon. */
  category: Category | undefined;
  /** The platform it was sent from; undefined leaves the name out. */
  platform: Platform | undefined;
  isSelected: boolean;
  /** null before hydration: show the absolute date instead of "x min siden". */
  now: number | null;
  onSelect: (id: string) => void;
};

export function TicketRow({ ticket, category, platform, isSelected, now, onSelect }: TicketRowProps) {
  const { sender, pageUrl, attachments } = ticket;
  const CategoryIcon = category && CATEGORY_ICONS[category.icon].Icon;
  const time =
    now === null ? formatShortDate(ticket._creationTime) : formatRelativeTime(ticket._creationTime, now);

  return (
    <button
      type="button"
      className={isSelected ? "list-row list-row--selected" : "list-row"}
      aria-current={isSelected ? "true" : undefined}
      onClick={() => onSelect(ticket._id)}
    >
      {category && CategoryIcon && (
        <span className={`category-badge category-badge--${category.color}`}>
          <CategoryIcon label={category.name} />
        </span>
      )}
      <span className="ticket-row__body">
        <span className="text-title truncate-line">{ticket.description}</span>
        <span className="text-meta ticket-row__aside">{time}</span>
        <span className="text-meta ticket-row__meta">
          <span className="truncate-line">
            {[sender.email, platform?.name, getPagePath(pageUrl)].filter(Boolean).join(" · ")}
          </span>
          {attachments.length > 0 && (
            <span className="ticket-row__meta shrink-0">
              <PaperclipIcon label="Vedhæftede filer" />
              {attachments.length}
            </span>
          )}
        </span>
        <span className="ticket-row__aside">
          <StatusBadge ticket={ticket} />
        </span>
      </span>
    </button>
  );
}
