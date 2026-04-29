import type { Command } from 'commander';
import { client, api } from '../client.js';
import {
  header, table, success, error, shortId, blank, info, colors as c,
  isJsonMode, jsonOut, getDefaultUser,
} from '../format.js';

export function registerEmojiCommands(program: Command) {
  const emoji = program
    .command('emoji')
    .description('Manage custom emoji');

  emoji
    .command('list')
    .alias('ls')
    .description('List all custom emoji')
    .option('-c, --category <category>', 'Filter by category')
    .action(async (opts) => {
      try {
        const result = await client.query(api.emoji.list, {
          category: opts.category,
        });

        if (isJsonMode()) { jsonOut(result); return; }

        header('CUSTOM EMOJI');
        if (result.length === 0) {
          info('No custom emoji found.');
          blank();
          return;
        }

        table(
          ['NAME', 'CATEGORY', 'UPLOADED BY', 'ANIMATED', 'ID'],
          result.map((e) => [
            `:${c.bold}${e.name}${c.reset}:`,
            e.category || '—',
            e.uploadedBy,
            e.animated ? `${c.green}yes${c.reset}` : `${c.dim}no${c.reset}`,
            shortId(e._id),
          ])
        );
        blank();
        info(`${result.length} emoji`);
        blank();
      } catch (e) {
        error(`Failed to list emoji: ${e instanceof Error ? e.message : e}`);
      }
    });

  emoji
    .command('get <name>')
    .description('Get emoji details by name')
    .action(async (name) => {
      try {
        const result = await client.query(api.emoji.getByName, { name });

        if (isJsonMode()) { jsonOut(result); return; }

        if (!result) {
          error(`Emoji ":${name}:" not found.`);
          return;
        }

        header(`EMOJI: :${result.name}:`);
        console.log(`  ${c.dim}ID:${c.reset}         ${result._id}`);
        console.log(`  ${c.dim}Name:${c.reset}       :${result.name}:`);
        console.log(`  ${c.dim}Image URL:${c.reset}  ${result.imageUrl}`);
        console.log(`  ${c.dim}Category:${c.reset}   ${result.category || '—'}`);
        console.log(`  ${c.dim}Animated:${c.reset}   ${result.animated ? 'yes' : 'no'}`);
        console.log(`  ${c.dim}Uploaded by:${c.reset} ${result.uploadedBy}`);
        blank();
      } catch (e) {
        error(`Failed to get emoji: ${e instanceof Error ? e.message : e}`);
      }
    });

  emoji
    .command('update <emojiId>')
    .description('Update emoji metadata')
    .option('-n, --name <name>', 'New name')
    .option('-c, --category <category>', 'Category')
    .action(async (emojiId, opts) => {
      try {
        await client.mutation(api.emoji.update, {
          emojiId,
          name: opts.name,
          category: opts.category,
        });
        success('Emoji updated.');
        blank();
      } catch (e) {
        error(`Failed to update emoji: ${e instanceof Error ? e.message : e}`);
      }
    });

  emoji
    .command('delete <emojiId>')
    .alias('rm')
    .description('Delete a custom emoji')
    .option('-n, --name <name>', 'Deleter name (must be uploader)')
    .action(async (emojiId, opts) => {
      try {
        await client.mutation(api.emoji.remove, {
          emojiId,
          deleterName: opts.name || getDefaultUser(),
        });
        success('Emoji deleted.');
        blank();
      } catch (e) {
        error(`Failed to delete emoji: ${e instanceof Error ? e.message : e}`);
      }
    });

  emoji
    .command('categories')
    .description('List emoji categories')
    .action(async () => {
      try {
        const result = await client.query(api.emoji.getCategories, {});

        if (isJsonMode()) { jsonOut(result); return; }

        header('EMOJI CATEGORIES');
        if (result.length === 0) {
          info('No categories found.');
        } else {
          for (const cat of result) {
            console.log(`  ${c.cyan}${cat}${c.reset}`);
          }
        }
        blank();
      } catch (e) {
        error(`Failed to list categories: ${e instanceof Error ? e.message : e}`);
      }
    });

  emoji.action(async () => {
    await emoji.commands.find((c) => c.name() === 'list')!.parseAsync([], { from: 'user' });
  });
}
