import { v } from "convex/values";
import { query, mutation, action } from "./_generated/server";
import { api } from "./_generated/api";

// Get or create a conversation with an agent
export const getOrCreateConversation = mutation({
  args: {
    agentId: v.id("agents"),
  },
  handler: async (ctx, args) => {
    // Check if conversation already exists
    const existing = await ctx.db
      .query("conversations")
      .withIndex("by_recipient", (q) => q.eq("recipientId", args.agentId))
      .first();

    if (existing) {
      return existing._id;
    }

    // Get agent details
    const agent = await ctx.db.get(args.agentId);
    if (!agent) {
      throw new Error("Agent not found");
    }

    // Create new conversation
    const conversationId = await ctx.db.insert("conversations", {
      recipientId: args.agentId,
      recipientName: agent.name,
      recipientAvatar: agent.avatar,
      lastMessageAt: Date.now(),
      unreadCount: 0,
    });

    return conversationId;
  },
});

// List all DM conversations
export const listConversations = query({
  args: {},
  handler: async (ctx) => {
    const conversations = await ctx.db
      .query("conversations")
      .withIndex("by_last_message")
      .order("desc")
      .collect();

    // Enrich with latest agent status
    const enriched = await Promise.all(
      conversations.map(async (conv) => {
        const agent = await ctx.db.get(conv.recipientId);
        return {
          ...conv,
          recipientStatus: agent?.status || "offline",
          recipientColor: agent?.color,
        };
      })
    );

    return enriched;
  },
});

// Get a single conversation
export const getConversation = query({
  args: {
    conversationId: v.id("conversations"),
  },
  handler: async (ctx, args) => {
    const conversation = await ctx.db.get(args.conversationId);
    if (!conversation) return null;

    const agent = await ctx.db.get(conversation.recipientId);
    return {
      ...conversation,
      recipientStatus: agent?.status || "offline",
      recipientColor: agent?.color,
      recipientRole: agent?.role,
    };
  },
});

// Get messages in a conversation
export const getMessages = query({
  args: {
    conversationId: v.id("conversations"),
  },
  handler: async (ctx, args) => {
    const messages = await ctx.db
      .query("directMessages")
      .withIndex("by_conversation", (q) => q.eq("conversationId", args.conversationId))
      .collect();

    return messages;
  },
});

// Send a direct message (user to agent)
export const sendMessage = mutation({
  args: {
    conversationId: v.id("conversations"),
    content: v.string(),
    senderName: v.string(),
    senderAvatar: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    // Insert the message
    const messageId = await ctx.db.insert("directMessages", {
      conversationId: args.conversationId,
      agentId: undefined,
      senderName: args.senderName,
      senderAvatar: args.senderAvatar,
      isFromAgent: false,
      content: args.content,
    });

    // Update conversation
    await ctx.db.patch(args.conversationId, {
      lastMessageAt: Date.now(),
      lastMessagePreview: args.content.substring(0, 100),
    });

    return messageId;
  },
});

// Send agent response in DM
export const sendAgentResponse = mutation({
  args: {
    conversationId: v.id("conversations"),
    agentId: v.id("agents"),
    content: v.string(),
  },
  handler: async (ctx, args) => {
    const agent = await ctx.db.get(args.agentId);
    if (!agent) {
      throw new Error("Agent not found");
    }

    const messageId = await ctx.db.insert("directMessages", {
      conversationId: args.conversationId,
      agentId: args.agentId,
      senderName: agent.name,
      senderAvatar: agent.avatar,
      isFromAgent: true,
      content: args.content,
    });

    // Update conversation
    await ctx.db.patch(args.conversationId, {
      lastMessageAt: Date.now(),
      lastMessagePreview: args.content.substring(0, 100),
    });

    return messageId;
  },
});

// Mark conversation as read
export const markAsRead = mutation({
  args: {
    conversationId: v.id("conversations"),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.conversationId, {
      unreadCount: 0,
    });
  },
});

// Send DM and trigger agent response
export const sendAndGetResponse = action({
  args: {
    conversationId: v.id("conversations"),
    content: v.string(),
    senderName: v.string(),
  },
  handler: async (ctx, args): Promise<{ success: boolean; messageId?: string }> => {
    // Get conversation to find the agent
    const conversation = await ctx.runQuery(api.dm.getConversation, {
      conversationId: args.conversationId,
    }) as { recipientId: string } | null;

    if (!conversation) {
      throw new Error("Conversation not found");
    }

    // Send user message
    await ctx.runMutation(api.dm.sendMessage, {
      conversationId: args.conversationId,
      content: args.content,
      senderName: args.senderName,
    });

    // Get agent details for system prompt
    const agents = await ctx.runQuery(api.agents.list, {});
    const agent = (agents as Array<{ _id: string }>).find((a) => a._id === conversation.recipientId);

    if (!agent) {
      throw new Error("Agent not found");
    }

    // Generate agent response using OpenRouter
    const response = await ctx.runAction(api.worker.generateChatResponse, {
      agentId: conversation.recipientId,
      userMessage: args.content,
      channelContext: `Direct message conversation with ${args.senderName}`,
    }) as { success: boolean; messageId?: string };

    return response;
  },
});
