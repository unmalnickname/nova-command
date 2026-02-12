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

// ============================================
// UNREAD INDICATORS
// ============================================

// Mark channel as read
export const markAsRead = mutation({
  args: {
    channelId: v.id("channels"),
    userName: v.string(),
    messageId: v.optional(v.id("messages")),
  },
  handler: async (ctx, args) => {
    // Check for existing read status
    const existing = await ctx.db
      .query("channelReadStatus")
      .withIndex("by_user_channel", (q) =>
        q.eq("userName", args.userName).eq("channelId", args.channelId)
      )
      .first();

    if (existing) {
      await ctx.db.patch(existing._id, {
        lastReadMessageId: args.messageId,
        lastReadAt: Date.now(),
      });
      return existing._id;
    }

    return await ctx.db.insert("channelReadStatus", {
      channelId: args.channelId,
      userName: args.userName,
      lastReadMessageId: args.messageId,
      lastReadAt: Date.now(),
    });
  },
});

// Get unread count for a channel
export const getUnreadCount = query({
  args: {
    channelId: v.id("channels"),
    userName: v.string(),
  },
  handler: async (ctx, args) => {
    // Get last read status
    const readStatus = await ctx.db
      .query("channelReadStatus")
      .withIndex("by_user_channel", (q) =>
        q.eq("userName", args.userName).eq("channelId", args.channelId)
      )
      .first();

    // Get all messages in channel
    const messages = await ctx.db
      .query("messages")
      .withIndex("by_channel", (q) => q.eq("channelId", args.channelId))
      .collect();

    if (!readStatus) {
      // Never read - all messages are unread
      return messages.length;
    }

    // Count messages after last read
    const lastReadTime = readStatus.lastReadAt;
    const unreadMessages = messages.filter(
      (m) => m._creationTime > lastReadTime && !m.isDeleted
    );

    return unreadMessages.length;
  },
});

// Get unread counts for all channels
export const getAllUnreadCounts = query({
  args: { userName: v.string() },
  handler: async (ctx, args) => {
    const channels = await ctx.db.query("channels").collect();
    const readStatuses = await ctx.db
      .query("channelReadStatus")
      .withIndex("by_user_channel")
      .filter((q) => q.eq(q.field("userName"), args.userName))
      .collect();

    const readStatusMap = new Map(
      readStatuses.map((rs) => [rs.channelId, rs])
    );

    const counts: Record<string, number> = {};

    for (const channel of channels) {
      const readStatus = readStatusMap.get(channel._id);
      const messages = await ctx.db
        .query("messages")
        .withIndex("by_channel", (q) => q.eq("channelId", channel._id))
        .collect();

      if (!readStatus) {
        counts[channel._id] = messages.length;
      } else {
        const unread = messages.filter(
          (m) => m._creationTime > readStatus.lastReadAt && !m.isDeleted
        );
        counts[channel._id] = unread.length;
      }
    }

    return counts;
  },
});

// Get first unread message ID for divider
export const getFirstUnread = query({
  args: {
    channelId: v.id("channels"),
    userName: v.string(),
  },
  handler: async (ctx, args) => {
    const readStatus = await ctx.db
      .query("channelReadStatus")
      .withIndex("by_user_channel", (q) =>
        q.eq("userName", args.userName).eq("channelId", args.channelId)
      )
      .first();

    if (!readStatus) {
      // Return first message if never read
      const firstMessage = await ctx.db
        .query("messages")
        .withIndex("by_channel", (q) => q.eq("channelId", args.channelId))
        .order("asc")
        .first();
      return firstMessage?._id || null;
    }

    // Find first message after last read
    const messages = await ctx.db
      .query("messages")
      .withIndex("by_channel", (q) => q.eq("channelId", args.channelId))
      .order("asc")
      .collect();

    const firstUnread = messages.find(
      (m) => m._creationTime > readStatus.lastReadAt && !m.isDeleted
    );

    return firstUnread?._id || null;
  },
});

// ============================================
// CHANNEL MUTE
// ============================================

// Mute a channel
export const mute = mutation({
  args: {
    channelId: v.id("channels"),
    userName: v.string(),
  },
  handler: async (ctx, args) => {
    // Check if already muted
    const existing = await ctx.db
      .query("mutedChannels")
      .withIndex("by_user_channel", (q) =>
        q.eq("userName", args.userName).eq("channelId", args.channelId)
      )
      .first();

    if (existing) {
      return existing._id;
    }

    return await ctx.db.insert("mutedChannels", {
      channelId: args.channelId,
      userName: args.userName,
      mutedAt: Date.now(),
    });
  },
});

// Unmute a channel
export const unmute = mutation({
  args: {
    channelId: v.id("channels"),
    userName: v.string(),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("mutedChannels")
      .withIndex("by_user_channel", (q) =>
        q.eq("userName", args.userName).eq("channelId", args.channelId)
      )
      .first();

    if (existing) {
      await ctx.db.delete(existing._id);
    }
  },
});

// Check if channel is muted
export const isMuted = query({
  args: {
    channelId: v.id("channels"),
    userName: v.string(),
  },
  handler: async (ctx, args) => {
    const muted = await ctx.db
      .query("mutedChannels")
      .withIndex("by_user_channel", (q) =>
        q.eq("userName", args.userName).eq("channelId", args.channelId)
      )
      .first();

    return !!muted;
  },
});

// Get all muted channels for user
export const getMutedChannels = query({
  args: { userName: v.string() },
  handler: async (ctx, args) => {
    const muted = await ctx.db
      .query("mutedChannels")
      .withIndex("by_user", (q) => q.eq("userName", args.userName))
      .collect();

    return muted.map((m) => m.channelId);
  },
});
