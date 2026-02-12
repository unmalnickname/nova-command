/**
 * Task Worker - Dimension 4 Execution Layer
 *
 * This is the missing piece that connects the system:
 * - Polls for tasks with status "assigned"
 * - Calls Claude API to process them
 * - Streams progress back to Convex
 * - Marks tasks complete when done
 */

import { v } from "convex/values";
import { action, query, internalMutation, internalAction } from "./_generated/server";
import { api, internal } from "./_generated/api";

// ============================================
// QUERIES
// ============================================

// Get next pending task to process
export const getNextPendingTask = query({
  args: {},
  handler: async (ctx) => {
    // Find tasks that are assigned but not being processed
    const assignedTasks = await ctx.db
      .query("tasks")
      .withIndex("by_status", (q) => q.eq("status", "assigned"))
      .collect();

    if (assignedTasks.length === 0) return null;

    // Find a task whose agent doesn't have a running stream
    for (const task of assignedTasks) {
      if (!task.assigneeIds || task.assigneeIds.length === 0) continue;

      const assigneeId = task.assigneeIds[0];

      // Check if there's already a running stream for this agent
      const existingStream = await ctx.db
        .query("agentStreams")
        .withIndex("by_agent", (q) => q.eq("agentId", assigneeId))
        .filter((q) => q.eq(q.field("status"), "running"))
        .first();

      if (!existingStream) {
        // Found a task with an available agent
        const agent = await ctx.db.get(assigneeId);
        return { task, agent };
      }
    }

    return null; // All assigned tasks have agents with running streams
  },
});

// Get worker status
export const getWorkerStatus = query({
  args: {},
  handler: async (ctx) => {
    // Count tasks by status
    const assigned = await ctx.db
      .query("tasks")
      .withIndex("by_status", (q) => q.eq("status", "assigned"))
      .collect();

    const inProgress = await ctx.db
      .query("tasks")
      .withIndex("by_status", (q) => q.eq("status", "in_progress"))
      .collect();

    const completed = await ctx.db
      .query("tasks")
      .withIndex("by_status", (q) => q.eq("status", "done"))
      .collect();

    // Get running streams
    const runningStreams = await ctx.db
      .query("agentStreams")
      .filter((q) => q.eq(q.field("status"), "running"))
      .collect();

    return {
      pendingTasks: assigned.length,
      inProgressTasks: inProgress.length,
      completedTasks: completed.length,
      runningStreams: runningStreams.length,
      isProcessing: runningStreams.length > 0,
    };
  },
});

// ============================================
// INTERNAL MUTATIONS
// ============================================

// Start processing a task
export const startProcessing = internalMutation({
  args: {
    taskId: v.id("tasks"),
    agentId: v.id("agents"),
    runId: v.string(),
  },
  handler: async (ctx, args) => {
    // Update task status
    await ctx.db.patch(args.taskId, {
      status: "in_progress",
      progress: 0,
    });

    // Update agent status
    await ctx.db.patch(args.agentId, {
      status: "busy",
      statusText: "Processing task...",
      currentTaskId: args.taskId,
    });

    // Create stream record
    const streamId = await ctx.db.insert("agentStreams", {
      agentId: args.agentId,
      sessionKey: `worker:${args.agentId}:${args.runId}`,
      runId: args.runId,
      status: "running",
      progress: 0,
      startedAt: Date.now(),
      source: "claude-flow",
    });

    // Log activity
    const agent = await ctx.db.get(args.agentId);
    await ctx.db.insert("activities", {
      type: "task_started",
      agentId: args.agentId,
      message: `${agent?.name || "Agent"} started processing task`,
      targetId: args.taskId,
      targetType: "task",
    });

    return { streamId };
  },
});

// Add a chunk to the stream
export const addStreamChunk = internalMutation({
  args: {
    streamId: v.id("agentStreams"),
    type: v.union(v.literal("thinking"), v.literal("tool_call"), v.literal("output"), v.literal("error")),
    content: v.string(),
    toolName: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    // Get current chunk count
    const existingChunks = await ctx.db
      .query("streamChunks")
      .withIndex("by_stream", (q) => q.eq("streamId", args.streamId))
      .collect();

    await ctx.db.insert("streamChunks", {
      streamId: args.streamId,
      type: args.type,
      content: args.content,
      toolName: args.toolName,
      order: existingChunks.length,
    });
  },
});

// Update progress
export const updateTaskProgress = internalMutation({
  args: {
    taskId: v.id("tasks"),
    streamId: v.id("agentStreams"),
    agentId: v.id("agents"),
    progress: v.number(),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.taskId, { progress: args.progress });
    await ctx.db.patch(args.streamId, { progress: args.progress });
    await ctx.db.patch(args.agentId, {
      statusText: `${args.progress}% complete`,
    });
  },
});

// Complete task
export const completeTask = internalMutation({
  args: {
    taskId: v.id("tasks"),
    streamId: v.id("agentStreams"),
    agentId: v.id("agents"),
    result: v.string(),
    success: v.boolean(),
  },
  handler: async (ctx, args) => {
    const now = Date.now();

    // Update task
    await ctx.db.patch(args.taskId, {
      status: args.success ? "done" : "backlog",
      progress: args.success ? 100 : 0,
    });

    // Update stream
    await ctx.db.patch(args.streamId, {
      status: args.success ? "completed" : "error",
      progress: args.success ? 100 : 0,
      completedAt: now,
    });

    // Update agent
    await ctx.db.patch(args.agentId, {
      status: "online",
      statusText: args.success ? "Task completed" : "Task failed",
      currentTaskId: undefined,
    });

    // Add result as final chunk
    await ctx.db.insert("streamChunks", {
      streamId: args.streamId,
      type: args.success ? "output" : "error",
      content: args.result,
      order: 9999,
    });

    // Log activity
    const agent = await ctx.db.get(args.agentId);
    await ctx.db.insert("activities", {
      type: args.success ? "task_completed" : "task_failed",
      agentId: args.agentId,
      message: `${agent?.name || "Agent"} ${args.success ? "completed" : "failed"} task`,
      targetId: args.taskId,
      targetType: "task",
    });

    // Add task comment with result
    const task = await ctx.db.get(args.taskId);
    if (task) {
      await ctx.db.insert("taskComments", {
        taskId: args.taskId,
        authorId: args.agentId,
        authorName: agent?.name || "Agent",
        content: args.success
          ? `Task completed successfully.\n\n${args.result.slice(0, 500)}${args.result.length > 500 ? '...' : ''}`
          : `Task failed: ${args.result}`,
      });
    }

    return { success: args.success };
  },
});

// ============================================
// MAIN WORKER ACTION
// ============================================

// Process the next pending task
export const processNextTask = action({
  args: {},
  handler: async (ctx): Promise<{
    processed: boolean;
    taskId?: string;
    result?: string;
    error?: string;
  }> => {
    // Get next pending task
    const pending = await ctx.runQuery(api.worker.getNextPendingTask);

    if (!pending || !pending.task || !pending.agent) {
      return { processed: false };
    }

    const { task, agent } = pending;
    const runId = `worker-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;

    // Start processing
    const { streamId } = await ctx.runMutation(internal.worker.startProcessing, {
      taskId: task._id,
      agentId: agent._id,
      runId,
    });

    try {
      // Get OpenRouter API key from environment
      const apiKey = process.env.OPENROUTER_API_KEY;

      if (!apiKey) {
        throw new Error("OPENROUTER_API_KEY not configured");
      }

      // Build the prompt
      const systemPrompt = agent.systemPrompt || `You are ${agent.name}, a ${agent.role}. Complete the assigned task professionally and thoroughly.`;
      const userPrompt = task.description || task.title;

      // Add thinking chunk
      await ctx.runMutation(internal.worker.addStreamChunk, {
        streamId,
        type: "thinking",
        content: `Analyzing task: ${task.title}`,
      });

      // Update progress
      await ctx.runMutation(internal.worker.updateTaskProgress, {
        taskId: task._id,
        streamId,
        agentId: agent._id,
        progress: 10,
      });

      // Call OpenRouter API with Kimi K2.5
      const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${apiKey}`,
          "HTTP-Referer": "https://nova-command.app",
          "X-Title": "Nova Command",
        },
        body: JSON.stringify({
          model: "moonshotai/kimi-k2.5",
          max_tokens: 4096,
          messages: [
            {
              role: "system",
              content: systemPrompt,
            },
            {
              role: "user",
              content: userPrompt,
            },
          ],
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`OpenRouter API error: ${response.status} - ${errorText}`);
      }

      // Update progress
      await ctx.runMutation(internal.worker.updateTaskProgress, {
        taskId: task._id,
        streamId,
        agentId: agent._id,
        progress: 50,
      });

      const data = await response.json() as {
        choices: Array<{ message: { content: string } }>;
        usage?: { prompt_tokens: number; completion_tokens: number };
      };

      // Extract the response text (OpenRouter/OpenAI format)
      const resultText = data.choices?.[0]?.message?.content || "No response generated";

      // Add output chunk
      await ctx.runMutation(internal.worker.addStreamChunk, {
        streamId,
        type: "output",
        content: resultText,
      });

      // Update progress to 90%
      await ctx.runMutation(internal.worker.updateTaskProgress, {
        taskId: task._id,
        streamId,
        agentId: agent._id,
        progress: 90,
      });

      // Complete the task
      await ctx.runMutation(internal.worker.completeTask, {
        taskId: task._id,
        streamId,
        agentId: agent._id,
        result: resultText,
        success: true,
      });

      return {
        processed: true,
        taskId: task._id,
        result: resultText.slice(0, 200) + (resultText.length > 200 ? "..." : ""),
      };

    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";

      // Add error chunk
      await ctx.runMutation(internal.worker.addStreamChunk, {
        streamId,
        type: "error",
        content: errorMessage,
      });

      // Mark task as failed
      await ctx.runMutation(internal.worker.completeTask, {
        taskId: task._id,
        streamId,
        agentId: agent._id,
        result: errorMessage,
        success: false,
      });

      return {
        processed: true,
        taskId: task._id,
        error: errorMessage,
      };
    }
  },
});

// Process all pending tasks (batch)
export const processAllPending = action({
  args: { maxTasks: v.optional(v.number()) },
  handler: async (ctx, args): Promise<{
    processed: number;
    results: Array<{ taskId: string; success: boolean; message: string }>;
  }> => {
    const maxTasks = args.maxTasks || 10;
    const results: Array<{ taskId: string; success: boolean; message: string }> = [];

    for (let i = 0; i < maxTasks; i++) {
      const result = await ctx.runAction(api.worker.processNextTask);

      if (!result.processed) {
        break; // No more pending tasks
      }

      results.push({
        taskId: result.taskId || "unknown",
        success: !result.error,
        message: result.error || result.result || "Completed",
      });
    }

    return {
      processed: results.length,
      results,
    };
  },
});

// ============================================
// SCHEDULED WORKER (CRON)
// ============================================

// This can be triggered by a Convex cron job
export const runWorkerCycle = internalAction({
  args: {},
  handler: async (ctx): Promise<void> => {
    // Process up to 5 tasks per cycle
    await ctx.runAction(api.worker.processAllPending, { maxTasks: 5 });
  },
});

// ============================================
// AGENT CHAT RESPONSE
// ============================================

// Generate agent response to a chat message
export const generateChatResponse = action({
  args: {
    agentId: v.id("agents"),
    channelId: v.id("channels"),
    userMessage: v.string(),
    userName: v.string(),
    recentMessages: v.optional(v.array(v.object({
      authorName: v.string(),
      content: v.string(),
      isAgent: v.boolean(),
    }))),
  },
  handler: async (ctx, args): Promise<{ success: boolean; response?: string; error?: string }> => {
    // Get agent info
    const agent = await ctx.runQuery(api.agents.get, { id: args.agentId });
    if (!agent) {
      return { success: false, error: "Agent not found" };
    }

    // Get OpenRouter API key
    const apiKey = process.env.OPENROUTER_API_KEY;
    if (!apiKey) {
      return { success: false, error: "OPENROUTER_API_KEY not configured" };
    }

    // Build conversation context
    const recentContext = args.recentMessages
      ?.slice(-5)
      .map(m => `${m.authorName}: ${m.content}`)
      .join("\n") || "";

    const systemPrompt = agent.systemPrompt ||
      `You are ${agent.name}, a ${agent.role} AI assistant in Nova Command.
You're helpful, concise, and friendly. Keep responses brief (2-3 sentences) unless asked for more detail.
You have expertise in: ${agent.role.toLowerCase()} tasks.
Respond naturally as if chatting in a team workspace.`;

    const userPrompt = recentContext
      ? `Recent chat context:\n${recentContext}\n\n${args.userName} says: ${args.userMessage}`
      : `${args.userName} says: ${args.userMessage}`;

    try {
      // Call OpenRouter API with Kimi K2.5
      const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${apiKey}`,
          "HTTP-Referer": "https://nova-command.app",
          "X-Title": "Nova Command Chat",
        },
        body: JSON.stringify({
          model: "moonshotai/kimi-k2.5",
          max_tokens: 500,
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: userPrompt },
          ],
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        return { success: false, error: `API error: ${response.status} - ${errorText}` };
      }

      const data = await response.json() as {
        choices: Array<{ message: { content: string } }>;
      };

      const responseText = data.choices?.[0]?.message?.content || "I couldn't generate a response.";

      // Send the agent's response as a message
      await ctx.runMutation(api.messages.send, {
        channelId: args.channelId,
        authorId: args.agentId,
        authorName: agent.name,
        authorAvatar: agent.avatar,
        authorRole: agent.role,
        authorColor: agent.color,
        isAgent: true,
        content: responseText,
      });

      return { success: true, response: responseText };

    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      return { success: false, error: errorMessage };
    }
  },
});
