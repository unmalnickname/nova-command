import { httpRouter } from "convex/server";
import { httpAction } from "./_generated/server";
import type { ActionCtx } from "./_generated/server";
import { api } from "./_generated/api";
import type { Id } from "./_generated/dataModel";

const http = httpRouter();

// ============================================
// WEBHOOK ENDPOINTS
// ============================================

interface WebhookEvent {
  runId: string;
  action: "start" | "progress" | "end" | "error" | "heartbeat" | "checklist_complete";
  sessionKey: string;
  prompt?: string;
  chunk?: {
    type: "thinking" | "tool_call" | "output" | "error";
    content: string;
    toolName?: string;
    toolArgs?: string;
  };
  progress?: number;
}

async function handleWebhook(
  ctx: ActionCtx,
  body: WebhookEvent,
  source: string
): Promise<Response> {
  const { runId, action, sessionKey, prompt, chunk, progress } = body;

  const agent = await ctx.runQuery(api.agents.getBySessionKey, { sessionKey });

  if (!agent && action !== "heartbeat") {
    return new Response(
      JSON.stringify({ error: "Agent not found for session key" }),
      { status: 404, headers: corsHeaders() }
    );
  }

  switch (action) {
    case "start":
      await ctx.runMutation(api.openclaw.startStream, {
        agentId: (agent as { _id: Id<"agents"> })._id,
        sessionKey,
        runId,
        prompt,
      });
      break;

    case "progress":
      if (chunk) {
        await ctx.runMutation(api.openclaw.addChunk, {
          runId,
          type: chunk.type,
          content: chunk.content,
          toolName: chunk.toolName,
          toolArgs: chunk.toolArgs,
        });
      }
      if (progress !== undefined) {
        await ctx.runMutation(api.openclaw.updateProgress, { runId, progress });
      }
      break;

    case "checklist_complete":
      if (chunk) {
        await ctx.runMutation(api.openclaw.addChunk, {
          runId,
          type: "output",
          content: chunk.content,
        });
      }
      if (progress !== undefined) {
        await ctx.runMutation(api.openclaw.updateProgress, { runId, progress });
      }
      break;

    case "end":
      await ctx.runMutation(api.openclaw.endStream, {
        runId,
        status: "completed",
      });
      break;

    case "error":
      await ctx.runMutation(api.openclaw.endStream, {
        runId,
        status: "error",
      });
      if (chunk) {
        await ctx.runMutation(api.openclaw.addChunk, {
          runId,
          type: "error",
          content: chunk.content,
        });
      }
      break;

    case "heartbeat":
      await ctx.runMutation(api.openclaw.heartbeat, { sessionKey });
      break;
  }

  return new Response(
    JSON.stringify({ success: true, action, runId, source }),
    { status: 200, headers: corsHeaders() }
  );
}

http.route({
  path: "/openclaw/event",
  method: "POST",
  handler: httpAction(async (ctx, request) => {
    try {
      const body = await request.json() as WebhookEvent;
      return await handleWebhook(ctx, body, "openclaw");
    } catch (error) {
      console.error("OpenClaw webhook error:", error);
      return new Response(
        JSON.stringify({ error: String(error) }),
        { status: 500, headers: { "Content-Type": "application/json" } }
      );
    }
  }),
});

http.route({
  path: "/claude-flow/event",
  method: "POST",
  handler: httpAction(async (ctx, request) => {
    try {
      const body = await request.json() as WebhookEvent;
      return await handleWebhook(ctx, body, "claude-flow");
    } catch (error) {
      console.error("Claude-flow webhook error:", error);
      return new Response(
        JSON.stringify({ error: String(error) }),
        { status: 500, headers: { "Content-Type": "application/json" } }
      );
    }
  }),
});

// Health check
http.route({
  path: "/health",
  method: "GET",
  handler: httpAction(async () => {
    return new Response(
      JSON.stringify({ status: "ok", timestamp: Date.now() }),
      { status: 200, headers: { "Content-Type": "application/json" } }
    );
  }),
});

// Task delegation endpoint
http.route({
  path: "/api/tasks/delegate",
  method: "POST",
  handler: httpAction(async (ctx, request) => {
    try {
      const body = await request.json();
      const { agentId, prompt, priority, taskId } = body as {
        agentId: string;
        prompt: string;
        priority?: "low" | "medium" | "high";
        taskId?: string;
      };

      if (!agentId || !prompt) {
        return new Response(
          JSON.stringify({ error: "Missing required fields: agentId, prompt" }),
          { status: 400, headers: corsHeaders() }
        );
      }

      const result = await ctx.runAction(api.tasks.delegate, {
        agentId: agentId as Id<"agents">,
        prompt,
        priority,
        taskId: taskId as Id<"tasks"> | undefined,
      });

      return new Response(
        JSON.stringify({ success: true, ...result }),
        { status: 200, headers: corsHeaders() }
      );
    } catch (error) {
      console.error("Task delegation error:", error);
      return new Response(
        JSON.stringify({ error: String(error) }),
        { status: 400, headers: corsHeaders() }
      );
    }
  }),
});

// Stop task endpoint
http.route({
  path: "/api/tasks/stop",
  method: "POST",
  handler: httpAction(async (ctx, request) => {
    try {
      const body = await request.json();
      const { taskId, runId, reason } = body as {
        taskId?: string;
        runId?: string;
        reason?: string;
      };

      if (!taskId && !runId) {
        return new Response(
          JSON.stringify({ error: "Must provide either taskId or runId" }),
          { status: 400, headers: corsHeaders() }
        );
      }

      const result = await ctx.runMutation(api.tasks.stopTask, {
        taskId: taskId as Id<"tasks"> | undefined,
        runId,
        reason,
      });

      return new Response(
        JSON.stringify({ success: true, ...result }),
        { status: 200, headers: corsHeaders() }
      );
    } catch (error) {
      console.error("Task stop error:", error);
      return new Response(
        JSON.stringify({ error: String(error) }),
        { status: 400, headers: corsHeaders() }
      );
    }
  }),
});

// CORS preflight handlers
const corsPaths = [
  "/api/tasks/delegate",
  "/api/tasks/stop",
  "/claude-flow/event",
  "/openclaw/event",
];

for (const path of corsPaths) {
  http.route({
    path,
    method: "OPTIONS",
    handler: httpAction(async () => {
      return new Response(null, { status: 204, headers: corsHeaders() });
    }),
  });
}

function corsHeaders(): HeadersInit {
  return {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
  };
}

export default http;
