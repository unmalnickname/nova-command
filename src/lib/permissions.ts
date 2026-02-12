/**
 * Permission definitions for the role management system
 * Based on Discord-style permissions
 */

export const Permission = {
  // Administrative
  ADMINISTRATOR: 'ADMINISTRATOR',

  // Channel Management
  MANAGE_CHANNELS: 'MANAGE_CHANNELS',

  // Role Management
  MANAGE_ROLES: 'MANAGE_ROLES',

  // Member Management
  KICK_MEMBERS: 'KICK_MEMBERS',
  BAN_MEMBERS: 'BAN_MEMBERS',

  // Message Management
  MANAGE_MESSAGES: 'MANAGE_MESSAGES',
  SEND_MESSAGES: 'SEND_MESSAGES',
  READ_MESSAGES: 'READ_MESSAGES',

  // Mention Permissions
  MENTION_EVERYONE: 'MENTION_EVERYONE',

  // Agent-specific Permissions
  MANAGE_AGENTS: 'MANAGE_AGENTS',
  EXECUTE_AGENTS: 'EXECUTE_AGENTS',
  VIEW_AGENT_LOGS: 'VIEW_AGENT_LOGS',

  // Task Permissions
  MANAGE_TASKS: 'MANAGE_TASKS',
  ASSIGN_TASKS: 'ASSIGN_TASKS',

  // Settings Permissions
  MANAGE_SERVER: 'MANAGE_SERVER',
  VIEW_AUDIT_LOG: 'VIEW_AUDIT_LOG',
} as const;

export type PermissionType = (typeof Permission)[keyof typeof Permission];

/**
 * Permission metadata for UI display
 */
export interface PermissionInfo {
  id: PermissionType;
  name: string;
  description: string;
  category: 'admin' | 'channels' | 'members' | 'messages' | 'agents' | 'tasks' | 'server';
  dangerous?: boolean;
}

export const PERMISSION_INFO: PermissionInfo[] = [
  // Administrative
  {
    id: Permission.ADMINISTRATOR,
    name: 'Administrator',
    description: 'Full access to all permissions. Use with caution.',
    category: 'admin',
    dangerous: true,
  },

  // Channel Management
  {
    id: Permission.MANAGE_CHANNELS,
    name: 'Manage Channels',
    description: 'Create, edit, and delete channels.',
    category: 'channels',
  },

  // Role Management
  {
    id: Permission.MANAGE_ROLES,
    name: 'Manage Roles',
    description: 'Create, edit, and assign roles.',
    category: 'admin',
    dangerous: true,
  },

  // Member Management
  {
    id: Permission.KICK_MEMBERS,
    name: 'Kick Members',
    description: 'Remove members from the server.',
    category: 'members',
    dangerous: true,
  },
  {
    id: Permission.BAN_MEMBERS,
    name: 'Ban Members',
    description: 'Permanently ban members from the server.',
    category: 'members',
    dangerous: true,
  },

  // Message Management
  {
    id: Permission.MANAGE_MESSAGES,
    name: 'Manage Messages',
    description: 'Delete and pin messages from other users.',
    category: 'messages',
  },
  {
    id: Permission.SEND_MESSAGES,
    name: 'Send Messages',
    description: 'Send messages in text channels.',
    category: 'messages',
  },
  {
    id: Permission.READ_MESSAGES,
    name: 'Read Messages',
    description: 'View messages in text channels.',
    category: 'messages',
  },
  {
    id: Permission.MENTION_EVERYONE,
    name: 'Mention Everyone',
    description: 'Use @everyone and @here mentions.',
    category: 'messages',
  },

  // Agent-specific
  {
    id: Permission.MANAGE_AGENTS,
    name: 'Manage Agents',
    description: 'Create, edit, and delete AI agents.',
    category: 'agents',
  },
  {
    id: Permission.EXECUTE_AGENTS,
    name: 'Execute Agents',
    description: 'Run and interact with AI agents.',
    category: 'agents',
  },
  {
    id: Permission.VIEW_AGENT_LOGS,
    name: 'View Agent Logs',
    description: 'View execution logs and history for agents.',
    category: 'agents',
  },

  // Task Permissions
  {
    id: Permission.MANAGE_TASKS,
    name: 'Manage Tasks',
    description: 'Create, edit, and delete tasks.',
    category: 'tasks',
  },
  {
    id: Permission.ASSIGN_TASKS,
    name: 'Assign Tasks',
    description: 'Assign tasks to agents and members.',
    category: 'tasks',
  },

  // Server Settings
  {
    id: Permission.MANAGE_SERVER,
    name: 'Manage Server',
    description: 'Edit server settings and configuration.',
    category: 'server',
    dangerous: true,
  },
  {
    id: Permission.VIEW_AUDIT_LOG,
    name: 'View Audit Log',
    description: 'View the server audit log.',
    category: 'server',
  },
];

/**
 * Get permissions grouped by category
 */
export function getPermissionsByCategory(): Record<string, PermissionInfo[]> {
  return PERMISSION_INFO.reduce((acc, perm) => {
    if (!acc[perm.category]) {
      acc[perm.category] = [];
    }
    acc[perm.category].push(perm);
    return acc;
  }, {} as Record<string, PermissionInfo[]>);
}

/**
 * Category display names
 */
export const CATEGORY_NAMES: Record<string, string> = {
  admin: 'Administrative',
  channels: 'Channel Management',
  members: 'Member Management',
  messages: 'Message Permissions',
  agents: 'Agent Permissions',
  tasks: 'Task Permissions',
  server: 'Server Settings',
};

/**
 * Default permissions for new users
 */
export const DEFAULT_PERMISSIONS: PermissionType[] = [
  Permission.SEND_MESSAGES,
  Permission.READ_MESSAGES,
  Permission.EXECUTE_AGENTS,
];

/**
 * All available permissions (for admin role)
 */
export const ALL_PERMISSIONS: PermissionType[] = Object.values(Permission);
