import { formatDateTime, formatTicketNumber } from "@/lib/inbox/format";
import type { InboxNotice } from "@/lib/inbox/state";
import type { Category, ConvexTicket, Platform } from "@/lib/types";
import { AttachmentList } from "../AttachmentList/AttachmentList";
import { ContextTable } from "../ContextTable/ContextTable";
import { BugIcon } from "@/components/Icons/BugIcon";
import { ReplyActions, ReplySection } from "../ReplySection/ReplySection";
import {useMarkRead } from "@/lib/tickets/markRead";
import { useEffect } from "react";

type TicketDetailProps = {
  ticket: ConvexTicket | null;
  /** The open ticket's category; undefined shows no name. */
  category: Category | undefined;
  /** The open ticket's platform; undefined shows no name. */
  platform: Platform | undefined;
  replyDraft: string;
  notice: InboxNotice;
  onReplyDraftChange: (text: string) => void;
  onSendReply: () => void;
  onCreateIssue: () => void;
};

export function TicketDetail({
  ticket,
  category,
  platform,
  replyDraft,
  notice,
  onReplyDraftChange,
  onSendReply,
  onCreateIssue,
}: TicketDetailProps) {
  const markRead = useMarkRead()
  
  useEffect(() => { // We use useEffect to invoke the function
    if(ticket && !ticket.isRead){ // Only when ticekt is true / the ticket has loaded
      markRead({id: ticket?._id, isRead: true}); // we invoke the function and send in the ticket id as an argument inside of an object, convex mutations deamands an object
    } // We also send 'isRead: true' as the second object parameter
  }, [ticket?._id, ticket?.isRead, markRead])

  if (!ticket) {
    return <p className="inbox__empty">Vælg en feedback i listen for at se detaljerne.</p>;
  }

  const { sender } = ticket;
  const displayName = sender.name ?? sender.email;

  return (
    <>
      <header className="detail__header">
        <span className="chip">
          {/* Figma only has a small icon for Fejl (FR-012). */}
          {category?.icon === "bug" && <BugIcon />}
          {category?.name}
        </span>
        <h2 className="detail__number">{formatTicketNumber(ticket.number)}</h2>
      </header>

      <div className="inbox__scroll overflow-y-auto">
        <div className="detail__body">
          <div className="detail__sender">
            <span className="avatar" aria-hidden="true">
              {displayName.charAt(0).toUpperCase()}
            </span>
            <div>
              <p>
                <span className="detail__sender-name">{displayName}</span>
                {sender.name && <span className="detail__sender-email"> · {sender.email}</span>}
              </p>
              <p className="text-meta">
                {sender.company}{sender.plan && ` · ${sender.plan}`} · Sendt {formatDateTime(ticket._creationTime)}
              </p>
            </div>
          </div>

          <p className="text-body detail__description">{ticket.description}</p>

          <AttachmentList attachments={ticket.attachments} />
          <ContextTable 
            pageUrl={ticket.pageUrl}
            os={ticket.os}
            screenWidth={ticket.screenWidth}
            screenHeight={ticket.screenHeight}
            platform={platform} 
            browser={ticket.browser}
            sender={sender} 
            sentAt={ticket._creationTime} 
          />
          <ReplySection
            reply={ticket.replies[0]}
            replyDraft={replyDraft}
            onReplyDraftChange={onReplyDraftChange}
          />
        </div>
      </div>

      <ReplyActions
        reply={ticket.replies[0]}
        replyDraft={replyDraft}
        githubIssueCreated={ticket.githubIssueCreated}
        notice={notice}
        onSendReply={onSendReply}
        onCreateIssue={onCreateIssue}
      />  
    </>
  );
}
