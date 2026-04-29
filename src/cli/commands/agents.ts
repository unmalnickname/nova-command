import type { Command } from 'commander';
import { client, api, findAgentByName } from '../client.js';
import {
  header, table, statusDot, statusBadge, success, error,
  shortId, blank, info, colors as c, isJsonMode, jsonOut,
  validateAgentStatus, AGENT_STATUSES, confirm,
} from '../format.js';

export function registerAgentCommands(program: Command) {
  const agents = program
    .command('agents')
    .description('Manage AI agents');

  agents
    .command('list')
    .alias('ls')
    .description('List all agents')
    .option('-s, --status <status>', `Filter by status (${AGENT_STATUSES.join('|')})`)
    .option('--online', 'Show only online/idle agents')
    .action(async (opts) => {
      try {
        if (opts.status && !validateAgentStatus(opts.status)) {
          error(`Invalid status "${opts.status}". Valid: ${AGENT_STATUSES.join(', ')}`);
          return;
        }

        let result;
        if (opts.online) {
          result = await client.query(api.agents.listOnline, {});
        } else if (opts.status) {
          result = await client.query(api.agents.listByStatus, { status: opts.status });
        } else {
          result = await client.query(api.agents.list, {});
        }

        if (isJsonMode()) { jsonOut(result); return; }

        header('AGENTS');
        table(
          ['', 'NAME', 'ROLE', 'STATUS', 'ID'],
          result.map((a) => [
            statusDot(a.status),
            `${c.bold}${a.name}${c.reset}`,
            a.role,
            statusBadge(a.status),
            shortId(a._id),
          ])
        );
        blank();

        const online = result.filter((a) => a.status === 'online' || a.status === 'active').length;
        const busy = result.filter((a) => a.status === 'busy').length;
        info(`${result.length} agents (${online} online, ${busy} busy)`);
        blank();
      } catch (e) {
        error(`Failed to list agents: ${e instanceof Error ? e.message : e}`);
      }
    });

  agents
    .command('get <nameOrId>')
    .description('Get agent details (by name or ID)')
    .action(async (nameOrId) => {
      try {
        let agent;
        // Try name lookup first, fall back to raw ID
        agent = await findAgentByName(nameOrId);
        if (!agent) {
          try {
            agent = await client.query(api.agents.get, { id: nameOrId });
          } catch {
            // Invalid ID format
          }
        }

        if (!agent) {
          error(`Agent "${nameOrId}" not found.`);
          return;
        }

        if (isJsonMode()) { jsonOut(agent); return; }

        header(`AGENT: ${agent.name}`);
        console.log(`  ${c.dim}ID:${c.reset}     ${agent._id}`);
        console.log(`  ${c.dim}Role:${c.reset}   ${agent.role}`);
        console.log(`  ${c.dim}Status:${c.reset} ${statusDot(agent.status)} ${statusBadge(agent.status)}`);
        if (agent.statusText) console.log(`  ${c.dim}Info:${c.reset}   ${agent.statusText}`);
        if (agent.claudeFlowId) console.log(`  ${c.dim}CF ID:${c.reset}  ${agent.claudeFlowId}`);
        if (agent.color) console.log(`  ${c.dim}Color:${c.reset}  ${agent.color}`);
        if (agent.systemPrompt) console.log(`  ${c.dim}Prompt:${c.reset} ${agent.systemPrompt.slice(0, 120)}${agent.systemPrompt.length > 120 ? '...' : ''}`);
        if (agent.currentTaskId) console.log(`  ${c.dim}Task:${c.reset}   ${agent.currentTaskId}`);
        blank();
      } catch (e) {
        error(`Failed to get agent: ${e instanceof Error ? e.message : e}`);
      }
    });

  agents
    .command('create <name>')
    .description('Create a new agent')
    .requiredOption('-r, --role <role>', 'Agent role')
    .option('-s, --status <status>', 'Initial status', 'online')
    .option('-c, --color <color>', 'Agent color')
    .action(async (name, opts) => {
      try {
        if (!validateAgentStatus(opts.status)) {
          error(`Invalid status "${opts.status}". Valid: ${AGENT_STATUSES.join(', ')}`);
          return;
        }
        const id = await client.mutation(api.agents.create, {
          name,
          role: opts.role,
          status: opts.status,
          color: opts.color,
        });
        if (isJsonMode()) { jsonOut({ id, name, role: opts.role }); return; }
        success(`Agent created: ${name} (${opts.role})`);
        info(`ID: ${id}`);
        blank();
      } catch (e) {
        error(`Failed to create agent: ${e instanceof Error ? e.message : e}`);
      }
    });

  agents
    .command('update <nameOrId>')
    .description('Update an agent (by name or ID)')
    .option('-n, --name <name>', 'Agent name')
    .option('-r, --role <role>', 'Agent role')
    .option('-s, --status <status>', 'Agent status')
    .option('--prompt <prompt>', 'System prompt')
    .option('-c, --color <color>', 'Agent color')
    .action(async (nameOrId, opts) => {
      try {
        if (opts.status && !validateAgentStatus(opts.status)) {
          error(`Invalid status "${opts.status}". Valid: ${AGENT_STATUSES.join(', ')}`);
          return;
        }

        // Resolve name to ID
        let id = nameOrId;
        const agent = await findAgentByName(nameOrId);
        if (agent) id = agent._id;

        await client.mutation(api.agents.updateAgent, {
          id,
          name: opts.name,
          role: opts.role,
          status: opts.status,
          systemPrompt: opts.prompt,
          color: opts.color,
        });
        success(`Agent ${agent?.name || id} updated.`);
        blank();
      } catch (e) {
        error(`Failed to update agent: ${e instanceof Error ? e.message : e}`);
      }
    });

  agents
    .command('delete <nameOrId>')
    .alias('rm')
    .description('Delete an agent (by name or ID)')
    .option('-y, --yes', 'Skip confirmation prompt')
    .action(async (nameOrId, opts) => {
      try {
        // Resolve name to ID
        let id = nameOrId;
        const agent = await findAgentByName(nameOrId);
        if (agent) id = agent._id;

        if (!opts.yes) {
          const ok = await confirm(`Decommission agent "${agent?.name || nameOrId}"?`);
          if (!ok) { info('Aborted.'); blank(); return; }
        }

        // Use updateAgent to set offline first, then note it's not truly deleted
        // Convex doesn't expose a delete in the current agents.ts - mark offline
        await client.mutation(api.agents.updateStatus, {
          id,
          status: 'offline',
          statusText: 'Decommissioned',
        });
        success(`Agent ${agent?.name || id} decommissioned (set offline).`);
        info('Note: Agent record preserved. Remove via Convex dashboard for full deletion.');
        blank();
      } catch (e) {
        error(`Failed to delete agent: ${e instanceof Error ? e.message : e}`);
      }
    });

  agents
    .command('link-cf <nameOrId> <claudeFlowId>')
    .description('Link agent to a Claude-Flow instance')
    .action(async (nameOrId, claudeFlowId) => {
      try {
        let id = nameOrId;
        const agent = await findAgentByName(nameOrId);
        if (agent) id = agent._id;

        await client.mutation(api.agents.linkClaudeFlow, { id, claudeFlowId });
        success(`Agent ${agent?.name || id} linked to Claude-Flow: ${claudeFlowId}`);
        blank();
      } catch (e) {
        error(`Failed to link: ${e instanceof Error ? e.message : e}`);
      }
    });

  agents
    .command('unlink-cf <nameOrId>')
    .description('Unlink agent from Claude-Flow')
    .action(async (nameOrId) => {
      try {
        let id = nameOrId;
        const agent = await findAgentByName(nameOrId);
        if (agent) id = agent._id;

        await client.mutation(api.agents.unlinkClaudeFlow, { id });
        success(`Agent ${agent?.name || id} unlinked from Claude-Flow.`);
        blank();
      } catch (e) {
        error(`Failed to unlink: ${e instanceof Error ? e.message : e}`);
      }
    });

  // Default: if user runs `nova agents` with no subcommand, list all
  agents.action(async () => {
    await agents.commands.find((c) => c.name() === 'list')!.parseAsync([], { from: 'user' });
  });
}
