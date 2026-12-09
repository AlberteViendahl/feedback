import { useMutation } from "convex/react";
import { api } from "../../../../convex/_generated/api";

export function useCreateCategory(){
    const createCategory = useMutation(api.categories.create);
    return createCategory;
}
