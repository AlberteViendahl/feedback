import { useQuery } from "convex/react";
import { api } from "../../../../convex/_generated/api";

export function usePlatforms() {
    const platforms = useQuery(api.platforms.getAll);
    return platforms;
}
