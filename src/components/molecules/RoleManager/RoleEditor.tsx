import * as React from 'react';
import { cn } from '@/utils/cn';
import { Input } from '@/components/atoms/Input';
import { Button } from '@/components/atoms/Button';
import { Badge } from '@/components/atoms/Badge';
import { PermissionCheckboxes } from './PermissionCheckboxes';
import { Save, X, Palette } from 'lucide-react';
import type { Doc } from '../../../../convex/_generated/dataModel';
import type { PermissionType } from '@/lib/permissions';

type Role = Doc<'roles'>;

// Predefined color options
const COLOR_PRESETS = [
  '#EF4444', // Red
  '#F97316', // Orange
  '#EAB308', // Yellow
  '#22C55E', // Green
  '#14B8A6', // Teal
  '#06B6D4', // Cyan
  '#3B82F6', // Blue
  '#8B5CF6', // Purple
  '#EC4899', // Pink
  '#6B7280', // Gray
];

export interface RoleEditorProps {
  /** Role to edit (undefined for create mode) */
  role?: Role;
  /** Called when save is clicked */
  onSave: (data: {
    name: string;
    color: string;
    permissions: string[];
    isDefault?: boolean;
    mentionable?: boolean;
  }) => void;
  /** Called when cancel is clicked */
  onCancel: () => void;
  /** Whether save is in progress */
  isSaving?: boolean;
  /** Additional class name */
  className?: string;
}

/**
 * RoleEditor allows creating or editing a role
 */
export function RoleEditor({
  role,
  onSave,
  onCancel,
  isSaving,
  className,
}: RoleEditorProps) {
  const isEditing = !!role;

  // Form state
  const [name, setName] = React.useState(role?.name ?? '');
  const [color, setColor] = React.useState(role?.color ?? COLOR_PRESETS[0]);
  const [permissions, setPermissions] = React.useState<string[]>(
    role?.permissions ?? []
  );
  const [isDefault, setIsDefault] = React.useState(role?.isDefault ?? false);
  const [mentionable, setMentionable] = React.useState(role?.mentionable ?? true);
  const [showColorPicker, setShowColorPicker] = React.useState(false);

  // Validation
  const isValid = name.trim().length > 0;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValid) return;

    onSave({
      name: name.trim(),
      color,
      permissions,
      isDefault,
      mentionable,
    });
  };

  const handlePermissionChange = (permission: PermissionType, checked: boolean) => {
    if (checked) {
      setPermissions([...permissions, permission]);
    } else {
      setPermissions(permissions.filter((p) => p !== permission));
    }
  };

  return (
    <form onSubmit={handleSubmit} className={cn('space-y-6', className)}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-text-primary">
          {isEditing ? 'Edit Role' : 'Create Role'}
        </h3>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={onCancel}
        >
          <X className="h-4 w-4" />
        </Button>
      </div>

      {/* Role Name */}
      <div className="space-y-2">
        <label className="text-sm font-medium text-text-primary">
          Role Name
        </label>
        <Input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Enter role name"
          variant="outline"
        />
      </div>

      {/* Role Color */}
      <div className="space-y-2">
        <label className="text-sm font-medium text-text-primary">
          Role Color
        </label>
        <div className="flex items-center gap-3">
          {/* Color preview */}
          <button
            type="button"
            className="relative w-10 h-10 rounded-lg border-2 border-border-subtle transition-transform hover:scale-105"
            style={{ backgroundColor: color }}
            onClick={() => setShowColorPicker(!showColorPicker)}
          >
            <Palette className="absolute inset-0 m-auto h-5 w-5 text-white/80" />
          </button>

          {/* Color presets */}
          <div className="flex items-center gap-2 flex-wrap">
            {COLOR_PRESETS.map((presetColor) => (
              <button
                key={presetColor}
                type="button"
                className={cn(
                  'w-6 h-6 rounded-full transition-transform hover:scale-110',
                  color === presetColor && 'ring-2 ring-white ring-offset-2 ring-offset-nova-bg'
                )}
                style={{ backgroundColor: presetColor }}
                onClick={() => setColor(presetColor)}
              />
            ))}
          </div>
        </div>

        {/* Custom color input */}
        {showColorPicker && (
          <div className="flex items-center gap-2 mt-2">
            <input
              type="color"
              value={color}
              onChange={(e) => setColor(e.target.value)}
              className="w-8 h-8 cursor-pointer"
            />
            <Input
              value={color}
              onChange={(e) => setColor(e.target.value)}
              placeholder="#000000"
              className="w-24 font-mono text-sm"
            />
          </div>
        )}
      </div>

      {/* Role Preview */}
      <div className="p-4 bg-nova-bg rounded-lg">
        <p className="text-sm text-text-muted mb-2">Preview</p>
        <div className="flex items-center gap-2">
          <div
            className="w-3 h-3 rounded-full"
            style={{ backgroundColor: color }}
          />
          <span className="font-medium" style={{ color }}>
            {name || 'Role Name'}
          </span>
          {isDefault && (
            <Badge variant="ghost" size="sm">Default</Badge>
          )}
        </div>
      </div>

      {/* Role Settings */}
      <div className="space-y-3">
        <label className="text-sm font-medium text-text-primary">
          Settings
        </label>
        <div className="space-y-2">
          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={mentionable}
              onChange={(e) => setMentionable(e.target.checked)}
              className="w-4 h-4 rounded border-border-subtle bg-nova-input text-accent-primary focus:ring-accent-primary/20"
            />
            <span className="text-sm text-text-primary">
              Allow anyone to @mention this role
            </span>
          </label>
          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={isDefault}
              onChange={(e) => setIsDefault(e.target.checked)}
              className="w-4 h-4 rounded border-border-subtle bg-nova-input text-accent-primary focus:ring-accent-primary/20"
            />
            <span className="text-sm text-text-primary">
              Assign this role to new members by default
            </span>
          </label>
        </div>
      </div>

      {/* Permissions */}
      <div className="space-y-3">
        <label className="text-sm font-medium text-text-primary">
          Permissions
        </label>
        <PermissionCheckboxes
          selectedPermissions={permissions}
          onChange={handlePermissionChange}
        />
      </div>

      {/* Actions */}
      <div className="flex items-center justify-end gap-3 pt-4 border-t border-border-subtle">
        <Button
          type="button"
          variant="ghost"
          onClick={onCancel}
          disabled={isSaving}
        >
          Cancel
        </Button>
        <Button
          type="submit"
          disabled={!isValid || isSaving}
        >
          <Save className="h-4 w-4 mr-2" />
          {isSaving ? 'Saving...' : isEditing ? 'Save Changes' : 'Create Role'}
        </Button>
      </div>
    </form>
  );
}

RoleEditor.displayName = 'RoleEditor';
