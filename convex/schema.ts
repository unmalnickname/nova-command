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
    // Claude-flow integration
    claudeFlowId: v.optional(v.string()), // Linked claude-flow agent ID
  }).index("by_status", ["status"])
    .index("by_claudeFlowId", ["claudeFlowId"]),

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
    // Edit/Delete support
    editedAt: v.optional(v.number()),
    isDeleted: v.optional(v.boolean()),
    // Reply support
    replyToId: v.optional(v.id("messages")),
    replyToPreview: v.optional(v.string()), // Cached preview of replied message
  })
    .index("by_channel", ["channelId"])
    .index("by_thread", ["threadId"])
    .index("by_reply", ["replyToId"]),

  // Typing indicators - who is currently typing
  typingIndicators: defineTable({
    channelId: v.optional(v.id("channels")),
    conversationId: v.optional(v.id("conversations")),
    oderId: v.optional(v.id("agents")), // For agents typing
    typerName: v.string(),
    typerAvatar: v.optional(v.string()),
    isAgent: v.boolean(),
    startedAt: v.number(),
    expiresAt: v.number(), // Auto-expire after 5 seconds
  })
    .index("by_channel", ["channelId"])
    .index("by_conversation", ["conversationId"]),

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

  // Agent streaming - real-time output from OpenClaw or Claude-flow
  agentStreams: defineTable({
    agentId: v.id("agents"),
    sessionKey: v.string(),
    runId: v.string(),
    status: v.union(v.literal("running"), v.literal("completed"), v.literal("error")),
    prompt: v.optional(v.string()),
    progress: v.optional(v.number()),
    startedAt: v.number(),
    completedAt: v.optional(v.number()),
    // Claude-flow integration
    claudeFlowRunId: v.optional(v.string()), // Claude-flow specific run ID
    source: v.optional(v.union(v.literal("manual"), v.literal("claude-flow"))), // Stream source
  })
    .index("by_agent", ["agentId"])
    .index("by_session", ["sessionKey"])
    .index("by_run", ["runId"])
    .index("by_claudeFlowRun", ["claudeFlowRunId"]),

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

  // Documents - knowledge base files for Memory Base
  documents: defineTable({
    title: v.string(),
    content: v.string(),
    path: v.string(), // e.g., "/docs/getting-started.md"
    parentId: v.optional(v.id("documents")),
    isFolder: v.boolean(),
    updatedAt: v.number(),
    updatedBy: v.optional(v.string()),
  })
    .index("by_path", ["path"])
    .index("by_parent", ["parentId"]),

  // Standups - AI-generated daily standup summaries
  standups: defineTable({
    date: v.string(), // YYYY-MM-DD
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
    generatedAt: v.number(),
  }).index("by_date", ["date"]),

  // Direct Message Conversations - like Discord DMs
  conversations: defineTable({
    recipientId: v.id("agents"), // The agent this DM is with
    recipientName: v.string(),
    recipientAvatar: v.optional(v.string()),
    lastMessageAt: v.number(),
    lastMessagePreview: v.optional(v.string()),
    unreadCount: v.optional(v.number()),
  })
    .index("by_recipient", ["recipientId"])
    .index("by_last_message", ["lastMessageAt"]),

  // Direct Messages - messages in DM conversations
  directMessages: defineTable({
    conversationId: v.id("conversations"),
    agentId: v.optional(v.id("agents")), // null if from user
    senderName: v.string(),
    senderAvatar: v.optional(v.string()),
    isFromAgent: v.boolean(),
    content: v.string(),
  }).index("by_conversation", ["conversationId"]),

  // Channel read status - tracks last read message per user per channel
  channelReadStatus: defineTable({
    channelId: v.id("channels"),
    userName: v.string(), // Could be a user ID if we have auth
    lastReadMessageId: v.optional(v.id("messages")),
    lastReadAt: v.number(),
  })
    .index("by_channel", ["channelId"])
    .index("by_user_channel", ["userName", "channelId"]),

  // Muted channels - per user
  mutedChannels: defineTable({
    channelId: v.id("channels"),
    userName: v.string(),
    mutedAt: v.number(),
  })
    .index("by_user", ["userName"])
    .index("by_user_channel", ["userName", "channelId"]),

  // File attachments in messages
  fileAttachments: defineTable({
    messageId: v.optional(v.id("messages")),
    dmId: v.optional(v.id("directMessages")),
    storageId: v.string(), // Convex storage ID
    fileName: v.string(),
    fileType: v.string(), // MIME type
    fileSize: v.number(), // bytes
    url: v.optional(v.string()), // Generated URL
  })
    .index("by_message", ["messageId"])
    .index("by_dm", ["dmId"]),

  // Polls - channel polls for voting
  polls: defineTable({
    channelId: v.id("channels"),
    creatorName: v.string(),
    question: v.string(),
    options: v.array(v.object({
      id: v.string(),
      text: v.string(),
    })),
    multipleChoice: v.optional(v.boolean()),
    anonymous: v.optional(v.boolean()),
    endsAt: v.optional(v.number()),
    isClosed: v.optional(v.boolean()),
  }).index("by_channel", ["channelId"]),

  // Poll votes - individual votes on polls
  pollVotes: defineTable({
    pollId: v.id("polls"),
    optionId: v.string(),
    voterName: v.string(),
  })
    .index("by_poll", ["pollId"])
    .index("by_voter", ["pollId", "voterName"]),

  // User settings/preferences
  userSettings: defineTable({
    userName: v.string(),
    statusText: v.optional(v.string()), // Custom status like "Working on X"
    theme: v.optional(v.string()),
    notifications: v.optional(v.boolean()),
    // Notification preferences
    notifyAllMessages: v.optional(v.boolean()),
    notifyMentions: v.optional(v.boolean()),
    notifyDMs: v.optional(v.boolean()),
    soundEnabled: v.optional(v.boolean()),
    desktopNotifications: v.optional(v.boolean()),
  }).index("by_user", ["userName"]),

  // Message bookmarks - personal bookmarks for messages
  bookmarks: defineTable({
    messageId: v.id("messages"),
    userName: v.string(),
    note: v.optional(v.string()),
    createdAt: v.number(),
  })
    .index("by_user", ["userName"])
    .index("by_message", ["messageId"]),

  // User presence - tracks online status and last seen
  userPresence: defineTable({
    agentId: v.optional(v.id("agents")),
    userName: v.optional(v.string()),
    lastSeen: v.number(),
    isOnline: v.boolean(),
    currentChannel: v.optional(v.id("channels")),
  })
    .index("by_user", ["userName"])
    .index("by_agent", ["agentId"]),

  // Custom emoji - user-uploaded emoji
  customEmoji: defineTable({
    name: v.string(), // :emoji_name:
    imageUrl: v.string(), // Convex storage URL
    storageId: v.string(),
    uploadedBy: v.string(),
    category: v.optional(v.string()),
    animated: v.optional(v.boolean()),
  }).index("by_name", ["name"]),

  // Roles - permission-based roles like Discord
  roles: defineTable({
    name: v.string(),
    color: v.string(),
    permissions: v.array(v.string()), // ["MANAGE_CHANNELS", "KICK_MEMBERS", etc.]
    position: v.number(), // Higher = more power
    isDefault: v.optional(v.boolean()),
    mentionable: v.optional(v.boolean()),
  }).index("by_position", ["position"]),

  // User role assignments
  userRoles: defineTable({
    userName: v.string(),
    agentId: v.optional(v.id("agents")),
    roleId: v.id("roles"),
  })
    .index("by_user", ["userName"])
    .index("by_agent", ["agentId"])
    .index("by_role", ["roleId"]),

  // Moderation actions - warnings, mutes, kicks, bans, timeouts
  moderationActions: defineTable({
    targetUserName: v.string(),
    targetAgentId: v.optional(v.id("agents")),
    moderatorName: v.string(),
    action: v.union(
      v.literal("warn"),
      v.literal("mute"),
      v.literal("kick"),
      v.literal("ban"),
      v.literal("timeout")
    ),
    reason: v.optional(v.string()),
    duration: v.optional(v.number()), // For timeout/mute in seconds
    expiresAt: v.optional(v.number()),
    channelId: v.optional(v.id("channels")),
  })
    .index("by_target", ["targetUserName"])
    .index("by_action", ["action"]),
});
