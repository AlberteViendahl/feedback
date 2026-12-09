import { useQuery } from "convex/react";
import { api } from "../../../../convex/_generated/api";

export function useTickets() {
    const tickets = useQuery(api.tickets.getAll);
    return tickets;
}
