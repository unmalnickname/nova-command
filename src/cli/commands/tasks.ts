import type { Command } from 'commander';
import { client, api, findAgentByName } from '../client.js';
import {
  header, table, statusBadge, priorityBadge, progressBar,
  success, error, shortId, blank, info, truncate, colors as c,
  isJsonMode, jsonOut, validatePriority, TASK_STATUSES, PRIORITIES, timeAgo,
  confirm, getDefaultUser,
} from '../format.js';

export function registerTaskCommands(program: Command) {
  const tasks = program
    .command('tasks')
    .description('Manage tasks');

  tasks
    .command('list')
    .alias('ls')
    .description('List all tasks')
    .option('-s, --status <status>', `Filter by status (${TASK_STATUSES.join('|')})`)
    .action(async (opts) => {
      try {
        let result;
        if (opts.status) {
          result = await client.query(api.tasks.listByStatus, { status: opts.status });
        } else {
          result = await client.query(api.tasks.list, {});
        }

        // Get all agents for name resolution
        const agents = await client.query(api.agents.list, {});
        const agentMap = new Map(agents.map((a) => [a._id, a.name]));

        if (isJsonMode()) { jsonOut(result); return; }

        header('TASKS');
        table(
          ['TITLE', 'PRIORITY', 'STATUS', 'PROGRESS', 'ASSIGNEE', 'ID'],
          result.map((t) => {
            const assignee = t.assigneeIds?.length
              ? t.assigneeIds.map((id) => agentMap.get(id) || '?').join(', ')
              : '—';
            return [
              `${c.bold}${truncate(t.title, 30)}${c.reset}`,
              priorityBadge(t.priority),
              statusBadge(t.status),
              progressBar(t.progress || 0, 8),
              assignee,
              shortId(t._id),
            ];
          })
        );
        blank();

        const inProgress = result.filter((t) => t.status === 'in_progress' || t.status === 'assigned').length;
        const done = result.filter((t) => t.status === 'done').length;
        info(`${result.length} tasks (${inProgress} active, ${done} done)`);
        blank();
      } catch (e) {
        error(`Failed to list tasks: ${e instanceof Error ? e.message : e}`);
      }
    });

  tasks
    .command('get <id>')
    .description('Get task details with comments')
    .action(async (id) => {
      try {
        const task = await client.query(api.tasks.getWithComments, { id });
        if (!task) {
          error('Task not found.');
          return;
        }

        if (isJsonMode()) { jsonOut(task); return; }

        header(`TASK: ${task.title}`);
        console.log(`  ${c.dim}ID:${c.reset}       ${task._id}`);
        console.log(`  ${c.dim}Status:${c.reset}   ${statusBadge(task.status)}`);
        console.log(`  ${c.dim}Priority:${c.reset} ${priorityBadge(task.priority)}`);
        console.log(`  ${c.dim}Progress:${c.reset} ${progressBar(task.progress || 0, 15)}`);
        if (task.description) {
          console.log(`  ${c.dim}Desc:${c.reset}     ${task.description}`);
        }
        if (task.tags?.length) {
          console.log(`  ${c.dim}Tags:${c.reset}     ${task.tags.map(t => `${c.cyan}#${t}${c.reset}`).join(' ')}`);
        }
        if (task.assignees?.length) {
          console.log(`  ${c.dim}Assigned:${c.reset} ${task.assignees.map(a => a.name).join(', ')}`);
        }
        blank();

        if (task.comments?.length) {
          console.log(`  ${c.bold}Comments (${task.comments.length})${c.reset}`);
          for (const comment of task.comments) {
            const time = timeAgo(comment._creationTime);
            console.log(`  ${c.dim}${time}${c.reset}  ${c.bold}${comment.authorName}${c.reset}: ${comment.content}`);
          }
          blank();
        }
      } catch (e) {
        error(`Failed to get task: ${e instanceof Error ? e.message : e}`);
      }
    });

  tasks
    .command('create <title>')
    .description('Create a new task')
    .option('-d, --desc <description>', 'Task description')
    .option('-p, --priority <priority>', `Priority (${PRIORITIES.join('|')})`, 'medium')
    .option('-s, --status <status>', 'Initial status', 'backlog')
    .option('-t, --tags <tags>', 'Comma-separated tags')
    .option('-a, --assign <agent>', 'Assign to agent by name')
    .action(async (title, opts) => {
      try {
        if (opts.priority && !validatePriority(opts.priority)) {
          error(`Invalid priority "${opts.priority}". Valid: ${PRIORITIES.join(', ')}`);
          return;
        }

        let assigneeIds: string[] | undefined;
        if (opts.assign) {
          const agent = await findAgentByName(opts.assign);
          if (!agent) {
            error(`Agent "${opts.assign}" not found.`);
            return;
          }
          assigneeIds = [agent._id];
        }

        const id = await client.mutation(api.tasks.create, {
          title,
          description: opts.desc,
          priority: opts.priority,
          status: opts.status,
          tags: opts.tags ? opts.tags.split(',').map((t: string) => t.trim()) : undefined,
          assigneeIds: assigneeIds as any,
        });
        if (isJsonMode()) { jsonOut({ id, title }); return; }
        success(`Task created: ${title}`);
        info(`ID: ${id}`);
        blank();
      } catch (e) {
        error(`Failed to create task: ${e instanceof Error ? e.message : e}`);
      }
    });

  tasks
    .command('update <id>')
    .description('Update a task')
    .option('-t, --title <title>', 'Task title')
    .option('-d, --desc <description>', 'Task description')
    .option('-s, --status <status>', 'Task status')
    .option('-p, --priority <priority>', 'Priority')
    .option('--progress <number>', 'Progress percentage (0-100)')
    .option('-a, --assign <agent>', 'Assign to agent by name')
    .action(async (id, opts) => {
      try {
        if (opts.priority && !validatePriority(opts.priority)) {
          error(`Invalid priority "${opts.priority}". Valid: ${PRIORITIES.join(', ')}`);
          return;
        }

        let assigneeIds: string[] | undefined;
        if (opts.assign) {
          const agent = await findAgentByName(opts.assign);
          if (!agent) {
            error(`Agent "${opts.assign}" not found.`);
            return;
          }
          assigneeIds = [agent._id];
        }

        await client.mutation(api.tasks.update, {
          id,
          title: opts.title,
          description: opts.desc,
          status: opts.status,
          priority: opts.priority,
          progress: opts.progress ? parseInt(opts.progress) : undefined,
          assigneeIds: assigneeIds as any,
        });
        success(`Task updated.`);
        blank();
      } catch (e) {
        error(`Failed to update task: ${e instanceof Error ? e.message : e}`);
      }
    });

  tasks
    .command('comment <id> <message>')
    .description('Add a comment to a task')
    .option('-n, --name <name>', 'Author name')
    .action(async (id, message, opts) => {
      try {
        await client.mutation(api.tasks.addComment, {
          taskId: id,
          authorName: opts.name || getDefaultUser(),
          content: message,
        });
        success('Comment added.');
        blank();
      } catch (e) {
        error(`Failed to add comment: ${e instanceof Error ? e.message : e}`);
      }
    });

  tasks
    .command('delegate')
    .description('Delegate a task to an agent via Claude-Flow')
    .requiredOption('-a, --agent <name>', 'Agent name')
    .requiredOption('--prompt <prompt>', 'Task prompt')
    .option('-p, --priority <priority>', `Priority (${PRIORITIES.join('|')})`, 'medium')
    .option('-t, --task <taskId>', 'Existing task ID to delegate')
    .action(async (opts) => {
      try {
        if (opts.priority && !validatePriority(opts.priority)) {
          error(`Invalid priority "${opts.priority}". Valid: ${PRIORITIES.join(', ')}`);
          return;
        }

        const agent = await findAgentByName(opts.agent);
        if (!agent) {
          error(`Agent "${opts.agent}" not found.`);
          return;
        }

        info(`Delegating to ${agent.name}...`);
        const result = await client.action(api.tasks.delegate, {
          agentId: agent._id,
          prompt: opts.prompt,
          priority: opts.priority,
          taskId: opts.task,
        });

        if (isJsonMode()) { jsonOut(result); return; }
        success(`Task delegated to ${result.agentName}`);
        info(`Task ID:  ${result.taskId}`);
        info(`Run ID:   ${result.runId}`);
        info(`Session:  ${result.sessionKey}`);
        blank();
        info(`Watch progress: npm run nova -- streams watch ${agent.name}`);
        blank();
      } catch (e) {
        error(`Failed to delegate: ${e instanceof Error ? e.message : e}`);
      }
    });

  tasks
    .command('stop')
    .description('Stop an active task/stream')
    .option('-t, --task <taskId>', 'Task ID')
    .option('-r, --run <runId>', 'Run ID')
    .option('--reason <reason>', 'Stop reason')
    .action(async (opts) => {
      try {
        if (!opts.task && !opts.run) {
          error('Provide --task <id> or --run <runId>');
          return;
        }
        const result = await client.mutation(api.tasks.stopTask, {
          taskId: opts.task,
          runId: opts.run,
          reason: opts.reason,
        });
        success(`Stream stopped.`);
        info(`Stream: ${result.streamId}`);
        blank();
      } catch (e) {
        error(`Failed to stop task: ${e instanceof Error ? e.message : e}`);
      }
    });

  tasks
    .command('delete <id>')
    .alias('rm')
    .description('Delete a task and its comments')
    .option('-y, --yes', 'Skip confirmation prompt')
    .action(async (id, opts) => {
      try {
        if (!opts.yes) {
          const ok = await confirm('Delete this task and all its comments?');
          if (!ok) { info('Aborted.'); blank(); return; }
        }
        await client.mutation(api.tasks.remove, { id });
        success(`Task deleted.`);
        blank();
      } catch (e) {
        error(`Failed to delete task: ${e instanceof Error ? e.message : e}`);
      }
    });

  tasks.action(async () => {
    await tasks.commands.find((c) => c.name() === 'list')!.parseAsync([], { from: 'user' });
  });
}
