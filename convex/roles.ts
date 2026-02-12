import { v } from "convex/values";
import { query, mutation } from "./_generated/server";

// ============================================
// ROLE CRUD OPERATIONS
// ============================================

// Create a new role
export const create = mutation({
  args: {
    name: v.string(),
    color: v.string(),
    permissions: v.array(v.string()),
    position: v.number(),
    isDefault: v.optional(v.boolean()),
    mentionable: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    // Validate position doesn't conflict
    const existingRole = await ctx.db
      .query("roles")
      .withIndex("by_position", (q) => q.eq("position", args.position))
      .first();

    if (existingRole) {
      // Shift all roles at or above this position up by 1
      const rolesToShift = await ctx.db
        .query("roles")
        .withIndex("by_position")
        .collect();

      for (const role of rolesToShift) {
        if (role.position >= args.position) {
          await ctx.db.patch(role._id, { position: role.position + 1 });
        }
      }
    }

    return await ctx.db.insert("roles", {
      name: args.name,
      color: args.color,
      permissions: args.permissions,
      position: args.position,
      isDefault: args.isDefault,
      mentionable: args.mentionable,
    });
  },
});

// Update an existing role
export const update = mutation({
  args: {
    id: v.id("roles"),
    name: v.optional(v.string()),
    color: v.optional(v.string()),
    permissions: v.optional(v.array(v.string())),
    position: v.optional(v.number()),
    isDefault: v.optional(v.boolean()),
    mentionable: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    const { id, ...updates } = args;

    const role = await ctx.db.get(id);
    if (!role) {
      throw new Error("Role not found");
    }

    // Handle position change if specified
    if (updates.position !== undefined && updates.position !== role.position) {
      const oldPosition = role.position;
      const newPosition = updates.position;

      const allRoles = await ctx.db.query("roles").collect();

      for (const r of allRoles) {
        if (r._id === id) continue;

        // Moving up (lower position number = higher in hierarchy)
        if (newPosition < oldPosition) {
          if (r.position >= newPosition && r.position < oldPosition) {
            await ctx.db.patch(r._id, { position: r.position + 1 });
          }
        }
        // Moving down
        else {
          if (r.position > oldPosition && r.position <= newPosition) {
            await ctx.db.patch(r._id, { position: r.position - 1 });
          }
        }
      }
    }

    // Filter out undefined values
    const filteredUpdates = Object.fromEntries(
      Object.entries(updates).filter(([, v]) => v !== undefined)
    );

    if (Object.keys(filteredUpdates).length > 0) {
      await ctx.db.patch(id, filteredUpdates);
    }

    return id;
  },
});

// Delete a role
export const remove = mutation({
  args: { id: v.id("roles") },
  handler: async (ctx, args) => {
    const role = await ctx.db.get(args.id);
    if (!role) {
      throw new Error("Role not found");
    }

    // Remove all userRoles assignments for this role
    const userRoles = await ctx.db
      .query("userRoles")
      .withIndex("by_role", (q) => q.eq("roleId", args.id))
      .collect();

    for (const userRole of userRoles) {
      await ctx.db.delete(userRole._id);
    }

    // Shift positions of roles below this one
    const rolesToShift = await ctx.db
      .query("roles")
      .withIndex("by_position")
      .collect();

    for (const r of rolesToShift) {
      if (r.position > role.position) {
        await ctx.db.patch(r._id, { position: r.position - 1 });
      }
    }

    await ctx.db.delete(args.id);
    return { deleted: true };
  },
});

// List all roles (ordered by position)
export const list = query({
  args: {},
  handler: async (ctx) => {
    const roles = await ctx.db
      .query("roles")
      .withIndex("by_position")
      .collect();

    // Sort by position descending (higher position = more power = listed first)
    return roles.sort((a, b) => b.position - a.position);
  },
});

// Get a single role
export const get = query({
  args: { id: v.id("roles") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.id);
  },
});

// ============================================
// ROLE ASSIGNMENT OPERATIONS
// ============================================

// Assign a role to a user or agent
export const assignRole = mutation({
  args: {
    userName: v.string(),
    agentId: v.optional(v.id("agents")),
    roleId: v.id("roles"),
  },
  handler: async (ctx, args) => {
    // Check if role exists
    const role = await ctx.db.get(args.roleId);
    if (!role) {
      throw new Error("Role not found");
    }

    // Check if assignment already exists
    const existingAssignment = await ctx.db
      .query("userRoles")
      .withIndex("by_user", (q) => q.eq("userName", args.userName))
      .collect();

    const alreadyAssigned = existingAssignment.find(
      (ur) => ur.roleId === args.roleId
    );

    if (alreadyAssigned) {
      throw new Error("Role already assigned to this user");
    }

    return await ctx.db.insert("userRoles", {
      userName: args.userName,
      agentId: args.agentId,
      roleId: args.roleId,
    });
  },
});

// Remove a role from a user
export const removeRole = mutation({
  args: {
    userName: v.string(),
    roleId: v.id("roles"),
  },
  handler: async (ctx, args) => {
    const assignment = await ctx.db
      .query("userRoles")
      .withIndex("by_user", (q) => q.eq("userName", args.userName))
      .collect();

    const toRemove = assignment.find((ur) => ur.roleId === args.roleId);

    if (!toRemove) {
      throw new Error("Role assignment not found");
    }

    await ctx.db.delete(toRemove._id);
    return { removed: true };
  },
});

// Get all roles for a user
export const getUserRoles = query({
  args: { userName: v.string() },
  handler: async (ctx, args) => {
    const userRoleAssignments = await ctx.db
      .query("userRoles")
      .withIndex("by_user", (q) => q.eq("userName", args.userName))
      .collect();

    const roles = await Promise.all(
      userRoleAssignments.map(async (ur) => {
        const role = await ctx.db.get(ur.roleId);
        return role;
      })
    );

    // Filter out nulls and sort by position
    return roles
      .filter((r): r is NonNullable<typeof r> => r !== null)
      .sort((a, b) => b.position - a.position);
  },
});

// Get all roles for an agent
export const getAgentRoles = query({
  args: { agentId: v.id("agents") },
  handler: async (ctx, args) => {
    const agentRoleAssignments = await ctx.db
      .query("userRoles")
      .withIndex("by_agent", (q) => q.eq("agentId", args.agentId))
      .collect();

    const roles = await Promise.all(
      agentRoleAssignments.map(async (ur) => {
        const role = await ctx.db.get(ur.roleId);
        return role;
      })
    );

    return roles
      .filter((r): r is NonNullable<typeof r> => r !== null)
      .sort((a, b) => b.position - a.position);
  },
});

// ============================================
// PERMISSION CHECKING
// ============================================

// Check if a user has a specific permission
export const hasPermission = query({
  args: {
    userName: v.string(),
    permission: v.string(),
  },
  handler: async (ctx, args) => {
    const userRoleAssignments = await ctx.db
      .query("userRoles")
      .withIndex("by_user", (q) => q.eq("userName", args.userName))
      .collect();

    for (const assignment of userRoleAssignments) {
      const role = await ctx.db.get(assignment.roleId);
      if (!role) continue;

      // ADMINISTRATOR permission grants all permissions
      if (role.permissions.includes("ADMINISTRATOR")) {
        return true;
      }

      if (role.permissions.includes(args.permission)) {
        return true;
      }
    }

    return false;
  },
});

// Get all permissions for a user
export const getUserPermissions = query({
  args: { userName: v.string() },
  handler: async (ctx, args) => {
    const userRoleAssignments = await ctx.db
      .query("userRoles")
      .withIndex("by_user", (q) => q.eq("userName", args.userName))
      .collect();

    const permissions = new Set<string>();

    for (const assignment of userRoleAssignments) {
      const role = await ctx.db.get(assignment.roleId);
      if (!role) continue;

      for (const perm of role.permissions) {
        permissions.add(perm);
      }
    }

    return Array.from(permissions);
  },
});

// Get the highest role for a user (for display purposes)
export const getHighestRole = query({
  args: { userName: v.string() },
  handler: async (ctx, args) => {
    const userRoleAssignments = await ctx.db
      .query("userRoles")
      .withIndex("by_user", (q) => q.eq("userName", args.userName))
      .collect();

    let highestRole = null;
    let highestPosition = -1;

    for (const assignment of userRoleAssignments) {
      const role = await ctx.db.get(assignment.roleId);
      if (role && role.position > highestPosition) {
        highestRole = role;
        highestPosition = role.position;
      }
    }

    return highestRole;
  },
});

// Get users with a specific role
export const getUsersWithRole = query({
  args: { roleId: v.id("roles") },
  handler: async (ctx, args) => {
    const assignments = await ctx.db
      .query("userRoles")
      .withIndex("by_role", (q) => q.eq("roleId", args.roleId))
      .collect();

    return assignments.map((a) => ({
      userName: a.userName,
      agentId: a.agentId,
    }));
  },
});

// Get the default role (for new users)
export const getDefaultRole = query({
  args: {},
  handler: async (ctx) => {
    const roles = await ctx.db.query("roles").collect();
    return roles.find((r) => r.isDefault) || null;
  },
});
