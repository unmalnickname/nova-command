/**
 * Slash Commands Feature
 *
 * Exports all public APIs for slash command functionality.
 */

// Types
export type {
  SlashCommand,
  CommandOption,
  CommandOptionType,
  CommandContext,
  ParsedCommand,
  CommandSuggestion,
  CommandResult,
  CommandRegistry,
} from './types'

// Registry
export {
  commandRegistry,
  getCommands,
  getCommand,
  registerCommand,
  unregisterCommand,
  searchCommands,
  executeCommand,
} from './registry'

// Parser
export {
  parseCommand,
  isSlashCommand,
  getPartialCommand,
  isTypingCommand,
  extractCommandName,
  getCommandSuggestions,
} from './parser'

// Hooks
export {
  useSlashCommands,
  useCommandParser,
  useCommandExecution,
  useSlashCommandAutocomplete,
  useSlashCommandInput,
} from './hooks'
