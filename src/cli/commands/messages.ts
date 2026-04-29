import type { Command } from 'commander';
import { client, api, findChannelByName } from '../client.js';
import {
  header, success, error, blank, info, truncate, timeAgo, colors as c,
  isJsonMode, jsonOut, getDefaultUser,
} from '../format.js';

export function registerMessageCommands(program: Command) {
  const messages = program
    .command('messages')
    .alias('msg')
    .description('Advanced message operations');

  messages
    .command('edit <messageId> <content>')
    .description('Edit a message')
    .option('-n, --name <name>', 'Editor name (must be author)')
    .action(async (messageId, content, opts) => {
      try {
        await client.mutation(api.messages.edit, {
          messageId,
          content,
          editorName: opts.name || getDefaultUser(),
        });
        if (isJsonMode()) { jsonOut({ messageId, edited: true }); return; }
        success('Message edited.');
        blank();
      } catch (e) {
        error(`Failed to edit message: ${e instanceof Error ? e.message : e}`);
      }
    });

  messages
    .command('delete <messageId>')
    .alias('rm')
    .description('Delete a message (soft delete)')
    .option('-n, --name <name>', 'Deleter name (must be author)')
    .action(async (messageId, opts) => {
      try {
        await client.mutation(api.messages.remove, {
          messageId,
          deleterName: opts.name || getDefaultUser(),
        });
        if (isJsonMode()) { jsonOut({ messageId, deleted: true }); return; }
        success('Message deleted.');
        blank();
      } catch (e) {
        error(`Failed to delete message: ${e instanceof Error ? e.message : e}`);
      }
    });

  messages
    .command('pin <messageId>')
    .description('Pin/unpin a message')
    .option('-n, --name <name>', 'Pinner name')
    .action(async (messageId, opts) => {
      try {
        const result = await client.mutation(api.messages.pin, {
          messageId,
          pinnedBy: opts.name || getDefaultUser(),
        });
        if (isJsonMode()) { jsonOut({ messageId, pinned: result !== null }); return; }
        success(result !== null ? 'Message pinned.' : 'Message unpinned.');
        blank();
      } catch (e) {
        error(`Failed to pin message: ${e instanceof Error ? e.message : e}`);
      }
    });

  messages
    .command('pinned <channel>')
    .description('Show pinned messages in a channel')
    .action(async (channel) => {
      try {
        const ch = await findChannelByName(channel);
        if (!ch) { error(`Channel "${channel}" not found.`); return; }

        const result = await client.query(api.messages.getPinned, { channelId: ch._id });

        if (isJsonMode()) { jsonOut(result); return; }

        header(`PINNED IN #${ch.name}`);
        if (result.length === 0) {
          info('No pinned messages.');
          blank();
          return;
        }

        for (const msg of result) {
          if (!msg) continue;
          const time = timeAgo(msg._creationTime);
          const author = msg.isAgent
            ? `${c.cyan}${msg.authorName}${c.reset}`
            : `${c.bold}${msg.authorName}${c.reset}`;
          const pinnedBy = (msg as any).pinnedBy ? ` ${c.dim}(pinned by ${(msg as any).pinnedBy})${c.reset}` : '';
          console.log(`  ${c.dim}${time}${c.reset}  ${author}: ${truncate(msg.content, 70)}${pinnedBy}`);
          console.log(`    ${c.dim}ID: ${msg._id}${c.reset}`);
        }
        blank();
        info(`${result.length} pinned messages`);
        blank();
      } catch (e) {
        error(`Failed to get pinned messages: ${e instanceof Error ? e.message : e}`);
      }
    });

  messages
    .command('react <messageId> <emoji>')
    .description('Add/remove reaction on a message')
    .option('-n, --name <name>', 'User name')
    .action(async (messageId, emoji, opts) => {
      try {
        const result = await client.mutation(api.messages.addReaction, {
          messageId,
          emoji,
          userId: opts.name || getDefaultUser(),
        });
        if (isJsonMode()) { jsonOut({ messageId, emoji, toggled: result !== null }); return; }
        success(result !== null ? `Reaction ${emoji} added.` : `Reaction ${emoji} removed.`);
        blank();
      } catch (e) {
        error(`Failed to react: ${e instanceof Error ? e.message : e}`);
      }
    });

  messages
    .command('reply <messageId> <content>')
    .description('Reply to a message')
    .option('-n, --name <name>', 'Author name')
    .action(async (messageId, content, opts) => {
      try {
        // Get the original message to find its channel
        const original = await client.query(api.messages.get, { messageId });
        if (!original) { error('Original message not found.'); return; }

        const id = await client.mutation(api.messages.sendWithReply, {
          channelId: original.channelId,
          authorName: opts.name || getDefaultUser(),
          content,
          replyToId: messageId,
        });

        if (isJsonMode()) { jsonOut({ id, replyTo: messageId }); return; }
        success('Reply sent.');
        info(`ID: ${id}`);
        blank();
      } catch (e) {
        error(`Failed to reply: ${e instanceof Error ? e.message : e}`);
      }
    });

  messages
    .command('thread <messageId>')
    .description('Show thread replies on a message')
    .action(async (messageId) => {
      try {
        const replies = await client.query(api.messages.listThreadReplies, { threadId: messageId });

        if (isJsonMode()) { jsonOut(replies); return; }

        header(`THREAD (${replies.length} replies)`);
        if (replies.length === 0) {
          info('No replies in this thread.');
          blank();
          return;
        }

        for (const msg of replies) {
          const time = timeAgo(msg._creationTime);
          const author = msg.isAgent
            ? `${c.cyan}${msg.authorName}${c.reset}`
            : `${c.bold}${msg.authorName}${c.reset}`;
          console.log(`  ${c.dim}${time}${c.reset}  ${author}: ${msg.content}`);
        }
        blank();
      } catch (e) {
        error(`Failed to get thread: ${e instanceof Error ? e.message : e}`);
      }
    });

  messages.action(async () => {
    info('Usage: nova messages <edit|delete|pin|pinned|react|reply|thread>');
    blank();
  });
}
