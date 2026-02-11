import { v } from "convex/values";
import { query, mutation, action } from "./_generated/server";
import { api } from "./_generated/api";
import type { Doc, Id } from "./_generated/dataModel";

// Type for agent update in standup
interface AgentUpdate {
  agentId: Id<"agents">;
  agentName: string;
  status: string;
  tasksCompleted: number;
  tasksInProgress: number;
  summary: string;
}

// Type for standup data
interface StandupData {
  date: string;
  summary: string;
  highlights: string[];
  agentUpdates: AgentUpdate[];
}

// Type for generate action return value
interface GenerateResult {
  success: boolean;
  message: string;
  standup: StandupData;
}

// Get today's standup
export const getToday = query({
  args: {},
  handler: async (ctx) => {
    const today = new Date().toISOString().split('T')[0];
    return await ctx.db
      .query("standups")
      .withIndex("by_date", (q) => q.eq("date", today))
      .first();
  },
});

// Get standup by date
export const getByDate = query({
  args: { date: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("standups")
      .withIndex("by_date", (q) => q.eq("date", args.date))
      .first();
  },
});

// List recent standups
export const listRecent = query({
  args: { limit: v.optional(v.number()) },
  handler: async (ctx, args) => {
    const standups = await ctx.db
      .query("standups")
      .order("desc")
      .take(args.limit || 7);
    return standups;
  },
});

// Save a generated standup
export const save = mutation({
  args: {
    date: v.string(),
    summary: v.string(),
    highlights: v.array(v.string()),
    agentUpdates: v.array(v.object({
      agentId: v.id("agents"),
      agentName: v.string(),
      status: v.string(),
      tasksCompleted: v.number(),
      tasksInProgress: v.number(),
      summary: v.string(),
    })),
  },
  handler: async (ctx, args) => {
    // Check if standup already exists for this date
    const existing = await ctx.db
      .query("standups")
      .withIndex("by_date", (q) => q.eq("date", args.date))
      .first();

    if (existing) {
      // Update existing standup
      await ctx.db.patch(existing._id, {
        summary: args.summary,
        highlights: args.highlights,
        agentUpdates: args.agentUpdates,
        generatedAt: Date.now(),
      });
      return existing._id;
    }

    // Create new standup
    return await ctx.db.insert("standups", {
      date: args.date,
      summary: args.summary,
      highlights: args.highlights,
      agentUpdates: args.agentUpdates,
      generatedAt: Date.now(),
    });
  },
});

// Generate standup using Claude API
// Note: Requires ANTHROPIC_API_KEY in Convex environment variables
export const generate = action({
  args: { date: v.optional(v.string()) },
  handler: async (ctx, args): Promise<GenerateResult> => {
    const targetDate = args.date || new Date().toISOString().split('T')[0];

    // Fetch data needed for standup
    const agents: Doc<"agents">[] = await ctx.runQuery(api.agents.list);
    const tasks: Doc<"tasks">[] = await ctx.runQuery(api.tasks.list);

    // Get task counts per agent
    const agentTaskCounts = new Map<string, { completed: number; inProgress: number }>();
    for (const task of tasks) {
      if (task.assigneeIds) {
        for (const agentId of task.assigneeIds) {
          const current = agentTaskCounts.get(agentId) || { completed: 0, inProgress: 0 };
          if (task.status === 'done') {
            current.completed++;
          } else if (task.status === 'in_progress' || task.status === 'assigned') {
            current.inProgress++;
          }
          agentTaskCounts.set(agentId, current);
        }
      }
    }

    // Check if API key is configured
    const apiKey = process.env.ANTHROPIC_API_KEY;

    if (!apiKey) {
      // Generate a mock standup if no API key
      const agentUpdates: AgentUpdate[] = agents.map((agent: Doc<"agents">) => {
        const counts = agentTaskCounts.get(agent._id) || { completed: 0, inProgress: 0 };
        return {
          agentId: agent._id,
          agentName: agent.name,
          status: agent.status,
          tasksCompleted: counts.completed,
          tasksInProgress: counts.inProgress,
          summary: `${agent.name} is ${agent.status}. ${counts.completed} tasks completed, ${counts.inProgress} in progress.`,
        };
      });

      const totalCompleted: number = agentUpdates.reduce((sum: number, a: AgentUpdate) => sum + a.tasksCompleted, 0);
      const totalInProgress: number = agentUpdates.reduce((sum: number, a: AgentUpdate) => sum + a.tasksInProgress, 0);

      const standup: StandupData = {
        date: targetDate,
        summary: `Daily standup for ${targetDate}. Team has ${totalCompleted} tasks completed and ${totalInProgress} in progress.`,
        highlights: [
          `${agents.filter((a: Doc<"agents">) => a.status === 'online' || a.status === 'active').length} agents online`,
          `${totalCompleted} tasks completed today`,
          `${totalInProgress} tasks in progress`,
        ],
        agentUpdates,
      };

      // Save the standup
      await ctx.runMutation(api.standups.save, standup);

      return {
        success: true,
        message: "Standup generated (mock - no API key configured)",
        standup,
      };
    }

    // Call Claude API to generate standup
    try {
      const prompt = `Generate a daily standup summary for an AI agent team. Here's the data:

Agents:
${agents.map((a: Doc<"agents">) => `- ${a.name} (${a.role}): Status: ${a.status}`).join('\n')}

Tasks:
${tasks.map((t: Doc<"tasks">) => `- ${t.title}: ${t.status} ${t.assigneeIds ? `(assigned to ${t.assigneeIds.length} agents)` : ''}`).join('\n')}

Please provide:
1. A brief summary (2-3 sentences)
2. 3 key highlights as bullet points
3. For each agent, a one-sentence status update

Format your response as JSON:
{
  "summary": "...",
  "highlights": ["...", "...", "..."],
  "agentSummaries": {"AgentName": "summary...", ...}
}`;

      const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': apiKey,
          'anthropic-version': '2023-06-01',
        },
        body: JSON.stringify({
          model: 'claude-3-haiku-20240307',
          max_tokens: 1024,
          messages: [{ role: 'user', content: prompt }],
        }),
      });

      if (!response.ok) {
        throw new Error(`Claude API error: ${response.status}`);
      }

      const result = await response.json();
      const content = result.content[0].text;

      // Parse the JSON response
      const parsed = JSON.parse(content);

      const agentUpdates: AgentUpdate[] = agents.map((agent: Doc<"agents">) => {
        const counts = agentTaskCounts.get(agent._id) || { completed: 0, inProgress: 0 };
        return {
          agentId: agent._id,
          agentName: agent.name,
          status: agent.status,
          tasksCompleted: counts.completed,
          tasksInProgress: counts.inProgress,
          summary: parsed.agentSummaries?.[agent.name] || `${agent.name} is ${agent.status}.`,
        };
      });

      const standup: StandupData = {
        date: targetDate,
        summary: parsed.summary,
        highlights: parsed.highlights,
        agentUpdates,
      };

      // Save the standup
      await ctx.runMutation(api.standups.save, standup);

      return {
        success: true,
        message: "Standup generated with Claude AI",
        standup,
      };
    } catch (error) {
      console.error('Claude API error:', error);

      // Fallback to mock generation
      const agentUpdates: AgentUpdate[] = agents.map((agent: Doc<"agents">) => {
        const counts = agentTaskCounts.get(agent._id) || { completed: 0, inProgress: 0 };
        return {
          agentId: agent._id,
          agentName: agent.name,
          status: agent.status,
          tasksCompleted: counts.completed,
          tasksInProgress: counts.inProgress,
          summary: `${agent.name} is ${agent.status}.`,
        };
      });

      const standup: StandupData = {
        date: targetDate,
        summary: `Daily standup for ${targetDate}. Unable to reach Claude API - using fallback summary.`,
        highlights: [
          `${agents.length} agents in the system`,
          `${tasks.filter((t: Doc<"tasks">) => t.status === 'done').length} tasks completed`,
          `${tasks.filter((t: Doc<"tasks">) => t.status !== 'done').length} tasks pending`,
        ],
        agentUpdates,
      };

      await ctx.runMutation(api.standups.save, standup);

      return {
        success: false,
        message: `Fallback standup generated: ${error}`,
        standup,
      };
    }
  },
});
