import type { Command } from 'commander';
import { client, api } from '../client.js';
import {
  header, table, success, error, shortId, blank, info, colors as c,
  isJsonMode, jsonOut,
} from '../format.js';

export function registerCategoryCommands(program: Command) {
  const categories = program
    .command('categories')
    .alias('cats')
    .description('Manage channel categories');

  categories
    .command('list')
    .alias('ls')
    .description('List all categories with channels')
    .action(async () => {
      try {
        const result = await client.query(api.categories.listWithChannels, {});

        if (isJsonMode()) { jsonOut(result); return; }

        header('CATEGORIES');
        if (result.length === 0) {
          info('No categories found.');
          blank();
          return;
        }

        for (const cat of result) {
          console.log(`  ${c.bold}${cat.name}${c.reset}  ${c.dim}(order: ${cat.order || 0})${c.reset}  ${shortId(cat._id)}`);
          if (cat.channels.length === 0) {
            console.log(`    ${c.dim}(no channels)${c.reset}`);
          } else {
            for (const ch of cat.channels) {
              const typeIcon = ch.type === 'voice' ? '🔊' : ch.type === 'locked' ? '🔒' : '#';
              console.log(`    ${c.cyan}${typeIcon} ${ch.name}${c.reset}  ${c.dim}${ch.description || ''}${c.reset}`);
            }
          }
          blank();
        }
        info(`${result.length} categories`);
        blank();
      } catch (e) {
        error(`Failed to list categories: ${e instanceof Error ? e.message : e}`);
      }
    });

  categories
    .command('create <name>')
    .description('Create a category')
    .option('-o, --order <number>', 'Sort order', '0')
    .action(async (name, opts) => {
      try {
        const id = await client.mutation(api.categories.create, {
          name,
          order: parseInt(opts.order),
        });
        if (isJsonMode()) { jsonOut({ id, name }); return; }
        success(`Category created: ${name}`);
        info(`ID: ${id}`);
        blank();
      } catch (e) {
        error(`Failed to create category: ${e instanceof Error ? e.message : e}`);
      }
    });

  categories
    .command('update <id>')
    .description('Update a category')
    .option('-n, --name <name>', 'Category name')
    .option('-o, --order <number>', 'Sort order')
    .option('--collapsed <bool>', 'Collapsed state (true|false)')
    .action(async (id, opts) => {
      try {
        await client.mutation(api.categories.update, {
          id,
          name: opts.name,
          order: opts.order ? parseInt(opts.order) : undefined,
          isCollapsed: opts.collapsed !== undefined ? opts.collapsed === 'true' : undefined,
        });
        success('Category updated.');
        blank();
      } catch (e) {
        error(`Failed to update category: ${e instanceof Error ? e.message : e}`);
      }
    });

  categories
    .command('delete <id>')
    .alias('rm')
    .description('Delete a category (channels are unlinked)')
    .action(async (id) => {
      try {
        await client.mutation(api.categories.remove, { id });
        success('Category deleted.');
        blank();
      } catch (e) {
        error(`Failed to delete category: ${e instanceof Error ? e.message : e}`);
      }
    });

  categories.action(async () => {
    await categories.commands.find((c) => c.name() === 'list')!.parseAsync([], { from: 'user' });
  });
}
