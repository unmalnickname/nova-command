import { v } from "convex/values";
import { query, mutation, action } from "./_generated/server";
import { api } from "./_generated/api";

// Get messages for a channel
export const listByChannel = query({
  args: { channelId: v.id("channels") },
  handler: async (ctx, args) => {
    const messages = await ctx.db
      .query("messages")
      .withIndex("by_channel", (q) => q.eq("channelId", args.channelId))
      .order("asc")
      .collect();

    // Get reactions for each message
    const messagesWithReactions = await Promise.all(
      messages.map(async (message) => {
        const reactions = await ctx.db
          .query("reactions")
          .withIndex("by_message", (q) => q.eq("messageId", message._id))
          .collect();

        // Group reactions by emoji
        const reactionCounts = reactions.reduce((acc, r) => {
          if (!acc[r.emoji]) {
            acc[r.emoji] = { emoji: r.emoji, count: 0, users: [] };
          }
          acc[r.emoji].count++;
          acc[r.emoji].users.push(r.userId);
          return acc;
        }, {} as Record<string, { emoji: string; count: number; users: string[] }>);

        return {
          ...message,
          reactions: Object.values(reactionCounts),
          embeds: message.embeds ? JSON.parse(message.embeds) : undefined,
        };
      })
    );

    return messagesWithReactions;
  },
});

// Get thread replies
export const listThreadReplies = query({
  args: { threadId: v.id("messages") },
  handler: async (ctx, args) => {
    const replies = await ctx.db
      .query("messages")
      .withIndex("by_thread", (q) => q.eq("threadId", args.threadId))
      .order("asc")
      .collect();

    return replies;
  },
});

// Send a message
export const send = mutation({
  args: {
    channelId: v.id("channels"),
    authorId: v.optional(v.id("agents")),
    authorName: v.string(),
    authorAvatar: v.optional(v.string()),
    authorRole: v.optional(v.string()),
    authorColor: v.optional(v.string()),
    isAgent: v.boolean(),
    content: v.string(),
    threadId: v.optional(v.id("messages")),
    embeds: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const messageId = await ctx.db.insert("messages", {
      channelId: args.channelId,
      authorId: args.authorId,
      authorName: args.authorName,
      authorAvatar: args.authorAvatar,
      authorRole: args.authorRole,
      authorColor: args.authorColor,
      isAgent: args.isAgent,
      content: args.content,
      threadId: args.threadId,
      embeds: args.embeds,
    });

    return messageId;
  },
});

// Add a reaction
export const addReaction = mutation({
  args: {
    messageId: v.id("messages"),
    emoji: v.string(),
    userId: v.string(),
  },
  handler: async (ctx, args) => {
    // Check if reaction already exists
    const existing = await ctx.db
      .query("reactions")
      .withIndex("by_message", (q) => q.eq("messageId", args.messageId))
      .filter((q) =>
        q.and(
          q.eq(q.field("emoji"), args.emoji),
          q.eq(q.field("userId"), args.userId)
        )
      )
      .first();

    if (existing) {
      // Remove reaction (toggle off)
      await ctx.db.delete(existing._id);
      return null;
    }

    // Add reaction
    return await ctx.db.insert("reactions", {
      messageId: args.messageId,
      emoji: args.emoji,
      userId: args.userId,
    });
  },
});

// Pin a message
export const pin = mutation({
  args: {
    messageId: v.id("messages"),
    pinnedBy: v.string(),
  },
  handler: async (ctx, args) => {
    const message = await ctx.db.get(args.messageId);
    if (!message) throw new Error("Message not found");

    // Check if already pinned
    const existing = await ctx.db
      .query("pinnedMessages")
      .withIndex("by_message", (q) => q.eq("messageId", args.messageId))
      .first();

    if (existing) {
      // Unpin
      await ctx.db.delete(existing._id);
      await ctx.db.patch(args.messageId, { isPinned: false });
      return null;
    }

    // Pin
    await ctx.db.patch(args.messageId, { isPinned: true });
    return await ctx.db.insert("pinnedMessages", {
      messageId: args.messageId,
      channelId: message.channelId,
      pinnedBy: args.pinnedBy,
    });
  },
});

// Get pinned messages for a channel
export const getPinned = query({
  args: { channelId: v.id("channels") },
  handler: async (ctx, args) => {
    const pinned = await ctx.db
      .query("pinnedMessages")
      .withIndex("by_channel", (q) => q.eq("channelId", args.channelId))
      .collect();

    const messages = await Promise.all(
      pinned.map(async (p) => {
        const message = await ctx.db.get(p.messageId);
        return message ? { ...message, pinnedBy: p.pinnedBy } : null;
      })
    );

    return messages.filter(Boolean);
  },
});

// Send a message and trigger agent responses if mentioned
export const sendAndTriggerAgents = action({
  args: {
    channelId: v.id("channels"),
    authorName: v.string(),
    content: v.string(),
  },
  handler: async (ctx, args): Promise<{ messageId: string; agentResponses: string[] }> => {
    // Send the user's message first
    const messageId = await ctx.runMutation(api.messages.send, {
      channelId: args.channelId,
      authorName: args.authorName,
      isAgent: false,
      content: args.content,
    });

    // Check for @mentions in the message
    const mentionRegex = /@(\w+)/g;
    const mentions = args.content.match(mentionRegex) || [];
    const agentResponses: string[] = [];

    if (mentions.length > 0) {
      // Get all agents to find mentioned ones
      const agents = await ctx.runQuery(api.agents.list, {});

      // Get recent messages for context
      const recentMessages = await ctx.runQuery(api.messages.listByChannel, {
        channelId: args.channelId,
      });

      const recentContext = recentMessages.slice(-10).map(m => ({
        authorName: m.authorName,
        content: m.content,
        isAgent: m.isAgent,
      }));

      for (const mention of mentions) {
        const agentName = mention.substring(1).toLowerCase(); // Remove @ and lowercase

        // Find agent by name (case-insensitive)
        const agent = agents.find(a =>
          a.name.toLowerCase() === agentName ||
          a.name.toLowerCase().includes(agentName)
        );

        if (agent) {
          // Trigger agent response
          const result = await ctx.runAction(api.worker.generateChatResponse, {
            agentId: agent._id,
            channelId: args.channelId,
            userMessage: args.content,
            userName: args.authorName,
            recentMessages: recentContext,
          });

          if (result.success && result.response) {
            agentResponses.push(`${agent.name}: ${result.response}`);
          }
        }
      }
    }

    return { messageId, agentResponses };
  },
});

// Quick chat with any agent (no @mention needed)
export const chatWithAgent = action({
  args: {
    agentId: v.id("agents"),
    channelId: v.id("channels"),
    userName: v.string(),
    message: v.string(),
  },
  handler: async (ctx, args): Promise<{ success: boolean; response?: string; error?: string }> => {
    // Send user message first
    await ctx.runMutation(api.messages.send, {
      channelId: args.channelId,
      authorName: args.userName,
      isAgent: false,
      content: args.message,
    });

    // Get recent messages for context
    const recentMessages = await ctx.runQuery(api.messages.listByChannel, {
      channelId: args.channelId,
    });

    const recentContext = recentMessages.slice(-10).map(m => ({
      authorName: m.authorName,
      content: m.content,
      isAgent: m.isAgent,
    }));

    // Generate agent response
    return await ctx.runAction(api.worker.generateChatResponse, {
      agentId: args.agentId,
      channelId: args.channelId,
      userMessage: args.message,
      userName: args.userName,
      recentMessages: recentContext,
    });
  },
});

// ============================================
// EDIT / DELETE / REPLY
// ============================================

// Edit a message
export const edit = mutation({
  args: {
    messageId: v.id("messages"),
    content: v.string(),
    editorName: v.string(), // To verify ownership
  },
  handler: async (ctx, args) => {
    const message = await ctx.db.get(args.messageId);
    if (!message) throw new Error("Message not found");

    // Only allow editing your own messages (non-agent messages)
    if (message.isAgent) {
      throw new Error("Cannot edit agent messages");
    }
    if (message.authorName !== args.editorName) {
      throw new Error("Cannot edit another user's message");
    }

    await ctx.db.patch(args.messageId, {
      content: args.content,
      editedAt: Date.now(),
    });

    return args.messageId;
  },
});

// Delete a message (soft delete)
export const remove = mutation({
  args: {
    messageId: v.id("messages"),
    deleterName: v.string(), // To verify ownership
  },
  handler: async (ctx, args) => {
    const message = await ctx.db.get(args.messageId);
    if (!message) throw new Error("Message not found");

    // Only allow deleting your own messages
    if (message.isAgent) {
      throw new Error("Cannot delete agent messages");
    }
    if (message.authorName !== args.deleterName) {
      throw new Error("Cannot delete another user's message");
    }

    // Soft delete - keep the record but mark as deleted
    await ctx.db.patch(args.messageId, {
      isDeleted: true,
      content: "[Message deleted]",
    });

    return args.messageId;
  },
});

// Send a message with reply
export const sendWithReply = mutation({
  args: {
    channelId: v.id("channels"),
    authorName: v.string(),
    authorAvatar: v.optional(v.string()),
    content: v.string(),
    replyToId: v.id("messages"),
  },
  handler: async (ctx, args) => {
    // Get the message being replied to
    const replyTo = await ctx.db.get(args.replyToId);
    if (!replyTo) throw new Error("Original message not found");

    // Create preview of replied message
    const replyToPreview = `${replyTo.authorName}: ${replyTo.content.substring(0, 50)}${replyTo.content.length > 50 ? '...' : ''}`;

    const messageId = await ctx.db.insert("messages", {
      channelId: args.channelId,
      authorName: args.authorName,
      authorAvatar: args.authorAvatar,
      isAgent: false,
      content: args.content,
      replyToId: args.replyToId,
      replyToPreview,
    });

    return messageId;
  },
});

// Get a single message (for reply preview)
export const get = query({
  args: { messageId: v.id("messages") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.messageId);
  },
});

// ============================================
// TYPING INDICATORS
// ============================================

// Set typing indicator
export const setTyping = mutation({
  args: {
    channelId: v.optional(v.id("channels")),
    conversationId: v.optional(v.id("conversations")),
    typerName: v.string(),
    typerAvatar: v.optional(v.string()),
    isAgent: v.boolean(),
    agentId: v.optional(v.id("agents")),
  },
  handler: async (ctx, args) => {
    const now = Date.now();
    const expiresAt = now + 5000; // Expire in 5 seconds

    // Remove any existing typing indicator for this user in this channel/conversation
    if (args.channelId) {
      const existing = await ctx.db
        .query("typingIndicators")
        .withIndex("by_channel", (q) => q.eq("channelId", args.channelId))
        .filter((q) => q.eq(q.field("typerName"), args.typerName))
        .collect();
      for (const e of existing) {
        await ctx.db.delete(e._id);
      }
    }
    if (args.conversationId) {
      const existing = await ctx.db
        .query("typingIndicators")
        .withIndex("by_conversation", (q) => q.eq("conversationId", args.conversationId))
        .filter((q) => q.eq(q.field("typerName"), args.typerName))
        .collect();
      for (const e of existing) {
        await ctx.db.delete(e._id);
      }
    }

    // Create new typing indicator
    return await ctx.db.insert("typingIndicators", {
      channelId: args.channelId,
      conversationId: args.conversationId,
      typerName: args.typerName,
      typerAvatar: args.typerAvatar,
      isAgent: args.isAgent,
      startedAt: now,
      expiresAt,
    });
  },
});

// Clear typing indicator
export const clearTyping = mutation({
  args: {
    channelId: v.optional(v.id("channels")),
    conversationId: v.optional(v.id("conversations")),
    typerName: v.string(),
  },
  handler: async (ctx, args) => {
    if (args.channelId) {
      const existing = await ctx.db
        .query("typingIndicators")
        .withIndex("by_channel", (q) => q.eq("channelId", args.channelId))
        .filter((q) => q.eq(q.field("typerName"), args.typerName))
        .collect();
      for (const e of existing) {
        await ctx.db.delete(e._id);
      }
    }
    if (args.conversationId) {
      const existing = await ctx.db
        .query("typingIndicators")
        .withIndex("by_conversation", (q) => q.eq("conversationId", args.conversationId))
        .filter((q) => q.eq(q.field("typerName"), args.typerName))
        .collect();
      for (const e of existing) {
        await ctx.db.delete(e._id);
      }
    }
  },
});

// Get typing indicators for a channel
export const getTyping = query({
  args: {
    channelId: v.optional(v.id("channels")),
    conversationId: v.optional(v.id("conversations")),
  },
  handler: async (ctx, args) => {
    const now = Date.now();

    if (args.channelId) {
      const indicators = await ctx.db
        .query("typingIndicators")
        .withIndex("by_channel", (q) => q.eq("channelId", args.channelId))
        .filter((q) => q.gt(q.field("expiresAt"), now))
        .collect();
      return indicators;
    }

    if (args.conversationId) {
      const indicators = await ctx.db
        .query("typingIndicators")
        .withIndex("by_conversation", (q) => q.eq("conversationId", args.conversationId))
        .filter((q) => q.gt(q.field("expiresAt"), now))
        .collect();
      return indicators;
    }

    return [];
  },
});

// ============================================
// MESSAGE SEARCH
// ============================================

// URL detection regex (matches most URLs)
const URL_REGEX = /https?:\/\/[^\s<>"{}|\\^`[\]]+/i;

// Image URL detection (common image formats)
const IMAGE_REGEX = /https?:\/\/[^\s<>"{}|\\^`[\]]+\.(png|jpg|jpeg|gif|webp|svg|bmp)/i;

// Search messages with advanced Discord-style filters
export const search = query({
  args: {
    channelId: v.optional(v.id("channels")),
    query: v.string(),
    limit: v.optional(v.number()),
    // Advanced filters
    filters: v.optional(v.object({
      from: v.optional(v.string()),         // Author username
      hasLink: v.optional(v.boolean()),     // Contains URL
      hasImage: v.optional(v.boolean()),    // Contains image URL
      hasFile: v.optional(v.boolean()),     // Has file attachment
      before: v.optional(v.number()),       // Before timestamp
      after: v.optional(v.number()),        // After timestamp
      inChannel: v.optional(v.string()),    // Channel name filter
    })),
  },
  handler: async (ctx, args) => {
    const searchText = args.query.toLowerCase();
    const limit = args.limit || 50;
    const filters = args.filters || {};

    // Get all channels for name lookup
    const allChannels = await ctx.db.query("channels").collect();
    const channelsByName = new Map(allChannels.map(c => [c.name.toLowerCase(), c]));
    const channelsById = new Map(allChannels.map(c => [c._id, c]));

    // Determine which channel(s) to search
    let targetChannelId = args.channelId;

    // If in:channel filter is specified, find that channel
    if (filters.inChannel) {
      const channelName = filters.inChannel.toLowerCase().replace(/^#/, '');
      const matchedChannel = channelsByName.get(channelName);
      if (matchedChannel) {
        targetChannelId = matchedChannel._id;
      }
    }

    // Get messages (filter by channel if specified)
    let messages;
    if (targetChannelId !== undefined) {
      messages = await ctx.db
        .query("messages")
        .withIndex("by_channel", (q) => q.eq("channelId", targetChannelId!))
        .order("desc")
        .collect();
    } else {
      messages = await ctx.db
        .query("messages")
        .order("desc")
        .collect();
    }

    // Get file attachments for has:file filter
    let attachmentsByMessage: Map<string, boolean> = new Map();
    if (filters.hasFile) {
      const attachments = await ctx.db.query("fileAttachments").collect();
      for (const att of attachments) {
        if (att.messageId) {
          attachmentsByMessage.set(att.messageId, true);
        }
      }
    }

    // Apply all filters
    const filtered = messages.filter((m) => {
      // Skip deleted messages
      if (m.isDeleted) return false;

      // Text search (if provided)
      if (searchText.length > 0) {
        const contentMatch = m.content.toLowerCase().includes(searchText);
        const authorMatch = m.authorName.toLowerCase().includes(searchText);
        if (!contentMatch && !authorMatch) return false;
      }

      // from:username filter
      if (filters.from) {
        const fromLower = filters.from.toLowerCase();
        const authorLower = m.authorName.toLowerCase();
        // Match if author name contains or equals the filter
        if (!authorLower.includes(fromLower) && authorLower !== fromLower) {
          return false;
        }
      }

      // has:link filter
      if (filters.hasLink) {
        if (!URL_REGEX.test(m.content)) {
          return false;
        }
      }

      // has:image filter
      if (filters.hasImage) {
        // Check for image URLs in content
        const hasImageUrl = IMAGE_REGEX.test(m.content);
        // Also check embeds for images
        let hasEmbedImage = false;
        if (m.embeds) {
          try {
            const embeds = JSON.parse(m.embeds);
            hasEmbedImage = Array.isArray(embeds) && embeds.some((e: { type?: string }) => e.type === 'image');
          } catch {
            // Ignore parse errors
          }
        }
        if (!hasImageUrl && !hasEmbedImage) {
          return false;
        }
      }

      // has:file filter
      if (filters.hasFile) {
        if (!attachmentsByMessage.has(m._id)) {
          return false;
        }
      }

      // before:date filter
      if (filters.before !== undefined) {
        if (m._creationTime >= filters.before) {
          return false;
        }
      }

      // after:date filter
      if (filters.after !== undefined) {
        if (m._creationTime < filters.after) {
          return false;
        }
      }

      return true;
    }).slice(0, limit);

    // Get channel info for each message
    const results = await Promise.all(
      filtered.map(async (m) => {
        const channel = channelsById.get(m.channelId);

        // Get attachment info if message has files
        let attachments: { fileName: string; fileType: string }[] = [];
        if (filters.hasFile || true) { // Always include attachment info
          const msgAttachments = await ctx.db
            .query("fileAttachments")
            .withIndex("by_message", (q) => q.eq("messageId", m._id))
            .collect();
          attachments = msgAttachments.map(a => ({
            fileName: a.fileName,
            fileType: a.fileType,
          }));
        }

        return {
          ...m,
          channelName: channel?.name || "Unknown",
          attachments,
          hasLink: URL_REGEX.test(m.content),
          hasImage: IMAGE_REGEX.test(m.content),
        };
      })
    );

    return results;
  },
});

// Simple search (backward compatible, no filters)
export const searchSimple = query({
  args: {
    channelId: v.optional(v.id("channels")),
    query: v.string(),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const searchQuery = args.query.toLowerCase();
    const limit = args.limit || 50;

    // Get messages (filter by channel if specified)
    let messages;
    if (args.channelId !== undefined) {
      messages = await ctx.db
        .query("messages")
        .withIndex("by_channel", (q) => q.eq("channelId", args.channelId!))
        .order("desc")
        .collect();
    } else {
      messages = await ctx.db
        .query("messages")
        .order("desc")
        .collect();
    }

    // Filter by search query (content or author)
    const filtered = messages.filter((m) =>
      !m.isDeleted &&
      (m.content.toLowerCase().includes(searchQuery) ||
       m.authorName.toLowerCase().includes(searchQuery))
    ).slice(0, limit);

    // Get channel info for each message
    const results = await Promise.all(
      filtered.map(async (m) => {
        const channel = await ctx.db.get(m.channelId);
        return {
          ...m,
          channelName: channel?.name || "Unknown",
        };
      })
    );

    return results;
  },
});

// ============================================
// PAGINATION / INFINITE SCROLL
// ============================================

// Get messages with pagination (cursor-based)
export const listPaginated = query({
  args: {
    channelId: v.id("channels"),
    cursor: v.optional(v.string()), // Last message _id as cursor
    limit: v.optional(v.number()),
    direction: v.optional(v.union(v.literal("older"), v.literal("newer"))),
  },
  handler: async (ctx, args) => {
    const limit = args.limit || 50;
    const direction = args.direction || "older";

    // Get messages - always fetch descending, then reverse if needed
    const allMessages = await ctx.db
      .query("messages")
      .withIndex("by_channel", (q) => q.eq("channelId", args.channelId))
      .order(direction === "older" ? "desc" : "asc")
      .collect();

    // Find cursor position if provided
    let startIndex = 0;
    if (args.cursor) {
      const cursorIndex = allMessages.findIndex((m) => m._id === args.cursor);
      if (cursorIndex !== -1) {
        startIndex = cursorIndex + 1;
      }
    }

    // Get page of messages
    const pageMessages = allMessages.slice(startIndex, startIndex + limit);
    const hasMore = startIndex + limit < allMessages.length;

    // Get reactions for each message
    const messagesWithReactions = await Promise.all(
      pageMessages.map(async (message) => {
        const reactions = await ctx.db
          .query("reactions")
          .withIndex("by_message", (q) => q.eq("messageId", message._id))
          .collect();

        const reactionCounts = reactions.reduce((acc, r) => {
          if (!acc[r.emoji]) {
            acc[r.emoji] = { emoji: r.emoji, count: 0, users: [] };
          }
          acc[r.emoji].count++;
          acc[r.emoji].users.push(r.userId);
          return acc;
        }, {} as Record<string, { emoji: string; count: number; users: string[] }>);

        return {
          ...message,
          reactions: Object.values(reactionCounts),
          embeds: message.embeds ? JSON.parse(message.embeds) : undefined,
        };
      })
    );

    // Reverse if we fetched in desc order to show chronologically
    const result = direction === "older" ? messagesWithReactions.reverse() : messagesWithReactions;

    return {
      messages: result,
      nextCursor: hasMore ? pageMessages[pageMessages.length - 1]?._id : null,
      hasMore,
    };
  },
});

// ============================================
// FILE ATTACHMENTS
// ============================================

// Generate upload URL for file
export const generateUploadUrl = mutation({
  handler: async (ctx) => {
    return await ctx.storage.generateUploadUrl();
  },
});

// Record file attachment after upload
export const recordAttachment = mutation({
  args: {
    messageId: v.optional(v.id("messages")),
    dmId: v.optional(v.id("directMessages")),
    storageId: v.string(),
    fileName: v.string(),
    fileType: v.string(),
    fileSize: v.number(),
  },
  handler: async (ctx, args) => {
    // Get the URL for the stored file
    const url = await ctx.storage.getUrl(args.storageId);

    return await ctx.db.insert("fileAttachments", {
      messageId: args.messageId,
      dmId: args.dmId,
      storageId: args.storageId,
      fileName: args.fileName,
      fileType: args.fileType,
      fileSize: args.fileSize,
      url: url || undefined,
    });
  },
});

// Get attachments for a message
export const getAttachments = query({
  args: { messageId: v.id("messages") },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("fileAttachments")
      .withIndex("by_message", (q) => q.eq("messageId", args.messageId))
      .collect();
  },
});

// Send message with attachment
export const sendWithAttachment = mutation({
  args: {
    channelId: v.id("channels"),
    authorName: v.string(),
    authorAvatar: v.optional(v.string()),
    content: v.string(),
    storageId: v.string(),
    fileName: v.string(),
    fileType: v.string(),
    fileSize: v.number(),
  },
  handler: async (ctx, args) => {
    // Create the message first
    const messageId = await ctx.db.insert("messages", {
      channelId: args.channelId,
      authorName: args.authorName,
      authorAvatar: args.authorAvatar,
      isAgent: false,
      content: args.content,
    });

    // Get the URL for the stored file
    const url = await ctx.storage.getUrl(args.storageId);

    // Record the attachment
    await ctx.db.insert("fileAttachments", {
      messageId,
      storageId: args.storageId,
      fileName: args.fileName,
      fileType: args.fileType,
      fileSize: args.fileSize,
      url: url || undefined,
    });

    return messageId;
  },
});
