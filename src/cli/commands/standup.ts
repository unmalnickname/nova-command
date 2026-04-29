import type { Command } from 'commander';
import { client, api } from '../client.js';
import {
  header, success, error, blank, info, colors as c, statusBadge,
  isJsonMode, jsonOut,
} from '../format.js';

export function registerStandupCommands(program: Command) {
  const standup = program
    .command('standup')
    .description('Daily standup reports');

  standup
    .command('today')
    .description('View today\'s standup')
    .action(async () => {
      try {
        const result = await client.query(api.standups.getToday, {});

        if (isJsonMode()) { jsonOut(result); return; }

        if (!result) {
          info('No standup generated today. Run: nova standup generate');
          blank();
          return;
        }

        printStandup(result);
      } catch (e) {
        error(`Failed to get standup: ${e instanceof Error ? e.message : e}`);
      }
    });

  standup
    .command('generate')
    .description('Generate a standup report (uses AI if configured)')
    .option('-d, --date <date>', 'Date (YYYY-MM-DD, defaults to today)')
    .action(async (opts) => {
      try {
        info('Generating standup report...');
        const result = await client.action(api.standups.generate, {
          date: opts.date,
        });

        if (isJsonMode()) { jsonOut(result); return; }

        if (result.success) {
          success(result.message);
        } else {
          info(result.message);
        }
        blank();
        printStandup(result.standup);
      } catch (e) {
        error(`Failed to generate standup: ${e instanceof Error ? e.message : e}`);
      }
    });

  standup
    .command('get <date>')
    .description('Get standup by date (YYYY-MM-DD)')
    .action(async (date) => {
      try {
        const result = await client.query(api.standups.getByDate, { date });

        if (isJsonMode()) { jsonOut(result); return; }

        if (!result) {
          info(`No standup found for ${date}.`);
          blank();
          return;
        }

        printStandup(result);
      } catch (e) {
        error(`Failed to get standup: ${e instanceof Error ? e.message : e}`);
      }
    });

  standup
    .command('list')
    .alias('ls')
    .description('List recent standups')
    .option('-l, --limit <number>', 'Number of standups', '7')
    .action(async (opts) => {
      try {
        const result = await client.query(api.standups.listRecent, {
          limit: parseInt(opts.limit),
        });

        if (isJsonMode()) { jsonOut(result); return; }

        header('RECENT STANDUPS');
        if (result.length === 0) {
          info('No standups found.');
          blank();
          return;
        }

        for (const s of result) {
          console.log(`  ${c.bold}${s.date}${c.reset}  ${c.dim}${s.summary.slice(0, 80)}${s.summary.length > 80 ? '...' : ''}${c.reset}`);
        }
        blank();
        info(`${result.length} standups`);
        blank();
      } catch (e) {
        error(`Failed to list standups: ${e instanceof Error ? e.message : e}`);
      }
    });

  standup.action(async () => {
    await standup.commands.find((c) => c.name() === 'today')!.parseAsync([], { from: 'user' });
  });
}

function printStandup(standup: any) {
  header(`STANDUP: ${standup.date}`);
  blank();
  console.log(`  ${c.bold}Summary${c.reset}`);
  console.log(`  ${standup.summary}`);
  blank();

  if (standup.highlights?.length) {
    console.log(`  ${c.bold}Highlights${c.reset}`);
    for (const h of standup.highlights) {
      console.log(`  ${c.green}*${c.reset} ${h}`);
    }
    blank();
  }

  if (standup.agentUpdates?.length) {
    console.log(`  ${c.bold}Agent Updates${c.reset}`);
    for (const agent of standup.agentUpdates) {
      const status = statusBadge(agent.status);
      console.log(`  ${c.bold}${agent.agentName}${c.reset} ${status}`);
      console.log(`    ${c.dim}Tasks:${c.reset} ${agent.tasksCompleted} done, ${agent.tasksInProgress} in progress`);
      console.log(`    ${agent.summary}`);
      blank();
    }
  }
}
