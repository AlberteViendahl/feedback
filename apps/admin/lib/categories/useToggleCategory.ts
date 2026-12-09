import { useMutation } from "convex/react";
import { api } from "../../../../convex/_generated/api";

export function useToggleCategory(){
    const toggleCategory = useMutation(api.categories.toggle);
    return toggleCategory;
}
