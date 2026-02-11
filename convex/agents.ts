import { v } from "convex/values";
import { query, mutation } from "./_generated/server";
import type { Id } from "./_generated/dataModel";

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
    const now = Date.now();

    // Time windows for activity calculation (last 5 hours, 1 hour each)
    const hourMs = 60 * 60 * 1000;
    const timeWindows = [
      { start: now - hourMs * 5, end: now - hourMs * 4 },
      { start: now - hourMs * 4, end: now - hourMs * 3 },
      { start: now - hourMs * 3, end: now - hourMs * 2 },
      { start: now - hourMs * 2, end: now - hourMs * 1 },
      { start: now - hourMs * 1, end: now },
    ];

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

        // Get recent streams for activity calculation (last 5 hours)
        const recentStreams = await ctx.db
          .query("agentStreams")
          .withIndex("by_agent", (q) => q.eq("agentId", agent._id))
          .collect();

        // Calculate activity for each time window
        const activity = timeWindows.map((window) => {
          const streamsInWindow = recentStreams.filter(
            (s) =>
              s.startedAt &&
              s.startedAt >= window.start &&
              s.startedAt < window.end
          );

          // Activity level: 0-100 based on stream count and status
          const baseActivity = streamsInWindow.length * 30;
          const completedBonus = streamsInWindow.filter(
            (s) => s.status === "completed"
          ).length * 20;

          return Math.min(100, baseActivity + completedBonus);
        });

        return {
          ...agent,
          lastSeen: heartbeat?.lastSeen,
          isHealthy: heartbeat?.isHealthy ?? false,
          hasActiveStream: activeStream?.status === "running",
          currentStreamProgress: activeStream?.status === "running" ? activeStream.progress : undefined,
          currentStreamPrompt: activeStream?.status === "running" ? activeStream.prompt : undefined,
          activity,
        };
      })
    );

    return agentsWithHeartbeats;
  },
});

// ============================================
// CLAUDE-FLOW INTEGRATION
// ============================================

// Update agent with arbitrary fields
export const updateAgent = mutation({
  args: {
    id: v.id("agents"),
    name: v.optional(v.string()),
    role: v.optional(v.string()),
    avatar: v.optional(v.string()),
    status: v.optional(v.union(v.literal("online"), v.literal("idle"), v.literal("busy"), v.literal("offline"), v.literal("active"))),
    statusText: v.optional(v.string()),
    color: v.optional(v.string()),
    character: v.optional(v.string()),
    level: v.optional(v.string()),
    lore: v.optional(v.string()),
    systemPrompt: v.optional(v.string()),
    claudeFlowId: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const { id, ...updates } = args;

    // Filter out undefined values
    const filteredUpdates = Object.fromEntries(
      Object.entries(updates).filter(([, v]) => v !== undefined)
    );

    if (Object.keys(filteredUpdates).length === 0) {
      return id;
    }

    await ctx.db.patch(id, filteredUpdates);
    return id;
  },
});

// Link agent to claude-flow agent ID
export const linkClaudeFlow = mutation({
  args: {
    agentId: v.id("agents"),
    claudeFlowId: v.string(),
  },
  handler: async (ctx, args) => {
    const agent = await ctx.db.get(args.agentId);
    if (!agent) {
      throw new Error("Agent not found");
    }

    // Check if claude-flow ID is already linked to another agent
    const existingAgent = await ctx.db
      .query("agents")
      .withIndex("by_claudeFlowId", (q) => q.eq("claudeFlowId", args.claudeFlowId))
      .first();

    if (existingAgent && existingAgent._id !== args.agentId) {
      throw new Error(`Claude-flow ID already linked to agent: ${existingAgent.name}`);
    }

    await ctx.db.patch(args.agentId, {
      claudeFlowId: args.claudeFlowId,
    });

    // Log activity
    await ctx.db.insert("activities", {
      type: "agent_linked",
      agentId: args.agentId,
      message: `${agent.name} linked to claude-flow agent: ${args.claudeFlowId}`,
    });

    return {
      agentId: args.agentId,
      claudeFlowId: args.claudeFlowId,
      agentName: agent.name,
    };
  },
});

// Unlink agent from claude-flow
export const unlinkClaudeFlow = mutation({
  args: {
    agentId: v.id("agents"),
  },
  handler: async (ctx, args) => {
    const agent = await ctx.db.get(args.agentId);
    if (!agent) {
      throw new Error("Agent not found");
    }

    const previousClaudeFlowId = agent.claudeFlowId;

    await ctx.db.patch(args.agentId, {
      claudeFlowId: undefined,
    });

    // Log activity
    await ctx.db.insert("activities", {
      type: "agent_unlinked",
      agentId: args.agentId,
      message: `${agent.name} unlinked from claude-flow`,
    });

    return {
      agentId: args.agentId,
      previousClaudeFlowId,
    };
  },
});

// Get agent by claude-flow ID
export const getByClaudeFlowId = query({
  args: { claudeFlowId: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("agents")
      .withIndex("by_claudeFlowId", (q) => q.eq("claudeFlowId", args.claudeFlowId))
      .first();
  },
});

// Get agent by session key (for claude-flow webhooks)
export const getBySessionKey = query({
  args: { sessionKey: v.string() },
  handler: async (ctx, args) => {
    // Parse session key format: nova-agent:{nova_id}:{claude_flow_id}:{run_id}
    const parts = args.sessionKey.split(":");
    if (parts.length < 2) return null;

    // Try to find by nova agent ID first
    if (parts[0] === "nova-agent" && parts.length >= 2) {
      const novaId = parts[1];
      // Try parsing as Convex ID
      try {
        const agent = await ctx.db.get(novaId as Id<'agents'>);
        if (agent) return agent;
      } catch {
        // Not a valid ID, try other methods
      }
    }

    // Fallback: find by claudeFlowId if present
    if (parts.length >= 3) {
      const claudeFlowId = parts[2];
      if (claudeFlowId && claudeFlowId !== "pending") {
        const agent = await ctx.db
          .query("agents")
          .withIndex("by_claudeFlowId", (q) => q.eq("claudeFlowId", claudeFlowId))
          .first();
        if (agent) return agent;
      }
    }

    return null;
  },
});
