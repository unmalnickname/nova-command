import { query } from "./_generated/server";

// Debug query to check data
export const checkData = query({
  args: {},
  handler: async (ctx) => {
    const agents = await ctx.db.query("agents").collect();
    const channels = await ctx.db.query("channels").collect();
    const messages = await ctx.db.query("messages").collect();
    const tasks = await ctx.db.query("tasks").collect();

    return {
      agentCount: agents.length,
      agents: agents.map(a => ({ name: a.name, status: a.status })),
      channelCount: channels.length,
      channels: channels.map(c => ({ name: c.name, type: c.type })),
      messageCount: messages.length,
      taskCount: tasks.length,
    };
  },
});
