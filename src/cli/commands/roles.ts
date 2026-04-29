import type { Command } from 'commander';
import { client, api, findAgentByName, findRoleByName } from '../client.js';
import {
  header, table, success, error, shortId, blank, info, colors as c,
  isJsonMode, jsonOut,
} from '../format.js';

export function registerRoleCommands(program: Command) {
  const roles = program
    .command('roles')
    .description('Manage roles & permissions');

  roles
    .command('list')
    .alias('ls')
    .description('List all roles')
    .action(async () => {
      try {
        const result = await client.query(api.roles.list, {});

        if (isJsonMode()) { jsonOut(result); return; }

        header('ROLES');
        table(
          ['POS', 'NAME', 'COLOR', 'PERMS', 'DEFAULT', 'ID'],
          result.map((r) => [
            `${r.position}`,
            `${c.bold}${r.name}${c.reset}`,
            r.color,
            `${r.permissions.length} perms`,
            r.isDefault ? `${c.green}yes${c.reset}` : `${c.dim}no${c.reset}`,
            shortId(r._id),
          ])
        );
        blank();
        info(`${result.length} roles`);
        blank();
      } catch (e) {
        error(`Failed to list roles: ${e instanceof Error ? e.message : e}`);
      }
    });

  roles
    .command('get <id>')
    .description('Get role details')
    .action(async (id) => {
      try {
        const role = await client.query(api.roles.get, { id });
        if (!role) { error('Role not found.'); return; }

        if (isJsonMode()) { jsonOut(role); return; }

        header(`ROLE: ${role.name}`);
        console.log(`  ${c.dim}ID:${c.reset}          ${role._id}`);
        console.log(`  ${c.dim}Color:${c.reset}       ${role.color}`);
        console.log(`  ${c.dim}Position:${c.reset}    ${role.position}`);
        console.log(`  ${c.dim}Default:${c.reset}     ${role.isDefault ? 'yes' : 'no'}`);
        console.log(`  ${c.dim}Mentionable:${c.reset} ${role.mentionable ? 'yes' : 'no'}`);
        blank();
        console.log(`  ${c.bold}Permissions (${role.permissions.length})${c.reset}`);
        for (const perm of role.permissions) {
          console.log(`    ${c.cyan}${perm}${c.reset}`);
        }
        blank();

        // Show members
        const members = await client.query(api.roles.getUsersWithRole, { roleId: role._id });
        if (members.length > 0) {
          console.log(`  ${c.bold}Members (${members.length})${c.reset}`);
          for (const m of members) {
            console.log(`    ${m.userName}${m.agentId ? ` ${c.dim}(agent)${c.reset}` : ''}`);
          }
          blank();
        }
      } catch (e) {
        error(`Failed to get role: ${e instanceof Error ? e.message : e}`);
      }
    });

  roles
    .command('create <name>')
    .description('Create a new role')
    .requiredOption('-c, --color <color>', 'Role color (hex)')
    .requiredOption('-p, --perms <perms>', 'Comma-separated permissions')
    .option('--position <number>', 'Position in hierarchy', '0')
    .option('--default', 'Set as default role')
    .option('--mentionable', 'Allow mentioning this role')
    .action(async (name, opts) => {
      try {
        const id = await client.mutation(api.roles.create, {
          name,
          color: opts.color,
          permissions: opts.perms.split(',').map((p: string) => p.trim()),
          position: parseInt(opts.position),
          isDefault: opts.default || false,
          mentionable: opts.mentionable || false,
        });

        if (isJsonMode()) { jsonOut({ id, name }); return; }
        success(`Role created: ${name}`);
        info(`ID: ${id}`);
        blank();
      } catch (e) {
        error(`Failed to create role: ${e instanceof Error ? e.message : e}`);
      }
    });

  roles
    .command('update <id>')
    .description('Update a role')
    .option('-n, --name <name>', 'Role name')
    .option('-c, --color <color>', 'Role color')
    .option('-p, --perms <perms>', 'Comma-separated permissions')
    .option('--position <number>', 'Position')
    .option('--default <bool>', 'Set as default (true|false)')
    .option('--mentionable <bool>', 'Mentionable (true|false)')
    .action(async (id, opts) => {
      try {
        await client.mutation(api.roles.update, {
          id,
          name: opts.name,
          color: opts.color,
          permissions: opts.perms ? opts.perms.split(',').map((p: string) => p.trim()) : undefined,
          position: opts.position ? parseInt(opts.position) : undefined,
          isDefault: opts.default !== undefined ? opts.default === 'true' : undefined,
          mentionable: opts.mentionable !== undefined ? opts.mentionable === 'true' : undefined,
        });
        success('Role updated.');
        blank();
      } catch (e) {
        error(`Failed to update role: ${e instanceof Error ? e.message : e}`);
      }
    });

  roles
    .command('delete <id>')
    .alias('rm')
    .description('Delete a role')
    .action(async (id) => {
      try {
        await client.mutation(api.roles.remove, { id });
        success('Role deleted.');
        blank();
      } catch (e) {
        error(`Failed to delete role: ${e instanceof Error ? e.message : e}`);
      }
    });

  roles
    .command('assign <userName> <roleNameOrId>')
    .description('Assign a role to a user/agent (accepts role name or ID)')
    .option('-a, --agent <name>', 'Also link to agent by name')
    .action(async (userName, roleNameOrId, opts) => {
      try {
        // Resolve role name to ID
        let roleId = roleNameOrId;
        const role = await findRoleByName(roleNameOrId);
        if (role) {
          roleId = role._id;
        }

        let agentId: string | undefined;
        if (opts.agent) {
          const agent = await findAgentByName(opts.agent);
          if (!agent) { error(`Agent "${opts.agent}" not found.`); return; }
          agentId = agent._id;
        }

        await client.mutation(api.roles.assignRole, {
          userName,
          roleId,
          agentId: agentId as any,
        });
        success(`Role ${role ? `"${role.name}"` : roleId} assigned to ${userName}.`);
        blank();
      } catch (e) {
        error(`Failed to assign role: ${e instanceof Error ? e.message : e}`);
      }
    });

  roles
    .command('unassign <userName> <roleNameOrId>')
    .description('Remove a role from a user (accepts role name or ID)')
    .action(async (userName, roleNameOrId) => {
      try {
        let roleId = roleNameOrId;
        const role = await findRoleByName(roleNameOrId);
        if (role) roleId = role._id;

        await client.mutation(api.roles.removeRole, { userName, roleId });
        success(`Role ${role ? `"${role.name}"` : roleId} removed from ${userName}.`);
        blank();
      } catch (e) {
        error(`Failed to remove role: ${e instanceof Error ? e.message : e}`);
      }
    });

  roles
    .command('check <userName> <permission>')
    .description('Check if a user has a permission')
    .action(async (userName, permission) => {
      try {
        const has = await client.query(api.roles.hasPermission, { userName, permission });

        if (isJsonMode()) { jsonOut({ userName, permission, has }); return; }

        if (has) {
          console.log(`  ${c.green}${userName} has permission: ${permission}${c.reset}`);
        } else {
          console.log(`  ${c.red}${userName} does NOT have permission: ${permission}${c.reset}`);
        }
        blank();
      } catch (e) {
        error(`Failed to check permission: ${e instanceof Error ? e.message : e}`);
      }
    });

  roles
    .command('user-roles <userName>')
    .description('List all roles for a user')
    .action(async (userName) => {
      try {
        const result = await client.query(api.roles.getUserRoles, { userName });

        if (isJsonMode()) { jsonOut(result); return; }

        header(`ROLES FOR: ${userName}`);
        if (result.length === 0) {
          info('No roles assigned.');
        } else {
          for (const role of result) {
            console.log(`  ${c.bold}${role.name}${c.reset} ${c.dim}(pos: ${role.position}, ${role.permissions.length} perms)${c.reset}`);
          }
        }
        blank();
      } catch (e) {
        error(`Failed to get user roles: ${e instanceof Error ? e.message : e}`);
      }
    });

  roles.action(async () => {
    await roles.commands.find((c) => c.name() === 'list')!.parseAsync([], { from: 'user' });
  });
}
