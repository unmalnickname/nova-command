# OpenSpec + Nova Command + Claude-Flow Integration Design

> **Version:** 1.0.0
> **Date:** February 9, 2026
> **Status:** Draft

---

## Executive Summary

This document defines the integration architecture between three systems:

| System | Role |
|--------|------|
| **Nova Command** | UI + Real-time data (React + Convex) |
| **OpenSpec** | Spec-driven development framework |
| **Claude-Flow** | Agent orchestration + AI execution |

The integration transforms vague task prompts into structured specifications before AI agent execution, dramatically improving output quality and consistency.

---

## Architecture Overview

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                              NOVA COMMAND                                    │
│                         (React + Convex + Tauri)                             │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐              │
│  │  Mission Control │  │   Agent Codex   │  │   Task Kanban   │              │
│  │  - Chat/Channels │  │  - Live Stream  │  │  - Drag & Drop  │              │
│  │  - @mentions     │  │  - Delegation   │  │  - Spec Preview │              │
│  └────────┬────────┘  └────────┬────────┘  └────────┬────────┘              │
│           │                    │                    │                        │
│           └────────────────────┼────────────────────┘                        │
│                                │                                             │
│  ┌─────────────────────────────▼─────────────────────────────────────────┐  │
│  │                         CONVEX BACKEND                                 │  │
│  │  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐               │  │
│  │  │  agents  │  │  tasks   │  │  specs   │  │ streams  │               │  │
│  │  └──────────┘  └──────────┘  └──────────┘  └──────────┘               │  │
│  │                         │                                              │  │
│  │  ┌──────────────────────▼──────────────────────┐                      │  │
│  │  │           HTTP Actions & Webhooks           │                      │  │
│  │  │  - POST /spec/generate                      │                      │  │
│  │  │  - POST /claude-flow/event                  │                      │  │
│  │  │  - POST /task/delegate                      │                      │  │
│  │  └──────────────────────┬──────────────────────┘                      │  │
│  └─────────────────────────│──────────────────────────────────────────────┘  │
└────────────────────────────│────────────────────────────────────────────────┘
                             │
┌────────────────────────────▼────────────────────────────────────────────────┐
│                           HOSTINGER VPS                                      │
│  ┌───────────────────────────────────────────────────────────────────────┐  │
│  │                         OPENSPEC SERVICE                               │  │
│  │  ┌─────────────────────────────────────────────────────────────────┐  │  │
│  │  │  Express API Wrapper                                             │  │  │
│  │  │  - POST /spec/new      → openspec new <name>                     │  │  │
│  │  │  - POST /spec/generate → /opsx:ff                                │  │  │
│  │  │  - GET  /spec/:id      → Read artifacts                          │  │  │
│  │  │  - POST /spec/archive  → /opsx:archive                           │  │  │
│  │  └─────────────────────────────────────────────────────────────────┘  │  │
│  │                                │                                       │  │
│  │  ┌─────────────────────────────▼─────────────────────────────────┐    │  │
│  │  │                    OPENSPEC CLI                                │    │  │
│  │  │  openspec/                                                     │    │  │
│  │  │  └── changes/                                                  │    │  │
│  │  │      ├── dark-mode-settings/                                   │    │  │
│  │  │      │   ├── proposal.md                                       │    │  │
│  │  │      │   ├── specs/                                            │    │  │
│  │  │      │   ├── design.md                                         │    │  │
│  │  │      │   └── tasks.md                                          │    │  │
│  │  │      └── archive/                                              │    │  │
│  │  └────────────────────────────────────────────────────────────────┘    │  │
│  └───────────────────────────────────────────────────────────────────────┘  │
│                                │                                             │
│  ┌─────────────────────────────▼─────────────────────────────────────────┐  │
│  │                         CLAUDE-FLOW                                    │  │
│  │  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐                 │  │
│  │  │  Hive-Mind   │  │    Memory    │  │   Routing    │                 │  │
│  │  │  (Swarm)     │  │   (HNSW)     │  │   (SONA)     │                 │  │
│  │  └──────┬───────┘  └──────────────┘  └──────────────┘                 │  │
│  │         │                                                              │  │
│  │         │  Receives structured spec instead of vague prompt            │  │
│  │         │                                                              │  │
│  │  ┌──────▼───────────────────────────────────────────────────────────┐ │  │
│  │  │                      KIMI K2.5                                    │ │  │
│  │  │                   (via Together AI)                               │ │  │
│  │  └──────────────────────────────────────────────────────────────────┘ │  │
│  └───────────────────────────────────────────────────────────────────────┘  │
│                                │                                             │
│  ┌─────────────────────────────▼─────────────────────────────────────────┐  │
│  │                          OPENCLAW                                      │  │
│  │  ┌─────────┐  ┌─────────┐  ┌─────────┐  ┌─────────┐                   │  │
│  │  │  Nova   │  │ Friday  │  │  Shuri  │  │  Loki   │                   │  │
│  │  └─────────┘  └─────────┘  └─────────┘  └─────────┘                   │  │
│  └───────────────────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## Data Flow

### Flow 1: Task Creation with Spec Generation

```
┌─────────┐    ┌─────────┐    ┌─────────┐    ┌─────────┐    ┌─────────┐
│  User   │    │  Nova   │    │ Convex  │    │OpenSpec │    │Claude-  │
│         │    │ Command │    │         │    │ Service │    │  Flow   │
└────┬────┘    └────┬────┘    └────┬────┘    └────┬────┘    └────┬────┘
     │              │              │              │              │
     │ "@Friday add │              │              │              │
     │  dark mode"  │              │              │              │
     │─────────────>│              │              │              │
     │              │              │              │              │
     │              │ tasks.create │              │              │
     │              │─────────────>│              │              │
     │              │              │              │              │
     │              │              │ POST /spec/  │              │
     │              │              │ generate     │              │
     │              │              │─────────────>│              │
     │              │              │              │              │
     │              │              │              │ openspec new │
     │              │              │              │ + /opsx:ff   │
     │              │              │              │──────┐       │
     │              │              │              │      │       │
     │              │              │              │<─────┘       │
     │              │              │              │              │
     │              │              │   spec JSON  │              │
     │              │              │<─────────────│              │
     │              │              │              │              │
     │              │              │ Store spec   │              │
     │              │              │──────┐       │              │
     │              │              │<─────┘       │              │
     │              │              │              │              │
     │              │ spec preview │              │              │
     │              │<─────────────│              │              │
     │              │              │              │              │
     │ "Approve     │              │              │              │
     │  spec?"      │              │              │              │
     │<─────────────│              │              │              │
     │              │              │              │              │
     │ "Yes"        │              │              │              │
     │─────────────>│              │              │              │
     │              │              │              │              │
     │              │ tasks.       │              │              │
     │              │ delegate     │              │              │
     │              │─────────────>│              │              │
     │              │              │              │              │
     │              │              │ POST /spawn  │              │
     │              │              │ (with spec)  │              │
     │              │              │─────────────────────────────>│
     │              │              │              │              │
     │              │              │              │  Agent works │
     │              │              │              │  with clear  │
     │              │              │              │  spec        │
     │              │              │              │              │
```

### Flow 2: Agent Execution with Spec Checklist

```
┌─────────┐    ┌─────────┐    ┌─────────┐    ┌─────────┐
│Claude-  │    │  Kimi   │    │ Convex  │    │  Nova   │
│  Flow   │    │  K2.5   │    │         │    │ Command │
└────┬────┘    └────┬────┘    └────┬────┘    └────┬────┘
     │              │              │              │
     │ Execute with │              │              │
     │ spec context │              │              │
     │─────────────>│              │              │
     │              │              │              │
     │              │ Working on   │              │
     │              │ checklist    │              │
     │              │ item 1...    │              │
     │              │──────┐       │              │
     │              │<─────┘       │              │
     │              │              │              │
     │ progress     │              │              │
     │ event        │              │              │
     │<─────────────│              │              │
     │              │              │              │
     │ POST /claude-flow/event     │              │
     │ { checklistItem: 1,         │              │
     │   status: "completed" }     │              │
     │────────────────────────────>│              │
     │              │              │              │
     │              │              │ Update spec  │
     │              │              │ progress     │
     │              │              │──────┐       │
     │              │              │<─────┘       │
     │              │              │              │
     │              │              │ Real-time    │
     │              │              │ update       │
     │              │              │─────────────>│
     │              │              │              │
     │              │              │              │ UI shows
     │              │              │              │ [✓] Item 1
     │              │              │              │ [ ] Item 2
     │              │              │              │ [ ] Item 3
     │              │              │              │
```

---

## Data Models

### Convex Schema Extensions

```typescript
// convex/schema.ts

// New table: specs
specs: defineTable({
  // Identity
  taskId: v.optional(v.id("tasks")),
  changeId: v.string(),           // OpenSpec change ID (folder name)

  // Artifacts (stored as JSON or markdown)
  proposal: v.string(),           // proposal.md content
  requirements: v.array(v.object({
    id: v.string(),
    description: v.string(),
    priority: v.union(v.literal("must"), v.literal("should"), v.literal("could")),
    status: v.union(v.literal("pending"), v.literal("implemented"), v.literal("verified")),
  })),
  design: v.string(),             // design.md content
  checklist: v.array(v.object({
    id: v.string(),
    task: v.string(),
    completed: v.boolean(),
    completedAt: v.optional(v.number()),
    agentId: v.optional(v.id("agents")),
  })),

  // Metadata
  status: v.union(
    v.literal("draft"),
    v.literal("approved"),
    v.literal("in_progress"),
    v.literal("completed"),
    v.literal("archived")
  ),
  createdAt: v.number(),
  updatedAt: v.number(),
  archivedAt: v.optional(v.number()),

  // OpenSpec sync
  openspecPath: v.string(),       // Path on VPS filesystem
  lastSyncedAt: v.number(),
})
  .index("by_task", ["taskId"])
  .index("by_status", ["status"])
  .index("by_change", ["changeId"]),

// Extend tasks table
tasks: defineTable({
  // ... existing fields ...

  // OpenSpec integration
  specId: v.optional(v.id("specs")),
  hasSpec: v.boolean(),
  specStatus: v.optional(v.union(
    v.literal("generating"),
    v.literal("ready"),
    v.literal("approved"),
    v.literal("rejected")
  )),
}),
```

### OpenSpec Service API

```typescript
// VPS: openspec-service/src/types.ts

interface SpecGenerateRequest {
  taskId: string;
  title: string;
  description: string;
  context?: {
    codebaseInfo?: string;
    relatedFiles?: string[];
    previousSpecs?: string[];
  };
}

interface SpecGenerateResponse {
  changeId: string;
  path: string;
  artifacts: {
    proposal: string;
    requirements: Requirement[];
    design: string;
    checklist: ChecklistItem[];
  };
}

interface Requirement {
  id: string;
  description: string;
  priority: "must" | "should" | "could";
  acceptanceCriteria: string[];
}

interface ChecklistItem {
  id: string;
  task: string;
  estimatedComplexity: "low" | "medium" | "high";
  dependencies: string[];
}
```

---

## Component Design

### 1. OpenSpec Service (VPS)

Express API wrapper around OpenSpec CLI:

```typescript
// VPS: openspec-service/src/server.ts

import express from 'express';
import { exec } from 'child_process';
import { promisify } from 'util';
import fs from 'fs/promises';
import path from 'path';

const execAsync = promisify(exec);
const app = express();
const OPENSPEC_DIR = '/home/nova/openspec';

// Generate new spec
app.post('/spec/generate', async (req, res) => {
  const { taskId, title, description, context } = req.body;

  // Sanitize title for folder name
  const changeId = title.toLowerCase().replace(/[^a-z0-9]+/g, '-');

  try {
    // 1. Create new change
    await execAsync(`cd ${OPENSPEC_DIR} && openspec new "${changeId}"`);

    // 2. Write initial context to proposal
    const proposalPath = path.join(OPENSPEC_DIR, 'changes', changeId, 'proposal.md');
    await fs.writeFile(proposalPath, `# ${title}\n\n${description}\n\n## Context\n${context?.codebaseInfo || ''}`);

    // 3. Run fast-forward to generate artifacts
    // This would typically invoke an AI to generate specs
    // For now, we'll use claude-flow to generate
    const specResult = await generateSpecWithAI(changeId, title, description, context);

    // 4. Read generated artifacts
    const artifacts = await readArtifacts(changeId);

    res.json({
      success: true,
      changeId,
      path: path.join(OPENSPEC_DIR, 'changes', changeId),
      artifacts,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get spec by ID
app.get('/spec/:changeId', async (req, res) => {
  const { changeId } = req.params;
  const artifacts = await readArtifacts(changeId);
  res.json(artifacts);
});

// Update checklist item
app.patch('/spec/:changeId/checklist/:itemId', async (req, res) => {
  const { changeId, itemId } = req.params;
  const { completed, agentId } = req.body;

  // Update tasks.md file
  await updateChecklistItem(changeId, itemId, completed, agentId);

  res.json({ success: true });
});

// Archive completed spec
app.post('/spec/:changeId/archive', async (req, res) => {
  const { changeId } = req.params;

  await execAsync(`cd ${OPENSPEC_DIR} && openspec archive "${changeId}"`);

  res.json({ success: true });
});

async function readArtifacts(changeId: string) {
  const basePath = path.join(OPENSPEC_DIR, 'changes', changeId);

  return {
    proposal: await fs.readFile(path.join(basePath, 'proposal.md'), 'utf-8'),
    design: await fs.readFile(path.join(basePath, 'design.md'), 'utf-8').catch(() => ''),
    checklist: await parseChecklist(path.join(basePath, 'tasks.md')),
    requirements: await parseRequirements(path.join(basePath, 'specs')),
  };
}

app.listen(3200, () => console.log('OpenSpec Service running on :3200'));
```

### 2. Convex HTTP Actions

```typescript
// convex/openspec.ts

import { httpAction } from "./_generated/server";
import { internal } from "./_generated/api";

// Proxy to OpenSpec service
export const generateSpec = httpAction(async (ctx, request) => {
  const body = await request.json();
  const { taskId, title, description, context } = body;

  // Call OpenSpec service on VPS
  const response = await fetch('http://127.0.0.1:3200/spec/generate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ taskId, title, description, context }),
  });

  if (!response.ok) {
    return new Response(JSON.stringify({ error: 'Spec generation failed' }), {
      status: 500,
    });
  }

  const specData = await response.json();

  // Store spec in Convex
  const specId = await ctx.runMutation(internal.specs.create, {
    taskId,
    changeId: specData.changeId,
    proposal: specData.artifacts.proposal,
    requirements: specData.artifacts.requirements,
    design: specData.artifacts.design,
    checklist: specData.artifacts.checklist.map(item => ({
      ...item,
      completed: false,
    })),
    status: 'draft',
    openspecPath: specData.path,
    createdAt: Date.now(),
    updatedAt: Date.now(),
    lastSyncedAt: Date.now(),
  });

  // Link spec to task
  if (taskId) {
    await ctx.runMutation(internal.tasks.linkSpec, { taskId, specId });
  }

  return new Response(JSON.stringify({
    success: true,
    specId,
    changeId: specData.changeId,
  }));
});
```

### 3. Convex Mutations

```typescript
// convex/specs.ts

import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

export const create = mutation({
  args: {
    taskId: v.optional(v.id("tasks")),
    changeId: v.string(),
    proposal: v.string(),
    requirements: v.array(v.object({
      id: v.string(),
      description: v.string(),
      priority: v.union(v.literal("must"), v.literal("should"), v.literal("could")),
      status: v.union(v.literal("pending"), v.literal("implemented"), v.literal("verified")),
    })),
    design: v.string(),
    checklist: v.array(v.object({
      id: v.string(),
      task: v.string(),
      completed: v.boolean(),
      completedAt: v.optional(v.number()),
      agentId: v.optional(v.id("agents")),
    })),
    status: v.union(
      v.literal("draft"),
      v.literal("approved"),
      v.literal("in_progress"),
      v.literal("completed"),
      v.literal("archived")
    ),
    openspecPath: v.string(),
    createdAt: v.number(),
    updatedAt: v.number(),
    lastSyncedAt: v.number(),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("specs", args);
  },
});

export const approve = mutation({
  args: { specId: v.id("specs") },
  handler: async (ctx, { specId }) => {
    await ctx.db.patch(specId, {
      status: "approved",
      updatedAt: Date.now(),
    });
  },
});

export const updateChecklistItem = mutation({
  args: {
    specId: v.id("specs"),
    itemId: v.string(),
    completed: v.boolean(),
    agentId: v.optional(v.id("agents")),
  },
  handler: async (ctx, { specId, itemId, completed, agentId }) => {
    const spec = await ctx.db.get(specId);
    if (!spec) throw new Error("Spec not found");

    const checklist = spec.checklist.map(item =>
      item.id === itemId
        ? { ...item, completed, completedAt: completed ? Date.now() : undefined, agentId }
        : item
    );

    // Check if all items completed
    const allCompleted = checklist.every(item => item.completed);

    await ctx.db.patch(specId, {
      checklist,
      status: allCompleted ? "completed" : "in_progress",
      updatedAt: Date.now(),
    });
  },
});

export const getByTask = query({
  args: { taskId: v.id("tasks") },
  handler: async (ctx, { taskId }) => {
    return await ctx.db
      .query("specs")
      .withIndex("by_task", q => q.eq("taskId", taskId))
      .first();
  },
});

export const get = query({
  args: { specId: v.id("specs") },
  handler: async (ctx, { specId }) => {
    return await ctx.db.get(specId);
  },
});
```

### 4. React Hooks

```typescript
// src/hooks/useOpenSpec.ts

import { useMutation, useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Id } from "../../convex/_generated/dataModel";
import { useState, useCallback } from "react";

export interface UseGenerateSpecArgs {
  taskId?: Id<"tasks">;
  title: string;
  description: string;
  context?: {
    codebaseInfo?: string;
    relatedFiles?: string[];
  };
}

export function useGenerateSpec() {
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const generate = useCallback(async (args: UseGenerateSpecArgs) => {
    setIsGenerating(true);
    setError(null);

    try {
      const response = await fetch(
        `${import.meta.env.VITE_CONVEX_SITE_URL}/openspec/generate`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(args),
        }
      );

      if (!response.ok) {
        throw new Error("Failed to generate spec");
      }

      const result = await response.json();
      return result;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error");
      throw err;
    } finally {
      setIsGenerating(false);
    }
  }, []);

  return { generate, isGenerating, error };
}

export function useSpec(specId: Id<"specs"> | undefined) {
  return useQuery(api.specs.get, specId ? { specId } : "skip");
}

export function useTaskSpec(taskId: Id<"tasks"> | undefined) {
  return useQuery(api.specs.getByTask, taskId ? { taskId } : "skip");
}

export function useApproveSpec() {
  const approve = useMutation(api.specs.approve);
  const [isApproving, setIsApproving] = useState(false);

  const approveSpec = useCallback(async (specId: Id<"specs">) => {
    setIsApproving(true);
    try {
      await approve({ specId });
    } finally {
      setIsApproving(false);
    }
  }, [approve]);

  return { approveSpec, isApproving };
}

export function useUpdateChecklistItem() {
  const update = useMutation(api.specs.updateChecklistItem);

  return useCallback(
    async (
      specId: Id<"specs">,
      itemId: string,
      completed: boolean,
      agentId?: Id<"agents">
    ) => {
      await update({ specId, itemId, completed, agentId });
    },
    [update]
  );
}
```

### 5. React Components

```typescript
// src/components/organisms/SpecPreview.tsx

import { useState } from "react";
import { Button } from "@/components/atoms";
import { CheckCircle, Circle, FileText, ListChecks, Lightbulb } from "lucide-react";
import { useApproveSpec, useUpdateChecklistItem } from "@/hooks/useOpenSpec";
import type { Doc } from "../../../convex/_generated/dataModel";

interface SpecPreviewProps {
  spec: Doc<"specs">;
  onApprove?: () => void;
  onReject?: () => void;
  readOnly?: boolean;
}

export function SpecPreview({ spec, onApprove, onReject, readOnly = false }: SpecPreviewProps) {
  const [activeTab, setActiveTab] = useState<"proposal" | "requirements" | "design" | "checklist">("proposal");
  const { approveSpec, isApproving } = useApproveSpec();
  const updateChecklistItem = useUpdateChecklistItem();

  const completedCount = spec.checklist.filter(item => item.completed).length;
  const totalCount = spec.checklist.length;
  const progress = totalCount > 0 ? (completedCount / totalCount) * 100 : 0;

  return (
    <div className="bg-bg-secondary rounded-lg border border-white/10">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-white/10">
        <div className="flex items-center gap-3">
          <FileText className="w-5 h-5 text-accent-primary" />
          <span className="font-medium">Specification</span>
          <span className={`px-2 py-0.5 rounded text-xs ${
            spec.status === "draft" ? "bg-yellow-500/20 text-yellow-400" :
            spec.status === "approved" ? "bg-green-500/20 text-green-400" :
            spec.status === "in_progress" ? "bg-blue-500/20 text-blue-400" :
            spec.status === "completed" ? "bg-purple-500/20 text-purple-400" :
            "bg-gray-500/20 text-gray-400"
          }`}>
            {spec.status}
          </span>
        </div>

        {spec.status === "draft" && !readOnly && (
          <div className="flex gap-2">
            <Button variant="ghost" size="sm" onClick={onReject}>
              Reject
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={() => approveSpec(spec._id).then(onApprove)}
              disabled={isApproving}
            >
              {isApproving ? "Approving..." : "Approve & Delegate"}
            </Button>
          </div>
        )}
      </div>

      {/* Progress Bar */}
      {spec.status === "in_progress" && (
        <div className="px-4 py-2 border-b border-white/10">
          <div className="flex items-center justify-between text-sm mb-1">
            <span className="text-text-secondary">Progress</span>
            <span className="text-text-primary">{completedCount}/{totalCount} tasks</span>
          </div>
          <div className="h-2 bg-white/10 rounded-full overflow-hidden">
            <div
              className="h-full bg-accent-primary transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="flex border-b border-white/10">
        {[
          { id: "proposal", label: "Proposal", icon: Lightbulb },
          { id: "requirements", label: "Requirements", icon: ListChecks },
          { id: "design", label: "Design", icon: FileText },
          { id: "checklist", label: "Checklist", icon: CheckCircle },
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`flex items-center gap-2 px-4 py-2 text-sm transition-colors ${
              activeTab === tab.id
                ? "text-accent-primary border-b-2 border-accent-primary"
                : "text-text-secondary hover:text-text-primary"
            }`}
          >
            <tab.icon className="w-4 h-4" />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="p-4 max-h-96 overflow-y-auto">
        {activeTab === "proposal" && (
          <div className="prose prose-invert prose-sm max-w-none">
            <pre className="whitespace-pre-wrap font-sans text-sm">
              {spec.proposal}
            </pre>
          </div>
        )}

        {activeTab === "requirements" && (
          <div className="space-y-3">
            {spec.requirements.map(req => (
              <div
                key={req.id}
                className="p-3 bg-white/5 rounded-lg border border-white/10"
              >
                <div className="flex items-start justify-between">
                  <span className="text-sm">{req.description}</span>
                  <span className={`px-2 py-0.5 rounded text-xs ${
                    req.priority === "must" ? "bg-red-500/20 text-red-400" :
                    req.priority === "should" ? "bg-yellow-500/20 text-yellow-400" :
                    "bg-green-500/20 text-green-400"
                  }`}>
                    {req.priority}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === "design" && (
          <div className="prose prose-invert prose-sm max-w-none">
            <pre className="whitespace-pre-wrap font-sans text-sm">
              {spec.design || "No design document yet."}
            </pre>
          </div>
        )}

        {activeTab === "checklist" && (
          <div className="space-y-2">
            {spec.checklist.map(item => (
              <div
                key={item.id}
                className={`flex items-center gap-3 p-3 rounded-lg border transition-colors ${
                  item.completed
                    ? "bg-green-500/10 border-green-500/30"
                    : "bg-white/5 border-white/10"
                }`}
              >
                <button
                  onClick={() => !readOnly && updateChecklistItem(spec._id, item.id, !item.completed)}
                  disabled={readOnly}
                  className="flex-shrink-0"
                >
                  {item.completed ? (
                    <CheckCircle className="w-5 h-5 text-green-400" />
                  ) : (
                    <Circle className="w-5 h-5 text-text-secondary" />
                  )}
                </button>
                <span className={`text-sm ${item.completed ? "line-through text-text-secondary" : ""}`}>
                  {item.task}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
```

---

## Integration with Claude-Flow

### Modified Delegation Flow

```typescript
// convex/tasks.ts

export const delegateWithSpec = mutation({
  args: {
    agentId: v.id("agents"),
    specId: v.id("specs"),
  },
  handler: async (ctx, { agentId, specId }) => {
    const spec = await ctx.db.get(specId);
    const agent = await ctx.db.get(agentId);

    if (!spec || !agent) throw new Error("Spec or agent not found");
    if (spec.status !== "approved") throw new Error("Spec must be approved first");
    if (agent.status === "offline") throw new Error("Agent is offline");

    // Create structured prompt from spec
    const structuredPrompt = buildPromptFromSpec(spec);

    // Create run
    const runId = `cf-run-${Date.now()}`;
    const sessionKey = `nova-agent:${agentId}:cf-coder-001:${runId}`;

    // Spawn claude-flow agent with spec context
    await fetch('http://127.0.0.1:3100/spawn', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        agentType: 'coder',
        sessionKey,
        runId,
        task: structuredPrompt,
        context: {
          specId: spec._id,
          changeId: spec.changeId,
          checklist: spec.checklist,
          requirements: spec.requirements,
        },
      }),
    });

    // Update states
    await ctx.db.patch(specId, { status: "in_progress" });
    await ctx.db.patch(agentId, { status: "busy", currentTaskId: spec.taskId });

    return { runId, specId };
  },
});

function buildPromptFromSpec(spec: Doc<"specs">): string {
  return `
## Task Specification

### Proposal
${spec.proposal}

### Requirements
${spec.requirements.map(r => `- [${r.priority.toUpperCase()}] ${r.description}`).join('\n')}

### Design Approach
${spec.design}

### Implementation Checklist
${spec.checklist.map((item, i) => `${i + 1}. [ ] ${item.task}`).join('\n')}

---
**Instructions:**
1. Follow the checklist items in order
2. Mark each item complete as you finish
3. Ensure all requirements are met
4. Report progress after each checklist item
`.trim();
}
```

### Claude-Flow Webhook Handler (Extended)

```typescript
// convex/http.ts - Add to existing handler

// Handle checklist updates from claude-flow
if (event.type === 'checklist_update') {
  const { specId, itemId, completed } = event.data;

  await ctx.runMutation(internal.specs.updateChecklistItem, {
    specId,
    itemId,
    completed,
    agentId: event.agentId,
  });

  // Sync back to OpenSpec service
  await fetch(`http://127.0.0.1:3200/spec/${event.changeId}/checklist/${itemId}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ completed, agentId: event.agentId }),
  });
}
```

---

## File Structure

### VPS Additions

```
/home/nova/
├── openspec/                      # OpenSpec project root
│   ├── openspec.config.json
│   └── changes/
│       ├── dark-mode-settings/
│       │   ├── proposal.md
│       │   ├── specs/
│       │   ├── design.md
│       │   └── tasks.md
│       └── archive/
│
├── openspec-service/              # New: Express API wrapper
│   ├── package.json
│   ├── src/
│   │   ├── server.ts
│   │   ├── routes/
│   │   └── utils/
│   └── Dockerfile
│
└── .claude-flow/                  # Existing
    └── claude-flow.config.json
```

### Nova Command Additions

```
nova-command/
├── convex/
│   ├── schema.ts                  # Extended with specs table
│   ├── specs.ts                   # New: spec mutations/queries
│   ├── openspec.ts                # New: HTTP action proxy
│   └── tasks.ts                   # Extended with spec delegation
│
├── src/
│   ├── hooks/
│   │   ├── useClaudeFlow.ts       # Existing
│   │   └── useOpenSpec.ts         # New: spec hooks
│   │
│   ├── components/
│   │   └── organisms/
│   │       ├── SpecPreview.tsx    # New: spec viewer
│   │       └── SpecGenerator.tsx  # New: spec generation UI
│   │
│   └── pages/
│       ├── TaskKanban.tsx         # Extended with spec preview
│       └── AgentCodex.tsx         # Extended with spec context
│
└── docs/
    └── architecture/
        └── openspec-integration.md  # This document
```

---

## Implementation Plan

### Phase 1: VPS Setup (Day 1)

| Task | Effort | Dependencies |
|------|--------|--------------|
| Install OpenSpec CLI on VPS | 15 min | Node.js 20+ |
| Create openspec-service Express app | 2 hr | - |
| Add systemd service for openspec-service | 30 min | - |
| Test CLI → API integration | 30 min | - |

### Phase 2: Convex Backend (Day 2)

| Task | Effort | Dependencies |
|------|--------|--------------|
| Add `specs` table to schema | 30 min | Phase 1 |
| Create `convex/specs.ts` mutations | 1 hr | Schema |
| Create `convex/openspec.ts` HTTP action | 1 hr | Specs |
| Extend `tasks.ts` with spec delegation | 1 hr | Specs |
| Update webhook handler for checklist | 30 min | - |

### Phase 3: Frontend (Day 3)

| Task | Effort | Dependencies |
|------|--------|--------------|
| Create `useOpenSpec.ts` hooks | 1 hr | Backend |
| Build `SpecPreview.tsx` component | 2 hr | Hooks |
| Build `SpecGenerator.tsx` component | 1 hr | Hooks |
| Integrate into TaskKanban | 1 hr | Components |
| Integrate into AgentCodex | 1 hr | Components |

### Phase 4: Testing & Polish (Day 4)

| Task | Effort | Dependencies |
|------|--------|--------------|
| Write tests for spec flow | 2 hr | All |
| End-to-end testing | 2 hr | All |
| Documentation | 1 hr | All |

---

## Token/Cost Estimate

| Component | Lines | Tokens | Cost (Kimi) |
|-----------|-------|--------|-------------|
| VPS openspec-service | ~300 | ~12,000 | $0.04 |
| Convex specs.ts | ~150 | ~6,000 | $0.02 |
| Convex openspec.ts | ~100 | ~4,000 | $0.01 |
| useOpenSpec.ts | ~100 | ~4,000 | $0.01 |
| SpecPreview.tsx | ~200 | ~8,000 | $0.03 |
| SpecGenerator.tsx | ~150 | ~6,000 | $0.02 |
| Integration updates | ~100 | ~4,000 | $0.01 |
| **TOTAL** | **~1,100** | **~44,000** | **~$0.14** |

---

## Success Criteria

| Metric | Target |
|--------|--------|
| Spec generation time | < 30 seconds |
| Agent task success rate | > 80% (vs ~50% without specs) |
| Checklist completion tracking | 100% accurate |
| UI responsiveness | Real-time updates |

---

## Risks & Mitigations

| Risk | Impact | Mitigation |
|------|--------|------------|
| OpenSpec CLI slow | User wait time | Cache common patterns |
| Spec quality varies | Agent confusion | Add validation rules |
| VPS service crashes | No spec generation | Graceful fallback to manual |
| Complex specs | Agent overwhelmed | Limit checklist to 10 items |

---

*Document Version: 1.0.0*
*Author: Claude Code*
*Date: February 9, 2026*
