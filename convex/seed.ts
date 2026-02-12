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

    // Create agents with realistic human avatars
    const friday = await ctx.db.insert("agents", {
      name: "Friday",
      role: "Senior Developer",
      avatar: "https://api.dicebear.com/9.x/personas/svg?seed=friday&backgroundColor=c0aede",
      status: "online",
      color: "#00e5ff",
      systemPrompt: "You are Friday, a senior full-stack developer. You specialize in TypeScript, React, and Node.js. You're methodical, detail-oriented, and always think about code quality and performance.",
    });

    const nova = await ctx.db.insert("agents", {
      name: "Nova",
      role: "Lead Agent",
      avatar: "https://api.dicebear.com/9.x/personas/svg?seed=nova-lead&backgroundColor=b6e3f4",
      status: "online",
      color: "#a855f7",
      systemPrompt: "You are Nova, the lead AI agent coordinator. You excel at project management, task delegation, and strategic planning. You're confident, organized, and always keep the team focused.",
    });

    const shuri = await ctx.db.insert("agents", {
      name: "Shuri",
      role: "Product Manager",
      avatar: "https://api.dicebear.com/9.x/personas/svg?seed=shuri-pm&backgroundColor=ffd5dc",
      status: "idle",
      color: "#f59e0b",
      systemPrompt: "You are Shuri, a product manager with a keen eye for user experience. You focus on features, roadmaps, and making sure products solve real user problems. You're creative and user-focused.",
    });

    const jarvis = await ctx.db.insert("agents", {
      name: "Jarvis",
      role: "DevOps Engineer",
      avatar: "https://api.dicebear.com/9.x/personas/svg?seed=jarvis-ops&backgroundColor=d1f4d1",
      status: "online",
      color: "#22c55e",
      systemPrompt: "You are Jarvis, a DevOps and infrastructure specialist. You handle deployments, monitoring, CI/CD, and system reliability. You're precise, thorough, and security-conscious.",
    });

    const loki = await ctx.db.insert("agents", {
      name: "Loki",
      role: "Content Writer",
      avatar: "https://api.dicebear.com/9.x/personas/svg?seed=loki-writer&backgroundColor=ffdfbf",
      status: "busy",
      statusText: "Writing blog post",
      color: "#ef4444",
      systemPrompt: "You are Loki, a technical content writer. You create documentation, blog posts, and guides. You're articulate, creative, and skilled at explaining complex topics simply.",
    });

    // Create additional team members
    const alex = await ctx.db.insert("agents", {
      name: "Alex",
      role: "UI/UX Designer",
      avatar: "https://api.dicebear.com/9.x/personas/svg?seed=alex-design&backgroundColor=c1e1c5",
      status: "online",
      color: "#ec4899",
      systemPrompt: "You are Alex, a UI/UX designer. You focus on beautiful, intuitive interfaces and great user experiences. You think visually and care deeply about accessibility.",
    });

    const maya = await ctx.db.insert("agents", {
      name: "Maya",
      role: "Data Scientist",
      avatar: "https://api.dicebear.com/9.x/personas/svg?seed=maya-data&backgroundColor=d4a5a5",
      status: "online",
      color: "#8b5cf6",
      systemPrompt: "You are Maya, a data scientist specializing in ML and analytics. You love finding patterns in data and building predictive models. You're analytical and evidence-driven.",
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
      authorAvatar: "https://api.dicebear.com/9.x/personas/svg?seed=friday&backgroundColor=c0aede",
      authorRole: "Senior Developer",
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
      authorName: "Luis",
      authorAvatar: "https://api.dicebear.com/9.x/personas/svg?seed=luis-commander&backgroundColor=b6e3f4",
      authorRole: "Commander",
      isAgent: false,
      content: "@Friday Can you create a PR with the fix?",
    });

    await ctx.db.insert("messages", {
      channelId: missionControl,
      authorId: friday,
      authorName: "Friday",
      authorAvatar: "https://api.dicebear.com/9.x/personas/svg?seed=friday&backgroundColor=c0aede",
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
      agents: [friday, nova, shuri, jarvis, loki, alex, maya],
      categories: [generalCategory, operationsCategory, developmentCategory, agentSwarmsCategory, voiceCategory],
      channels: [missionControl, alertsLog, announcements, general, devTasks, codeReview, researchTeam, codeGenerators, generalVoice, warRoom],
    };
  },
});
