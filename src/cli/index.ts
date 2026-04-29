#!/usr/bin/env node
import { Command } from 'commander';
import { registerAgentCommands } from './commands/agents.js';
import { registerTaskCommands } from './commands/tasks.js';
import { registerChannelCommands } from './commands/channels.js';
import { registerDmCommands } from './commands/dm.js';
import { registerStreamCommands } from './commands/streams.js';
import { registerStatusCommand } from './commands/status.js';
import { registerSearchCommands } from './commands/search.js';
import { registerSettingsCommands } from './commands/settings.js';
import { registerRoleCommands } from './commands/roles.js';
import { registerModCommands } from './commands/mod.js';
import { registerPollCommands } from './commands/polls.js';
import { registerDocCommands } from './commands/docs.js';
import { registerBookmarkCommands } from './commands/bookmarks.js';
import { registerStandupCommands } from './commands/standup.js';
import { registerServerCommands } from './commands/servers.js';
import { registerMessageCommands } from './commands/messages.js';
import { registerCategoryCommands } from './commands/categories.js';
import { registerEmojiCommands } from './commands/emoji.js';
import { registerPresenceCommands } from './commands/presence.js';
import { registerInitCommands } from './commands/init.js';
import { setJsonMode } from './format.js';

const program = new Command();

program
  .name('nova')
  .description('Nova Command CLI — AI Fleet Management')
  .version('0.1.0')
  .option('--json', 'Output raw JSON (for piping)')
  .hook('preAction', (thisCommand) => {
    const opts = thisCommand.optsWithGlobals();
    if (opts.json) setJsonMode(true);
  });

registerAgentCommands(program);
registerTaskCommands(program);
registerChannelCommands(program);
registerDmCommands(program);
registerStreamCommands(program);
registerStatusCommand(program);
registerSearchCommands(program);
registerSettingsCommands(program);
registerRoleCommands(program);
registerModCommands(program);
registerPollCommands(program);
registerDocCommands(program);
registerBookmarkCommands(program);
registerStandupCommands(program);
registerServerCommands(program);
registerMessageCommands(program);
registerCategoryCommands(program);
registerEmojiCommands(program);
registerPresenceCommands(program);
registerInitCommands(program);

program.parse();
