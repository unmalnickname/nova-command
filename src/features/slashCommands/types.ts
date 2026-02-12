/**
 * Slash Commands Type Definitions
 *
 * Core types for the slash command system including command definitions,
 * options, parsing results, and execution context.
 */

/**
 * Command option types for argument validation
 */
export type CommandOptionType = 'string' | 'number' | 'boolean' | 'user' | 'channel'

/**
 * Command option definition
 */
export interface CommandOption {
  /** Option name (used as key in args) */
  name: string
  /** Human-readable description */
  description: string
  /** Option type for validation */
  type: CommandOptionType
  /** Whether this option is required */
  required?: boolean
  /** Default value if not provided */
  defaultValue?: string | number | boolean
  /** Choices for autocomplete (optional) */
  choices?: Array<{ label: string; value: string }>
}

/**
 * Execution context passed to command handlers
 */
export interface CommandContext {
  /** Current channel ID */
  channelId?: string
  /** Current channel name */
  channelName?: string
  /** Current user ID */
  userId?: string
  /** Current user name */
  userName?: string
  /** Send a message to the channel */
  sendMessage?: (content: string) => void | Promise<void>
  /** Show a toast notification */
  showToast?: (message: string, type?: 'success' | 'error' | 'info') => void
  /** Clear local chat messages */
  clearChat?: () => void
  /** Update user status */
  setStatus?: (status: string) => void | Promise<void>
  /** Update user nickname */
  setNickname?: (nickname: string) => void | Promise<void>
}

/**
 * Slash command definition
 */
export interface SlashCommand {
  /** Command name without the leading slash (e.g., "giphy") */
  name: string
  /** Human-readable description shown in autocomplete */
  description: string
  /** Usage example (e.g., "/giphy [search term]") */
  usage?: string
  /** Command category for grouping in help */
  category?: 'fun' | 'utility' | 'moderation' | 'system'
  /** Command options/arguments */
  options?: CommandOption[]
  /** Whether the command requires arguments */
  requiresArgs?: boolean
  /** Aliases for the command (e.g., ["gif"] for giphy) */
  aliases?: string[]
  /** Execute the command */
  execute: (args: Record<string, string>, context: CommandContext) => void | Promise<void>
}

/**
 * Parsed command result from user input
 */
export interface ParsedCommand {
  /** The command name (without slash) */
  command: string
  /** Raw argument string after command name */
  rawArgs: string
  /** Parsed arguments as key-value pairs */
  args: Record<string, string>
  /** Whether the command was found in registry */
  isValid: boolean
  /** The matched SlashCommand if found */
  matchedCommand?: SlashCommand
  /** Error message if parsing failed */
  error?: string
}

/**
 * Autocomplete suggestion for command dropdown
 */
export interface CommandSuggestion {
  /** The slash command */
  command: SlashCommand
  /** Match score for sorting (higher = better match) */
  score: number
  /** Highlighted name showing match */
  highlightedName?: string
}

/**
 * Command execution result
 */
export interface CommandResult {
  /** Whether execution was successful */
  success: boolean
  /** Message to display (if any) */
  message?: string
  /** Content to send to chat (if any) */
  sendContent?: string
  /** Whether to clear the input after execution */
  clearInput?: boolean
  /** Error details if failed */
  error?: string
}

/**
 * Command registry interface for managing commands
 */
export interface CommandRegistry {
  /** Get all registered commands */
  getAll: () => SlashCommand[]
  /** Get a command by name */
  get: (name: string) => SlashCommand | undefined
  /** Register a new command */
  register: (command: SlashCommand) => void
  /** Unregister a command */
  unregister: (name: string) => void
  /** Search commands by filter */
  search: (filter: string) => CommandSuggestion[]
}
