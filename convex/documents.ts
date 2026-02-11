import { v } from "convex/values";
import { query, mutation } from "./_generated/server";

// List all documents (flat)
export const list = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db.query("documents").collect();
  },
});

// List documents as tree structure
export const listAsTree = query({
  args: {},
  handler: async (ctx) => {
    const docs = await ctx.db.query("documents").collect();

    // Build tree structure
    const tree: typeof docs = [];
    const map = new Map<string, typeof docs[0] & { children?: typeof docs }>();

    // First pass: create map
    for (const doc of docs) {
      map.set(doc._id, { ...doc, children: [] });
    }

    // Second pass: build tree
    for (const doc of docs) {
      const node = map.get(doc._id)!;
      if (doc.parentId && map.has(doc.parentId)) {
        const parent = map.get(doc.parentId)!;
        parent.children = parent.children || [];
        parent.children.push(node);
      } else {
        tree.push(node);
      }
    }

    // Sort by folders first, then alphabetically
    const sortNodes = (nodes: typeof tree) => {
      nodes.sort((a, b) => {
        if (a.isFolder && !b.isFolder) return -1;
        if (!a.isFolder && b.isFolder) return 1;
        return a.title.localeCompare(b.title);
      });
      for (const node of nodes) {
        const nodeWithChildren = node as unknown as { children?: typeof nodes }
        if (nodeWithChildren.children) {
          sortNodes(nodeWithChildren.children);
        }
      }
    };
    sortNodes(tree);

    return tree;
  },
});

// Get document by path
export const getByPath = query({
  args: { path: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("documents")
      .withIndex("by_path", (q) => q.eq("path", args.path))
      .first();
  },
});

// Get document by ID
export const get = query({
  args: { id: v.id("documents") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.id);
  },
});

// Create a new document
export const create = mutation({
  args: {
    title: v.string(),
    content: v.string(),
    path: v.string(),
    parentId: v.optional(v.id("documents")),
    isFolder: v.boolean(),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("documents", {
      title: args.title,
      content: args.content,
      path: args.path,
      parentId: args.parentId,
      isFolder: args.isFolder,
      updatedAt: Date.now(),
    });
  },
});

// Update a document
export const update = mutation({
  args: {
    id: v.id("documents"),
    title: v.optional(v.string()),
    content: v.optional(v.string()),
    updatedBy: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const { id, ...updates } = args;

    await ctx.db.patch(id, {
      ...updates,
      updatedAt: Date.now(),
    });

    return id;
  },
});

// Delete a document
export const remove = mutation({
  args: { id: v.id("documents") },
  handler: async (ctx, args) => {
    // Delete all children if it's a folder
    const doc = await ctx.db.get(args.id);
    if (doc?.isFolder) {
      const children = await ctx.db
        .query("documents")
        .withIndex("by_parent", (q) => q.eq("parentId", args.id))
        .collect();

      for (const child of children) {
        await ctx.db.delete(child._id);
      }
    }

    await ctx.db.delete(args.id);
  },
});

// Seed initial documents
export const seed = mutation({
  args: {},
  handler: async (ctx) => {
    // Check if already seeded
    const existing = await ctx.db.query("documents").first();
    if (existing) return { message: "Already seeded" };

    // Create root folders
    const docsFolder = await ctx.db.insert("documents", {
      title: "Documentation",
      content: "",
      path: "/docs",
      isFolder: true,
      updatedAt: Date.now(),
    });

    const agentsFolder = await ctx.db.insert("documents", {
      title: "Agent Configs",
      content: "",
      path: "/agents",
      isFolder: true,
      updatedAt: Date.now(),
    });

    // Create some starter docs
    await ctx.db.insert("documents", {
      title: "Getting Started",
      content: `# Getting Started with Nova Command

Welcome to Nova Command, your AI Fleet Management Platform.

## Quick Start

1. **Add Agents** - Navigate to Agent Factory to deploy new AI agents
2. **Create Tasks** - Use the Kanban board to create and assign tasks
3. **Monitor Activity** - Watch the Mission Control dashboard for real-time updates

## Key Features

- **Real-time Streaming** - See agent thoughts and actions live
- **Task Management** - Kanban board with drag-and-drop
- **Team Communication** - Discord-style chat with channels
- **Knowledge Base** - Document and share information

## Need Help?

Use the \`/help\` command in any chat or visit our docs.
`,
      path: "/docs/getting-started.md",
      parentId: docsFolder,
      isFolder: false,
      updatedAt: Date.now(),
    });

    await ctx.db.insert("documents", {
      title: "API Reference",
      content: `# Nova Command API Reference

## HTTP Endpoints

### POST /openclaw/event
Receive agent streaming events.

\`\`\`json
{
  "action": "start" | "progress" | "end" | "error" | "heartbeat",
  "sessionKey": "agent:developer:main",
  "runId": "uuid",
  "prompt": "Task description",
  "chunk": {
    "type": "thinking" | "tool_call" | "output" | "error",
    "content": "..."
  }
}
\`\`\`

### GET /health
Health check endpoint.

## Convex Queries

- \`api.agents.list\` - List all agents
- \`api.messages.list\` - List messages by channel
- \`api.tasks.list\` - List all tasks
`,
      path: "/docs/api-reference.md",
      parentId: docsFolder,
      isFolder: false,
      updatedAt: Date.now(),
    });

    await ctx.db.insert("documents", {
      title: "Nova",
      content: `# Nova - Lead Strategist

## Role
Strategic planning and team coordination.

## Session Key
\`agent:lead:main\`

## Capabilities
- Project planning
- Resource allocation
- Decision making
- Team coordination
`,
      path: "/agents/nova.md",
      parentId: agentsFolder,
      isFolder: false,
      updatedAt: Date.now(),
    });

    await ctx.db.insert("documents", {
      title: "Friday",
      content: `# Friday - Developer

## Role
Code development and technical implementation.

## Session Key
\`agent:developer:main\`

## Capabilities
- Code generation
- Code review
- Debugging
- Git operations
`,
      path: "/agents/friday.md",
      parentId: agentsFolder,
      isFolder: false,
      updatedAt: Date.now(),
    });

    return { message: "Documents seeded successfully" };
  },
});
