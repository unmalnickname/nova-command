import * as React from 'react';
import { cn } from '@/utils/cn';
import { Badge } from '@/components/atoms/Badge';
import {
  CATEGORY_NAMES,
  getPermissionsByCategory,
  type PermissionType,
  type PermissionInfo,
} from '@/lib/permissions';
import {
  Shield,
  AlertTriangle,
  ChevronDown,
  ChevronRight,
  Check,
} from 'lucide-react';

export interface PermissionCheckboxesProps {
  /** Currently selected permissions */
  selectedPermissions: string[];
  /** Called when a permission is toggled */
  onChange: (permission: PermissionType, checked: boolean) => void;
  /** Permissions that should be disabled */
  disabledPermissions?: string[];
  /** Additional class name */
  className?: string;
}

/**
 * PermissionCheckboxes displays permission toggles grouped by category
 */
export function PermissionCheckboxes({
  selectedPermissions,
  onChange,
  disabledPermissions = [],
  className,
}: PermissionCheckboxesProps) {
  const [collapsedCategories, setCollapsedCategories] = React.useState<Set<string>>(
    new Set()
  );

  const permissionsByCategory = getPermissionsByCategory();
  const hasAdministrator = selectedPermissions.includes('ADMINISTRATOR');

  const toggleCategory = (category: string) => {
    const newCollapsed = new Set(collapsedCategories);
    if (newCollapsed.has(category)) {
      newCollapsed.delete(category);
    } else {
      newCollapsed.add(category);
    }
    setCollapsedCategories(newCollapsed);
  };

  const getCategoryPermissionCount = (category: string) => {
    const perms = permissionsByCategory[category] || [];
    const selected = perms.filter((p) =>
      selectedPermissions.includes(p.id)
    ).length;
    return { selected, total: perms.length };
  };

  const toggleAllInCategory = (category: string) => {
    const perms = permissionsByCategory[category] || [];
    const counts = getCategoryPermissionCount(category);
    const shouldSelectAll = counts.selected < counts.total;

    for (const perm of perms) {
      if (!disabledPermissions.includes(perm.id)) {
        if (shouldSelectAll && !selectedPermissions.includes(perm.id)) {
          onChange(perm.id, true);
        } else if (!shouldSelectAll && selectedPermissions.includes(perm.id)) {
          onChange(perm.id, false);
        }
      }
    }
  };

  return (
    <div className={cn('space-y-4', className)}>
      {/* Administrator warning */}
      {hasAdministrator && (
        <div className="flex items-start gap-3 p-3 bg-accent-warning/10 border border-accent-warning/30 rounded-lg">
          <AlertTriangle className="h-5 w-5 text-accent-warning flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-medium text-accent-warning">
              Administrator Permission Enabled
            </p>
            <p className="text-xs text-text-muted mt-1">
              Members with this role will have full access to all permissions.
              Individual permission toggles are overridden.
            </p>
          </div>
        </div>
      )}

      {/* Permission categories */}
      {Object.entries(permissionsByCategory).map(([category, perms]) => {
        const isCollapsed = collapsedCategories.has(category);
        const counts = getCategoryPermissionCount(category);
        const categoryName = CATEGORY_NAMES[category] || category;

        return (
          <div
            key={category}
            className="border border-border-subtle rounded-lg overflow-hidden"
          >
            {/* Category header */}
            <button
              type="button"
              className="w-full flex items-center justify-between p-3 bg-nova-card hover:bg-nova-hover transition-colors"
              onClick={() => toggleCategory(category)}
            >
              <div className="flex items-center gap-2">
                {isCollapsed ? (
                  <ChevronRight className="h-4 w-4 text-text-muted" />
                ) : (
                  <ChevronDown className="h-4 w-4 text-text-muted" />
                )}
                <span className="font-medium text-text-primary">
                  {categoryName}
                </span>
                <Badge variant="ghost" size="sm">
                  {counts.selected}/{counts.total}
                </Badge>
              </div>
              <button
                type="button"
                className="text-xs text-accent-primary hover:underline"
                onClick={(e) => {
                  e.stopPropagation();
                  toggleAllInCategory(category);
                }}
              >
                {counts.selected === counts.total ? 'Deselect All' : 'Select All'}
              </button>
            </button>

            {/* Permission items */}
            {!isCollapsed && (
              <div className="divide-y divide-border-subtle">
                {perms.map((perm) => (
                  <PermissionItem
                    key={perm.id}
                    permission={perm}
                    checked={selectedPermissions.includes(perm.id)}
                    disabled={
                      disabledPermissions.includes(perm.id) ||
                      (hasAdministrator && perm.id !== 'ADMINISTRATOR')
                    }
                    onChange={(checked) => onChange(perm.id, checked)}
                  />
                ))}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

interface PermissionItemProps {
  permission: PermissionInfo;
  checked: boolean;
  disabled?: boolean;
  onChange: (checked: boolean) => void;
}

function PermissionItem({
  permission,
  checked,
  disabled,
  onChange,
}: PermissionItemProps) {
  return (
    <label
      className={cn(
        'flex items-start gap-3 p-3 cursor-pointer transition-colors',
        disabled ? 'opacity-50 cursor-not-allowed' : 'hover:bg-nova-hover'
      )}
    >
      {/* Custom checkbox */}
      <div className="relative flex-shrink-0 mt-0.5">
        <input
          type="checkbox"
          checked={checked}
          disabled={disabled}
          onChange={(e) => onChange(e.target.checked)}
          className="peer sr-only"
        />
        <div
          className={cn(
            'w-5 h-5 rounded border-2 transition-colors',
            checked
              ? 'bg-accent-primary border-accent-primary'
              : 'bg-nova-input border-border-subtle',
            !disabled && 'peer-focus:ring-2 peer-focus:ring-accent-primary/20'
          )}
        >
          {checked && (
            <Check className="h-4 w-4 text-white absolute inset-0 m-auto" />
          )}
        </div>
      </div>

      {/* Permission info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-text-primary">
            {permission.name}
          </span>
          {permission.dangerous && (
            <Badge variant="danger" size="sm">
              <Shield className="h-3 w-3 mr-1" />
              Sensitive
            </Badge>
          )}
        </div>
        <p className="text-xs text-text-muted mt-0.5">
          {permission.description}
        </p>
      </div>
    </label>
  );
}

PermissionCheckboxes.displayName = 'PermissionCheckboxes';
