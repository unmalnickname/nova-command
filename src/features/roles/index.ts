export {
  // Role queries
  useRoles,
  useRole,
  useUserRoles,
  useAgentRoles,
  useHighestRole,
  useDefaultRole,
  useUsersWithRole,

  // Permission queries
  useHasPermission,
  useUserPermissions,

  // Role mutations
  useCreateRole,
  useUpdateRole,
  useDeleteRole,

  // Role assignment mutations
  useAssignRole,
  useRemoveRole,

  // Utility hooks
  useRoleManagement,
  usePermissionCheck,

  // Types
  type Role,
  type UserRole,
} from './hooks';
