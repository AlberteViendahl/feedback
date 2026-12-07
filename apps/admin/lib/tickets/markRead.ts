import { useMutation } from "convex/react";
import { api } from "../../../../convex/_generated/api";

// We put the markRead mutation inside a custom hook
export function useMarkRead() {
    const markRead = useMutation(api.tickets.markRead);
    return markRead;
}
