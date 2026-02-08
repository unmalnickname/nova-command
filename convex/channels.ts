import { v } from "convex/values";
import { query, mutation } from "./_generated/server";

// List all channels
export const list = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db.query("channels").collect();
  },
});

// List channels by category
export const listByCategory = query({
  args: { categoryId: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("channels")
      .withIndex("by_category", (q) => q.eq("categoryId", args.categoryId))
      .collect();
  },
});

// Get a single channel
export const get = query({
  args: { id: v.id("channels") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.id);
  },
});

// Create a channel
export const create = mutation({
  args: {
    name: v.string(),
    type: v.union(v.literal("text"), v.literal("voice"), v.literal("locked")),
    description: v.optional(v.string()),
    categoryId: v.optional(v.string()),
    order: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("channels", {
      name: args.name,
      type: args.type,
      description: args.description,
      categoryId: args.categoryId,
      order: args.order,
    });
  },
});

// Update channel
export const update = mutation({
  args: {
    id: v.id("channels"),
    name: v.optional(v.string()),
    description: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const { id, ...updates } = args;
    await ctx.db.patch(id, updates);
  },
});

// Get channel members (agents in voice room)
export const getMembers = query({
  args: { channelId: v.id("channels") },
  handler: async (ctx, args) => {
    const voiceRoom = await ctx.db
      .query("voiceRooms")
      .withIndex("by_channel", (q) => q.eq("channelId", args.channelId))
      .first();

    if (!voiceRoom) return [];
    return voiceRoom.participants;
  },
});
