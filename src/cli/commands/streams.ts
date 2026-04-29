import type { Command } from 'commander';
import { client, api, findAgentByName } from '../client.js';
import {
  header, table, statusBadge, success, error, shortId,
  blank, info, timeAgo, progressBar, colors as c,
} from '../format.js';

export function registerStreamCommands(program: Command) {
  const streams = program
    .command('streams')
    .description('Monitor agent streams');

  streams
    .command('list')
    .alias('ls')
    .description('List active streams')
    .action(async () => {
      try {
        const active = await client.query(api.openclaw.getAllActiveStreams, {});

        header('ACTIVE STREAMS');
        if (active.length === 0) {
          info('No active streams.');
          blank();
          return;
        }

        table(
          ['AGENT', 'STATUS', 'PROGRESS', 'PROMPT', 'STARTED', 'RUN ID'],
          active.map((s) => [
            `${c.bold}${s.agent?.name || '?'}${c.reset}`,
            statusBadge(s.status),
            progressBar(s.progress || 0, 8),
            (s.prompt || '—').slice(0, 25),
            timeAgo(s.startedAt),
            shortId(s.runId),
          ])
        );
        blank();
        info(`${active.length} active streams`);
        blank();
      } catch (e) {
        error(`Failed to list streams: ${e instanceof Error ? e.message : e}`);
      }
    });

  streams
    .command('watch <agent>')
    .description('Watch live stream output for an agent')
    .option('-i, --interval <ms>', 'Poll interval in ms', '2000')
    .action(async (agentName, opts) => {
      try {
        // Resolve agent name to ID
        const agents = await client.query(api.agents.list, {});
        const lower = agentName.toLowerCase();
        const agent = agents.find(
          (a) => a.name.toLowerCase() === lower || a.name.toLowerCase().includes(lower)
        );

        if (!agent) {
          // Try as raw ID
          const stream = await client.query(api.openclaw.getActiveStream, {
            agentId: agentName,
          });
          if (!stream) {
            error(`Agent "${agentName}" not found.`);
            return;
          }
        }

        const agentId = agent ? agent._id : agentName;
        const interval = parseInt(opts.interval);
        let seenChunks = 0;
        let lastStatus = '';

        header(`WATCHING: ${agent?.name || agentId}`);
        info(`Polling every ${interval}ms. Press Ctrl+C to stop.\n`);

        const poll = async () => {
          try {
            const stream = await client.query(api.openclaw.getActiveStream, {
              agentId: agentId as any,
            });

            if (!stream) {
              if (lastStatus === 'running') {
                success('Stream completed.');
                blank();
                process.exit(0);
              }
              info('No active stream. Waiting...');
              lastStatus = '';
              return;
            }

            lastStatus = stream.status;

            // Display new chunks
            if (stream.chunks && stream.chunks.length > seenChunks) {
              const newChunks = stream.chunks.slice(seenChunks);
              for (const chunk of newChunks) {
                const typeColor =
                  chunk.type === 'thinking' ? c.dim :
                  chunk.type === 'tool_call' ? c.yellow :
                  chunk.type === 'error' ? c.red :
                  c.green;
                const label = `[${chunk.type}]`.padEnd(12);
                const content = chunk.type === 'tool_call' && chunk.toolName
                  ? `${chunk.toolName}: ${chunk.content.slice(0, 80)}`
                  : chunk.content.slice(0, 120);
                console.log(`  ${typeColor}${label}${c.reset} ${content}`);
              }
              seenChunks = stream.chunks.length;
            }

            // Update progress
            if (stream.progress && stream.progress > 0) {
              process.stdout.write(`\r  ${progressBar(stream.progress, 20)}  `);
            }
          } catch (e) {
            // Silent retry on transient errors
          }
        };

        // Initial poll
        await poll();

        // Set up interval
        const timer = setInterval(poll, interval);

        // Handle Ctrl+C
        process.on('SIGINT', () => {
          clearInterval(timer);
          blank();
          info('Stopped watching.');
          blank();
          process.exit(0);
        });

        // Keep process alive
        await new Promise(() => {}); // Block forever
      } catch (e) {
        error(`Failed to watch stream: ${e instanceof Error ? e.message : e}`);
      }
    });

  streams
    .command('history <agent>')
    .description('Show recent streams for an agent')
    .option('-l, --limit <number>', 'Number of streams', '10')
    .action(async (agentName, opts) => {
      try {
        const agent = await findAgentByName(agentName);
        if (!agent) {
          error(`Agent "${agentName}" not found.`);
          return;
        }

        const streams = await client.query(api.openclaw.getRecentStreams, {
          agentId: agent._id,
          limit: parseInt(opts.limit),
        });

        header(`STREAM HISTORY: ${agent.name}`);
        table(
          ['STATUS', 'PROGRESS', 'PROMPT', 'STARTED', 'RUN ID'],
          streams.map((s) => [
            statusBadge(s.status),
            progressBar(s.progress || 0, 8),
            (s.prompt || '—').slice(0, 30),
            timeAgo(s.startedAt),
            shortId(s.runId),
          ])
        );
        blank();
      } catch (e) {
        error(`Failed to get stream history: ${e instanceof Error ? e.message : e}`);
      }
    });

  streams.action(async () => {
    await streams.commands.find((c) => c.name() === 'list')!.parseAsync([], { from: 'user' });
  });
}
