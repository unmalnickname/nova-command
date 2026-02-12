import { v } from "convex/values";
import { query, mutation } from "./_generated/server";

// Get user settings
export const get = query({
  args: { userName: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("userSettings")
      .withIndex("by_user", (q) => q.eq("userName", args.userName))
      .first();
  },
});

// Update user settings
export const update = mutation({
  args: {
    userName: v.string(),
    statusText: v.optional(v.string()),
    theme: v.optional(v.string()),
    notifications: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("userSettings")
      .withIndex("by_user", (q) => q.eq("userName", args.userName))
      .first();

    const updates: Record<string, unknown> = {};
    if (args.statusText !== undefined) updates.statusText = args.statusText;
    if (args.theme !== undefined) updates.theme = args.theme;
    if (args.notifications !== undefined) updates.notifications = args.notifications;

    if (existing) {
      await ctx.db.patch(existing._id, updates);
      return existing._id;
    }

    return await ctx.db.insert("userSettings", {
      userName: args.userName,
      ...updates,
    });
  },
});

// Set custom status text
export const setStatusText = mutation({
  args: {
    userName: v.string(),
    statusText: v.string(),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("userSettings")
      .withIndex("by_user", (q) => q.eq("userName", args.userName))
      .first();

    if (existing) {
      await ctx.db.patch(existing._id, { statusText: args.statusText });
      return existing._id;
    }

    return await ctx.db.insert("userSettings", {
      userName: args.userName,
      statusText: args.statusText,
    });
  },
});

// Clear custom status text
export const clearStatusText = mutation({
  args: { userName: v.string() },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("userSettings")
      .withIndex("by_user", (q) => q.eq("userName", args.userName))
      .first();

    if (existing) {
      await ctx.db.patch(existing._id, { statusText: undefined });
    }
  },
});
