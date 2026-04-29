import type { Command } from 'commander';
import { client, api, findAgentByName } from '../client.js';
import {
  header, table, success, error, blank, info, timeAgo, colors as c,
  isJsonMode, jsonOut, confirm, getDefaultUser,
} from '../format.js';

const MOD_ACTIONS = ['warn', 'mute', 'kick', 'ban', 'timeout'] as const;

export function registerModCommands(program: Command) {
  const mod = program
    .command('mod')
    .description('Moderation tools');

  mod
    .command('warn <target>')
    .description('Warn a user/agent')
    .option('-m, --moderator <name>', 'Moderator name')
    .option('-r, --reason <reason>', 'Reason')
    .action(async (target, opts) => {
      try {
        const agent = await findAgentByName(target);
        await client.mutation(api.moderation.warn, {
          targetUserName: target,
          targetAgentId: agent?._id as any,
          moderatorName: opts.moderator || getDefaultUser(),
          reason: opts.reason,
        });
        if (isJsonMode()) { jsonOut({ action: 'warn', target }); return; }
        success(`Warned ${target}${opts.reason ? `: ${opts.reason}` : ''}`);
        blank();
      } catch (e) {
        error(`Failed to warn: ${e instanceof Error ? e.message : e}`);
      }
    });

  mod
    .command('mute <target>')
    .description('Mute a user/agent')
    .option('-m, --moderator <name>', 'Moderator name')
    .option('-r, --reason <reason>', 'Reason')
    .option('-d, --duration <seconds>', 'Duration in seconds')
    .action(async (target, opts) => {
      try {
        const agent = await findAgentByName(target);
        await client.mutation(api.moderation.mute, {
          targetUserName: target,
          targetAgentId: agent?._id as any,
          moderatorName: opts.moderator || getDefaultUser(),
          reason: opts.reason,
          duration: opts.duration ? parseInt(opts.duration) : undefined,
        });
        if (isJsonMode()) { jsonOut({ action: 'mute', target }); return; }
        const dur = opts.duration ? ` for ${opts.duration}s` : ' indefinitely';
        success(`Muted ${target}${dur}`);
        blank();
      } catch (e) {
        error(`Failed to mute: ${e instanceof Error ? e.message : e}`);
      }
    });

  mod
    .command('unmute <target>')
    .description('Unmute a user/agent')
    .option('-m, --moderator <name>', 'Moderator name')
    .action(async (target, opts) => {
      try {
        const result = await client.mutation(api.moderation.unmute, {
          targetUserName: target,
          moderatorName: opts.moderator || getDefaultUser(),
        });
        if (isJsonMode()) { jsonOut(result); return; }
        success(`Unmuted ${target} (${result.unmutedCount} mute(s) cleared)`);
        blank();
      } catch (e) {
        error(`Failed to unmute: ${e instanceof Error ? e.message : e}`);
      }
    });

  mod
    .command('kick <target>')
    .description('Kick a user/agent')
    .option('-m, --moderator <name>', 'Moderator name')
    .option('-r, --reason <reason>', 'Reason')
    .option('-y, --yes', 'Skip confirmation prompt')
    .action(async (target, opts) => {
      try {
        if (!opts.yes) {
          const ok = await confirm(`Kick ${target}?`);
          if (!ok) { info('Aborted.'); blank(); return; }
        }
        const agent = await findAgentByName(target);
        await client.mutation(api.moderation.kick, {
          targetUserName: target,
          targetAgentId: agent?._id as any,
          moderatorName: opts.moderator || getDefaultUser(),
          reason: opts.reason,
        });
        if (isJsonMode()) { jsonOut({ action: 'kick', target }); return; }
        success(`Kicked ${target}${opts.reason ? `: ${opts.reason}` : ''}`);
        blank();
      } catch (e) {
        error(`Failed to kick: ${e instanceof Error ? e.message : e}`);
      }
    });

  mod
    .command('ban <target>')
    .description('Ban a user/agent')
    .option('-m, --moderator <name>', 'Moderator name')
    .option('-r, --reason <reason>', 'Reason')
    .option('-y, --yes', 'Skip confirmation prompt')
    .action(async (target, opts) => {
      try {
        if (!opts.yes) {
          const ok = await confirm(`Ban ${target}? This is a destructive action.`);
          if (!ok) { info('Aborted.'); blank(); return; }
        }
        const agent = await findAgentByName(target);
        await client.mutation(api.moderation.ban, {
          targetUserName: target,
          targetAgentId: agent?._id as any,
          moderatorName: opts.moderator || getDefaultUser(),
          reason: opts.reason,
        });
        if (isJsonMode()) { jsonOut({ action: 'ban', target }); return; }
        success(`Banned ${target}${opts.reason ? `: ${opts.reason}` : ''}`);
        blank();
      } catch (e) {
        error(`Failed to ban: ${e instanceof Error ? e.message : e}`);
      }
    });

  mod
    .command('unban <target>')
    .description('Unban a user/agent')
    .option('-m, --moderator <name>', 'Moderator name')
    .action(async (target, opts) => {
      try {
        const result = await client.mutation(api.moderation.unban, {
          targetUserName: target,
          moderatorName: opts.moderator || getDefaultUser(),
        });
        if (isJsonMode()) { jsonOut(result); return; }
        success(`Unbanned ${target} (${result.unbannedCount} ban(s) cleared)`);
        blank();
      } catch (e) {
        error(`Failed to unban: ${e instanceof Error ? e.message : e}`);
      }
    });

  mod
    .command('timeout <target>')
    .description('Timeout a user/agent')
    .requiredOption('-d, --duration <seconds>', 'Duration in seconds')
    .option('-m, --moderator <name>', 'Moderator name')
    .option('-r, --reason <reason>', 'Reason')
    .action(async (target, opts) => {
      try {
        const agent = await findAgentByName(target);
        await client.mutation(api.moderation.timeout, {
          targetUserName: target,
          targetAgentId: agent?._id as any,
          moderatorName: opts.moderator || getDefaultUser(),
          reason: opts.reason,
          duration: parseInt(opts.duration),
        });
        if (isJsonMode()) { jsonOut({ action: 'timeout', target, duration: parseInt(opts.duration) }); return; }
        success(`Timed out ${target} for ${opts.duration}s`);
        blank();
      } catch (e) {
        error(`Failed to timeout: ${e instanceof Error ? e.message : e}`);
      }
    });

  mod
    .command('history <target>')
    .description('View moderation history for a user')
    .option('-l, --limit <number>', 'Max entries', '20')
    .action(async (target, opts) => {
      try {
        const result = await client.query(api.moderation.getActions, {
          targetUserName: target,
          limit: parseInt(opts.limit),
        });

        if (isJsonMode()) { jsonOut(result); return; }

        header(`MOD HISTORY: ${target}`);
        if (result.length === 0) {
          info('No moderation actions found.');
          blank();
          return;
        }

        table(
          ['TIME', 'ACTION', 'MODERATOR', 'REASON'],
          result.map((a) => [
            timeAgo(a._creationTime),
            actionBadge(a.action),
            a.moderatorName,
            a.reason || '—',
          ])
        );
        blank();
      } catch (e) {
        error(`Failed to get history: ${e instanceof Error ? e.message : e}`);
      }
    });

  mod
    .command('log')
    .description('View all moderation actions')
    .option('-a, --action <action>', `Filter by action (${MOD_ACTIONS.join('|')})`)
    .option('-l, --limit <number>', 'Max entries', '30')
    .action(async (opts) => {
      try {
        if (opts.action && !MOD_ACTIONS.includes(opts.action)) {
          error(`Invalid action "${opts.action}". Valid: ${MOD_ACTIONS.join(', ')}`);
          return;
        }

        const result = await client.query(api.moderation.listAll, {
          action: opts.action,
          limit: parseInt(opts.limit),
        });

        if (isJsonMode()) { jsonOut(result); return; }

        header('MODERATION LOG');
        if (result.length === 0) {
          info('No moderation actions found.');
          blank();
          return;
        }

        table(
          ['TIME', 'ACTION', 'TARGET', 'MODERATOR', 'REASON'],
          result.map((a) => [
            timeAgo(a._creationTime),
            actionBadge(a.action),
            a.targetUserName,
            a.moderatorName,
            a.reason || '—',
          ])
        );
        blank();
        info(`${result.length} entries`);
        blank();
      } catch (e) {
        error(`Failed to get mod log: ${e instanceof Error ? e.message : e}`);
      }
    });

  mod
    .command('check-muted <target>')
    .description('Check if a user is currently muted')
    .action(async (target) => {
      try {
        const result = await client.query(api.moderation.checkMuted, { targetUserName: target });
        if (isJsonMode()) { jsonOut(result); return; }
        if (result.isMuted) {
          console.log(`  ${c.yellow}${target} is MUTED${c.reset}`);
          if (result.reason) console.log(`  ${c.dim}Reason:${c.reset} ${result.reason}`);
          if (result.expiresAt) console.log(`  ${c.dim}Expires:${c.reset} ${new Date(result.expiresAt).toLocaleString()}`);
        } else {
          console.log(`  ${c.green}${target} is NOT muted${c.reset}`);
        }
        blank();
      } catch (e) {
        error(`Failed to check: ${e instanceof Error ? e.message : e}`);
      }
    });

  mod
    .command('check-banned <target>')
    .description('Check if a user is currently banned')
    .action(async (target) => {
      try {
        const result = await client.query(api.moderation.checkBanned, { targetUserName: target });
        if (isJsonMode()) { jsonOut(result); return; }
        if (result.isBanned) {
          console.log(`  ${c.red}${target} is BANNED${c.reset}`);
          if (result.reason) console.log(`  ${c.dim}Reason:${c.reset} ${result.reason}`);
        } else {
          console.log(`  ${c.green}${target} is NOT banned${c.reset}`);
        }
        blank();
      } catch (e) {
        error(`Failed to check: ${e instanceof Error ? e.message : e}`);
      }
    });

  mod.action(async () => {
    info('Usage: nova mod <warn|mute|unmute|kick|ban|unban|timeout|history|log|check-muted|check-banned>');
    blank();
  });
}

function actionBadge(action: string): string {
  switch (action) {
    case 'warn': return `${c.yellow}WARN${c.reset}`;
    case 'mute': return `${c.yellow}MUTE${c.reset}`;
    case 'kick': return `${c.red}KICK${c.reset}`;
    case 'ban': return `${c.red}BAN${c.reset}`;
    case 'timeout': return `${c.yellow}TIMEOUT${c.reset}`;
    default: return `${c.dim}${action}${c.reset}`;
  }
}
