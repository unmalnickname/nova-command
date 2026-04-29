import type { Command } from 'commander';
import { client, api, findChannelByName } from '../client.js';
import {
  header, error, blank, info, truncate, timeAgo, colors as c,
  isJsonMode, jsonOut,
} from '../format.js';

export function registerSearchCommands(program: Command) {
  program
    .command('search <query>')
    .description('Search messages across channels (Discord-style filters)')
    .option('-c, --channel <channel>', 'Limit to channel (by name)')
    .option('-f, --from <author>', 'Filter by author name')
    .option('--has-link', 'Only messages with URLs')
    .option('--has-image', 'Only messages with images')
    .option('--has-file', 'Only messages with file attachments')
    .option('--before <date>', 'Messages before date (YYYY-MM-DD)')
    .option('--after <date>', 'Messages after date (YYYY-MM-DD)')
    .option('-l, --limit <number>', 'Max results', '25')
    .action(async (query, opts) => {
      try {
        let channelId: string | undefined;
        if (opts.channel) {
          const ch = await findChannelByName(opts.channel);
          if (!ch) {
            error(`Channel "${opts.channel}" not found.`);
            return;
          }
          channelId = ch._id;
        }

        const filters: Record<string, unknown> = {};
        if (opts.from) filters.from = opts.from;
        if (opts.hasLink) filters.hasLink = true;
        if (opts.hasImage) filters.hasImage = true;
        if (opts.hasFile) filters.hasFile = true;
        if (opts.before) filters.before = new Date(opts.before).getTime();
        if (opts.after) filters.after = new Date(opts.after).getTime();

        const result = await client.query(api.messages.search, {
          query,
          channelId: channelId as any,
          limit: parseInt(opts.limit),
          filters: Object.keys(filters).length > 0 ? filters as any : undefined,
        });

        if (isJsonMode()) { jsonOut(result); return; }

        header(`SEARCH: "${query}"`);
        if (result.length === 0) {
          info('No results found.');
          blank();
          return;
        }

        for (const msg of result) {
          const time = `${c.dim}${timeAgo(msg._creationTime)}${c.reset}`;
          const channel = `${c.cyan}#${msg.channelName}${c.reset}`;
          const author = msg.isAgent
            ? `${c.cyan}${msg.authorName}${c.reset}`
            : `${c.bold}${msg.authorName}${c.reset}`;
          const content = truncate(msg.content, 80);
          const flags: string[] = [];
          if (msg.hasLink) flags.push(`${c.blue}link${c.reset}`);
          if (msg.hasImage) flags.push(`${c.magenta}image${c.reset}`);
          if (msg.attachments?.length) flags.push(`${c.yellow}file${c.reset}`);
          const flagStr = flags.length ? ` [${flags.join(', ')}]` : '';
          console.log(`  ${time}  ${channel}  ${author}: ${content}${flagStr}`);
        }
        blank();
        info(`${result.length} results`);
        blank();
      } catch (e) {
        error(`Failed to search: ${e instanceof Error ? e.message : e}`);
      }
    });
}
