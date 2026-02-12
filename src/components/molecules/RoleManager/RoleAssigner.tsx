import * as React from 'react';
import { cn } from '@/utils/cn';
import { SearchInput } from '@/components/atoms/Input';
import { Button } from '@/components/atoms/Button';
import { Badge } from '@/components/atoms/Badge';
import { Avatar } from '@/components/atoms/Avatar';
import { Skeleton } from '@/components/atoms/Skeleton';
import { Check, Plus, X, Users } from 'lucide-react';
import type { Doc, Id } from '../../../../convex/_generated/dataModel';

type Role = Doc<'roles'>;

export interface UserOrAgent {
  userName: string;
  agentId?: Id<'agents'>;
  displayName?: string;
  avatar?: string;
  isAgent?: boolean;
}

export interface RoleAssignerProps {
  /** Role to assign */
  role: Role;
  /** Users/agents currently assigned to this role */
  assignedUsers?: UserOrAgent[];
  /** All available users/agents */
  availableUsers?: UserOrAgent[];
  /** Whether data is loading */
  isLoading?: boolean;
  /** Called when a user is assigned */
  onAssign: (user: UserOrAgent) => void;
  /** Called when a user is removed */
  onRemove: (user: UserOrAgent) => void;
  /** Additional class name */
  className?: string;
}

/**
 * RoleAssigner allows assigning and removing roles from users/agents
 */
export function RoleAssigner({
  role,
  assignedUsers = [],
  availableUsers = [],
  isLoading,
  onAssign,
  onRemove,
  className,
}: RoleAssignerProps) {
  const [searchQuery, setSearchQuery] = React.useState('');
  const [showAddUsers, setShowAddUsers] = React.useState(false);

  // Filter available users not already assigned
  const assignedUserNames = new Set(assignedUsers.map((u) => u.userName));
  const unassignedUsers = availableUsers.filter(
    (u) => !assignedUserNames.has(u.userName)
  );

  // Filter by search query
  const filteredUnassigned = unassignedUsers.filter((u) =>
    (u.displayName || u.userName)
      .toLowerCase()
      .includes(searchQuery.toLowerCase())
  );

  if (isLoading) {
    return (
      <div className={cn('space-y-3', className)}>
        <Skeleton className="h-8 w-32" />
        <div className="space-y-2">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-12 w-full" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className={cn('space-y-4', className)}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div
            className="w-3 h-3 rounded-full"
            style={{ backgroundColor: role.color }}
          />
          <h4 className="font-medium text-text-primary">{role.name}</h4>
          <Badge variant="ghost" size="sm">
            {assignedUsers.length} members
          </Badge>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setShowAddUsers(!showAddUsers)}
        >
          {showAddUsers ? (
            <X className="h-4 w-4 mr-1" />
          ) : (
            <Plus className="h-4 w-4 mr-1" />
          )}
          {showAddUsers ? 'Close' : 'Add Members'}
        </Button>
      </div>

      {/* Add users section */}
      {showAddUsers && (
        <div className="p-4 bg-nova-bg rounded-lg space-y-3">
          <SearchInput
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onClear={() => setSearchQuery('')}
            placeholder="Search users or agents..."
          />

          {filteredUnassigned.length === 0 ? (
            <p className="text-sm text-text-muted text-center py-4">
              {searchQuery ? 'No matching users found' : 'No users available to add'}
            </p>
          ) : (
            <div className="max-h-48 overflow-y-auto space-y-1">
              {filteredUnassigned.map((user) => (
                <button
                  key={user.userName}
                  className="w-full flex items-center gap-3 p-2 rounded-lg hover:bg-nova-hover transition-colors"
                  onClick={() => {
                    onAssign(user);
                    setSearchQuery('');
                  }}
                >
                  <Avatar
                    src={user.avatar}
                    alt={user.displayName || user.userName}
                    fallback={(user.displayName || user.userName)
                      .slice(0, 2)
                      .toUpperCase()}
                    size="sm"
                  />
                  <div className="flex-1 text-left">
                    <span className="text-sm font-medium text-text-primary">
                      {user.displayName || user.userName}
                    </span>
                    {user.isAgent && (
                      <Badge variant="ai" size="sm" className="ml-2">
                        Agent
                      </Badge>
                    )}
                  </div>
                  <Plus className="h-4 w-4 text-text-muted" />
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Assigned users list */}
      <div className="space-y-1">
        {assignedUsers.length === 0 ? (
          <div className="text-center py-8 text-text-muted">
            <Users className="h-8 w-8 mx-auto mb-2 opacity-50" />
            <p className="text-sm">No members have this role</p>
          </div>
        ) : (
          assignedUsers.map((user) => (
            <div
              key={user.userName}
              className="flex items-center gap-3 p-3 rounded-lg hover:bg-nova-hover group"
            >
              <Avatar
                src={user.avatar}
                alt={user.displayName || user.userName}
                fallback={(user.displayName || user.userName)
                  .slice(0, 2)
                  .toUpperCase()}
                size="sm"
              />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-medium text-text-primary truncate">
                    {user.displayName || user.userName}
                  </span>
                  {user.isAgent && (
                    <Badge variant="ai" size="sm">
                      Agent
                    </Badge>
                  )}
                </div>
                <span className="text-xs text-text-muted">@{user.userName}</span>
              </div>
              <div className="flex items-center gap-2">
                <Check className="h-4 w-4 text-accent-success" />
                <Button
                  variant="ghost"
                  size="icon"
                  className="opacity-0 group-hover:opacity-100 transition-opacity"
                  onClick={() => onRemove(user)}
                >
                  <X className="h-4 w-4 text-accent-danger" />
                </Button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

RoleAssigner.displayName = 'RoleAssigner';
