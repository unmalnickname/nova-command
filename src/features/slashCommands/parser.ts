/**
 * Slash Command Parser
 *
 * Parses user input to detect and extract slash commands
 * with their arguments.
 */

import type { ParsedCommand, SlashCommand } from './types'
import { commandRegistry } from './registry'

/**
 * Regular expression to match slash command at start of input
 * Matches: /command or /command arg1 arg2 etc.
 */
const COMMAND_REGEX = /^\/([a-zA-Z][a-zA-Z0-9_-]*)\s*(.*)?$/

/**
 * Check if input starts with a slash command
 */
export function isSlashCommand(input: string): boolean {
  return input.trimStart().startsWith('/')
}

/**
 * Get the partial command being typed (for autocomplete)
 * Returns null if not typing a command
 */
export function getPartialCommand(input: string): string | null {
  const trimmed = input.trimStart()
  if (!trimmed.startsWith('/')) return null

  // Extract the command part (everything after / until first space)
  const match = trimmed.match(/^\/([a-zA-Z0-9_-]*)/)
  if (!match) return null

  // Return the partial command (could be empty string if just typed /)
  return match[1] || ''
}

/**
 * Check if input is actively typing a command (has / but no space after command yet)
 */
export function isTypingCommand(input: string): boolean {
  const trimmed = input.trimStart()
  if (!trimmed.startsWith('/')) return false

  // If there's no space, still typing the command name
  if (!trimmed.includes(' ')) return true

  // Check if cursor is still in the command part
  const spaceIndex = trimmed.indexOf(' ')
  return spaceIndex === -1
}

/**
 * Parse user input into a command structure
 *
 * @param input - Raw user input string
 * @returns ParsedCommand object with command details or null if not a command
 */
export function parseCommand(input: string): ParsedCommand | null {
  const trimmed = input.trim()

  // Check if it's a command
  if (!trimmed.startsWith('/')) {
    return null
  }

  // Match command pattern
  const match = trimmed.match(COMMAND_REGEX)
  if (!match) {
    return {
      command: '',
      rawArgs: '',
      args: {},
      isValid: false,
      error: 'Invalid command format',
    }
  }

  const [, commandName, rawArgs = ''] = match
  const normalizedCommand = commandName.toLowerCase()

  // Look up the command
  const matchedCommand = commandRegistry.get(normalizedCommand)

  if (!matchedCommand) {
    return {
      command: normalizedCommand,
      rawArgs: rawArgs.trim(),
      args: parseArgs(rawArgs.trim()),
      isValid: false,
      error: `Unknown command: /${normalizedCommand}`,
    }
  }

  // Parse arguments based on command options
  const args = parseArgsWithOptions(rawArgs.trim(), matchedCommand)

  // Validate required arguments
  const validationError = validateArgs(args, matchedCommand)

  return {
    command: normalizedCommand,
    rawArgs: rawArgs.trim(),
    args,
    isValid: !validationError,
    matchedCommand,
    error: validationError,
  }
}

/**
 * Parse raw argument string into key-value pairs
 * Simple parsing: treats entire string as positional args
 */
function parseArgs(rawArgs: string): Record<string, string> {
  if (!rawArgs) return {}

  const args: Record<string, string> = {}
  const parts = rawArgs.split(/\s+/)

  // Named arguments (--key=value or --key value)
  let i = 0
  let positionalIndex = 0

  while (i < parts.length) {
    const part = parts[i]

    if (part.startsWith('--')) {
      // Named argument
      const keyValue = part.slice(2)
      if (keyValue.includes('=')) {
        const [key, ...valueParts] = keyValue.split('=')
        args[key] = valueParts.join('=')
      } else if (i + 1 < parts.length && !parts[i + 1].startsWith('--')) {
        args[keyValue] = parts[i + 1]
        i++
      } else {
        args[keyValue] = 'true'
      }
    } else {
      // Positional argument
      args[`arg${positionalIndex}`] = part
      positionalIndex++
    }
    i++
  }

  // Also store the full raw args for commands that want it
  args._raw = rawArgs

  return args
}

/**
 * Parse arguments based on command option definitions
 */
function parseArgsWithOptions(
  rawArgs: string,
  command: SlashCommand
): Record<string, string> {
  const options = command.options || []
  const args: Record<string, string> = {}

  if (!rawArgs) {
    // Apply defaults for missing args
    for (const opt of options) {
      if (opt.defaultValue !== undefined) {
        args[opt.name] = String(opt.defaultValue)
      }
    }
    return args
  }

  // If command has no options, treat entire input as first argument
  if (options.length === 0) {
    return { _raw: rawArgs }
  }

  // If command has one required option, map entire input to it
  if (options.length === 1 && options[0].required) {
    args[options[0].name] = rawArgs
    return args
  }

  // Parse with option awareness
  const basicArgs = parseArgs(rawArgs)

  // Map positional args to option names
  let positionalIndex = 0
  for (const opt of options) {
    // Check if named arg exists
    if (basicArgs[opt.name] !== undefined) {
      args[opt.name] = basicArgs[opt.name]
    }
    // Use positional arg
    else if (basicArgs[`arg${positionalIndex}`] !== undefined) {
      args[opt.name] = basicArgs[`arg${positionalIndex}`]
      positionalIndex++
    }
    // Apply default
    else if (opt.defaultValue !== undefined) {
      args[opt.name] = String(opt.defaultValue)
    }
  }

  // Keep raw args for fallback
  args._raw = rawArgs

  return args
}

/**
 * Validate parsed arguments against command requirements
 */
function validateArgs(
  args: Record<string, string>,
  command: SlashCommand
): string | undefined {
  const options = command.options || []

  // Check required options
  for (const opt of options) {
    if (opt.required && !args[opt.name]) {
      // Check if raw args might satisfy the requirement
      if (args._raw) continue
      return `Missing required argument: ${opt.name}`
    }
  }

  // Check if command requires args but none provided
  if (command.requiresArgs && !args._raw && Object.keys(args).length === 0) {
    return 'This command requires arguments'
  }

  return undefined
}

/**
 * Extract command name from input (for quick checks)
 */
export function extractCommandName(input: string): string | null {
  const match = input.trim().match(/^\/([a-zA-Z][a-zA-Z0-9_-]*)/)
  return match ? match[1].toLowerCase() : null
}

/**
 * Get autocomplete suggestions based on partial input
 */
export function getCommandSuggestions(input: string): {
  suggestions: Array<{
    name: string
    description: string
    usage?: string
  }>
  filter: string
} {
  const partial = getPartialCommand(input)

  if (partial === null) {
    return { suggestions: [], filter: '' }
  }

  // Search commands
  const results = commandRegistry.search(partial)

  return {
    suggestions: results.map(r => ({
      name: r.command.name,
      description: r.command.description,
      usage: r.command.usage,
    })),
    filter: partial,
  }
}
