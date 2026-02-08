import { v } from "convex/values";
import { query, mutation } from "./_generated/server";

// List all agents
export const list = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db.query("agents").collect();
  },
});

// List agents by status
export const listByStatus = query({
  args: { status: v.union(v.literal("online"), v.literal("idle"), v.literal("busy"), v.literal("offline"), v.literal("active")) },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("agents")
      .withIndex("by_status", (q) => q.eq("status", args.status))
      .collect();
  },
});

// Get online agents (for mentions dropdown)
export const listOnline = query({
  args: {},
  handler: async (ctx) => {
    const online = await ctx.db
      .query("agents")
      .withIndex("by_status", (q) => q.eq("status", "online"))
      .collect();

    const idle = await ctx.db
      .query("agents")
      .withIndex("by_status", (q) => q.eq("status", "idle"))
      .collect();

    const busy = await ctx.db
      .query("agents")
      .withIndex("by_status", (q) => q.eq("status", "busy"))
      .collect();

    return [...online, ...idle, ...busy];
  },
});

// Get a single agent
export const get = query({
  args: { id: v.id("agents") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.id);
  },
});

// Update agent status
export const updateStatus = mutation({
  args: {
    id: v.id("agents"),
    status: v.union(v.literal("online"), v.literal("idle"), v.literal("busy"), v.literal("offline"), v.literal("active")),
    statusText: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.id, {
      status: args.status,
      statusText: args.statusText,
    });
  },
});

// Create a new agent
export const create = mutation({
  args: {
    name: v.string(),
    role: v.string(),
    avatar: v.optional(v.string()),
    status: v.union(v.literal("online"), v.literal("idle"), v.literal("busy"), v.literal("offline"), v.literal("active")),
    color: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("agents", {
      name: args.name,
      role: args.role,
      avatar: args.avatar,
      status: args.status,
      color: args.color,
    });
  },
});

// Assign agent to task
export const assignToTask = mutation({
  args: {
    agentId: v.id("agents"),
    taskId: v.id("tasks"),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.agentId, {
      currentTaskId: args.taskId,
    });
  },
});

// List agents with their heartbeat data
export const listWithHeartbeats = query({
  args: {},
  handler: async (ctx) => {
    const agents = await ctx.db.query("agents").collect();

    // Get heartbeats for all agents
    const agentsWithHeartbeats = await Promise.all(
      agents.map(async (agent) => {
        const heartbeat = await ctx.db
          .query("agentHeartbeats")
          .withIndex("by_agent", (q) => q.eq("agentId", agent._id))
          .order("desc")
          .first();

        // Get active stream if any
        const activeStream = await ctx.db
          .query("agentStreams")
          .withIndex("by_agent", (q) => q.eq("agentId", agent._id))
          .order("desc")
          .first();

        return {
          ...agent,
          lastSeen: heartbeat?.lastSeen,
          isHealthy: heartbeat?.isHealthy ?? false,
          hasActiveStream: activeStream?.status === "running",
          currentStreamProgress: activeStream?.status === "running" ? activeStream.progress : undefined,
          currentStreamPrompt: activeStream?.status === "running" ? activeStream.prompt : undefined,
        };
      })
    );

    return agentsWithHeartbeats;
  },
});
