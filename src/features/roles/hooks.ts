import { useQuery, useMutation } from 'convex/react';
import { api } from '../../../convex/_generated/api';
import type { Doc, Id } from '../../../convex/_generated/dataModel';

// ============================================
// ROLE QUERIES
// ============================================

/**
 * Get all roles sorted by position
 */
export function useRoles() {
  const roles = useQuery(api.roles.list);
  return {
    data: roles,
    isLoading: roles === undefined,
  };
}

/**
 * Get a single role by ID
 */
export function useRole(roleId: Id<'roles'> | undefined) {
  const role = useQuery(
    api.roles.get,
    roleId ? { id: roleId } : 'skip'
  );
  return {
    data: role,
    isLoading: role === undefined && roleId !== undefined,
  };
}

/**
 * Get all roles for a user
 */
export function useUserRoles(userName: string | undefined) {
  const roles = useQuery(
    api.roles.getUserRoles,
    userName ? { userName } : 'skip'
  );
  return {
    data: roles,
    isLoading: roles === undefined && userName !== undefined,
  };
}

/**
 * Get all roles for an agent
 */
export function useAgentRoles(agentId: Id<'agents'> | undefined) {
  const roles = useQuery(
    api.roles.getAgentRoles,
    agentId ? { agentId } : 'skip'
  );
  return {
    data: roles,
    isLoading: roles === undefined && agentId !== undefined,
  };
}

/**
 * Get the highest role for a user (for display)
 */
export function useHighestRole(userName: string | undefined) {
  const role = useQuery(
    api.roles.getHighestRole,
    userName ? { userName } : 'skip'
  );
  return {
    data: role,
    isLoading: role === undefined && userName !== undefined,
  };
}

/**
 * Get the default role
 */
export function useDefaultRole() {
  const role = useQuery(api.roles.getDefaultRole);
  return {
    data: role,
    isLoading: role === undefined,
  };
}

/**
 * Get users with a specific role
 */
export function useUsersWithRole(roleId: Id<'roles'> | undefined) {
  const users = useQuery(
    api.roles.getUsersWithRole,
    roleId ? { roleId } : 'skip'
  );
  return {
    data: users,
    isLoading: users === undefined && roleId !== undefined,
  };
}

// ============================================
// PERMISSION QUERIES
// ============================================

/**
 * Check if a user has a specific permission
 */
export function useHasPermission(userName: string | undefined, permission: string) {
  const hasPermission = useQuery(
    api.roles.hasPermission,
    userName ? { userName, permission } : 'skip'
  );
  return {
    data: hasPermission ?? false,
    isLoading: hasPermission === undefined && userName !== undefined,
  };
}

/**
 * Get all permissions for a user
 */
export function useUserPermissions(userName: string | undefined) {
  const permissions = useQuery(
    api.roles.getUserPermissions,
    userName ? { userName } : 'skip'
  );
  return {
    data: permissions ?? [],
    isLoading: permissions === undefined && userName !== undefined,
  };
}

// ============================================
// ROLE MUTATIONS
// ============================================

/**
 * Create a new role
 */
export function useCreateRole() {
  return useMutation(api.roles.create);
}

/**
 * Update an existing role
 */
export function useUpdateRole() {
  return useMutation(api.roles.update);
}

/**
 * Delete a role
 */
export function useDeleteRole() {
  return useMutation(api.roles.remove);
}

// ============================================
// ROLE ASSIGNMENT MUTATIONS
// ============================================

/**
 * Assign a role to a user
 */
export function useAssignRole() {
  return useMutation(api.roles.assignRole);
}

/**
 * Remove a role from a user
 */
export function useRemoveRole() {
  return useMutation(api.roles.removeRole);
}

// ============================================
// UTILITY HOOKS
// ============================================

/**
 * Combined hook for role management operations
 */
export function useRoleManagement() {
  const createRole = useCreateRole();
  const updateRole = useUpdateRole();
  const deleteRole = useDeleteRole();
  const assignRole = useAssignRole();
  const removeRole = useRemoveRole();

  return {
    createRole,
    updateRole,
    deleteRole,
    assignRole,
    removeRole,
  };
}

/**
 * Hook to check multiple permissions at once
 */
export function usePermissionCheck(userName: string | undefined) {
  const { data: permissions, isLoading } = useUserPermissions(userName);

  const hasPermission = (permission: string): boolean => {
    if (!permissions) return false;
    // ADMINISTRATOR grants all permissions
    if (permissions.includes('ADMINISTRATOR')) return true;
    return permissions.includes(permission);
  };

  const hasAnyPermission = (...perms: string[]): boolean => {
    return perms.some(hasPermission);
  };

  const hasAllPermissions = (...perms: string[]): boolean => {
    return perms.every(hasPermission);
  };

  return {
    permissions,
    isLoading,
    hasPermission,
    hasAnyPermission,
    hasAllPermissions,
    isAdmin: hasPermission('ADMINISTRATOR'),
  };
}

// ============================================
// TYPE EXPORTS
// ============================================

export type Role = Doc<'roles'>;
export type UserRole = Doc<'userRoles'>;
