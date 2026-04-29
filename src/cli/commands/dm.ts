import type { Command } from 'commander';
import { client, api, findAgentByName, findConversationByAgentName } from '../client.js';
import {
  header, table, success, error, blank, info,
  truncate, timeAgo, statusDot, colors as c, getDefaultUser,
} from '../format.js';

export function registerDmCommands(program: Command) {
  const dm = program
    .command('dm')
    .description('Direct messages with agents');

  dm
    .command('list')
    .alias('ls')
    .description('List DM conversations')
    .action(async () => {
      try {
        const conversations = await client.query(api.dm.listConversations, {});

        header('DIRECT MESSAGES');
        if (conversations.length === 0) {
          info('No conversations yet. Start one with: nova dm send <agent> <message>');
          blank();
          return;
        }

        table(
          ['', 'AGENT', 'LAST MESSAGE', 'TIME', 'UNREAD'],
          conversations.map((conv) => [
            statusDot(conv.recipientStatus),
            `${c.bold}${conv.recipientName}${c.reset}`,
            truncate(conv.lastMessagePreview || '—', 30),
            timeAgo(conv.lastMessageAt),
            conv.unreadCount ? `${c.yellow}${conv.unreadCount}${c.reset}` : '—',
          ])
        );
        blank();
        info(`${conversations.length} conversations`);
        blank();
      } catch (e) {
        error(`Failed to list conversations: ${e instanceof Error ? e.message : e}`);
      }
    });

  dm
    .command('send <agent> <message>')
    .description('Send a DM to an agent')
    .option('-n, --name <name>', 'Your display name')
    .action(async (agentName, message, opts) => {
      try {
        const agent = await findAgentByName(agentName);
        if (!agent) {
          error(`Agent "${agentName}" not found.`);
          return;
        }

        // Get or create conversation
        const convId = await client.mutation(api.dm.getOrCreateConversation, {
          agentId: agent._id,
        });

        // Send message
        await client.mutation(api.dm.sendMessage, {
          conversationId: convId,
          content: message,
          senderName: opts.name || getDefaultUser(),
        });

        success(`DM sent to ${agent.name}: ${truncate(message, 50)}`);
        blank();
      } catch (e) {
        error(`Failed to send DM: ${e instanceof Error ? e.message : e}`);
      }
    });

  dm
    .command('history <agent>')
    .description('Show DM history with an agent')
    .option('-l, --limit <number>', 'Number of messages', '20')
    .action(async (agentName, opts) => {
      try {
        const found = await findConversationByAgentName(agentName);
        if (!found || !found.conversation) {
          error(`No conversation with "${agentName}".`);
          return;
        }

        const messages = await client.query(api.dm.getMessages, {
          conversationId: found.conversation._id,
        });

        const limit = parseInt(opts.limit);
        const recent = messages.slice(-limit);

        header(`DM: ${found.agent.name}`);
        if (recent.length === 0) {
          info('No messages yet.');
        } else {
          for (const msg of recent) {
            const author = msg.isFromAgent
              ? `${c.cyan}${msg.senderName}${c.reset}`
              : `${c.bold}${msg.senderName}${c.reset}`;
            const time = `${c.dim}${timeAgo(msg._creationTime)}${c.reset}`;
            console.log(`  ${time}  ${author}: ${msg.content}`);
          }
        }
        blank();
        info(`${recent.length} messages shown (${messages.length} total)`);
        blank();
      } catch (e) {
        error(`Failed to get DM history: ${e instanceof Error ? e.message : e}`);
      }
    });

  dm.action(async () => {
    await dm.commands.find((c) => c.name() === 'list')!.parseAsync([], { from: 'user' });
  });
}
