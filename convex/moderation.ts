import { v } from "convex/values";
import { query, mutation } from "./_generated/server";

// Action types for validation
const actionType = v.union(
  v.literal("warn"),
  v.literal("mute"),
  v.literal("kick"),
  v.literal("ban"),
  v.literal("timeout")
);

// ============================================
// MUTATIONS
// ============================================

// Warn a user
export const warn = mutation({
  args: {
    targetUserName: v.string(),
    targetAgentId: v.optional(v.id("agents")),
    moderatorName: v.string(),
    reason: v.optional(v.string()),
    channelId: v.optional(v.id("channels")),
  },
  handler: async (ctx, args) => {
    const actionId = await ctx.db.insert("moderationActions", {
      targetUserName: args.targetUserName,
      targetAgentId: args.targetAgentId,
      moderatorName: args.moderatorName,
      action: "warn",
      reason: args.reason,
      channelId: args.channelId,
    });

    // Log activity
    await ctx.db.insert("activities", {
      type: "moderation_warn",
      agentId: args.targetAgentId,
      message: `${args.moderatorName} warned ${args.targetUserName}${args.reason ? `: ${args.reason}` : ""}`,
    });

    return actionId;
  },
});

// Mute a user in a channel or server-wide
export const mute = mutation({
  args: {
    targetUserName: v.string(),
    targetAgentId: v.optional(v.id("agents")),
    moderatorName: v.string(),
    reason: v.optional(v.string()),
    duration: v.optional(v.number()), // seconds
    channelId: v.optional(v.id("channels")),
  },
  handler: async (ctx, args) => {
    const now = Date.now();
    const expiresAt = args.duration ? now + args.duration * 1000 : undefined;

    const actionId = await ctx.db.insert("moderationActions", {
      targetUserName: args.targetUserName,
      targetAgentId: args.targetAgentId,
      moderatorName: args.moderatorName,
      action: "mute",
      reason: args.reason,
      duration: args.duration,
      expiresAt,
      channelId: args.channelId,
    });

    // Log activity
    const durationText = args.duration
      ? ` for ${formatDuration(args.duration)}`
      : " indefinitely";
    await ctx.db.insert("activities", {
      type: "moderation_mute",
      agentId: args.targetAgentId,
      message: `${args.moderatorName} muted ${args.targetUserName}${durationText}`,
    });

    return actionId;
  },
});

// Unmute a user
export const unmute = mutation({
  args: {
    targetUserName: v.string(),
    moderatorName: v.string(),
    channelId: v.optional(v.id("channels")),
  },
  handler: async (ctx, args) => {
    // Find active mute actions for this user
    const muteActions = await ctx.db
      .query("moderationActions")
      .withIndex("by_target", (q) => q.eq("targetUserName", args.targetUserName))
      .filter((q) => q.eq(q.field("action"), "mute"))
      .collect();

    const now = Date.now();
    let unmutedCount = 0;

    for (const action of muteActions) {
      // Check if mute is still active (no expiry or not expired)
      const isActive = !action.expiresAt || action.expiresAt > now;
      // Check channel match if specified
      const channelMatch =
        !args.channelId ||
        !action.channelId ||
        action.channelId === args.channelId;

      if (isActive && channelMatch) {
        // Mark as expired
        await ctx.db.patch(action._id, { expiresAt: now });
        unmutedCount++;
      }
    }

    if (unmutedCount > 0) {
      await ctx.db.insert("activities", {
        type: "moderation_unmute",
        message: `${args.moderatorName} unmuted ${args.targetUserName}`,
      });
    }

    return { unmutedCount };
  },
});

// Kick a user from the server
export const kick = mutation({
  args: {
    targetUserName: v.string(),
    targetAgentId: v.optional(v.id("agents")),
    moderatorName: v.string(),
    reason: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const actionId = await ctx.db.insert("moderationActions", {
      targetUserName: args.targetUserName,
      targetAgentId: args.targetAgentId,
      moderatorName: args.moderatorName,
      action: "kick",
      reason: args.reason,
    });

    // If this is an agent, set status to offline
    if (args.targetAgentId) {
      await ctx.db.patch(args.targetAgentId, { status: "offline" });
    }

    // Log activity
    await ctx.db.insert("activities", {
      type: "moderation_kick",
      agentId: args.targetAgentId,
      message: `${args.moderatorName} kicked ${args.targetUserName}${args.reason ? `: ${args.reason}` : ""}`,
    });

    return actionId;
  },
});

// Ban a user permanently
export const ban = mutation({
  args: {
    targetUserName: v.string(),
    targetAgentId: v.optional(v.id("agents")),
    moderatorName: v.string(),
    reason: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const actionId = await ctx.db.insert("moderationActions", {
      targetUserName: args.targetUserName,
      targetAgentId: args.targetAgentId,
      moderatorName: args.moderatorName,
      action: "ban",
      reason: args.reason,
    });

    // If this is an agent, set status to offline
    if (args.targetAgentId) {
      await ctx.db.patch(args.targetAgentId, { status: "offline" });
    }

    // Log activity
    await ctx.db.insert("activities", {
      type: "moderation_ban",
      agentId: args.targetAgentId,
      message: `${args.moderatorName} banned ${args.targetUserName}${args.reason ? `: ${args.reason}` : ""}`,
    });

    return actionId;
  },
});

// Unban a user
export const unban = mutation({
  args: {
    targetUserName: v.string(),
    moderatorName: v.string(),
  },
  handler: async (ctx, args) => {
    // Find ban action for this user
    const banActions = await ctx.db
      .query("moderationActions")
      .withIndex("by_target", (q) => q.eq("targetUserName", args.targetUserName))
      .filter((q) => q.eq(q.field("action"), "ban"))
      .collect();

    let unbannedCount = 0;
    const now = Date.now();

    for (const action of banActions) {
      // Check if ban is still active (no expiry set means active)
      if (!action.expiresAt) {
        await ctx.db.patch(action._id, { expiresAt: now });
        unbannedCount++;
      }
    }

    if (unbannedCount > 0) {
      await ctx.db.insert("activities", {
        type: "moderation_unban",
        message: `${args.moderatorName} unbanned ${args.targetUserName}`,
      });
    }

    return { unbannedCount };
  },
});

// Timeout a user (temporary mute with auto-expiry)
export const timeout = mutation({
  args: {
    targetUserName: v.string(),
    targetAgentId: v.optional(v.id("agents")),
    moderatorName: v.string(),
    reason: v.optional(v.string()),
    duration: v.number(), // seconds (required for timeout)
    channelId: v.optional(v.id("channels")),
  },
  handler: async (ctx, args) => {
    const now = Date.now();
    const expiresAt = now + args.duration * 1000;

    const actionId = await ctx.db.insert("moderationActions", {
      targetUserName: args.targetUserName,
      targetAgentId: args.targetAgentId,
      moderatorName: args.moderatorName,
      action: "timeout",
      reason: args.reason,
      duration: args.duration,
      expiresAt,
      channelId: args.channelId,
    });

    // Log activity
    await ctx.db.insert("activities", {
      type: "moderation_timeout",
      agentId: args.targetAgentId,
      message: `${args.moderatorName} timed out ${args.targetUserName} for ${formatDuration(args.duration)}`,
    });

    return actionId;
  },
});

// ============================================
// QUERIES
// ============================================

// Get moderation history for a user
export const getActions = query({
  args: {
    targetUserName: v.string(),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const limit = args.limit ?? 50;

    const actions = await ctx.db
      .query("moderationActions")
      .withIndex("by_target", (q) => q.eq("targetUserName", args.targetUserName))
      .order("desc")
      .take(limit);

    return actions;
  },
});

// Check if a user is currently muted
export const checkMuted = query({
  args: {
    targetUserName: v.string(),
    channelId: v.optional(v.id("channels")),
  },
  handler: async (ctx, args) => {
    const now = Date.now();

    // Get all mute and timeout actions for this user
    const actions = await ctx.db
      .query("moderationActions")
      .withIndex("by_target", (q) => q.eq("targetUserName", args.targetUserName))
      .collect();

    // Filter for active mutes/timeouts
    const activeMutes = actions.filter((action) => {
      const isMuteOrTimeout = action.action === "mute" || action.action === "timeout";
      const isActive = !action.expiresAt || action.expiresAt > now;
      const channelMatch =
        !args.channelId ||
        !action.channelId ||
        action.channelId === args.channelId;

      return isMuteOrTimeout && isActive && channelMatch;
    });

    if (activeMutes.length === 0) {
      return { isMuted: false };
    }

    // Return the most recent active mute
    const latestMute = activeMutes.sort(
      (a, b) => b._creationTime - a._creationTime
    )[0];

    return {
      isMuted: true,
      action: latestMute,
      expiresAt: latestMute.expiresAt,
      reason: latestMute.reason,
    };
  },
});

// Check if a user is banned
export const checkBanned = query({
  args: {
    targetUserName: v.string(),
  },
  handler: async (ctx, args) => {
    const now = Date.now();

    const banActions = await ctx.db
      .query("moderationActions")
      .withIndex("by_target", (q) => q.eq("targetUserName", args.targetUserName))
      .filter((q) => q.eq(q.field("action"), "ban"))
      .collect();

    // Filter for active bans (no expiry or not expired)
    const activeBans = banActions.filter(
      (action) => !action.expiresAt || action.expiresAt > now
    );

    if (activeBans.length === 0) {
      return { isBanned: false };
    }

    const latestBan = activeBans.sort(
      (a, b) => b._creationTime - a._creationTime
    )[0];

    return {
      isBanned: true,
      action: latestBan,
      reason: latestBan.reason,
    };
  },
});

// List all moderation actions (for admin view)
export const listAll = query({
  args: {
    action: v.optional(actionType),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const limit = args.limit ?? 100;

    if (args.action) {
      return await ctx.db
        .query("moderationActions")
        .withIndex("by_action", (q) => q.eq("action", args.action!))
        .order("desc")
        .take(limit);
    }

    return await ctx.db
      .query("moderationActions")
      .order("desc")
      .take(limit);
  },
});

// ============================================
// HELPERS
// ============================================

function formatDuration(seconds: number): string {
  if (seconds < 60) {
    return `${seconds} second${seconds === 1 ? "" : "s"}`;
  }
  if (seconds < 3600) {
    const minutes = Math.floor(seconds / 60);
    return `${minutes} minute${minutes === 1 ? "" : "s"}`;
  }
  if (seconds < 86400) {
    const hours = Math.floor(seconds / 3600);
    return `${hours} hour${hours === 1 ? "" : "s"}`;
  }
  const days = Math.floor(seconds / 86400);
  return `${days} day${days === 1 ? "" : "s"}`;
}
