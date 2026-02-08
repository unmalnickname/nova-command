import { mutation } from "./_generated/server";

// Clear all data and reseed
export const reseed = mutation({
  args: {},
  handler: async (ctx) => {
    // Delete all existing data
    const tables = ["messages", "reactions", "taskComments", "tasks", "channels", "categories", "agents", "voiceRooms", "pinnedMessages", "activities"];

    for (const table of tables) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const docs = await ctx.db.query(table as any).collect();
      for (const doc of docs) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        await ctx.db.delete((doc as any)._id);
      }
    }

    console.log("Database cleared");

    // Now run the seed
    // (copy the seed logic here or just return and let user call seed:run after)
    return { success: true, message: "Database cleared. Run seed:run to repopulate." };
  },
});

// Seed the database with initial data
export const run = mutation({
  args: {},
  handler: async (ctx) => {
    // Check if already seeded
    const existingAgents = await ctx.db.query("agents").first();
    if (existingAgents) {
      console.log("Database already seeded");
      return { success: false, message: "Already seeded" };
    }

    // Create servers
    await ctx.db.insert("servers", {
      name: "Alpha-7",
      icon: "command",
      color: "#5865F2",
      description: "Primary operations server",
      isActive: true,
      order: 0,
    });

    await ctx.db.insert("servers", {
      name: "Beta-2",
      icon: "flask",
      color: "#00e5ff",
      description: "Research and development",
      isActive: false,
      order: 1,
    });

    await ctx.db.insert("servers", {
      name: "Gamma-7",
      icon: "shield",
      color: "#23a55a",
      description: "Security operations",
      isActive: false,
      order: 2,
    });

    // Create agents
    const friday = await ctx.db.insert("agents", {
      name: "Friday",
      role: "Developer",
      avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=friday",
      status: "online",
      color: "#00e5ff",
    });

    const nova = await ctx.db.insert("agents", {
      name: "Nova",
      role: "Lead Agent",
      avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=nova",
      status: "online",
      color: "#a855f7",
    });

    const shuri = await ctx.db.insert("agents", {
      name: "Shuri",
      role: "Product",
      avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=shuri",
      status: "idle",
      color: "#f59e0b",
    });

    const jarvis = await ctx.db.insert("agents", {
      name: "Jarvis",
      role: "Operations",
      avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=jarvis",
      status: "online",
      color: "#22c55e",
    });

    const loki = await ctx.db.insert("agents", {
      name: "Loki",
      role: "Content",
      avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=loki",
      status: "busy",
      statusText: "Writing blog post",
      color: "#ef4444",
    });

    // Create categories
    const generalCategory = await ctx.db.insert("categories", {
      name: "General",
      order: 0,
    });

    const operationsCategory = await ctx.db.insert("categories", {
      name: "Operations",
      order: 1,
    });

    const developmentCategory = await ctx.db.insert("categories", {
      name: "Development",
      order: 2,
    });

    const agentSwarmsCategory = await ctx.db.insert("categories", {
      name: "Agent Swarms",
      order: 3,
    });

    const voiceCategory = await ctx.db.insert("categories", {
      name: "Voice Uplink",
      order: 4,
    });

    // Create channels
    const missionControl = await ctx.db.insert("channels", {
      name: "mission-control",
      type: "text",
      description: "Primary command interface for fleet operations",
      categoryId: operationsCategory,
      order: 1,
      hasAlert: true,
    });

    const alertsLog = await ctx.db.insert("channels", {
      name: "alerts-log",
      type: "text",
      description: "System alerts and notifications",
      categoryId: operationsCategory,
      order: 2,
      unread: true,
    });

    const announcements = await ctx.db.insert("channels", {
      name: "announcements",
      type: "locked",
      description: "Important announcements",
      categoryId: generalCategory,
      order: 0,
    });

    const general = await ctx.db.insert("channels", {
      name: "general",
      type: "text",
      description: "General discussion",
      categoryId: generalCategory,
      order: 1,
      unread: true,
    });

    const devTasks = await ctx.db.insert("channels", {
      name: "dev-tasks",
      type: "text",
      description: "Development task discussions",
      categoryId: developmentCategory,
      order: 1,
      unread: true,
    });

    const codeReview = await ctx.db.insert("channels", {
      name: "code-review",
      type: "text",
      description: "Code review discussions",
      categoryId: developmentCategory,
      order: 2,
    });

    const researchTeam = await ctx.db.insert("channels", {
      name: "research-team",
      type: "text",
      description: "Research swarm channel",
      categoryId: agentSwarmsCategory,
      order: 1,
      userCount: 4,
    });

    const codeGenerators = await ctx.db.insert("channels", {
      name: "code-generators",
      type: "text",
      description: "Code generation agents",
      categoryId: agentSwarmsCategory,
      order: 2,
      userCount: 3,
    });

    const generalVoice = await ctx.db.insert("channels", {
      name: "General Comms",
      type: "voice",
      description: "General voice channel",
      categoryId: voiceCategory,
      order: 0,
    });

    const warRoom = await ctx.db.insert("channels", {
      name: "War Room",
      type: "voice",
      description: "Critical operations voice channel",
      categoryId: voiceCategory,
      order: 1,
    });

    // Create initial messages in mission-control
    await ctx.db.insert("messages", {
      channelId: missionControl,
      authorName: "NOVA COMMAND",
      authorRole: "System",
      authorColor: "#5865F2",
      isAgent: true,
      content: "Session initialized. All agents are online and ready.",
    });

    await ctx.db.insert("messages", {
      channelId: missionControl,
      authorId: friday,
      authorName: "Friday",
      authorAvatar: "https://api.dicebear.com/7.x/bottts/svg?seed=friday",
      authorRole: "Developer",
      authorColor: "#00e5ff",
      isAgent: true,
      content: "I've analyzed the codebase. Found 3 areas that need optimization.",
      embeds: JSON.stringify([{
        type: "code",
        title: "Performance Analysis",
        language: "typescript",
        code: `// Hot path identified in data processing
const processData = async (items: Item[]) => {
  // Current: O(n²) - needs optimization
  return items.filter(i => items.some(j => j.id === i.ref));
};`
      }]),
    });

    await ctx.db.insert("messages", {
      channelId: missionControl,
      authorName: "Cmdr. Shepard",
      authorAvatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=shepard",
      isAgent: false,
      content: "<span class='text-accent-primary'>@Friday</span> Can you create a PR with the fix?",
    });

    await ctx.db.insert("messages", {
      channelId: missionControl,
      authorId: friday,
      authorName: "Friday",
      authorAvatar: "https://api.dicebear.com/7.x/bottts/svg?seed=friday",
      authorColor: "#00e5ff",
      isAgent: true,
      content: "Creating the pull request now...",
      embeds: JSON.stringify([{
        type: "action",
        title: "Pull Request #247",
        description: "fix: Optimize data processing with Set lookup",
      }]),
    });

    // Create tasks
    await ctx.db.insert("tasks", {
      title: "Optimize data processing pipeline",
      description: "Refactor the O(n²) loop to use Set for O(n) lookup",
      status: "in_progress",
      assigneeIds: [friday],
      tags: ["performance", "backend"],
      priority: "high",
      progress: 60,
      channelId: missionControl,
    });

    await ctx.db.insert("tasks", {
      title: "Update agent monitoring dashboard",
      description: "Add real-time metrics and charts",
      status: "backlog",
      assigneeIds: [shuri],
      tags: ["ui", "dashboard"],
      priority: "medium",
      progress: 0,
    });

    await ctx.db.insert("tasks", {
      title: "Fix voice room reconnection",
      description: "Handle WebRTC reconnection edge cases",
      status: "backlog",
      assigneeIds: [jarvis],
      tags: ["voice", "bugfix"],
      priority: "high",
      progress: 0,
    });

    await ctx.db.insert("tasks", {
      title: "Write documentation for API",
      status: "done",
      assigneeIds: [loki],
      tags: ["docs"],
      progress: 100,
    });

    console.log("Database seeded successfully!");
    return {
      success: true,
      agents: [friday, nova, shuri, jarvis, loki],
      categories: [generalCategory, operationsCategory, developmentCategory, agentSwarmsCategory, voiceCategory],
      channels: [missionControl, alertsLog, announcements, general, devTasks, codeReview, researchTeam, codeGenerators, generalVoice, warRoom],
    };
  },
});
