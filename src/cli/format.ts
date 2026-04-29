import { createInterface } from 'node:readline';

// ANSI escape codes
const c = {
  reset: '\x1b[0m',
  bold: '\x1b[1m',
  dim: '\x1b[2m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m',
  white: '\x1b[37m',
  gray: '\x1b[90m',
  bgRed: '\x1b[41m',
  bgGreen: '\x1b[42m',
  bgYellow: '\x1b[43m',
  bgBlue: '\x1b[44m',
};

export { c as colors };

function stripAnsi(str: string): string {
  return str.replace(/\x1b\[[0-9;]*m/g, '');
}

function visibleLength(str: string): number {
  return stripAnsi(str).length;
}

// --- Formatting helpers ---

export function header(title: string) {
  const line = '─'.repeat(40);
  console.log(`\n  ${c.bold}${c.cyan}${title}${c.reset}`);
  console.log(`  ${c.dim}${line}${c.reset}`);
}

export function divider() {
  console.log(`  ${c.dim}${'─'.repeat(40)}${c.reset}`);
}

export function success(msg: string) {
  console.log(`  ${c.green}${msg}${c.reset}`);
}

export function error(msg: string) {
  console.log(`  ${c.red}${msg}${c.reset}`);
}

export function warn(msg: string) {
  console.log(`  ${c.yellow}${msg}${c.reset}`);
}

export function info(msg: string) {
  console.log(`  ${c.dim}${msg}${c.reset}`);
}

export function blank() {
  console.log();
}

// Status dot for agents
export function statusDot(status: string): string {
  switch (status) {
    case 'online': return `${c.green}●${c.reset}`;
    case 'active': return `${c.green}◉${c.reset}`;
    case 'busy':   return `${c.yellow}●${c.reset}`;
    case 'idle':   return `${c.gray}●${c.reset}`;
    case 'offline': return `${c.dim}○${c.reset}`;
    default: return `${c.dim}?${c.reset}`;
  }
}

// Status badge with color
export function statusBadge(status: string): string {
  switch (status) {
    case 'online': case 'active': case 'done': case 'completed':
      return `${c.green}${status}${c.reset}`;
    case 'busy': case 'in_progress': case 'assigned': case 'review':
      return `${c.yellow}${status}${c.reset}`;
    case 'offline': case 'backlog':
      return `${c.dim}${status}${c.reset}`;
    case 'error':
      return `${c.red}${status}${c.reset}`;
    case 'running':
      return `${c.cyan}${status}${c.reset}`;
    default:
      return `${c.dim}${status}${c.reset}`;
  }
}

// Priority badge
export function priorityBadge(priority: string | undefined): string {
  switch (priority) {
    case 'high': return `${c.red}HIGH${c.reset}`;
    case 'medium': return `${c.yellow}MED${c.reset}`;
    case 'low': return `${c.dim}LOW${c.reset}`;
    default: return `${c.dim}—${c.reset}`;
  }
}

// Progress bar [████░░░░░░] 40%
export function progressBar(pct: number, width = 10): string {
  const filled = Math.round((pct / 100) * width);
  const empty = width - filled;
  const bar = '█'.repeat(filled) + '░'.repeat(empty);
  const color = pct >= 100 ? c.green : pct > 0 ? c.cyan : c.dim;
  return `${color}[${bar}]${c.reset} ${pct}%`;
}

// Relative time
export function timeAgo(ts: number): string {
  const diff = Date.now() - ts;
  const secs = Math.floor(diff / 1000);
  if (secs < 60) return `${secs}s ago`;
  const mins = Math.floor(secs / 60);
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

// Simple aligned table
export function table(headers: string[], rows: string[][]) {
  if (rows.length === 0) {
    info('No results.');
    return;
  }

  const widths = headers.map((h, i) => {
    const colValues = [h, ...rows.map((r) => stripAnsi(r[i] || ''))];
    return Math.max(...colValues.map((v) => v.length));
  });

  const pad = (str: string, width: number) => {
    const extra = width - visibleLength(str);
    return str + ' '.repeat(Math.max(0, extra));
  };

  const headerLine = headers.map((h, i) => pad(h, widths[i])).join('  ');
  console.log(`  ${c.bold}${headerLine}${c.reset}`);
  console.log(`  ${c.dim}${widths.map((w) => '─'.repeat(w)).join('──')}${c.reset}`);

  for (const row of rows) {
    const line = row.map((cell, i) => pad(cell || '', widths[i])).join('  ');
    console.log(`  ${line}`);
  }
}

// Truncate string
export function truncate(str: string, max: number): string {
  if (str.length <= max) return str;
  return str.slice(0, max - 1) + '…';
}

// Box for dashboard
export function box(lines: string[], title?: string) {
  const stripped = lines.map((l) => stripAnsi(l));
  const maxLen = Math.max(
    title ? title.length + 2 : 0,
    ...stripped.map((l) => l.length)
  );
  const w = maxLen + 4;

  console.log(`  ${c.cyan}╔${'═'.repeat(w)}╗${c.reset}`);
  if (title) {
    const titlePad = w - title.length - 2;
    const left = Math.floor(titlePad / 2);
    const right = titlePad - left;
    console.log(`  ${c.cyan}║${c.reset}${' '.repeat(left)} ${c.bold}${title}${c.reset} ${' '.repeat(right)}${c.cyan}║${c.reset}`);
    console.log(`  ${c.cyan}╠${'═'.repeat(w)}╣${c.reset}`);
  }
  for (let i = 0; i < lines.length; i++) {
    const pad = w - visibleLength(lines[i]) - 2;
    console.log(`  ${c.cyan}║${c.reset} ${lines[i]}${' '.repeat(Math.max(0, pad))} ${c.cyan}║${c.reset}`);
  }
  console.log(`  ${c.cyan}╚${'═'.repeat(w)}╝${c.reset}`);
}

// Full ID for copy-paste, dimmed for readability
export function shortId(id: string): string {
  return `${c.dim}${id}${c.reset}`;
}

// JSON output mode
let _jsonMode = false;
export function setJsonMode(enabled: boolean) { _jsonMode = enabled; }
export function isJsonMode() { return _jsonMode; }
export function jsonOut(data: unknown) {
  console.log(JSON.stringify(data, null, 2));
}

// Validate against allowed values
const AGENT_STATUSES = ['online', 'idle', 'busy', 'offline', 'active'] as const;
const TASK_STATUSES = ['backlog', 'assigned', 'in_progress', 'review', 'done'] as const;
const PRIORITIES = ['low', 'medium', 'high'] as const;

export function validateAgentStatus(s: string): s is typeof AGENT_STATUSES[number] {
  return (AGENT_STATUSES as readonly string[]).includes(s);
}
export function validateTaskStatus(s: string): boolean {
  return (TASK_STATUSES as readonly string[]).includes(s);
}
export function validatePriority(s: string): s is typeof PRIORITIES[number] {
  return (PRIORITIES as readonly string[]).includes(s);
}
export { AGENT_STATUSES, TASK_STATUSES, PRIORITIES };

// Default user from NOVA_USER env var or fallback
export function getDefaultUser(): string {
  return process.env.NOVA_USER || 'Nova';
}

// Confirmation prompt for destructive operations
export async function confirm(message: string): Promise<boolean> {
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  return new Promise((resolve) => {
    rl.question(`  ${c.yellow}${message} [y/N]${c.reset} `, (answer) => {
      rl.close();
      resolve(answer.toLowerCase() === 'y' || answer.toLowerCase() === 'yes');
    });
  });
}
