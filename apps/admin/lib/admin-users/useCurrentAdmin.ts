import { useQuery } from "convex/react";
import { api } from "../../../../convex/_generated/api";

export function useCurrentAdmin(){
    const admin = useQuery(api.adminUsers.getCurrent);
    return admin;
}
