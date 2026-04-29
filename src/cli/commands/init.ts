import type { Command } from 'commander';
import { client, api } from '../client.js';
import {
  success, error, blank, info, colors as c,
  isJsonMode, jsonOut, confirm, warn,
} from '../format.js';

export function registerInitCommands(program: Command) {
  const init = program
    .command('init')
    .description('Database initialization & seeding');

  init
    .command('seed')
    .description('Seed database with sample data (agents, channels, tasks)')
    .action(async () => {
      try {
        const result = await client.mutation(api.seed.run, {});
        if (isJsonMode()) { jsonOut(result); return; }
        if (result.success) {
          success('Database seeded successfully.');
          info(`Created ${(result as any).agents?.length || 0} agents, ${(result as any).channels?.length || 0} channels`);
        } else {
          info(result.message || 'Already seeded.');
        }
        blank();
      } catch (e) {
        error(`Failed to seed: ${e instanceof Error ? e.message : e}`);
      }
    });

  init
    .command('reseed')
    .description('Clear all data and prepare for re-seeding')
    .option('-y, --yes', 'Skip confirmation prompt')
    .action(async (opts) => {
      try {
        if (!opts.yes) {
          warn('This will DELETE ALL DATA in the database.');
          const ok = await confirm('Are you sure you want to reseed?');
          if (!ok) { info('Aborted.'); blank(); return; }
        }
        const result = await client.mutation(api.seed.reseed, {});
        if (isJsonMode()) { jsonOut(result); return; }
        if (result.success) {
          success('Database cleared.');
          info(result.message);
        }
        blank();
      } catch (e) {
        error(`Failed to reseed: ${e instanceof Error ? e.message : e}`);
      }
    });

  init
    .command('mission-control')
    .description('Set up mission-control channel with sample messages')
    .action(async () => {
      try {
        const result = await client.mutation(api.init.setupMissionControl, {});
        if (isJsonMode()) { jsonOut(result); return; }
        if (result.success) {
          success('Mission control channel created.');
          info(`Channel ID: ${result.channelId}`);
        } else {
          info(result.message || 'Channel already exists.');
        }
        blank();
      } catch (e) {
        error(`Failed to setup mission control: ${e instanceof Error ? e.message : e}`);
      }
    });

  init
    .command('channels')
    .description('Create default channels (general, announcements, dev-tasks, etc.)')
    .action(async () => {
      try {
        const result = await client.mutation(api.init.setupAllChannels, {});
        if (isJsonMode()) { jsonOut(result); return; }
        if (result.count === 0) {
          info('All default channels already exist.');
        } else {
          success(`Created ${result.count} channels.`);
          for (const ch of result.created) {
            console.log(`  ${c.green}+${c.reset} #${ch.name}`);
          }
        }
        blank();
      } catch (e) {
        error(`Failed to setup channels: ${e instanceof Error ? e.message : e}`);
      }
    });

  init
    .command('all')
    .description('Run full initialization (seed + mission-control + channels)')
    .action(async () => {
      try {
        info('Running full initialization...');
        blank();

        // 1. Seed
        const seedResult = await client.mutation(api.seed.run, {});
        if (seedResult.success) {
          success('1/3 Database seeded.');
        } else {
          info(`1/3 ${seedResult.message || 'Already seeded.'}`);
        }

        // 2. Mission control
        const mcResult = await client.mutation(api.init.setupMissionControl, {});
        if (mcResult.success) {
          success('2/3 Mission control channel created.');
        } else {
          info(`2/3 ${mcResult.message || 'Mission control already exists.'}`);
        }

        // 3. Channels
        const chResult = await client.mutation(api.init.setupAllChannels, {});
        if (chResult.count === 0) {
          info('3/3 All default channels already exist.');
        } else {
          success(`3/3 Created ${chResult.count} channels.`);
        }

        blank();
        success('Initialization complete.');
        blank();
      } catch (e) {
        error(`Failed to initialize: ${e instanceof Error ? e.message : e}`);
      }
    });

  init.action(async () => {
    info('Usage: nova init <seed|reseed|mission-control|channels|all>');
    blank();
  });
}
