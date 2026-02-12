import * as React from 'react';
import { cn } from '@/utils/cn';
import { Badge } from '@/components/atoms/Badge';
import { Button } from '@/components/atoms/Button';
import { Skeleton } from '@/components/atoms/Skeleton';
import {
  GripVertical,
  Shield,
  Users,
  MoreVertical,
  Pencil,
  Trash2,
  Star,
} from 'lucide-react';
import type { Doc } from '../../../../convex/_generated/dataModel';

type Role = Doc<'roles'>;

export interface RoleListProps {
  /** List of roles to display */
  roles: Role[] | undefined;
  /** Whether data is loading */
  isLoading?: boolean;
  /** Currently selected role ID */
  selectedRoleId?: string;
  /** Called when a role is selected */
  onSelect?: (role: Role) => void;
  /** Called when edit is clicked */
  onEdit?: (role: Role) => void;
  /** Called when delete is clicked */
  onDelete?: (role: Role) => void;
  /** Called when role order changes (drag and drop) */
  onReorder?: (roles: Role[]) => void;
  /** Additional class name */
  className?: string;
}

/**
 * RoleList displays a list of roles with color indicators and actions
 */
export function RoleList({
  roles,
  isLoading,
  selectedRoleId,
  onSelect,
  onEdit,
  onDelete,
  className,
}: RoleListProps) {
  const [menuOpenId, setMenuOpenId] = React.useState<string | null>(null);

  if (isLoading) {
    return (
      <div className={cn('space-y-2', className)}>
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-12 w-full" />
        ))}
      </div>
    );
  }

  if (!roles || roles.length === 0) {
    return (
      <div className={cn('text-center py-8 text-text-muted', className)}>
        <Shield className="h-12 w-12 mx-auto mb-2 opacity-50" />
        <p>No roles created yet</p>
        <p className="text-sm">Create a role to manage permissions</p>
      </div>
    );
  }

  return (
    <div className={cn('space-y-1', className)}>
      {roles.map((role) => (
        <div
          key={role._id}
          className={cn(
            'group flex items-center gap-3 p-3 rounded-lg transition-colors cursor-pointer',
            'hover:bg-nova-hover',
            selectedRoleId === role._id && 'bg-nova-hover'
          )}
          onClick={() => onSelect?.(role)}
        >
          {/* Drag handle */}
          <GripVertical className="h-4 w-4 text-text-muted opacity-0 group-hover:opacity-100 transition-opacity cursor-grab" />

          {/* Role color dot */}
          <div
            className="w-3 h-3 rounded-full flex-shrink-0"
            style={{ backgroundColor: role.color }}
          />

          {/* Role info */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-medium text-text-primary truncate">
                {role.name}
              </span>
              {role.isDefault && (
                <Badge variant="ghost" size="sm">
                  <Star className="h-3 w-3 mr-1" />
                  Default
                </Badge>
              )}
              {role.permissions.includes('ADMINISTRATOR') && (
                <Badge variant="admin" size="sm">
                  Admin
                </Badge>
              )}
            </div>
            <div className="flex items-center gap-2 text-xs text-text-muted">
              <span>{role.permissions.length} permissions</span>
              {role.mentionable && (
                <>
                  <span>-</span>
                  <span>Mentionable</span>
                </>
              )}
            </div>
          </div>

          {/* Member count placeholder */}
          <div className="flex items-center gap-1 text-text-muted text-sm">
            <Users className="h-4 w-4" />
            <span>-</span>
          </div>

          {/* Actions menu */}
          <div className="relative">
            <Button
              variant="ghost"
              size="icon"
              className="opacity-0 group-hover:opacity-100 transition-opacity"
              onClick={(e) => {
                e.stopPropagation();
                setMenuOpenId(menuOpenId === role._id ? null : role._id);
              }}
            >
              <MoreVertical className="h-4 w-4" />
            </Button>

            {menuOpenId === role._id && (
              <>
                {/* Backdrop */}
                <div
                  className="fixed inset-0 z-10"
                  onClick={() => setMenuOpenId(null)}
                />
                {/* Menu */}
                <div className="absolute right-0 top-full mt-1 z-20 bg-nova-card border border-border-subtle rounded-lg shadow-lg py-1 min-w-[120px]">
                  <button
                    className="w-full px-3 py-2 text-sm text-left hover:bg-nova-hover flex items-center gap-2"
                    onClick={(e) => {
                      e.stopPropagation();
                      onEdit?.(role);
                      setMenuOpenId(null);
                    }}
                  >
                    <Pencil className="h-4 w-4" />
                    Edit
                  </button>
                  <button
                    className="w-full px-3 py-2 text-sm text-left hover:bg-nova-hover flex items-center gap-2 text-accent-danger"
                    onClick={(e) => {
                      e.stopPropagation();
                      onDelete?.(role);
                      setMenuOpenId(null);
                    }}
                  >
                    <Trash2 className="h-4 w-4" />
                    Delete
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

RoleList.displayName = 'RoleList';
