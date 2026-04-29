import type { Command } from 'commander';
import { client, api, findChannelByName, findAgentByName } from '../client.js';
import {
  header, table, success, error, blank, info, timeAgo, colors as c,
  isJsonMode, jsonOut, statusDot,
} from '../format.js';

export function registerPresenceCommands(program: Command) {
  const presence = program
    .command('presence')
    .alias('who')
    .description('User & agent presence tracking');

  presence
    .command('online')
    .alias('ls')
    .description('Show who is online')
    .action(async () => {
      try {
        const result = await client.query(api.presence.getOnlineUsers, {});

        if (isJsonMode()) { jsonOut(result); return; }

        header('ONLINE USERS');
        if (result.length === 0) {
          info('No one is online.');
          blank();
          return;
        }

        // Resolve agent names
        const agents = await client.query(api.agents.list, {});
        const agentMap = new Map(agents.map((a) => [a._id, a]));

        table(
          ['', 'NAME', 'TYPE', 'LAST SEEN', 'CHANNEL'],
          result.map((p) => {
            const agent = p.agentId ? agentMap.get(p.agentId) : null;
            const name = p.userName || agent?.name || '?';
            const type = p.agentId ? `${c.cyan}agent${c.reset}` : 'user';
            const lastSeen = timeAgo(p.lastSeen);

            // Get channel name if present
            let channelStr = '—';
            if (p.currentChannel) {
              channelStr = `${c.dim}${p.currentChannel}${c.reset}`;
            }

            return [
              `${c.green}●${c.reset}`,
              `${c.bold}${name}${c.reset}`,
              type,
              lastSeen,
              channelStr,
            ];
          })
        );
        blank();
        info(`${result.length} online`);
        blank();
      } catch (e) {
        error(`Failed to get online users: ${e instanceof Error ? e.message : e}`);
      }
    });

  presence
    .command('check <name>')
    .description('Check presence for a user or agent')
    .action(async (name) => {
      try {
        // Try as agent first
        const agent = await findAgentByName(name);
        let result;
        if (agent) {
          result = await client.query(api.presence.getPresence, { agentId: agent._id });
        } else {
          result = await client.query(api.presence.getPresence, { userName: name });
        }

        if (isJsonMode()) { jsonOut(result); return; }

        if (!result) {
          info(`No presence record for "${name}".`);
          blank();
          return;
        }

        const dot = result.isOnline ? `${c.green}●${c.reset}` : `${c.dim}○${c.reset}`;
        const status = result.isOnline ? `${c.green}ONLINE${c.reset}` : `${c.dim}OFFLINE${c.reset}`;
        console.log(`  ${dot} ${c.bold}${name}${c.reset} — ${status}`);
        console.log(`  ${c.dim}Last seen:${c.reset} ${timeAgo(result.lastSeen)}`);
        blank();
      } catch (e) {
        error(`Failed to check presence: ${e instanceof Error ? e.message : e}`);
      }
    });

  presence
    .command('in-channel <channel>')
    .description('Show who is in a channel')
    .action(async (channel) => {
      try {
        const ch = await findChannelByName(channel);
        if (!ch) { error(`Channel "${channel}" not found.`); return; }

        const result = await client.query(api.presence.getUsersInChannel, { channelId: ch._id });

        if (isJsonMode()) { jsonOut(result); return; }

        header(`USERS IN #${ch.name}`);
        if (result.length === 0) {
          info('No one is in this channel.');
          blank();
          return;
        }

        for (const p of result) {
          const name = p.userName || (p.agentId ? `agent:${p.agentId}` : '?');
          console.log(`  ${c.green}●${c.reset} ${c.bold}${name}${c.reset}  ${c.dim}${timeAgo(p.lastSeen)}${c.reset}`);
        }
        blank();
        info(`${result.length} users`);
        blank();
      } catch (e) {
        error(`Failed to get channel users: ${e instanceof Error ? e.message : e}`);
      }
    });

  presence
    .command('set-offline <name>')
    .description('Set a user/agent offline')
    .action(async (name) => {
      try {
        const agent = await findAgentByName(name);
        let result;
        if (agent) {
          result = await client.mutation(api.presence.setOffline, { agentId: agent._id });
        } else {
          result = await client.mutation(api.presence.setOffline, { userName: name });
        }

        if (isJsonMode()) { jsonOut(result); return; }
        if (result.success) {
          success(`${name} set offline.`);
        } else {
          info(`No presence record found for ${name}.`);
        }
        blank();
      } catch (e) {
        error(`Failed to set offline: ${e instanceof Error ? e.message : e}`);
      }
    });

  presence
    .command('cleanup')
    .description('Clear stale presence records')
    .action(async () => {
      try {
        const result = await client.mutation(api.presence.clearStalePresence, {});
        if (isJsonMode()) { jsonOut(result); return; }
        success(`Cleared ${result.cleared} stale presence records.`);
        blank();
      } catch (e) {
        error(`Failed to cleanup: ${e instanceof Error ? e.message : e}`);
      }
    });

  presence.action(async () => {
    await presence.commands.find((c) => c.name() === 'online')!.parseAsync([], { from: 'user' });
  });
}
