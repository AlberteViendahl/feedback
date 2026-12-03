import type { ReactNode } from "react";
import { formatDateTime, getPagePath } from "@/lib/inbox/format";
import { isSafeHttpUrl } from "@/lib/inbox/safe-url";
import type { FeedbackContext, Platform, Sender } from "@/lib/types";
import { Icon, type IconName } from "@/components/Icons/Icon";

type ContextTableProps = {
  context: FeedbackContext;
  /** The platform it was sent from; undefined leaves the cell empty. */
  platform: Platform | undefined;
  sender: Pick<Sender, "email" | "userId">;
  sentAt: number;
};

function Cell({ label, icon, children }: { label: string; icon: IconName; children: ReactNode }) {
  return (
    <div className="context-grid__cell">
      <dt className="text-caption">{label}</dt>
      <dd className="context-grid__value">
        <Icon name={icon} />
        {children}
      </dd>
    </div>
  );
}

export function ContextTable({ context, platform, sender, sentAt }: ContextTableProps) {
  const pagePath = getPagePath(context.pageUrl);

  return (
    <section className="detail__section">
      <h3 className="text-section-label">Kontekst (sendt automatisk)</h3>
      <dl className="table-box context-grid">
        <Cell label="Platform" icon="globe">
          {platform?.name}
        </Cell>
        <Cell label="Side" icon="external">
          {isSafeHttpUrl(context.pageUrl) ? (
            <a href={context.pageUrl} target="_blank" rel="noopener noreferrer">
              {pagePath}
            </a>
          ) : (
            <span>{pagePath}</span>
          )}
        </Cell>
        <Cell label="Bruger" icon="user">
          {sender.email} · ID {sender.userId}
        </Cell>
        <Cell label="Browser og OS" icon="monitor">
          {context.browser} · {context.os}
        </Cell>
        <Cell label="Skærmstørrelse" icon="monitor">
          {context.screenWidth} × {context.screenHeight}
        </Cell>
        <Cell label="Tidspunkt" icon="calendar">
          {formatDateTime(sentAt)}
        </Cell>
      </dl>
    </section>
  );
}
