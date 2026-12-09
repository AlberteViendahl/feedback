import { useQuery } from "convex/react";
import { api } from "../../../../convex/_generated/api";

export function useCurrentWorkspace(){
    const workspace = useQuery(api.workspaces.getCurrent);
    return workspace;
}
