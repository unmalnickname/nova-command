import { v } from "convex/values";
import { query, mutation, action } from "./_generated/server";
import { api } from "./_generated/api";
import type { Id } from "./_generated/dataModel";

// List all tasks
export const list = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db.query("tasks").collect();
  },
});

// List tasks by status
export const listByStatus = query({
  args: { status: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("tasks")
      .withIndex("by_status", (q) => q.eq("status", args.status))
      .collect();
  },
});

// Get tasks linked to a channel
export const listByChannel = query({
  args: { channelId: v.id("channels") },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("tasks")
      .withIndex("by_channel", (q) => q.eq("channelId", args.channelId))
      .collect();
  },
});

// Get a single task with comments
export const getWithComments = query({
  args: { id: v.id("tasks") },
  handler: async (ctx, args) => {
    const task = await ctx.db.get(args.id);
    if (!task) return null;

    const comments = await ctx.db
      .query("taskComments")
      .withIndex("by_task", (q) => q.eq("taskId", args.id))
      .collect();

    const assignees = task.assigneeIds
      ? await Promise.all(task.assigneeIds.map((id) => ctx.db.get(id)))
      : [];

    return {
      ...task,
      comments,
      assignees: assignees.filter(Boolean),
    };
  },
});

// Create a task
export const create = mutation({
  args: {
    title: v.string(),
    description: v.optional(v.string()),
    status: v.string(),
    assigneeIds: v.optional(v.array(v.id("agents"))),
    tags: v.optional(v.array(v.string())),
    priority: v.optional(v.union(v.literal("low"), v.literal("medium"), v.literal("high"))),
    channelId: v.optional(v.id("channels")),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("tasks", {
      title: args.title,
      description: args.description,
      status: args.status,
      assigneeIds: args.assigneeIds,
      tags: args.tags,
      priority: args.priority,
      channelId: args.channelId,
      progress: 0,
    });
  },
});

// Update task status
export const updateStatus = mutation({
  args: {
    id: v.id("tasks"),
    status: v.string(),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.id, { status: args.status });
  },
});

// Update task
export const update = mutation({
  args: {
    id: v.id("tasks"),
    title: v.optional(v.string()),
    description: v.optional(v.string()),
    status: v.optional(v.string()),
    assigneeIds: v.optional(v.array(v.id("agents"))),
    tags: v.optional(v.array(v.string())),
    priority: v.optional(v.union(v.literal("low"), v.literal("medium"), v.literal("high"))),
    progress: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const { id, ...updates } = args;
    await ctx.db.patch(id, updates);
  },
});

// Add comment to task
export const addComment = mutation({
  args: {
    taskId: v.id("tasks"),
    authorId: v.optional(v.id("agents")),
    authorName: v.string(),
    content: v.string(),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("taskComments", {
      taskId: args.taskId,
      authorId: args.authorId,
      authorName: args.authorName,
      content: args.content,
    });
  },
});

// Delete task
export const remove = mutation({
  args: { id: v.id("tasks") },
  handler: async (ctx, args) => {
    const comments = await ctx.db
      .query("taskComments")
      .withIndex("by_task", (q) => q.eq("taskId", args.id))
      .collect();

    for (const comment of comments) {
      await ctx.db.delete(comment._id);
    }

    await ctx.db.delete(args.id);
  },
});

// ============================================
// CLAUDE-FLOW INTEGRATION
// ============================================

// Internal delegation mutation
export const delegateInternal = mutation({
  args: {
    taskId: v.optional(v.id("tasks")),
    agentId: v.id("agents"),
    prompt: v.string(),
    priority: v.optional(v.union(v.literal("low"), v.literal("medium"), v.literal("high"))),
    runId: v.string(),
    sessionKey: v.string(),
  },
  handler: async (ctx, args) => {
    const agent = await ctx.db.get(args.agentId);
    if (!agent) {
      throw new Error("Agent not found");
    }

    if (agent.status === "offline") {
      throw new Error("Agent is offline");
    }

    let taskId = args.taskId;
    if (!taskId) {
      taskId = await ctx.db.insert("tasks", {
        title: args.prompt.slice(0, 100),
        description: args.prompt,
        status: "assigned",
        assigneeIds: [args.agentId],
        priority: args.priority || "medium",
        progress: 0,
      });
    } else {
      await ctx.db.patch(taskId, {
        status: "assigned",
        assigneeIds: [args.agentId],
      });
    }

    await ctx.db.patch(args.agentId, {
      status: "busy",
      statusText: "Processing delegated task...",
      currentTaskId: taskId,
      sessionKey: args.sessionKey,
    });

    const streamId = await ctx.db.insert("agentStreams", {
      agentId: args.agentId,
      sessionKey: args.sessionKey,
      runId: args.runId,
      status: "running",
      prompt: args.prompt,
      progress: 0,
      startedAt: Date.now(),
      source: "claude-flow",
      claudeFlowRunId: args.runId,
    });

    await ctx.db.insert("activities", {
      type: "task_delegated",
      agentId: args.agentId,
      message: `Task delegated to ${agent.name}: ${args.prompt.slice(0, 50)}...`,
      targetId: taskId,
      targetType: "task",
    });

    return {
      taskId,
      streamId,
      runId: args.runId,
      sessionKey: args.sessionKey,
      agentName: agent.name,
    };
  },
});

// Main delegation action
export const delegate = action({
  args: {
    taskId: v.optional(v.id("tasks")),
    agentId: v.id("agents"),
    prompt: v.string(),
    priority: v.optional(v.union(v.literal("low"), v.literal("medium"), v.literal("high"))),
  },
  handler: async (ctx, args): Promise<{
    taskId: Id<"tasks">;
    streamId: Id<"agentStreams">;
    runId: string;
    sessionKey: string;
    agentName: string;
  }> => {
    const agent = await ctx.runQuery(api.agents.get, { id: args.agentId });
    if (!agent) {
      throw new Error("Agent not found");
    }

    const runId = `cf-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
    const sessionKey = `nova-agent:${agent._id}:${agent.claudeFlowId || "pending"}:${runId}`;

    const claudeFlowUrl = process.env.CLAUDE_FLOW_URL;
    const claudeFlowKey = process.env.CLAUDE_FLOW_API_KEY;

    if (claudeFlowUrl && claudeFlowKey) {
      try {
        const response = await fetch(`${claudeFlowUrl}/v1/agents/spawn`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${claudeFlowKey}`,
          },
          body: JSON.stringify({
            agent_id: agent._id,
            name: agent.name,
            role: agent.role,
            prompt: args.prompt,
            priority: args.priority || "medium",
            session_key: sessionKey,
            run_id: runId,
            webhook_url: `${process.env.CONVEX_SITE_URL}/claude-flow/event`,
          }),
        });

        if (!response.ok) {
          const errorText = await response.text();
          console.error("Claude-Flow API error:", errorText);
        }
      } catch (error) {
        console.error("Failed to call Claude-Flow API:", error);
      }
    }

    return await ctx.runMutation(api.tasks.delegateInternal, {
      taskId: args.taskId,
      agentId: args.agentId,
      prompt: args.prompt,
      priority: args.priority,
      runId,
      sessionKey,
    });
  },
});

// Stop an active task/stream
export const stopTask = mutation({
  args: {
    taskId: v.optional(v.id("tasks")),
    runId: v.optional(v.string()),
    reason: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    let stream;

    if (args.runId) {
      stream = await ctx.db
        .query("agentStreams")
        .withIndex("by_run", (q) => q.eq("runId", args.runId!))
        .first();
    } else if (args.taskId) {
      const task = await ctx.db.get(args.taskId);
      const assigneeIds = task?.assigneeIds;
      if (task && assigneeIds && assigneeIds.length > 0) {
        const firstAssignee = assigneeIds[0];
        stream = await ctx.db
          .query("agentStreams")
          .withIndex("by_agent", (q) => q.eq("agentId", firstAssignee))
          .order("desc")
          .first();

        if (stream && stream.status !== "running") {
          stream = null;
        }
      }
    }

    if (!stream) {
      throw new Error("No active stream found");
    }

    await ctx.db.patch(stream._id, {
      status: "error",
      completedAt: Date.now(),
    });

    const existingChunks = await ctx.db
      .query("streamChunks")
      .withIndex("by_stream", (q) => q.eq("streamId", stream._id))
      .collect();

    await ctx.db.insert("streamChunks", {
      streamId: stream._id,
      type: "error",
      content: args.reason || "Task stopped by user",
      order: existingChunks.length,
    });

    await ctx.db.patch(stream.agentId, {
      status: "online",
      statusText: "Task stopped",
      currentTaskId: undefined,
    });

    if (args.taskId) {
      await ctx.db.patch(args.taskId, {
        status: "backlog",
        // Clear assignee when stopping
        assigneeIds: [],
      });
    }

    const agent = await ctx.db.get(stream.agentId);
    await ctx.db.insert("activities", {
      type: "task_stopped",
      agentId: stream.agentId,
      message: `${agent?.name || "Agent"} task stopped: ${args.reason || "User requested"}`,
    });

    return {
      streamId: stream._id,
      agentId: stream.agentId,
      stopped: true,
    };
  },
});

// Get delegation status
export const getDelegationStatus = query({
  args: { runId: v.string() },
  handler: async (ctx, args) => {
    const stream = await ctx.db
      .query("agentStreams")
      .withIndex("by_run", (q) => q.eq("runId", args.runId))
      .first();

    if (!stream) return null;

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
  },
});
