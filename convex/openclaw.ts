import { v } from "convex/values";
import { query, mutation, internalMutation } from "./_generated/server";
import type { Id } from "./_generated/dataModel";

// Get agent by session key
export const getAgentBySession = query({
  args: { sessionKey: v.string() },
  handler: async (ctx, args) => {
    // Parse session key format: "agent:{role}:{instance}"
    // e.g., "agent:developer:main" -> find agent with role "Developer"
    const parts = args.sessionKey.split(":");
    if (parts.length < 2) return null;

    const role = parts[1];

    // Find agent by role (case-insensitive match)
    const agents = await ctx.db.query("agents").collect();
    const agent = agents.find(
      (a) => a.role.toLowerCase() === role.toLowerCase() ||
             a.name.toLowerCase() === role.toLowerCase()
    );

    return agent || null;
  },
});

// Start a new stream
export const startStream = mutation({
  args: {
    agentId: v.id("agents"),
    sessionKey: v.string(),
    runId: v.string(),
    prompt: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    // Update agent status to busy
    await ctx.db.patch(args.agentId, {
      status: "busy",
      statusText: "Processing task...",
      sessionKey: args.sessionKey,
    });

    // Create new stream record
    const streamId = await ctx.db.insert("agentStreams", {
      agentId: args.agentId,
      sessionKey: args.sessionKey,
      runId: args.runId,
      status: "running",
      prompt: args.prompt,
      progress: 0,
      startedAt: Date.now(),
    });

    // Log activity
    await ctx.db.insert("activities", {
      type: "agent_started",
      agentId: args.agentId,
      message: `Started task: ${args.prompt?.slice(0, 50) || "Processing..."}`,
    });

    return streamId;
  },
});

// Add a chunk to the stream
export const addChunk = mutation({
  args: {
    runId: v.string(),
    type: v.union(v.literal("thinking"), v.literal("tool_call"), v.literal("output"), v.literal("error")),
    content: v.string(),
    toolName: v.optional(v.string()),
    toolArgs: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    // Find the stream by runId
    const stream = await ctx.db
      .query("agentStreams")
      .withIndex("by_run", (q) => q.eq("runId", args.runId))
      .first();

    if (!stream) {
      console.warn(`Stream not found for runId: ${args.runId}`);
      return null;
    }

    // Get current chunk count for ordering
    const existingChunks = await ctx.db
      .query("streamChunks")
      .withIndex("by_stream", (q) => q.eq("streamId", stream._id))
      .collect();

    // Add the chunk
    return await ctx.db.insert("streamChunks", {
      streamId: stream._id,
      type: args.type,
      content: args.content,
      toolName: args.toolName,
      toolArgs: args.toolArgs,
      order: existingChunks.length,
    });
  },
});

// Update stream progress
export const updateProgress = mutation({
  args: {
    runId: v.string(),
    progress: v.number(),
  },
  handler: async (ctx, args) => {
    const stream = await ctx.db
      .query("agentStreams")
      .withIndex("by_run", (q) => q.eq("runId", args.runId))
      .first();

    if (!stream) return null;

    await ctx.db.patch(stream._id, { progress: args.progress });

    // Update agent status text
    await ctx.db.patch(stream.agentId, {
      statusText: `${args.progress}% complete`,
    });

    return stream._id;
  },
});

// End a stream
export const endStream = mutation({
  args: {
    runId: v.string(),
    status: v.union(v.literal("completed"), v.literal("error")),
  },
  handler: async (ctx, args) => {
    const stream = await ctx.db
      .query("agentStreams")
      .withIndex("by_run", (q) => q.eq("runId", args.runId))
      .first();

    if (!stream) return null;

    // Update stream
    await ctx.db.patch(stream._id, {
      status: args.status,
      progress: args.status === "completed" ? 100 : stream.progress,
      completedAt: Date.now(),
    });

    // Update agent status back to online
    await ctx.db.patch(stream.agentId, {
      status: "online",
      statusText: args.status === "completed" ? "Task completed" : "Error occurred",
    });

    // Log activity
    const agent = await ctx.db.get(stream.agentId);
    await ctx.db.insert("activities", {
      type: args.status === "completed" ? "agent_completed" : "agent_error",
      agentId: stream.agentId,
      message: args.status === "completed"
        ? `${agent?.name || "Agent"} completed task`
        : `${agent?.name || "Agent"} encountered an error`,
    });

    return stream._id;
  },
});

// Heartbeat - update agent last seen
export const heartbeat = mutation({
  args: {
    sessionKey: v.string(),
  },
  handler: async (ctx, args) => {
    // Parse session key to find agent
    const parts = args.sessionKey.split(":");
    if (parts.length < 2) return null;

    const role = parts[1];
    const agents = await ctx.db.query("agents").collect();
    const agent = agents.find(
      (a) => a.role.toLowerCase() === role.toLowerCase() ||
             a.name.toLowerCase() === role.toLowerCase()
    );

    if (!agent) return null;

    // Update or create heartbeat record
    const existing = await ctx.db
      .query("agentHeartbeats")
      .withIndex("by_session", (q) => q.eq("sessionKey", args.sessionKey))
      .first();

    const now = Date.now();

    if (existing) {
      await ctx.db.patch(existing._id, {
        lastSeen: now,
        isHealthy: true,
      });
    } else {
      await ctx.db.insert("agentHeartbeats", {
        agentId: agent._id,
        sessionKey: args.sessionKey,
        lastSeen: now,
        isHealthy: true,
      });
    }

    // Update agent status to online if was offline
    if (agent.status === "offline") {
      await ctx.db.patch(agent._id, {
        status: "online",
        sessionKey: args.sessionKey,
      });
    }

    return agent._id;
  },
});

// Get active stream for an agent
export const getActiveStream = query({
  args: { agentId: v.id("agents") },
  handler: async (ctx, args) => {
    const stream = await ctx.db
      .query("agentStreams")
      .withIndex("by_agent", (q) => q.eq("agentId", args.agentId))
      .order("desc")
      .first();

    if (!stream || stream.status !== "running") return null;

    // Get chunks
    const chunks = await ctx.db
      .query("streamChunks")
      .withIndex("by_stream", (q) => q.eq("streamId", stream._id))
      .collect();

    return {
      ...stream,
      chunks: chunks.sort((a, b) => a.order - b.order),
    };
  },
});

// Get recent streams for an agent
export const getRecentStreams = query({
  args: { agentId: v.id("agents"), limit: v.optional(v.number()) },
  handler: async (ctx, args) => {
    const streams = await ctx.db
      .query("agentStreams")
      .withIndex("by_agent", (q) => q.eq("agentId", args.agentId))
      .order("desc")
      .take(args.limit || 10);

    return streams;
  },
});

// Get chunks for a stream
export const getStreamChunks = query({
  args: { runId: v.string() },
  handler: async (ctx, args) => {
    const stream = await ctx.db
      .query("agentStreams")
      .withIndex("by_run", (q) => q.eq("runId", args.runId))
      .first();

    if (!stream) return [];

    const chunks = await ctx.db
      .query("streamChunks")
      .withIndex("by_stream", (q) => q.eq("streamId", stream._id))
      .collect();

    return chunks.sort((a, b) => a.order - b.order);
  },
});

// Get all active streams (for dashboard)
export const getAllActiveStreams = query({
  args: {},
  handler: async (ctx) => {
    const streams = await ctx.db
      .query("agentStreams")
      .filter((q) => q.eq(q.field("status"), "running"))
      .collect();

    // Get agent info for each stream
    const streamsWithAgents = await Promise.all(
      streams.map(async (stream) => {
        const agent = await ctx.db.get(stream.agentId);
        const chunks = await ctx.db
          .query("streamChunks")
          .withIndex("by_stream", (q) => q.eq("streamId", stream._id))
          .collect();

        return {
          ...stream,
          agent,
          chunks: chunks.sort((a, b) => a.order - b.order),
        };
      })
    );

    return streamsWithAgents;
  },
});
