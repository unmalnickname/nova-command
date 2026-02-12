import { v } from "convex/values";
import { query, mutation } from "./_generated/server";

// Generate upload URL for emoji image
export const generateUploadUrl = mutation({
  handler: async (ctx) => {
    return await ctx.storage.generateUploadUrl();
  },
});

// Upload a new custom emoji
export const upload = mutation({
  args: {
    name: v.string(),
    storageId: v.string(),
    uploadedBy: v.string(),
    category: v.optional(v.string()),
    animated: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    // Validate emoji name format (alphanumeric and underscores only)
    const nameRegex = /^[a-zA-Z0-9_]+$/;
    if (!nameRegex.test(args.name)) {
      throw new Error("Emoji name can only contain letters, numbers, and underscores");
    }

    // Check if emoji name already exists
    const existing = await ctx.db
      .query("customEmoji")
      .withIndex("by_name", (q) => q.eq("name", args.name))
      .first();

    if (existing) {
      throw new Error(`Emoji :${args.name}: already exists`);
    }

    // Get the URL for the stored image
    const imageUrl = await ctx.storage.getUrl(args.storageId);
    if (!imageUrl) {
      throw new Error("Failed to get storage URL");
    }

    // Create the emoji record
    const emojiId = await ctx.db.insert("customEmoji", {
      name: args.name,
      imageUrl,
      storageId: args.storageId,
      uploadedBy: args.uploadedBy,
      category: args.category,
      animated: args.animated,
    });

    return emojiId;
  },
});

// List all custom emoji
export const list = query({
  args: {
    category: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    let emoji = await ctx.db.query("customEmoji").collect();

    // Filter by category if specified
    if (args.category) {
      emoji = emoji.filter((e) => e.category === args.category);
    }

    // Sort alphabetically by name
    emoji.sort((a, b) => a.name.localeCompare(b.name));

    return emoji;
  },
});

// Get a single emoji by name
export const getByName = query({
  args: { name: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("customEmoji")
      .withIndex("by_name", (q) => q.eq("name", args.name))
      .first();
  },
});

// Get multiple emoji by names (batch lookup)
export const getByNames = query({
  args: { names: v.array(v.string()) },
  handler: async (ctx, args) => {
    const results: Record<string, { name: string; imageUrl: string; animated?: boolean }> = {};

    for (const name of args.names) {
      const emoji = await ctx.db
        .query("customEmoji")
        .withIndex("by_name", (q) => q.eq("name", name))
        .first();

      if (emoji) {
        results[name] = {
          name: emoji.name,
          imageUrl: emoji.imageUrl,
          animated: emoji.animated,
        };
      }
    }

    return results;
  },
});

// Delete a custom emoji
export const remove = mutation({
  args: {
    emojiId: v.id("customEmoji"),
    deleterName: v.string(),
  },
  handler: async (ctx, args) => {
    const emoji = await ctx.db.get(args.emojiId);
    if (!emoji) {
      throw new Error("Emoji not found");
    }

    // Only allow the uploader to delete (or add admin check here)
    if (emoji.uploadedBy !== args.deleterName) {
      throw new Error("Only the uploader can delete this emoji");
    }

    // Delete the storage file
    await ctx.storage.delete(emoji.storageId);

    // Delete the record
    await ctx.db.delete(args.emojiId);

    return { success: true };
  },
});

// Update emoji metadata
export const update = mutation({
  args: {
    emojiId: v.id("customEmoji"),
    name: v.optional(v.string()),
    category: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const emoji = await ctx.db.get(args.emojiId);
    if (!emoji) {
      throw new Error("Emoji not found");
    }

    const updates: { name?: string; category?: string } = {};

    if (args.name !== undefined) {
      // Validate new name format
      const nameRegex = /^[a-zA-Z0-9_]+$/;
      if (!nameRegex.test(args.name)) {
        throw new Error("Emoji name can only contain letters, numbers, and underscores");
      }

      // Check if new name conflicts with existing
      if (args.name !== emoji.name) {
        const existing = await ctx.db
          .query("customEmoji")
          .withIndex("by_name", (q) => q.eq("name", args.name!))
          .first();

        if (existing) {
          throw new Error(`Emoji :${args.name}: already exists`);
        }
      }

      updates.name = args.name;
    }

    if (args.category !== undefined) {
      updates.category = args.category;
    }

    await ctx.db.patch(args.emojiId, updates);

    return args.emojiId;
  },
});

// Get all unique categories
export const getCategories = query({
  handler: async (ctx) => {
    const emoji = await ctx.db.query("customEmoji").collect();
    const categories = new Set<string>();

    for (const e of emoji) {
      if (e.category) {
        categories.add(e.category);
      }
    }

    return Array.from(categories).sort();
  },
});
