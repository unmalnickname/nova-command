import type { Command } from 'commander';
import { client, api } from '../client.js';
import {
  header, success, error, blank, info, colors as c,
  isJsonMode, jsonOut,
} from '../format.js';

export function registerSettingsCommands(program: Command) {
  const settings = program
    .command('settings')
    .description('User settings & preferences');

  settings
    .command('get <user>')
    .description('Get settings for a user')
    .action(async (user) => {
      try {
        const result = await client.query(api.settings.get, { userName: user });

        if (isJsonMode()) { jsonOut(result); return; }

        header(`SETTINGS: ${user}`);
        if (!result) {
          info('No settings found (using defaults).');
        } else {
          console.log(`  ${c.dim}Status:${c.reset}       ${result.statusText || '—'}`);
          console.log(`  ${c.dim}Theme:${c.reset}        ${result.theme || 'default'}`);
          console.log(`  ${c.dim}Notifications:${c.reset} ${result.notifications !== false ? `${c.green}on${c.reset}` : `${c.red}off${c.reset}`}`);
        }

        // Notification preferences
        const notifs = await client.query(api.settings.getNotificationPreferences, { userName: user });
        blank();
        console.log(`  ${c.bold}Notification Preferences${c.reset}`);
        console.log(`  ${c.dim}All messages:${c.reset}  ${notifs.notifyAllMessages ? `${c.green}on${c.reset}` : `${c.dim}off${c.reset}`}`);
        console.log(`  ${c.dim}Mentions:${c.reset}      ${notifs.notifyMentions ? `${c.green}on${c.reset}` : `${c.dim}off${c.reset}`}`);
        console.log(`  ${c.dim}DMs:${c.reset}           ${notifs.notifyDMs ? `${c.green}on${c.reset}` : `${c.dim}off${c.reset}`}`);
        console.log(`  ${c.dim}Sound:${c.reset}         ${notifs.soundEnabled ? `${c.green}on${c.reset}` : `${c.dim}off${c.reset}`}`);
        console.log(`  ${c.dim}Desktop:${c.reset}       ${notifs.desktopNotifications ? `${c.green}on${c.reset}` : `${c.dim}off${c.reset}`}`);
        blank();
      } catch (e) {
        error(`Failed to get settings: ${e instanceof Error ? e.message : e}`);
      }
    });

  settings
    .command('update <user>')
    .description('Update user settings')
    .option('--theme <theme>', 'Theme (light|dark|system)')
    .option('--notifications <bool>', 'Enable notifications (true|false)')
    .option('--notify-all <bool>', 'Notify on all messages')
    .option('--notify-mentions <bool>', 'Notify on mentions')
    .option('--notify-dms <bool>', 'Notify on DMs')
    .option('--sound <bool>', 'Sound enabled')
    .option('--desktop <bool>', 'Desktop notifications')
    .action(async (user, opts) => {
      try {
        const parseBool = (v: string | undefined) => v === undefined ? undefined : v === 'true';

        await client.mutation(api.settings.update, {
          userName: user,
          theme: opts.theme,
          notifications: parseBool(opts.notifications),
          notifyAllMessages: parseBool(opts.notifyAll),
          notifyMentions: parseBool(opts.notifyMentions),
          notifyDMs: parseBool(opts.notifyDms),
          soundEnabled: parseBool(opts.sound),
          desktopNotifications: parseBool(opts.desktop),
        });

        if (isJsonMode()) { jsonOut({ user, updated: true }); return; }
        success(`Settings updated for ${user}.`);
        blank();
      } catch (e) {
        error(`Failed to update settings: ${e instanceof Error ? e.message : e}`);
      }
    });

  settings
    .command('status <user> [text]')
    .description('Set or clear status text (omit text to clear)')
    .action(async (user, text) => {
      try {
        if (text) {
          await client.mutation(api.settings.setStatusText, { userName: user, statusText: text });
          success(`Status set: "${text}"`);
        } else {
          await client.mutation(api.settings.clearStatusText, { userName: user });
          success('Status cleared.');
        }
        blank();
      } catch (e) {
        error(`Failed to update status: ${e instanceof Error ? e.message : e}`);
      }
    });

  settings.action(async () => {
    info('Usage: nova settings get <user> | update <user> [options] | status <user> [text]');
    blank();
  });
}
