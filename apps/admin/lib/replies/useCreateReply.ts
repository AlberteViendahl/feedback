import { useMutation } from "convex/react";
import { api } from "../../../../convex/_generated/api";

export function useCreateReply(){
    const sendReply = useMutation(api.replies.create);
    return sendReply;
}