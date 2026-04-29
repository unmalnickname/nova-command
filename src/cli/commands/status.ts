import type { Command } from 'commander';
import { client, api } from '../client.js';
import {
  box, blank, error, statusDot, colors as c,
} from '../format.js';

export function registerStatusCommand(program: Command) {
  program
    .command('status')
    .alias('dashboard')
    .description('System status dashboard')
    .action(async () => {
      try {
        const [agents, tasks, channels, streams, workerStatus] = await Promise.all([
          client.query(api.agents.list, {}),
          client.query(api.tasks.list, {}),
          client.query(api.channels.list, {}),
          client.query(api.openclaw.getAllActiveStreams, {}),
          client.query(api.worker.getWorkerStatus, {}),
        ]);

        const online = agents.filter((a) => a.status === 'online' || a.status === 'active').length;
        const busy = agents.filter((a) => a.status === 'busy').length;
        const tasksInProgress = tasks.filter((t) => t.status === 'in_progress' || t.status === 'assigned').length;
        const tasksDone = tasks.filter((t) => t.status === 'done').length;
        const textChannels = channels.filter((ch) => ch.type === 'text').length;
        const voiceChannels = channels.filter((ch) => ch.type === 'voice').length;

        blank();
        box([
          ``,
          `${c.dim}Agents:${c.reset}    ${agents.length} total  ${c.green}(${online} online${c.reset}, ${c.yellow}${busy} busy${c.reset})`,
          `${c.dim}Tasks:${c.reset}     ${tasks.length} total  (${tasksInProgress} active, ${tasksDone} done)`,
          `${c.dim}Streams:${c.reset}   ${streams.length} running`,
          `${c.dim}Channels:${c.reset}  ${textChannels} text, ${voiceChannels} voice`,
          `${c.dim}Worker:${c.reset}    ${workerStatus.isProcessing ? `${c.green}active${c.reset}` : `${c.dim}idle${c.reset}`} (${workerStatus.pendingTasks} pending)`,
          ``,
        ], 'NOVA COMMAND');
        blank();

        // Show agent summary
        if (agents.length > 0) {
          console.log(`  ${c.bold}Fleet${c.reset}`);
          for (const agent of agents.slice(0, 8)) {
            const task = agent.currentTaskId ? ` ${c.dim}(working)${c.reset}` : '';
            console.log(`    ${statusDot(agent.status)} ${agent.name} ${c.dim}${agent.role}${c.reset}${task}`);
          }
          if (agents.length > 8) {
            console.log(`    ${c.dim}... and ${agents.length - 8} more${c.reset}`);
          }
          blank();
        }

        // Show active streams
        if (streams.length > 0) {
          console.log(`  ${c.bold}Active Streams${c.reset}`);
          for (const s of streams) {
            const name = s.agent?.name || '?';
            const prompt = (s.prompt || '').slice(0, 40);
            console.log(`    ${c.cyan}${name}${c.reset} ${c.dim}${prompt}${c.reset}`);
          }
          blank();
        }
      } catch (e) {
        error(`Failed to get status: ${e instanceof Error ? e.message : e}`);
      }
    });
}
