import { mutation } from "./_generated/server";

// Initialize mission-control channel with sample messages
export const setupMissionControl = mutation({
  args: {},
  handler: async (ctx) => {
    // Check if mission-control already exists
    const existing = await ctx.db
      .query("channels")
      .filter((q) => q.eq(q.field("name"), "mission-control"))
      .first();

    if (existing) {
      return { success: false, message: "Channel already exists", channelId: existing._id };
    }

    // Create mission-control channel
    const channelId = await ctx.db.insert("channels", {
      name: "mission-control",
      type: "text",
      description: "Primary command interface for fleet operations",
      categoryId: "operations",
      order: 1,
    });

    // Get Friday agent for messages
    const friday = await ctx.db
      .query("agents")
      .filter((q) => q.eq(q.field("name"), "Friday"))
      .first();

    // Create initial messages
    await ctx.db.insert("messages", {
      channelId,
      authorName: "NOVA COMMAND",
      authorRole: "System",
      authorColor: "#5865F2",
      isAgent: true,
      content: "Mission Control channel initialized. All systems operational.",
    });

    if (friday) {
      await ctx.db.insert("messages", {
        channelId,
        authorId: friday._id,
        authorName: "Friday",
        authorAvatar: friday.avatar || "https://api.dicebear.com/7.x/bottts/svg?seed=friday",
        authorRole: "Developer",
        authorColor: "#00e5ff",
        isAgent: true,
        content: "Systems check complete. Ready to receive commands.",
      });
    }

    await ctx.db.insert("messages", {
      channelId,
      authorName: "Cmdr. Shepard",
      authorAvatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=shepard",
      authorRole: "Commander",
      isAgent: false,
      content: "Welcome to Nova Command. Let's get to work.",
    });

    return { success: true, channelId };
  },
});

// Create additional channels
export const setupAllChannels = mutation({
  args: {},
  handler: async (ctx) => {
    const channelsToCreate = [
      { name: "general", type: "text" as const, categoryId: "general", description: "General discussion" },
      { name: "announcements", type: "locked" as const, categoryId: "general", description: "Important announcements" },
      { name: "dev-tasks", type: "text" as const, categoryId: "development", description: "Development task discussions" },
      { name: "code-review", type: "text" as const, categoryId: "development", description: "Code review requests" },
      { name: "War Room", type: "voice" as const, categoryId: "voice", description: "Critical operations voice" },
      { name: "General Comms", type: "voice" as const, categoryId: "voice", description: "General voice channel" },
    ];

    const created = [];

    for (const channel of channelsToCreate) {
      const existing = await ctx.db
        .query("channels")
        .filter((q) => q.eq(q.field("name"), channel.name))
        .first();

      if (!existing) {
        const id = await ctx.db.insert("channels", channel);
        created.push({ name: channel.name, id });
      }
    }

    return { created, count: created.length };
  },
});
