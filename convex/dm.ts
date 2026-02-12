import { v } from "convex/values";
import { query, mutation, action } from "./_generated/server";
import { api } from "./_generated/api";
import type { Id } from "./_generated/dataModel";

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
  handler: async (ctx, args): Promise<{ success: boolean; messageId?: string; error?: string }> => {
    // Get conversation to find the agent
    const conversation = await ctx.runQuery(api.dm.getConversation, {
      conversationId: args.conversationId,
    }) as { recipientId: Id<"agents"> } | null;

    if (!conversation) {
      throw new Error("Conversation not found");
    }

    // Send user message
    await ctx.runMutation(api.dm.sendMessage, {
      conversationId: args.conversationId,
      content: args.content,
      senderName: args.senderName,
    });

    // Generate agent response using DM-specific action
    const response = await ctx.runAction(api.dm.generateDMResponse, {
      conversationId: args.conversationId,
      agentId: conversation.recipientId,
      userMessage: args.content,
      senderName: args.senderName,
    }) as { success: boolean; messageId?: string; error?: string };

    return response;
  },
});

// Generate DM response from agent using OpenRouter
export const generateDMResponse = action({
  args: {
    conversationId: v.id("conversations"),
    agentId: v.id("agents"),
    userMessage: v.string(),
    senderName: v.string(),
  },
  handler: async (ctx, args): Promise<{ success: boolean; messageId?: string; error?: string }> => {
    // Get agent info
    const agent = await ctx.runQuery(api.agents.get, { id: args.agentId }) as {
      _id: Id<"agents">;
      name: string;
      role: string;
      systemPrompt?: string;
    } | null;

    if (!agent) {
      return { success: false, error: "Agent not found" };
    }

    // Get OpenRouter API key
    const apiKey = process.env.OPENROUTER_API_KEY;
    if (!apiKey) {
      return { success: false, error: "OPENROUTER_API_KEY not configured" };
    }

    // Get recent DM messages for context
    const recentMessages = await ctx.runQuery(api.dm.getMessages, {
      conversationId: args.conversationId,
    }) as Array<{ senderName: string; content: string; isFromAgent: boolean }>;

    // Build conversation context
    const recentContext = recentMessages
      .slice(-5)
      .map((m) => `${m.senderName}: ${m.content}`)
      .join("\n");

    // Build system prompt
    const systemPrompt = agent.systemPrompt ||
      `You are ${agent.name}, a ${agent.role}. You're having a direct message conversation. Be helpful, friendly, and professional. Keep responses concise but informative.`;

    // Build user prompt
    const userPrompt = `Context of recent messages:
${recentContext}

${args.senderName} just sent you a direct message:
"${args.userMessage}"

Respond naturally as ${agent.name}. Keep your response conversational and appropriate for a private chat.`;

    try {
      const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${apiKey}`,
          "HTTP-Referer": "https://nova-command.app",
          "X-Title": "Nova Command DM",
        },
        body: JSON.stringify({
          model: "moonshotai/kimi-k2.5",
          max_tokens: 1024,
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: userPrompt },
          ],
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error("OpenRouter API error:", errorText);
        return { success: false, error: `API error: ${response.status}` };
      }

      const data = await response.json() as {
        choices: Array<{ message: { content: string } }>;
      };
      const responseText = data.choices?.[0]?.message?.content || "I couldn't generate a response.";

      // Send agent response as DM
      const messageId = await ctx.runMutation(api.dm.sendAgentResponse, {
        conversationId: args.conversationId,
        agentId: args.agentId,
        content: responseText,
      });

      return { success: true, messageId: messageId as string };
    } catch (error) {
      console.error("Error generating DM response:", error);
      return {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      };
    }
  },
});
