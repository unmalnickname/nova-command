import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

// Timeout for considering a user offline (2 minutes without heartbeat)
const PRESENCE_TIMEOUT_MS = 2 * 60 * 1000;

/**
 * Update presence - called on user activity
 * Creates or updates the presence record for a user
 */
export const updatePresence = mutation({
  args: {
    userName: v.optional(v.string()),
    agentId: v.optional(v.id("agents")),
    currentChannel: v.optional(v.id("channels")),
  },
  handler: async (ctx, args) => {
    const now = Date.now();

    // Find existing presence record
    let existingPresence = null;

    if (args.userName) {
      existingPresence = await ctx.db
        .query("userPresence")
        .withIndex("by_user", (q) => q.eq("userName", args.userName))
        .first();
    } else if (args.agentId) {
      existingPresence = await ctx.db
        .query("userPresence")
        .withIndex("by_agent", (q) => q.eq("agentId", args.agentId))
        .first();
    }

    if (existingPresence) {
      // Update existing record
      await ctx.db.patch(existingPresence._id, {
        lastSeen: now,
        isOnline: true,
        currentChannel: args.currentChannel,
      });
      return existingPresence._id;
    } else {
      // Create new presence record
      return await ctx.db.insert("userPresence", {
        userName: args.userName,
        agentId: args.agentId,
        lastSeen: now,
        isOnline: true,
        currentChannel: args.currentChannel,
      });
    }
  },
});

/**
 * Heartbeat - called periodically to maintain online status
 * Updates lastSeen timestamp without changing other fields
 */
export const heartbeat = mutation({
  args: {
    userName: v.optional(v.string()),
    agentId: v.optional(v.id("agents")),
  },
  handler: async (ctx, args) => {
    const now = Date.now();

    let existingPresence = null;

    if (args.userName) {
      existingPresence = await ctx.db
        .query("userPresence")
        .withIndex("by_user", (q) => q.eq("userName", args.userName))
        .first();
    } else if (args.agentId) {
      existingPresence = await ctx.db
        .query("userPresence")
        .withIndex("by_agent", (q) => q.eq("agentId", args.agentId))
        .first();
    }

    if (existingPresence) {
      await ctx.db.patch(existingPresence._id, {
        lastSeen: now,
        isOnline: true,
      });
      return { success: true, presenceId: existingPresence._id };
    } else {
      // Create presence record if it doesn't exist
      const presenceId = await ctx.db.insert("userPresence", {
        userName: args.userName,
        agentId: args.agentId,
        lastSeen: now,
        isOnline: true,
      });
      return { success: true, presenceId };
    }
  },
});

/**
 * Get presence for a single user by userName
 */
export const getPresence = query({
  args: {
    userName: v.optional(v.string()),
    agentId: v.optional(v.id("agents")),
  },
  handler: async (ctx, args) => {
    let presence = null;

    if (args.userName) {
      presence = await ctx.db
        .query("userPresence")
        .withIndex("by_user", (q) => q.eq("userName", args.userName))
        .first();
    } else if (args.agentId) {
      presence = await ctx.db
        .query("userPresence")
        .withIndex("by_agent", (q) => q.eq("agentId", args.agentId))
        .first();
    }

    if (!presence) {
      return null;
    }

    // Check if presence is stale (no heartbeat for PRESENCE_TIMEOUT_MS)
    const now = Date.now();
    const isStale = now - presence.lastSeen > PRESENCE_TIMEOUT_MS;

    return {
      ...presence,
      isOnline: presence.isOnline && !isStale,
    };
  },
});

/**
 * Get all online users
 * Returns users who have heartbeat within the timeout window
 */
export const getOnlineUsers = query({
  args: {},
  handler: async (ctx) => {
    const now = Date.now();
    const cutoff = now - PRESENCE_TIMEOUT_MS;

    const allPresence = await ctx.db.query("userPresence").collect();

    // Filter to only include users with recent activity
    return allPresence
      .filter((p) => p.isOnline && p.lastSeen > cutoff)
      .map((p) => ({
        ...p,
        isOnline: true,
      }));
  },
});

/**
 * Set user offline - called when user explicitly leaves
 */
export const setOffline = mutation({
  args: {
    userName: v.optional(v.string()),
    agentId: v.optional(v.id("agents")),
  },
  handler: async (ctx, args) => {
    let existingPresence = null;

    if (args.userName) {
      existingPresence = await ctx.db
        .query("userPresence")
        .withIndex("by_user", (q) => q.eq("userName", args.userName))
        .first();
    } else if (args.agentId) {
      existingPresence = await ctx.db
        .query("userPresence")
        .withIndex("by_agent", (q) => q.eq("agentId", args.agentId))
        .first();
    }

    if (existingPresence) {
      await ctx.db.patch(existingPresence._id, {
        isOnline: false,
        lastSeen: Date.now(),
      });
      return { success: true };
    }

    return { success: false, reason: "Presence record not found" };
  },
});

/**
 * Get users in a specific channel
 */
export const getUsersInChannel = query({
  args: {
    channelId: v.id("channels"),
  },
  handler: async (ctx, args) => {
    const now = Date.now();
    const cutoff = now - PRESENCE_TIMEOUT_MS;

    const allPresence = await ctx.db.query("userPresence").collect();

    return allPresence.filter(
      (p) =>
        p.currentChannel === args.channelId &&
        p.isOnline &&
        p.lastSeen > cutoff
    );
  },
});

/**
 * Clear stale presence records - can be called by a cron job
 */
export const clearStalePresence = mutation({
  args: {},
  handler: async (ctx) => {
    const now = Date.now();
    const cutoff = now - PRESENCE_TIMEOUT_MS;

    const staleRecords = await ctx.db
      .query("userPresence")
      .filter((q) => q.lt(q.field("lastSeen"), cutoff))
      .collect();

    let updated = 0;
    for (const record of staleRecords) {
      if (record.isOnline) {
        await ctx.db.patch(record._id, { isOnline: false });
        updated++;
      }
    }

    return { cleared: updated };
  },
});
