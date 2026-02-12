/**
 * Slash Commands Hooks
 *
 * React hooks for slash command functionality:
 * - useSlashCommands: Access available commands
 * - useCommandParser: Parse and validate command input
 * - useCommandExecution: Execute commands with context
 */

import { useState, useCallback, useMemo, useEffect } from 'react'
import type {
  SlashCommand,
  ParsedCommand,
  CommandContext,
  CommandSuggestion,
} from './types'
import {
  commandRegistry,
  executeCommand,
  searchCommands,
} from './registry'
import {
  parseCommand,
  isSlashCommand,
  getPartialCommand,
  isTypingCommand,
  getCommandSuggestions,
} from './parser'

/**
 * Hook to access all available slash commands
 */
export function useSlashCommands() {
  const commands = useMemo(() => commandRegistry.getAll(), [])

  const getCommand = useCallback((name: string) => {
    return commandRegistry.get(name)
  }, [])

  const search = useCallback((filter: string) => {
    return searchCommands(filter)
  }, [])

  return {
    commands,
    getCommand,
    search,
  }
}

/**
 * Hook to parse command input in real-time
 */
export function useCommandParser(input: string) {
  const [parsedCommand, setParsedCommand] = useState<ParsedCommand | null>(null)
  const [suggestions, setSuggestions] = useState<CommandSuggestion[]>([])
  const [isCommand, setIsCommand] = useState(false)
  const [isTyping, setIsTyping] = useState(false)
  const [partialCommand, setPartialCommand] = useState<string | null>(null)

  useEffect(() => {
    // Check if input is a slash command
    const commandCheck = isSlashCommand(input)
    setIsCommand(commandCheck)

    // Check if actively typing a command
    const typingCheck = isTypingCommand(input)
    setIsTyping(typingCheck)

    // Get partial command for autocomplete
    const partial = getPartialCommand(input)
    setPartialCommand(partial)

    // Get suggestions if typing a command
    if (partial !== null) {
      const { suggestions: cmdSuggestions } = getCommandSuggestions(input)
      setSuggestions(
        cmdSuggestions.map((s) => ({
          command: commandRegistry.get(s.name)!,
          score: 100,
          highlightedName: s.name,
        }))
      )
    } else {
      setSuggestions([])
    }

    // Parse command if complete (has space after command name)
    if (commandCheck && !typingCheck) {
      const parsed = parseCommand(input)
      setParsedCommand(parsed)
    } else {
      setParsedCommand(null)
    }
  }, [input])

  return {
    /** Whether input starts with / */
    isCommand,
    /** Whether actively typing command name (before args) */
    isTyping,
    /** Partial command name for autocomplete */
    partialCommand,
    /** Full parsed command (when complete) */
    parsedCommand,
    /** Command suggestions for autocomplete */
    suggestions,
    /** Whether input is a valid command */
    isValid: parsedCommand?.isValid ?? false,
    /** Error message if invalid */
    error: parsedCommand?.error,
  }
}

/**
 * Hook to execute slash commands
 */
export function useCommandExecution(baseContext?: Partial<CommandContext>) {
  const [isExecuting, setIsExecuting] = useState(false)
  const [lastError, setLastError] = useState<string | null>(null)

  const execute = useCallback(
    async (input: string, additionalContext?: Partial<CommandContext>) => {
      const parsed = parseCommand(input)

      if (!parsed || !parsed.isValid || !parsed.matchedCommand) {
        setLastError(parsed?.error || 'Invalid command')
        return false
      }

      setIsExecuting(true)
      setLastError(null)

      const context: CommandContext = {
        ...baseContext,
        ...additionalContext,
      }

      try {
        await executeCommand(parsed.command, parsed.args, context)
        return true
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Execution failed'
        setLastError(message)
        return false
      } finally {
        setIsExecuting(false)
      }
    },
    [baseContext]
  )

  const executeByName = useCallback(
    async (
      name: string,
      args: Record<string, string>,
      additionalContext?: Partial<CommandContext>
    ) => {
      setIsExecuting(true)
      setLastError(null)

      const context: CommandContext = {
        ...baseContext,
        ...additionalContext,
      }

      try {
        await executeCommand(name, args, context)
        return true
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Execution failed'
        setLastError(message)
        return false
      } finally {
        setIsExecuting(false)
      }
    },
    [baseContext]
  )

  return {
    execute,
    executeByName,
    isExecuting,
    lastError,
    clearError: () => setLastError(null),
  }
}

/**
 * Hook for slash command autocomplete in an input field
 */
export function useSlashCommandAutocomplete(
  input: string,
  onSelect: (command: SlashCommand) => void
) {
  const [isOpen, setIsOpen] = useState(false)
  const [selectedIndex, setSelectedIndex] = useState(0)

  const { isCommand, isTyping, partialCommand, suggestions } =
    useCommandParser(input)

  // Show dropdown when typing a command
  useEffect(() => {
    if (isCommand && (isTyping || partialCommand !== null)) {
      setIsOpen(true)
      setSelectedIndex(0)
    } else {
      setIsOpen(false)
    }
  }, [isCommand, isTyping, partialCommand])

  // Get filtered commands
  const filteredCommands = useMemo(() => {
    if (!partialCommand && partialCommand !== '') {
      return []
    }
    return suggestions.map((s) => s.command)
  }, [suggestions, partialCommand])

  // Keyboard handlers
  const handleKeyDown = useCallback(
    (event: React.KeyboardEvent) => {
      if (!isOpen || filteredCommands.length === 0) return false

      switch (event.key) {
        case 'ArrowDown':
          event.preventDefault()
          setSelectedIndex((prev) =>
            prev < filteredCommands.length - 1 ? prev + 1 : 0
          )
          return true
        case 'ArrowUp':
          event.preventDefault()
          setSelectedIndex((prev) =>
            prev > 0 ? prev - 1 : filteredCommands.length - 1
          )
          return true
        case 'Enter':
        case 'Tab':
          if (isOpen && filteredCommands[selectedIndex]) {
            event.preventDefault()
            onSelect(filteredCommands[selectedIndex])
            setIsOpen(false)
            return true
          }
          return false
        case 'Escape':
          if (isOpen) {
            event.preventDefault()
            setIsOpen(false)
            return true
          }
          return false
        default:
          return false
      }
    },
    [isOpen, filteredCommands, selectedIndex, onSelect]
  )

  const close = useCallback(() => {
    setIsOpen(false)
  }, [])

  const selectCommand = useCallback(
    (command: SlashCommand) => {
      onSelect(command)
      setIsOpen(false)
    },
    [onSelect]
  )

  return {
    isOpen,
    filteredCommands,
    selectedIndex,
    handleKeyDown,
    close,
    selectCommand,
    filter: partialCommand || '',
  }
}

/**
 * Combined hook for full slash command input handling
 */
export function useSlashCommandInput(options: {
  onSendMessage?: (content: string) => void
  onExecuteCommand?: (command: SlashCommand, args: Record<string, string>) => void
  channelId?: string
  channelName?: string
  userId?: string
  userName?: string
  showToast?: (message: string, type?: 'success' | 'error' | 'info') => void
  clearChat?: () => void
  setStatus?: (status: string) => void | Promise<void>
  setNickname?: (nickname: string) => void | Promise<void>
}) {
  const {
    onSendMessage,
    onExecuteCommand,
    channelId,
    channelName,
    userId,
    userName,
    showToast,
    clearChat,
    setStatus,
    setNickname,
  } = options

  const [input, setInput] = useState('')

  const { isCommand, isTyping, parsedCommand, suggestions, isValid, error } =
    useCommandParser(input)

  const context: CommandContext = useMemo(
    () => ({
      channelId,
      channelName,
      userId,
      userName,
      sendMessage: onSendMessage,
      showToast,
      clearChat,
      setStatus,
      setNickname,
    }),
    [
      channelId,
      channelName,
      userId,
      userName,
      onSendMessage,
      showToast,
      clearChat,
      setStatus,
      setNickname,
    ]
  )

  const { execute, isExecuting } = useCommandExecution(context)

  const handleSubmit = useCallback(async () => {
    if (!input.trim()) return false

    // If it's a valid command, execute it
    if (isCommand && parsedCommand?.isValid && parsedCommand.matchedCommand) {
      const success = await execute(input)
      if (success) {
        onExecuteCommand?.(parsedCommand.matchedCommand, parsedCommand.args)
        setInput('')
        return true
      }
      return false
    }

    // Otherwise, send as regular message
    onSendMessage?.(input.trim())
    setInput('')
    return true
  }, [input, isCommand, parsedCommand, execute, onExecuteCommand, onSendMessage])

  const handleCommandSelect = useCallback(
    (command: SlashCommand) => {
      // Replace input with selected command
      const hasArgs = command.options?.some((o) => o.required)
      setInput(`/${command.name}${hasArgs ? ' ' : ''}`)
    },
    []
  )

  return {
    input,
    setInput,
    handleSubmit,
    handleCommandSelect,
    isCommand,
    isTyping,
    parsedCommand,
    suggestions,
    isValid,
    error,
    isExecuting,
  }
}
