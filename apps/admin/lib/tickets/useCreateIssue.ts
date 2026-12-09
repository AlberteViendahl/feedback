import { useMutation } from "convex/react";
import { api } from "../../../../convex/_generated/api";

export function useCreateIssue(){
    const createIssue = useMutation(api.tickets.createIssue);
    return createIssue;
}
