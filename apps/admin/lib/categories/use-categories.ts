import { useQuery } from "convex/react";
import { api } from "../../../../convex/_generated/api";

export function useCategories() {
    const categories = useQuery(api.categories.getAll);
    return categories;
}
