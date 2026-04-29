import type { Command } from 'commander';
import { client, api } from '../client.js';
import {
  header, table, success, error, shortId, blank, info, colors as c,
  isJsonMode, jsonOut,
} from '../format.js';

export function registerServerCommands(program: Command) {
  const servers = program
    .command('servers')
    .description('Manage servers');

  servers
    .command('list')
    .alias('ls')
    .description('List all servers')
    .action(async () => {
      try {
        const result = await client.query(api.servers.list, {});

        if (isJsonMode()) { jsonOut(result); return; }

        header('SERVERS');
        if (result.length === 0) {
          info('No servers found.');
          blank();
          return;
        }

        table(
          ['', 'NAME', 'DESCRIPTION', 'ID'],
          result.map((s) => [
            s.isActive ? `${c.green}*${c.reset}` : ' ',
            `${c.bold}${s.name}${c.reset}`,
            s.description || '—',
            shortId(s._id),
          ])
        );
        blank();

        const active = result.find((s) => s.isActive);
        if (active) info(`Active: ${active.name}`);
        info(`${result.length} servers`);
        blank();
      } catch (e) {
        error(`Failed to list servers: ${e instanceof Error ? e.message : e}`);
      }
    });

  servers
    .command('get <id>')
    .description('Get server details')
    .action(async (id) => {
      try {
        const server = await client.query(api.servers.get, { id });
        if (!server) { error('Server not found.'); return; }

        if (isJsonMode()) { jsonOut(server); return; }

        header(`SERVER: ${server.name}`);
        console.log(`  ${c.dim}ID:${c.reset}          ${server._id}`);
        if (server.icon) console.log(`  ${c.dim}Icon:${c.reset}        ${server.icon}`);
        if (server.color) console.log(`  ${c.dim}Color:${c.reset}       ${server.color}`);
        if (server.description) console.log(`  ${c.dim}Description:${c.reset} ${server.description}`);
        console.log(`  ${c.dim}Active:${c.reset}      ${server.isActive ? `${c.green}yes${c.reset}` : `${c.dim}no${c.reset}`}`);
        blank();
      } catch (e) {
        error(`Failed to get server: ${e instanceof Error ? e.message : e}`);
      }
    });

  servers
    .command('create <name>')
    .description('Create a new server')
    .option('-d, --desc <description>', 'Server description')
    .option('-i, --icon <icon>', 'Server icon')
    .option('-c, --color <color>', 'Server color')
    .action(async (name, opts) => {
      try {
        const id = await client.mutation(api.servers.create, {
          name,
          description: opts.desc,
          icon: opts.icon,
          color: opts.color,
        });

        if (isJsonMode()) { jsonOut({ id, name }); return; }
        success(`Server created: ${name}`);
        info(`ID: ${id}`);
        blank();
      } catch (e) {
        error(`Failed to create server: ${e instanceof Error ? e.message : e}`);
      }
    });

  servers
    .command('update <id>')
    .description('Update a server')
    .option('-n, --name <name>', 'Server name')
    .option('-d, --desc <description>', 'Server description')
    .option('-i, --icon <icon>', 'Server icon')
    .option('-c, --color <color>', 'Server color')
    .action(async (id, opts) => {
      try {
        await client.mutation(api.servers.update, {
          id,
          name: opts.name,
          description: opts.desc,
          icon: opts.icon,
          color: opts.color,
        });
        success('Server updated.');
        blank();
      } catch (e) {
        error(`Failed to update server: ${e instanceof Error ? e.message : e}`);
      }
    });

  servers
    .command('delete <id>')
    .alias('rm')
    .description('Delete a server')
    .action(async (id) => {
      try {
        await client.mutation(api.servers.remove, { id });
        success('Server deleted.');
        blank();
      } catch (e) {
        error(`Failed to delete server: ${e instanceof Error ? e.message : e}`);
      }
    });

  servers
    .command('activate <id>')
    .description('Set a server as active')
    .action(async (id) => {
      try {
        await client.mutation(api.servers.setActive, { id });
        success('Server activated.');
        blank();
      } catch (e) {
        error(`Failed to activate server: ${e instanceof Error ? e.message : e}`);
      }
    });

  servers
    .command('join <inviteCode>')
    .description('Join a server via invite code')
    .action(async (inviteCode) => {
      try {
        const result = await client.mutation(api.servers.joinByInvite, { inviteCode });

        if (isJsonMode()) { jsonOut(result); return; }
        success(`Joined server: ${result.name}`);
        info(`ID: ${result.serverId}`);
        blank();
      } catch (e) {
        error(`Failed to join server: ${e instanceof Error ? e.message : e}`);
      }
    });

  servers.action(async () => {
    await servers.commands.find((c) => c.name() === 'list')!.parseAsync([], { from: 'user' });
  });
}
