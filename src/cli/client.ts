import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { ConvexHttpClient } from 'convex/browser';
import { api } from '../../convex/_generated/api.js';

function loadEnv(): Record<string, string> {
  try {
    const envPath = resolve(process.cwd(), '.env.local');
    const content = readFileSync(envPath, 'utf-8');
    const vars: Record<string, string> = {};
    for (const line of content.split('\n')) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const eqIndex = trimmed.indexOf('=');
      if (eqIndex === -1) continue;
      const key = trimmed.slice(0, eqIndex).trim();
      const value = trimmed.slice(eqIndex + 1).trim().replace(/^["']|["']$/g, '');
      vars[key] = value;
    }
    return vars;
  } catch {
    return {};
  }
}

const env = loadEnv();
const CONVEX_URL =
  process.env.CONVEX_URL ||
  process.env.VITE_CONVEX_URL ||
  env.VITE_CONVEX_URL ||
  env.CONVEX_URL;

if (!CONVEX_URL) {
  console.error(
    '\n  Error: Convex URL not configured.\n\n' +
    '  Set VITE_CONVEX_URL in .env.local or CONVEX_URL env var.\n\n' +
    '  Example .env.local:\n' +
    '    VITE_CONVEX_URL=https://your-project.convex.cloud\n'
  );
  process.exit(1);
}

export const client = new ConvexHttpClient(CONVEX_URL);
export { api };

// --- Name-to-ID resolvers ---

export async function findAgentByName(name: string) {
  const agents = await client.query(api.agents.list, {});
  const lower = name.toLowerCase();
  return (
    agents.find((a) => a.name.toLowerCase() === lower) ||
    agents.find((a) => a.name.toLowerCase().includes(lower))
  );
}

export async function findChannelByName(name: string) {
  const channels = await client.query(api.channels.list, {});
  const lower = name.toLowerCase();
  return (
    channels.find((c) => c.name.toLowerCase() === lower) ||
    channels.find((c) => c.name.toLowerCase().includes(lower))
  );
}

export async function findRoleByName(name: string) {
  const roles = await client.query(api.roles.list, {});
  const lower = name.toLowerCase();
  return (
    roles.find((r) => r.name.toLowerCase() === lower) ||
    roles.find((r) => r.name.toLowerCase().includes(lower))
  );
}

export async function findConversationByAgentName(name: string) {
  const agent = await findAgentByName(name);
  if (!agent) return null;
  const conversations = await client.query(api.dm.listConversations, {});
  return {
    agent,
    conversation: conversations.find((c) => c.recipientId === agent._id) || null,
  };
}
