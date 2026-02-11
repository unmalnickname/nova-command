import { v } from "convex/values";
import { query, mutation } from "./_generated/server";

// List all categories with their channels
export const listWithChannels = query({
  args: {},
  handler: async (ctx) => {
    const categories = await ctx.db.query("categories").collect();

    // Get all channels
    const channels = await ctx.db.query("channels").collect();

    // Group channels by category
    // Handle both legacy string categoryIds and new ID references
    return categories
      .sort((a, b) => (a.order || 0) - (b.order || 0))
      .map(category => ({
        ...category,
        channels: channels
          .filter(ch => {
            // Skip channels without category
            if (!ch.categoryId) return false;
            
            // Match by ID (convert both to strings for comparison)
            // or by name (legacy support)
            const categoryIdStr = String(ch.categoryId);
            return categoryIdStr === String(category._id) ||
                   categoryIdStr === category.name.toLowerCase() ||
                   categoryIdStr === category.name;
          })
          .sort((a, b) => (a.order || 0) - (b.order || 0)),
      }));
  },
});

// List just categories
export const list = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db.query("categories").collect();
  },
});

// Create a category
export const create = mutation({
  args: {
    name: v.string(),
    order: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("categories", {
      name: args.name,
      order: args.order,
    });
  },
});

// Update a category
export const update = mutation({
  args: {
    id: v.id("categories"),
    name: v.optional(v.string()),
    order: v.optional(v.number()),
    isCollapsed: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    const { id, ...updates } = args;
    await ctx.db.patch(id, updates);
  },
});

// Delete a category
export const remove = mutation({
  args: { id: v.id("categories") },
  handler: async (ctx, args) => {
    // Unlink channels from this category first
    const channels = await ctx.db
      .query("channels")
      .filter((q) => q.eq(q.field("categoryId"), args.id))
      .collect();

    for (const channel of channels) {
      await ctx.db.patch(channel._id, { categoryId: undefined });
    }

    await ctx.db.delete(args.id);
  },
});
