import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { getCurrentAdmin } from "./lib/currentAdmin";
import { categoryColor, categoryIcon } from "./schema";

// The same comparison as validateCategoryName in the admin app: spaces around the name and
// upper/lower case don't count, so "Fejl" and " fejl " are the same name.
function normalize(name: string) {
    return name.trim().toLocaleLowerCase("da");
}

// The current admin's categories. Empty when there is no admin.
export const getAll = query({
    args: {},
    handler: async (ctx) => {
        const admin = await getCurrentAdmin(ctx);
        if (!admin) return [];

        return await ctx.db
            .query("categories")
            .withIndex("by_workspaceId", (q) => q.eq("workspaceId", admin.workspaceId))
            .collect();
    },
});

// Adds a category to the current admin's workspace, switched on.
export const create = mutation({
    args: { name: v.string(), icon: categoryIcon, color: categoryColor },
    handler: async (ctx, args) => {
        const name = args.name.trim();
        if (name === "") throw new Error("Category name can't be empty");

        const admin = await getCurrentAdmin(ctx);
        if (!admin) throw new Error("No admin");

        const categories = await ctx.db
            .query("categories")
            .withIndex("by_workspaceId", (q) => q.eq("workspaceId", admin.workspaceId))
            .collect();
        if (categories.some((category) => normalize(category.name) === normalize(name))) {
            throw new Error("A category with that name already exists");
        }

        return await ctx.db.insert("categories", {
            workspaceId: admin.workspaceId,
            name,
            icon: args.icon,
            color: args.color,
            isEnabled: true,
        });
    },
});

// Switches a category on or off. Only the current admin's own categories can be switched.
export const toggle = mutation({
    args: { id: v.id("categories") },
    handler: async (ctx, args) => {
        const admin = await getCurrentAdmin(ctx);
        const category = await ctx.db.get("categories", args.id);
        if (!admin || !category || category.workspaceId !== admin.workspaceId) {
            throw new Error("Unknown category");
        }

        await ctx.db.patch("categories", args.id, { isEnabled: !category.isEnabled });
    },
});
