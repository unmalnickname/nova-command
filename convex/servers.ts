import { v } from "convex/values";
import { query, mutation } from "./_generated/server";

// List all servers
export const list = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db.query("servers").order("asc").collect();
  },
});

// Get a single server
export const get = query({
  args: { id: v.id("servers") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.id);
  },
});

// Create a new server
export const create = mutation({
  args: {
    name: v.string(),
    icon: v.optional(v.string()),
    color: v.optional(v.string()),
    description: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    // Get current count for ordering
    const existing = await ctx.db.query("servers").collect();

    return await ctx.db.insert("servers", {
      name: args.name,
      icon: args.icon,
      color: args.color,
      description: args.description,
      order: existing.length,
    });
  },
});

// Update a server
export const update = mutation({
  args: {
    id: v.id("servers"),
    name: v.optional(v.string()),
    icon: v.optional(v.string()),
    color: v.optional(v.string()),
    description: v.optional(v.string()),
    isActive: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    const { id, ...updates } = args;
    // Filter out undefined values
    const filteredUpdates = Object.fromEntries(
      Object.entries(updates).filter(([, value]) => value !== undefined)
    );
    await ctx.db.patch(id, filteredUpdates);
  },
});

// Delete a server
export const remove = mutation({
  args: { id: v.id("servers") },
  handler: async (ctx, args) => {
    await ctx.db.delete(args.id);
  },
});

// Set active server
export const setActive = mutation({
  args: { id: v.id("servers") },
  handler: async (ctx, args) => {
    // Clear all active flags
    const servers = await ctx.db.query("servers").collect();
    for (const server of servers) {
      if (server.isActive) {
        await ctx.db.patch(server._id, { isActive: false });
      }
    }
    // Set the specified server as active
    await ctx.db.patch(args.id, { isActive: true });
  },
});

// Join a server via invite code
export const joinByInvite = mutation({
  args: { inviteCode: v.string() },
  handler: async (ctx, args) => {
    // Parse invite code - could be a full URL or just the code
    const code = args.inviteCode.includes('/')
      ? args.inviteCode.split('/').pop()
      : args.inviteCode;

    // Look for a server with matching invite code
    // For now, we'll create a placeholder server with the invite code as part of the name
    // In a real app, you'd have an invites table with codes mapped to servers

    // Check if we already have this server
    const existingServers = await ctx.db.query("servers").collect();
    const existingByCode = existingServers.find(s =>
      s.description?.includes(`invite:${code}`)
    );

    if (existingByCode) {
      // Already joined - just make it active
      for (const server of existingServers) {
        if (server.isActive) {
          await ctx.db.patch(server._id, { isActive: false });
        }
      }
      await ctx.db.patch(existingByCode._id, { isActive: true });
      return { success: true, serverId: existingByCode._id, name: existingByCode.name };
    }

    // Create a new server entry for this invite
    const serverId = await ctx.db.insert("servers", {
      name: `Server ${code?.slice(0, 6).toUpperCase() || 'NEW'}`,
      description: `Joined via invite:${code}`,
      order: existingServers.length,
      isActive: false,
    });

    // Make it active
    for (const server of existingServers) {
      if (server.isActive) {
        await ctx.db.patch(server._id, { isActive: false });
      }
    }
    await ctx.db.patch(serverId, { isActive: true });

    return { success: true, serverId, name: `Server ${code?.slice(0, 6).toUpperCase() || 'NEW'}` };
  },
});
