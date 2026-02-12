import { v } from "convex/values";
import { query, mutation } from "./_generated/server";

// Add a bookmark to a message
export const add = mutation({
  args: {
    messageId: v.id("messages"),
    userName: v.string(),
    note: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const message = await ctx.db.get(args.messageId);
    if (!message) throw new Error("Message not found");

    // Check if already bookmarked by this user
    const existing = await ctx.db
      .query("bookmarks")
      .withIndex("by_user", (q) => q.eq("userName", args.userName))
      .filter((q) => q.eq(q.field("messageId"), args.messageId))
      .first();

    if (existing) {
      throw new Error("Message already bookmarked");
    }

    return await ctx.db.insert("bookmarks", {
      messageId: args.messageId,
      userName: args.userName,
      note: args.note,
      createdAt: Date.now(),
    });
  },
});

// Remove a bookmark
export const remove = mutation({
  args: {
    messageId: v.id("messages"),
    userName: v.string(),
  },
  handler: async (ctx, args) => {
    const bookmark = await ctx.db
      .query("bookmarks")
      .withIndex("by_user", (q) => q.eq("userName", args.userName))
      .filter((q) => q.eq(q.field("messageId"), args.messageId))
      .first();

    if (!bookmark) {
      throw new Error("Bookmark not found");
    }

    await ctx.db.delete(bookmark._id);
    return bookmark._id;
  },
});

// List all bookmarks for a user with message data
export const list = query({
  args: {
    userName: v.string(),
  },
  handler: async (ctx, args) => {
    const bookmarks = await ctx.db
      .query("bookmarks")
      .withIndex("by_user", (q) => q.eq("userName", args.userName))
      .order("desc")
      .collect();

    // Get message data for each bookmark
    const bookmarksWithMessages = await Promise.all(
      bookmarks.map(async (bookmark) => {
        const message = await ctx.db.get(bookmark.messageId);
        if (!message) return null;

        // Get channel info
        const channel = await ctx.db.get(message.channelId);

        return {
          ...bookmark,
          message: {
            _id: message._id,
            authorName: message.authorName,
            authorAvatar: message.authorAvatar,
            authorColor: message.authorColor,
            content: message.content,
            isAgent: message.isAgent,
            channelId: message.channelId,
            channelName: channel?.name || "Unknown",
            _creationTime: message._creationTime,
          },
        };
      })
    );

    return bookmarksWithMessages.filter(Boolean);
  },
});

// Check if a message is bookmarked by a user
export const isBookmarked = query({
  args: {
    messageId: v.id("messages"),
    userName: v.string(),
  },
  handler: async (ctx, args) => {
    const bookmark = await ctx.db
      .query("bookmarks")
      .withIndex("by_user", (q) => q.eq("userName", args.userName))
      .filter((q) => q.eq(q.field("messageId"), args.messageId))
      .first();

    return bookmark !== null;
  },
});

// Update bookmark note
export const updateNote = mutation({
  args: {
    messageId: v.id("messages"),
    userName: v.string(),
    note: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const bookmark = await ctx.db
      .query("bookmarks")
      .withIndex("by_user", (q) => q.eq("userName", args.userName))
      .filter((q) => q.eq(q.field("messageId"), args.messageId))
      .first();

    if (!bookmark) {
      throw new Error("Bookmark not found");
    }

    await ctx.db.patch(bookmark._id, { note: args.note });
    return bookmark._id;
  },
});
