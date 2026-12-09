import { Inbox } from "@/components/inbox/Inbox";

// `/`: all feedback for the workspace. The data comes from Convex (lib/tickets/use-tickets.ts).
export default function Home() {
  return <Inbox />;
}
