/**
 * Slash Command Registry
 *
 * Central registry for slash commands with built-in commands
 * and extensibility for custom commands.
 */

import type {
  SlashCommand,
  CommandRegistry,
  CommandSuggestion,
  CommandContext,
} from './types'

/**
 * Built-in slash commands
 */
const builtInCommands: SlashCommand[] = [
  {
    name: 'giphy',
    description: 'Search and send a GIF',
    usage: '/giphy [search term]',
    category: 'fun',
    aliases: ['gif'],
    options: [
      {
        name: 'search',
        description: 'Search term for GIF',
        type: 'string',
        required: true,
      },
    ],
    requiresArgs: true,
    execute: async (args, context) => {
      const searchTerm = args.search || Object.values(args).join(' ')
      if (!searchTerm) {
        context.showToast?.('Please provide a search term', 'error')
        return
      }
      // In a real implementation, this would call the Giphy API
      // For now, we'll send a placeholder message
      context.sendMessage?.(`[GIF: ${searchTerm}]`)
      context.showToast?.(`Searching for "${searchTerm}" GIF...`, 'info')
    },
  },
  {
    name: 'poll',
    description: 'Create a quick poll',
    usage: '/poll [question]',
    category: 'utility',
    options: [
      {
        name: 'question',
        description: 'Poll question',
        type: 'string',
        required: true,
      },
    ],
    requiresArgs: true,
    execute: async (args, context) => {
      const question = args.question || Object.values(args).join(' ')
      if (!question) {
        context.showToast?.('Please provide a poll question', 'error')
        return
      }
      // Send poll as formatted message
      context.sendMessage?.(`**Poll:** ${question}\nReact with your vote!`)
    },
  },
  {
    name: 'nick',
    description: 'Change your display nickname',
    usage: '/nick [new nickname]',
    category: 'utility',
    aliases: ['nickname'],
    options: [
      {
        name: 'name',
        description: 'New nickname',
        type: 'string',
        required: true,
      },
    ],
    requiresArgs: true,
    execute: async (args, context) => {
      const newName = args.name || Object.values(args).join(' ')
      if (!newName) {
        context.showToast?.('Please provide a nickname', 'error')
        return
      }
      await context.setNickname?.(newName)
      context.showToast?.(`Nickname changed to "${newName}"`, 'success')
    },
  },
  {
    name: 'status',
    description: 'Set your status message',
    usage: '/status [status text]',
    category: 'utility',
    options: [
      {
        name: 'text',
        description: 'Status message',
        type: 'string',
        required: true,
      },
    ],
    requiresArgs: true,
    execute: async (args, context) => {
      const statusText = args.text || Object.values(args).join(' ')
      if (!statusText) {
        context.showToast?.('Please provide a status message', 'error')
        return
      }
      await context.setStatus?.(statusText)
      context.showToast?.(`Status updated: "${statusText}"`, 'success')
    },
  },
  {
    name: 'clear',
    description: 'Clear chat messages (local only)',
    usage: '/clear',
    category: 'utility',
    requiresArgs: false,
    execute: (_args, context) => {
      context.clearChat?.()
      context.showToast?.('Chat cleared', 'info')
    },
  },
  {
    name: 'help',
    description: 'Show available commands',
    usage: '/help [command]',
    category: 'system',
    aliases: ['commands', '?'],
    options: [
      {
        name: 'command',
        description: 'Specific command to get help for',
        type: 'string',
        required: false,
      },
    ],
    requiresArgs: false,
    execute: (args, context) => {
      const commandName = args.command
      if (commandName) {
        const cmd = commandRegistry.get(commandName)
        if (cmd) {
          const helpText = [
            `**/${cmd.name}** - ${cmd.description}`,
            cmd.usage ? `Usage: \`${cmd.usage}\`` : '',
            cmd.aliases?.length ? `Aliases: ${cmd.aliases.map(a => `/${a}`).join(', ')}` : '',
          ].filter(Boolean).join('\n')
          context.sendMessage?.(helpText)
        } else {
          context.showToast?.(`Command "${commandName}" not found`, 'error')
        }
      } else {
        const commands = commandRegistry.getAll()
        const helpText = [
          '**Available Commands:**',
          ...commands.map(cmd => `\`/${cmd.name}\` - ${cmd.description}`),
          '',
          'Type `/help [command]` for details on a specific command.',
        ].join('\n')
        context.sendMessage?.(helpText)
      }
    },
  },
  {
    name: 'shrug',
    description: 'Send a shrug emoticon',
    usage: '/shrug [message]',
    category: 'fun',
    requiresArgs: false,
    execute: (args, context) => {
      const message = Object.values(args).join(' ')
      const shrug = String.raw`\_(ツ)_/`
      context.sendMessage?.(message ? `${message} ${shrug}` : shrug)
    },
  },
  {
    name: 'tableflip',
    description: 'Flip that table!',
    usage: '/tableflip [message]',
    category: 'fun',
    aliases: ['flip'],
    requiresArgs: false,
    execute: (args, context) => {
      const message = Object.values(args).join(' ')
      const tableflip = '(!!°!!°)!! !!!'
      context.sendMessage?.(message ? `${message} ${tableflip}` : tableflip)
    },
  },
  {
    name: 'unflip',
    description: 'Put the table back',
    usage: '/unflip [message]',
    category: 'fun',
    requiresArgs: false,
    execute: (args, context) => {
      const message = Object.values(args).join(' ')
      const unflip = '!!! !!(!_!)'
      context.sendMessage?.(message ? `${message} ${unflip}` : unflip)
    },
  },
  {
    name: 'lenny',
    description: 'Send a Lenny face',
    usage: '/lenny [message]',
    category: 'fun',
    requiresArgs: false,
    execute: (args, context) => {
      const message = Object.values(args).join(' ')
      const lenny = '( ! !! !)'
      context.sendMessage?.(message ? `${message} ${lenny}` : lenny)
    },
  },
  {
    name: 'me',
    description: 'Send an action message',
    usage: '/me [action]',
    category: 'fun',
    requiresArgs: true,
    execute: (args, context) => {
      const action = Object.values(args).join(' ')
      if (!action) {
        context.showToast?.('Please describe an action', 'error')
        return
      }
      // Format as italicized action
      context.sendMessage?.(`_${context.userName || 'User'} ${action}_`)
    },
  },
  {
    name: 'spoiler',
    description: 'Send a spoiler message',
    usage: '/spoiler [message]',
    category: 'utility',
    requiresArgs: true,
    execute: (args, context) => {
      const message = Object.values(args).join(' ')
      if (!message) {
        context.showToast?.('Please provide a message', 'error')
        return
      }
      // Format with spoiler tags
      context.sendMessage?.(`||${message}||`)
    },
  },
]

/**
 * Create command registry
 */
function createCommandRegistry(): CommandRegistry {
  const commands = new Map<string, SlashCommand>()
  const aliasMap = new Map<string, string>() // alias -> command name

  // Register a command
  const register = (command: SlashCommand): void => {
    commands.set(command.name.toLowerCase(), command)
    // Register aliases
    if (command.aliases) {
      for (const alias of command.aliases) {
        aliasMap.set(alias.toLowerCase(), command.name.toLowerCase())
      }
    }
  }

  // Unregister a command
  const unregister = (name: string): void => {
    const normalizedName = name.toLowerCase()
    const command = commands.get(normalizedName)
    if (command) {
      commands.delete(normalizedName)
      // Remove aliases
      if (command.aliases) {
        for (const alias of command.aliases) {
          aliasMap.delete(alias.toLowerCase())
        }
      }
    }
  }

  // Get a command by name or alias
  const get = (name: string): SlashCommand | undefined => {
    const normalizedName = name.toLowerCase()
    // Check direct name first
    const direct = commands.get(normalizedName)
    if (direct) return direct
    // Check aliases
    const aliasedName = aliasMap.get(normalizedName)
    if (aliasedName) return commands.get(aliasedName)
    return undefined
  }

  // Get all commands
  const getAll = (): SlashCommand[] => {
    return Array.from(commands.values())
  }

  // Search commands by filter
  const search = (filter: string): CommandSuggestion[] => {
    const normalizedFilter = filter.toLowerCase()
    const results: CommandSuggestion[] = []
    const commandList = Array.from(commands.values())

    for (const command of commandList) {
      let score = 0
      let highlightedName = command.name

      // Exact match - highest priority
      if (command.name.toLowerCase() === normalizedFilter) {
        score = 100
      }
      // Starts with filter - high priority
      else if (command.name.toLowerCase().startsWith(normalizedFilter)) {
        score = 80
        highlightedName = `**${normalizedFilter}**${command.name.slice(normalizedFilter.length)}`
      }
      // Contains filter
      else if (command.name.toLowerCase().includes(normalizedFilter)) {
        score = 60
        const idx = command.name.toLowerCase().indexOf(normalizedFilter)
        highlightedName = `${command.name.slice(0, idx)}**${command.name.slice(idx, idx + normalizedFilter.length)}**${command.name.slice(idx + normalizedFilter.length)}`
      }
      // Description contains filter
      else if (command.description.toLowerCase().includes(normalizedFilter)) {
        score = 40
      }
      // Check aliases
      else if (command.aliases?.some(alias => alias.toLowerCase().includes(normalizedFilter))) {
        score = 50
      }

      if (score > 0) {
        results.push({ command, score, highlightedName })
      }
    }

    // Sort by score descending, then alphabetically
    return results.sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score
      return a.command.name.localeCompare(b.command.name)
    })
  }

  // Register built-in commands
  for (const cmd of builtInCommands) {
    register(cmd)
  }

  return {
    get,
    getAll,
    register,
    unregister,
    search,
  }
}

/**
 * Singleton command registry instance
 */
export const commandRegistry = createCommandRegistry()

/**
 * Get all available commands
 */
export function getCommands(): SlashCommand[] {
  return commandRegistry.getAll()
}

/**
 * Get a specific command by name
 */
export function getCommand(name: string): SlashCommand | undefined {
  return commandRegistry.get(name)
}

/**
 * Register a custom command
 */
export function registerCommand(command: SlashCommand): void {
  commandRegistry.register(command)
}

/**
 * Unregister a command
 */
export function unregisterCommand(name: string): void {
  commandRegistry.unregister(name)
}

/**
 * Search commands by filter string
 */
export function searchCommands(filter: string): CommandSuggestion[] {
  return commandRegistry.search(filter)
}

/**
 * Execute a command by name
 */
export async function executeCommand(
  name: string,
  args: Record<string, string>,
  context: CommandContext
): Promise<void> {
  const command = commandRegistry.get(name)
  if (!command) {
    context.showToast?.(`Unknown command: /${name}`, 'error')
    return
  }

  try {
    await command.execute(args, context)
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Command execution failed'
    context.showToast?.(message, 'error')
  }
}
