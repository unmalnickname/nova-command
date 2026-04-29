import type { Command } from 'commander';
import { client, api } from '../client.js';
import {
  header, success, error, blank, info, truncate, timeAgo, colors as c,
  isJsonMode, jsonOut, getDefaultUser,
} from '../format.js';

export function registerBookmarkCommands(program: Command) {
  const bookmarks = program
    .command('bookmarks')
    .alias('bm')
    .description('Manage message bookmarks');

  bookmarks
    .command('list')
    .alias('ls')
    .description('List your bookmarks')
    .option('-n, --name <name>', 'User name')
    .action(async (opts) => {
      try {
        const userName = opts.name || getDefaultUser();
        const result = await client.query(api.bookmarks.list, { userName });

        if (isJsonMode()) { jsonOut(result); return; }

        header(`BOOKMARKS (${userName})`);
        if (result.length === 0) {
          info('No bookmarks.');
          blank();
          return;
        }

        for (const bm of result) {
          if (!bm) continue;
          const msg = bm.message;
          const time = timeAgo(msg._creationTime);
          const channel = `${c.cyan}#${msg.channelName}${c.reset}`;
          const author = msg.isAgent
            ? `${c.cyan}${msg.authorName}${c.reset}`
            : `${c.bold}${msg.authorName}${c.reset}`;
          console.log(`  ${c.dim}${time}${c.reset}  ${channel}  ${author}: ${truncate(msg.content, 60)}`);
          if (bm.note) {
            console.log(`    ${c.yellow}Note: ${bm.note}${c.reset}`);
          }
          console.log(`    ${c.dim}MSG: ${msg._id}${c.reset}`);
          blank();
        }
        info(`${result.length} bookmarks`);
        blank();
      } catch (e) {
        error(`Failed to list bookmarks: ${e instanceof Error ? e.message : e}`);
      }
    });

  bookmarks
    .command('add <messageId>')
    .description('Bookmark a message')
    .option('-n, --name <name>', 'User name')
    .option('--note <note>', 'Add a note')
    .action(async (messageId, opts) => {
      try {
        await client.mutation(api.bookmarks.add, {
          messageId,
          userName: opts.name || getDefaultUser(),
          note: opts.note,
        });
        if (isJsonMode()) { jsonOut({ messageId, bookmarked: true }); return; }
        success('Message bookmarked.');
        blank();
      } catch (e) {
        error(`Failed to bookmark: ${e instanceof Error ? e.message : e}`);
      }
    });

  bookmarks
    .command('remove <messageId>')
    .alias('rm')
    .description('Remove a bookmark')
    .option('-n, --name <name>', 'User name')
    .action(async (messageId, opts) => {
      try {
        await client.mutation(api.bookmarks.remove, {
          messageId,
          userName: opts.name || getDefaultUser(),
        });
        if (isJsonMode()) { jsonOut({ messageId, removed: true }); return; }
        success('Bookmark removed.');
        blank();
      } catch (e) {
        error(`Failed to remove bookmark: ${e instanceof Error ? e.message : e}`);
      }
    });

  bookmarks
    .command('note <messageId> <note>')
    .description('Update bookmark note')
    .option('-n, --name <name>', 'User name')
    .action(async (messageId, note, opts) => {
      try {
        await client.mutation(api.bookmarks.updateNote, {
          messageId,
          userName: opts.name || getDefaultUser(),
          note,
        });
        if (isJsonMode()) { jsonOut({ messageId, note }); return; }
        success('Bookmark note updated.');
        blank();
      } catch (e) {
        error(`Failed to update note: ${e instanceof Error ? e.message : e}`);
      }
    });

  bookmarks.action(async () => {
    await bookmarks.commands.find((c) => c.name() === 'list')!.parseAsync([], { from: 'user' });
  });
}
