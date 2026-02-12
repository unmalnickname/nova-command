import { useQuery, useMutation, useAction } from "convex/react";
import { api } from "../../../../convex/_generated/api";
import type { Id } from "../../../../convex/_generated/dataModel";

// List all DM conversations
export function useConversations() {
  return useQuery(api.dm.listConversations, {});
}

// Get a single conversation
export function useConversation(conversationId: Id<"conversations"> | null) {
  return useQuery(
    api.dm.getConversation,
    conversationId ? { conversationId } : "skip"
  );
}

// Get messages in a conversation
export function useDMMessages(conversationId: Id<"conversations"> | null) {
  return useQuery(
    api.dm.getMessages,
    conversationId ? { conversationId } : "skip"
  );
}

// Get or create a conversation with an agent
export function useGetOrCreateConversation() {
  return useMutation(api.dm.getOrCreateConversation);
}

// Send a direct message
export function useSendDM() {
  return useMutation(api.dm.sendMessage);
}

// Send DM and get agent response
export function useSendDMWithResponse() {
  return useAction(api.dm.sendAndGetResponse);
}

// Mark conversation as read
export function useMarkAsRead() {
  return useMutation(api.dm.markAsRead);
}
