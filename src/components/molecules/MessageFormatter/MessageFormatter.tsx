import { useMemo } from 'react'
import { cn } from '@/utils/cn'
import { LinkPreview, extractUrls } from '@/components/molecules/LinkPreview'

interface MessageFormatterProps {
  content: string
  showLinkPreviews?: boolean
  className?: string
}

// Token types for parsing
type Token =
  | { type: 'text'; content: string }
  | { type: 'bold'; content: string }
  | { type: 'italic'; content: string }
  | { type: 'strikethrough'; content: string }
  | { type: 'code'; content: string }
  | { type: 'codeblock'; content: string; language?: string }
  | { type: 'link'; url: string; text?: string }
  | { type: 'mention'; name: string }
  | { type: 'emoji'; emoji: string }
  | { type: 'linebreak' }
  | { type: 'quote'; content: string }

// Parse message content into tokens
function parseContent(text: string): Token[] {
  const tokens: Token[] = []
  let remaining = text

  while (remaining.length > 0) {
    // Code blocks (```code```)
    const codeBlockMatch = remaining.match(/^```(\w*)\n?([\s\S]*?)```/)
    if (codeBlockMatch) {
      tokens.push({
        type: 'codeblock',
        language: codeBlockMatch[1] || undefined,
        content: codeBlockMatch[2],
      })
      remaining = remaining.slice(codeBlockMatch[0].length)
      continue
    }

    // Inline code (`code`)
    const codeMatch = remaining.match(/^`([^`]+)`/)
    if (codeMatch) {
      tokens.push({ type: 'code', content: codeMatch[1] })
      remaining = remaining.slice(codeMatch[0].length)
      continue
    }

    // Bold (**text** or __text__)
    const boldMatch = remaining.match(/^(\*\*|__)(.+?)\1/)
    if (boldMatch) {
      tokens.push({ type: 'bold', content: boldMatch[2] })
      remaining = remaining.slice(boldMatch[0].length)
      continue
    }

    // Italic (*text* or _text_)
    const italicMatch = remaining.match(/^(\*|_)([^*_]+)\1/)
    if (italicMatch) {
      tokens.push({ type: 'italic', content: italicMatch[2] })
      remaining = remaining.slice(italicMatch[0].length)
      continue
    }

    // Strikethrough (~~text~~)
    const strikeMatch = remaining.match(/^~~(.+?)~~/)
    if (strikeMatch) {
      tokens.push({ type: 'strikethrough', content: strikeMatch[1] })
      remaining = remaining.slice(strikeMatch[0].length)
      continue
    }

    // Links [text](url) or bare URLs
    const markdownLinkMatch = remaining.match(/^\[([^\]]+)\]\(([^)]+)\)/)
    if (markdownLinkMatch) {
      tokens.push({ type: 'link', text: markdownLinkMatch[1], url: markdownLinkMatch[2] })
      remaining = remaining.slice(markdownLinkMatch[0].length)
      continue
    }

    const urlMatch = remaining.match(/^(https?:\/\/[^\s<]+[^<.,:;"')\]\s])/)
    if (urlMatch) {
      tokens.push({ type: 'link', url: urlMatch[1] })
      remaining = remaining.slice(urlMatch[0].length)
      continue
    }

    // @mentions
    const mentionMatch = remaining.match(/^@(\w+)/)
    if (mentionMatch) {
      tokens.push({ type: 'mention', name: mentionMatch[1] })
      remaining = remaining.slice(mentionMatch[0].length)
      continue
    }

    // Emoji shortcodes :emoji:
    const emojiMatch = remaining.match(/^:([a-zA-Z0-9_+-]+):/)
    if (emojiMatch) {
      const emoji = emojiShortcodeToEmoji(emojiMatch[1])
      if (emoji) {
        tokens.push({ type: 'emoji', emoji })
        remaining = remaining.slice(emojiMatch[0].length)
        continue
      }
    }

    // Quote (> text at start of line)
    const quoteMatch = remaining.match(/^> (.+?)(?:\n|$)/)
    if (quoteMatch) {
      tokens.push({ type: 'quote', content: quoteMatch[1] })
      remaining = remaining.slice(quoteMatch[0].length)
      continue
    }

    // Line breaks
    if (remaining.startsWith('\n')) {
      tokens.push({ type: 'linebreak' })
      remaining = remaining.slice(1)
      continue
    }

    // Regular text - consume until next special character
    const nextSpecial = remaining.search(/[`*_~\[@:\n]|https?:\/\//)
    if (nextSpecial === -1) {
      tokens.push({ type: 'text', content: remaining })
      break
    } else if (nextSpecial === 0) {
      // Special char didn't match a pattern, consume it as text
      tokens.push({ type: 'text', content: remaining[0] })
      remaining = remaining.slice(1)
    } else {
      tokens.push({ type: 'text', content: remaining.slice(0, nextSpecial) })
      remaining = remaining.slice(nextSpecial)
    }
  }

  return tokens
}

// Common emoji shortcodes
function emojiShortcodeToEmoji(shortcode: string): string | null {
  const emojiMap: Record<string, string> = {
    'smile': '😊',
    'grin': '😀',
    'joy': '😂',
    'rofl': '🤣',
    'wink': '😉',
    'thinking': '🤔',
    'thumbsup': '👍',
    '+1': '👍',
    'thumbsdown': '👎',
    '-1': '👎',
    'heart': '❤️',
    'fire': '🔥',
    'rocket': '🚀',
    'star': '⭐',
    'check': '✅',
    'x': '❌',
    'warning': '⚠️',
    'bug': '🐛',
    'sparkles': '✨',
    'tada': '🎉',
    'eyes': '👀',
    'pray': '🙏',
    'clap': '👏',
    'muscle': '💪',
    'brain': '🧠',
    'bulb': '💡',
    'zap': '⚡',
    'gear': '⚙️',
    'wrench': '🔧',
    'hammer': '🔨',
    'computer': '💻',
    'robot': '🤖',
  }
  return emojiMap[shortcode.toLowerCase()] || null
}

// Render a single token
function renderToken(token: Token, index: number) {
  switch (token.type) {
    case 'text':
      return <span key={index}>{token.content}</span>

    case 'bold':
      return <strong key={index} className="font-bold">{token.content}</strong>

    case 'italic':
      return <em key={index} className="italic">{token.content}</em>

    case 'strikethrough':
      return <s key={index} className="line-through text-text-muted">{token.content}</s>

    case 'code':
      return (
        <code
          key={index}
          className="px-1.5 py-0.5 bg-nova-input text-accent-pink rounded text-sm font-mono"
        >
          {token.content}
        </code>
      )

    case 'codeblock':
      return (
        <pre
          key={index}
          className="my-2 p-3 bg-nova-input rounded-lg overflow-x-auto"
        >
          {token.language && (
            <div className="text-xs text-text-muted mb-2 font-sans">
              {token.language}
            </div>
          )}
          <code className="text-sm font-mono text-accent-cyan whitespace-pre">
            {token.content}
          </code>
        </pre>
      )

    case 'link':
      return (
        <a
          key={index}
          href={token.url}
          target="_blank"
          rel="noopener noreferrer"
          className="text-brand-primary hover:underline"
        >
          {token.text || token.url}
        </a>
      )

    case 'mention':
      return (
        <span
          key={index}
          className="px-1 py-0.5 bg-brand-primary/20 text-brand-primary rounded font-medium cursor-pointer hover:bg-brand-primary/30"
        >
          @{token.name}
        </span>
      )

    case 'emoji':
      return <span key={index} className="text-lg">{token.emoji}</span>

    case 'linebreak':
      return <br key={index} />

    case 'quote':
      return (
        <blockquote
          key={index}
          className="border-l-2 border-text-muted pl-3 my-1 text-text-muted italic"
        >
          {token.content}
        </blockquote>
      )

    default:
      return null
  }
}

export const MessageFormatter = ({
  content,
  showLinkPreviews = true,
  className,
}: MessageFormatterProps) => {
  const tokens = useMemo(() => parseContent(content), [content])
  const urls = useMemo(() => (showLinkPreviews ? extractUrls(content) : []), [content, showLinkPreviews])

  return (
    <div className={cn('space-y-2', className)}>
      {/* Formatted message content */}
      <div className="break-words">
        {tokens.map((token, index) => renderToken(token, index))}
      </div>

      {/* Link previews */}
      {urls.length > 0 && (
        <div className="space-y-2 mt-2">
          {urls.slice(0, 3).map((url, index) => (
            <LinkPreview key={index} url={url} />
          ))}
        </div>
      )}
    </div>
  )
}

export default MessageFormatter
