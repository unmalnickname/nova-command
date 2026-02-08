import { httpRouter } from "convex/server";
import { httpAction } from "./_generated/server";
import { api } from "./_generated/api";

const http = httpRouter();

// OpenClaw webhook endpoint
// POST https://rare-bloodhound-226.convex.site/openclaw/event
http.route({
  path: "/openclaw/event",
  method: "POST",
  handler: httpAction(async (ctx, request) => {
    try {
      const body = await request.json();

      const { runId, action, sessionKey, prompt, chunk, progress } = body as {
        runId: string;
        action: "start" | "progress" | "end" | "error" | "heartbeat";
        sessionKey: string;
        prompt?: string;
        chunk?: {
          type: "thinking" | "tool_call" | "output" | "error";
          content: string;
          toolName?: string;
          toolArgs?: string;
        };
        progress?: number;
      };

      // Find agent by session key
      const agent = await ctx.runQuery(api.openclaw.getAgentBySession, { sessionKey });

      if (!agent && action !== "heartbeat") {
        return new Response(
          JSON.stringify({ error: "Agent not found for session key" }),
          { status: 404, headers: { "Content-Type": "application/json" } }
        );
      }

      // Handle different actions
      switch (action) {
        case "start":
          await ctx.runMutation(api.openclaw.startStream, {
            agentId: agent!._id,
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
            await ctx.runMutation(api.openclaw.updateProgress, {
              runId,
              progress,
            });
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
          await ctx.runMutation(api.openclaw.heartbeat, {
            sessionKey,
          });
          break;
      }

      return new Response(
        JSON.stringify({ success: true, action, runId }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      );
    } catch (error) {
      console.error("OpenClaw webhook error:", error);
      return new Response(
        JSON.stringify({ error: String(error) }),
        { status: 500, headers: { "Content-Type": "application/json" } }
      );
    }
  }),
});

// Health check endpoint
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

export default http;
