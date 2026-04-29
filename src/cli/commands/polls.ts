import type { Command } from 'commander';
import { client, api, findChannelByName } from '../client.js';
import {
  header, success, error, shortId, blank, info, colors as c,
  isJsonMode, jsonOut, progressBar, getDefaultUser,
} from '../format.js';

export function registerPollCommands(program: Command) {
  const polls = program
    .command('polls')
    .description('Create and manage polls');

  polls
    .command('create <question>')
    .description('Create a poll in a channel')
    .requiredOption('-c, --channel <channel>', 'Channel name')
    .requiredOption('-o, --options <options>', 'Comma-separated options (min 2)')
    .option('-n, --name <name>', 'Creator name')
    .option('--multi', 'Allow multiple choice')
    .option('--anon', 'Anonymous voting')
    .option('--expires <minutes>', 'Auto-close after N minutes')
    .action(async (question, opts) => {
      try {
        const ch = await findChannelByName(opts.channel);
        if (!ch) { error(`Channel "${opts.channel}" not found.`); return; }

        const optionTexts = opts.options.split(',').map((o: string) => o.trim());
        if (optionTexts.length < 2) {
          error('Poll must have at least 2 options.');
          return;
        }

        const options = optionTexts.map((text: string, i: number) => ({
          id: `opt_${i}`,
          text,
        }));

        const endsAt = opts.expires
          ? Date.now() + parseInt(opts.expires) * 60 * 1000
          : undefined;

        const id = await client.mutation(api.polls.create, {
          channelId: ch._id,
          creatorName: opts.name || getDefaultUser(),
          question,
          options,
          multipleChoice: opts.multi || false,
          anonymous: opts.anon || false,
          endsAt,
        });

        if (isJsonMode()) { jsonOut({ id, question }); return; }
        success(`Poll created: ${question}`);
        info(`ID: ${id}`);
        info(`Options: ${optionTexts.join(' | ')}`);
        if (endsAt) info(`Expires: ${new Date(endsAt).toLocaleString()}`);
        blank();
      } catch (e) {
        error(`Failed to create poll: ${e instanceof Error ? e.message : e}`);
      }
    });

  polls
    .command('get <pollId>')
    .description('View poll results')
    .action(async (pollId) => {
      try {
        const poll = await client.query(api.polls.get, { pollId });
        if (!poll) { error('Poll not found.'); return; }

        if (isJsonMode()) { jsonOut(poll); return; }

        const statusStr = poll.isClosed
          ? `${c.red}CLOSED${c.reset}`
          : poll.isExpired
          ? `${c.yellow}EXPIRED${c.reset}`
          : `${c.green}OPEN${c.reset}`;

        header(`POLL: ${poll.question}`);
        console.log(`  ${c.dim}ID:${c.reset}      ${poll._id}`);
        console.log(`  ${c.dim}Creator:${c.reset} ${poll.creatorName}`);
        console.log(`  ${c.dim}Status:${c.reset}  ${statusStr}`);
        console.log(`  ${c.dim}Type:${c.reset}    ${poll.multipleChoice ? 'Multiple choice' : 'Single choice'}${poll.anonymous ? ', Anonymous' : ''}`);
        console.log(`  ${c.dim}Voters:${c.reset}  ${poll.uniqueVoters} unique, ${poll.totalVotes} total votes`);
        blank();

        console.log(`  ${c.bold}Results${c.reset}`);
        for (const option of poll.options) {
          const count = poll.voteCounts[option.id] || 0;
          const pct = poll.totalVotes > 0 ? Math.round((count / poll.totalVotes) * 100) : 0;
          const bar = progressBar(pct, 12);
          const voters = poll.votersByOption?.[option.id];
          const voterStr = voters?.length ? ` ${c.dim}(${voters.join(', ')})${c.reset}` : '';
          console.log(`    ${c.bold}${option.text}${c.reset}  ${bar}  ${count} votes${voterStr}`);
        }
        blank();
      } catch (e) {
        error(`Failed to get poll: ${e instanceof Error ? e.message : e}`);
      }
    });

  polls
    .command('vote <pollId> <optionIndex>')
    .description('Vote on a poll (option index starts at 0)')
    .option('-n, --name <name>', 'Voter name')
    .action(async (pollId, optionIndex, opts) => {
      try {
        // Get poll to find option ID
        const poll = await client.query(api.polls.get, { pollId });
        if (!poll) { error('Poll not found.'); return; }

        const idx = parseInt(optionIndex);
        if (isNaN(idx) || idx < 0 || idx >= poll.options.length) {
          error(`Invalid option index. Valid: 0-${poll.options.length - 1}`);
          return;
        }

        const optionId = poll.options[idx].id;
        await client.mutation(api.polls.vote, {
          pollId,
          optionId,
          voterName: opts.name || getDefaultUser(),
        });

        if (isJsonMode()) { jsonOut({ pollId, optionId, voter: opts.name }); return; }
        success(`Voted for: ${poll.options[idx].text}`);
        blank();
      } catch (e) {
        error(`Failed to vote: ${e instanceof Error ? e.message : e}`);
      }
    });

  polls
    .command('close <pollId>')
    .description('Close a poll')
    .option('-n, --name <name>', 'Closer name (must be creator)')
    .action(async (pollId, opts) => {
      try {
        await client.mutation(api.polls.close, { pollId, closerName: opts.name || getDefaultUser() });
        if (isJsonMode()) { jsonOut({ pollId, closed: true }); return; }
        success('Poll closed.');
        blank();
      } catch (e) {
        error(`Failed to close poll: ${e instanceof Error ? e.message : e}`);
      }
    });

  polls
    .command('list <channel>')
    .alias('ls')
    .description('List polls in a channel')
    .option('--all', 'Include closed/expired polls')
    .action(async (channel, opts) => {
      try {
        const ch = await findChannelByName(channel);
        if (!ch) { error(`Channel "${channel}" not found.`); return; }

        const result = await client.query(api.polls.listByChannel, {
          channelId: ch._id,
          includeClosedOrExpired: opts.all || false,
        });

        if (isJsonMode()) { jsonOut(result); return; }

        header(`POLLS IN #${ch.name}`);
        if (result.length === 0) {
          info('No polls found.');
          blank();
          return;
        }

        for (const poll of result) {
          const statusStr = poll.isClosed
            ? `${c.red}[CLOSED]${c.reset}`
            : poll.isExpired
            ? `${c.yellow}[EXPIRED]${c.reset}`
            : `${c.green}[OPEN]${c.reset}`;
          console.log(`  ${statusStr} ${c.bold}${poll.question}${c.reset}  ${c.dim}(${poll.uniqueVoters} voters)${c.reset}  ${c.dim}${shortId(poll._id)}${c.reset}`);
          for (const option of poll.options) {
            const count = poll.voteCounts[option.id] || 0;
            console.log(`    ${option.text}: ${count} votes`);
          }
          blank();
        }
      } catch (e) {
        error(`Failed to list polls: ${e instanceof Error ? e.message : e}`);
      }
    });

  polls
    .command('delete <pollId>')
    .alias('rm')
    .description('Delete a poll (creator only)')
    .option('-n, --name <name>', 'Deleter name')
    .action(async (pollId, opts) => {
      try {
        await client.mutation(api.polls.remove, { pollId, deleterName: opts.name || getDefaultUser() });
        if (isJsonMode()) { jsonOut({ pollId, deleted: true }); return; }
        success('Poll deleted.');
        blank();
      } catch (e) {
        error(`Failed to delete poll: ${e instanceof Error ? e.message : e}`);
      }
    });

  polls.action(async () => {
    info('Usage: nova polls <create|get|vote|close|list|delete>');
    blank();
  });
}
