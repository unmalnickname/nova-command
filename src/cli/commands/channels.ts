import type { Command } from 'commander';
import { client, api, findChannelByName } from '../client.js';
import {
  header, table, success, error, shortId, blank, info,
  truncate, timeAgo, colors as c, statusBadge,
  isJsonMode, jsonOut, getDefaultUser,
} from '../format.js';

export function registerChannelCommands(program: Command) {
  const channels = program
    .command('channels')
    .description('Manage channels');

  channels
    .command('list')
    .alias('ls')
    .description('List all channels')
    .action(async () => {
      try {
        const result = await client.query(api.channels.list, {});

        header('CHANNELS');
        table(
          ['NAME', 'TYPE', 'DESCRIPTION', 'ID'],
          result.map((ch) => [
            `${c.bold}#${ch.name}${c.reset}`,
            statusBadge(ch.type),
            truncate(ch.description || '—', 30),
            shortId(ch._id),
          ])
        );
        blank();
        info(`${result.length} channels`);
        blank();
      } catch (e) {
        error(`Failed to list channels: ${e instanceof Error ? e.message : e}`);
      }
    });

  channels
    .command('create <name>')
    .description('Create a channel')
    .option('-t, --type <type>', 'Channel type (text|voice)', 'text')
    .option('-d, --desc <description>', 'Channel description')
    .action(async (name, opts) => {
      try {
        const id = await client.mutation(api.channels.create, {
          name,
          type: opts.type,
          description: opts.desc,
        });
        success(`Channel #${name} created.`);
        info(`ID: ${id}`);
        blank();
      } catch (e) {
        error(`Failed to create channel: ${e instanceof Error ? e.message : e}`);
      }
    });

  channels
    .command('messages <channel>')
    .alias('msg')
    .description('Show messages in a channel')
    .option('-l, --limit <number>', 'Number of messages', '20')
    .action(async (channel, opts) => {
      try {
        const ch = await findChannelByName(channel);
        if (!ch) {
          error(`Channel "${channel}" not found.`);
          return;
        }

        const messages = await client.query(api.messages.listByChannel, {
          channelId: ch._id,
        });

        const limit = parseInt(opts.limit);
        const recent = messages.slice(-limit);

        header(`#${ch.name}`);
        if (recent.length === 0) {
          info('No messages.');
        } else {
          for (const msg of recent) {
            if (msg.isDeleted) continue;
            const time = `${c.dim}${timeAgo(msg._creationTime)}${c.reset}`;
            const author = msg.isAgent
              ? `${c.cyan}${msg.authorName}${c.reset}`
              : `${c.bold}${msg.authorName}${c.reset}`;
            const edited = msg.editedAt ? ` ${c.dim}(edited)${c.reset}` : '';
            console.log(`  ${time}  ${author}: ${msg.content}${edited}`);
          }
        }
        blank();
        info(`${recent.length} messages shown (${messages.length} total)`);
        blank();
      } catch (e) {
        error(`Failed to get messages: ${e instanceof Error ? e.message : e}`);
      }
    });

  channels
    .command('update <channel>')
    .description('Update a channel (by name)')
    .option('-n, --name <name>', 'New channel name')
    .option('-d, --desc <description>', 'New description')
    .action(async (channel, opts) => {
      try {
        const ch = await findChannelByName(channel);
        if (!ch) {
          error(`Channel "${channel}" not found.`);
          return;
        }

        await client.mutation(api.channels.update, {
          id: ch._id,
          name: opts.name,
          description: opts.desc,
        });
        success(`Channel #${ch.name} updated.`);
        blank();
      } catch (e) {
        error(`Failed to update channel: ${e instanceof Error ? e.message : e}`);
      }
    });

  channels
    .command('unread <channel>')
    .description('Get unread count for a channel')
    .option('-n, --name <name>', 'User name')
    .action(async (channel, opts) => {
      try {
        const ch = await findChannelByName(channel);
        if (!ch) { error(`Channel "${channel}" not found.`); return; }

        const count = await client.query(api.channels.getUnreadCount, {
          channelId: ch._id,
          userName: opts.name || getDefaultUser(),
        });

        if (count === 0) {
          console.log(`  ${c.green}#${ch.name} — all caught up${c.reset}`);
        } else {
          console.log(`  ${c.yellow}#${ch.name} — ${count} unread message${count > 1 ? 's' : ''}${c.reset}`);
        }
        blank();
      } catch (e) {
        error(`Failed to check unread: ${e instanceof Error ? e.message : e}`);
      }
    });

  channels
    .command('unread-all')
    .description('Get unread counts for all channels')
    .option('-n, --name <name>', 'User name')
    .action(async (opts) => {
      try {
        const counts = await client.query(api.channels.getAllUnreadCounts, { userName: opts.name || getDefaultUser() });
        const allChannels = await client.query(api.channels.list, {});
        const channelMap = new Map(allChannels.map((ch) => [ch._id, ch]));

        header('UNREAD MESSAGES');
        let totalUnread = 0;
        for (const [channelId, count] of Object.entries(counts)) {
          if (count === 0) continue;
          totalUnread += count as number;
          const ch = channelMap.get(channelId);
          const name = ch ? ch.name : channelId;
          console.log(`  ${c.yellow}${count}${c.reset}  ${c.bold}#${name}${c.reset}`);
        }
        if (totalUnread === 0) {
          info('All caught up!');
        } else {
          blank();
          info(`${totalUnread} total unread`);
        }
        blank();
      } catch (e) {
        error(`Failed to check unread: ${e instanceof Error ? e.message : e}`);
      }
    });

  channels
    .command('read <channel>')
    .description('Mark a channel as read')
    .option('-n, --name <name>', 'User name')
    .action(async (channel, opts) => {
      try {
        const ch = await findChannelByName(channel);
        if (!ch) { error(`Channel "${channel}" not found.`); return; }

        await client.mutation(api.channels.markAsRead, {
          channelId: ch._id,
          userName: opts.name || getDefaultUser(),
        });
        success(`#${ch.name} marked as read.`);
        blank();
      } catch (e) {
        error(`Failed to mark as read: ${e instanceof Error ? e.message : e}`);
      }
    });

  channels
    .command('mute <channel>')
    .description('Mute a channel')
    .option('-n, --name <name>', 'User name')
    .action(async (channel, opts) => {
      try {
        const ch = await findChannelByName(channel);
        if (!ch) { error(`Channel "${channel}" not found.`); return; }

        await client.mutation(api.channels.mute, {
          channelId: ch._id,
          userName: opts.name || getDefaultUser(),
        });
        success(`#${ch.name} muted.`);
        blank();
      } catch (e) {
        error(`Failed to mute channel: ${e instanceof Error ? e.message : e}`);
      }
    });

  channels
    .command('unmute <channel>')
    .description('Unmute a channel')
    .option('-n, --name <name>', 'User name')
    .action(async (channel, opts) => {
      try {
        const ch = await findChannelByName(channel);
        if (!ch) { error(`Channel "${channel}" not found.`); return; }

        await client.mutation(api.channels.unmute, {
          channelId: ch._id,
          userName: opts.name || getDefaultUser(),
        });
        success(`#${ch.name} unmuted.`);
        blank();
      } catch (e) {
        error(`Failed to unmute channel: ${e instanceof Error ? e.message : e}`);
      }
    });

  channels
    .command('muted')
    .description('List muted channels')
    .option('-n, --name <name>', 'User name')
    .action(async (opts) => {
      try {
        const mutedIds = await client.query(api.channels.getMutedChannels, { userName: opts.name || getDefaultUser() });
        const allChannels = await client.query(api.channels.list, {});
        const channelMap = new Map(allChannels.map((ch) => [ch._id, ch]));

        header('MUTED CHANNELS');
        if (mutedIds.length === 0) {
          info('No muted channels.');
        } else {
          for (const id of mutedIds) {
            const ch = channelMap.get(id);
            console.log(`  ${c.dim}🔇${c.reset} #${ch?.name || id}`);
          }
          blank();
          info(`${mutedIds.length} muted`);
        }
        blank();
      } catch (e) {
        error(`Failed to list muted: ${e instanceof Error ? e.message : e}`);
      }
    });

  channels.action(async () => {
    await channels.commands.find((c) => c.name() === 'list')!.parseAsync([], { from: 'user' });
  });

  // Top-level send command
  program
    .command('send <channel> <message>')
    .description('Send a message to a channel (shows recent messages first)')
    .option('-n, --name <name>', 'Author name')
    .option('--no-preview', 'Skip message preview')
    .action(async (channel, message, opts) => {
      try {
        const ch = await findChannelByName(channel);
        if (!ch) {
          error(`Channel "${channel}" not found.`);
          return;
        }

        // Show last 3 messages as preview (saves typing channel name twice)
        if (opts.preview !== false) {
          const messages = await client.query(api.messages.listByChannel, { channelId: ch._id });
          const recent = messages.filter((m) => !m.isDeleted).slice(-3);
          if (recent.length > 0) {
            console.log(`  ${c.dim}--- #${ch.name} (last ${recent.length}) ---${c.reset}`);
            for (const msg of recent) {
              const author = msg.isAgent
                ? `${c.cyan}${msg.authorName}${c.reset}`
                : `${c.bold}${msg.authorName}${c.reset}`;
              console.log(`  ${c.dim}${timeAgo(msg._creationTime)}${c.reset}  ${author}: ${truncate(msg.content, 60)}`);
            }
            console.log(`  ${c.dim}${'─'.repeat(40)}${c.reset}`);
          }
        }

        await client.mutation(api.messages.send, {
          channelId: ch._id,
          authorName: opts.name || getDefaultUser(),
          isAgent: false,
          content: message,
        });
        success(`Message sent to #${ch.name}`);
        blank();
      } catch (e) {
        error(`Failed to send message: ${e instanceof Error ? e.message : e}`);
      }
    });
}
