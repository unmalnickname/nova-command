import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  // Servers - like Discord servers, container for channels/agents
  servers: defineTable({
    name: v.string(),
    icon: v.optional(v.string()), // Lucide icon name or URL
    color: v.optional(v.string()),
    description: v.optional(v.string()),
    isActive: v.optional(v.boolean()),
    order: v.optional(v.number()),
  }),

  // Categories - channel groupings (like Discord categories)
  categories: defineTable({
    name: v.string(),
    order: v.optional(v.number()),
    isCollapsed: v.optional(v.boolean()),
  }),

  // Agents - AI agents in the system
  agents: defineTable({
    name: v.string(),
    role: v.string(),
    avatar: v.optional(v.string()),
    status: v.union(v.literal("online"), v.literal("idle"), v.literal("busy"), v.literal("offline"), v.literal("active")),
    statusText: v.optional(v.string()),
    sessionKey: v.optional(v.string()),
    currentTaskId: v.optional(v.id("tasks")),
    color: v.optional(v.string()),
    // Extended agent properties (from existing data)
    character: v.optional(v.string()),
    level: v.optional(v.string()),
    lore: v.optional(v.string()),
    systemPrompt: v.optional(v.string()),
    tenantId: v.optional(v.string()),
  }).index("by_status", ["status"]),

  // Channels - text and voice channels
  channels: defineTable({
    name: v.string(),
    type: v.union(v.literal("text"), v.literal("voice"), v.literal("locked")),
    description: v.optional(v.string()),
    // categoryId can be string (legacy) or ID reference
    categoryId: v.optional(v.union(v.string(), v.id("categories"))),
    order: v.optional(v.number()),
    // UI-specific fields
    hasAlert: v.optional(v.boolean()),
    unread: v.optional(v.boolean()),
    userCount: v.optional(v.number()),
  }).index("by_category", ["categoryId"]),

  // Messages - chat messages in channels
  messages: defineTable({
    channelId: v.id("channels"),
    authorId: v.optional(v.id("agents")),
    authorName: v.string(),
    authorAvatar: v.optional(v.string()),
    authorRole: v.optional(v.string()),
    authorColor: v.optional(v.string()),
    isAgent: v.boolean(),
    content: v.string(),
    threadId: v.optional(v.id("messages")),
    isPinned: v.optional(v.boolean()),
    // Embeds stored as JSON string
    embeds: v.optional(v.string()),
  })
    .index("by_channel", ["channelId"])
    .index("by_thread", ["threadId"]),

  // Reactions on messages
  reactions: defineTable({
    messageId: v.id("messages"),
    emoji: v.string(),
    userId: v.string(),
  })
    .index("by_message", ["messageId"])
    .index("by_message_emoji", ["messageId", "emoji"]),

  // Tasks - kanban tasks
  tasks: defineTable({
    title: v.string(),
    description: v.optional(v.string()),
    status: v.string(), // backlog, in_progress, review, done, assigned, etc.
    assigneeIds: v.optional(v.array(v.id("agents"))),
    tags: v.optional(v.array(v.string())),
    priority: v.optional(v.union(v.literal("low"), v.literal("medium"), v.literal("high"))),
    progress: v.optional(v.number()),
    channelId: v.optional(v.id("channels")),
    // Extended task properties (from existing data)
    borderColor: v.optional(v.string()),
    tenantId: v.optional(v.string()),
  })
    .index("by_status", ["status"])
    .index("by_channel", ["channelId"]),

  // Task comments
  taskComments: defineTable({
    taskId: v.id("tasks"),
    authorId: v.optional(v.id("agents")),
    authorName: v.string(),
    content: v.string(),
  }).index("by_task", ["taskId"]),

  // Activities - activity feed
  activities: defineTable({
    type: v.string(),
    agentId: v.optional(v.id("agents")),
    message: v.string(),
    targetId: v.optional(v.string()),
    targetType: v.optional(v.string()),
  }),

  // Voice rooms
  voiceRooms: defineTable({
    channelId: v.id("channels"),
    participants: v.array(v.object({
      id: v.string(),
      name: v.string(),
      avatar: v.optional(v.string()),
      isMuted: v.optional(v.boolean()),
      isDeafened: v.optional(v.boolean()),
    })),
    livekitRoom: v.optional(v.string()),
  }).index("by_channel", ["channelId"]),

  // Pinned messages
  pinnedMessages: defineTable({
    messageId: v.id("messages"),
    channelId: v.id("channels"),
    pinnedBy: v.string(),
  })
    .index("by_channel", ["channelId"])
    .index("by_message", ["messageId"]),

  // Agent streaming - real-time output from OpenClaw
  agentStreams: defineTable({
    agentId: v.id("agents"),
    sessionKey: v.string(),
    runId: v.string(),
    status: v.union(v.literal("running"), v.literal("completed"), v.literal("error")),
    prompt: v.optional(v.string()),
    progress: v.optional(v.number()),
    startedAt: v.number(),
    completedAt: v.optional(v.number()),
  })
    .index("by_agent", ["agentId"])
    .index("by_session", ["sessionKey"])
    .index("by_run", ["runId"]),

  // Stream chunks - individual output pieces
  streamChunks: defineTable({
    streamId: v.id("agentStreams"),
    type: v.union(v.literal("thinking"), v.literal("tool_call"), v.literal("output"), v.literal("error")),
    content: v.string(),
    toolName: v.optional(v.string()),
    toolArgs: v.optional(v.string()),
    order: v.number(),
  }).index("by_stream", ["streamId"]),

  // Agent heartbeats - last seen timestamps
  agentHeartbeats: defineTable({
    agentId: v.id("agents"),
    sessionKey: v.string(),
    lastSeen: v.number(),
    isHealthy: v.boolean(),
  })
    .index("by_agent", ["agentId"])
    .index("by_session", ["sessionKey"]),
});
