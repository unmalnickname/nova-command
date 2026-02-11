# Nova Command Architecture

> Your AI Fleet Management Platform - Simple on the outside, powerful on the inside

---

## For Users: What You Need to Know

**Nova Command is your window into AI agent operations.** You interact with a clean, Discord-like interface. Everything complex happens automatically in the background.

### What You See

```
┌─────────────────────────────────────────────────────────────┐
│                     NOVA COMMAND                             │
│                                                              │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────┐  │
│  │             │  │             │  │                     │  │
│  │   Channels  │  │   Chat &    │  │   Agent Status      │  │
│  │   & Agents  │  │  @mentions  │  │   & Telemetry       │  │
│  │             │  │             │  │                     │  │
│  └─────────────┘  └─────────────┘  └─────────────────────┘  │
│                                                              │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────┐  │
│  │             │  │             │  │                     │  │
│  │   Task      │  │   Spec      │  │   Live Agent        │  │
│  │   Kanban    │  │   Preview   │  │   Stream            │  │
│  │             │  │             │  │                     │  │
│  └─────────────┘  └─────────────┘  └─────────────────────┘  │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

### Your Daily Workflow

| Step | You Do | System Does |
|------|--------|-------------|
| 1 | Type "@Friday add login page" | Generates detailed specification |
| 2 | Review spec, click "Approve" | Assigns agent, starts execution |
| 3 | Watch progress bar | Agent works through checklist |
| 4 | See "Done" notification | Archives spec, updates task |

**That's it.** You never touch OpenSpec CLI. You never configure claude-flow. You never SSH into servers.

---

## The Invisible Layer

Everything below happens automatically when you delegate a task:

```
YOUR ACTION: "@Friday add dark mode"
     │
     ▼
┌─────────────────────────────────────────────────────────────┐
│                    AUTOMATIC PROCESS                         │
│                                                              │
│  1. SPEC GENERATION (OpenSpec)                               │
│     ├─ Creates proposal.md                                   │
│     ├─ Defines requirements                                  │
│     ├─ Writes technical design                               │
│     └─ Builds implementation checklist                       │
│                                                              │
│  2. AGENT ORCHESTRATION (Claude-Flow)                        │
│     ├─ Selects optimal agent for task                        │
│     ├─ Routes to Kimi K2.5 model                             │
│     └─ Manages execution lifecycle                           │
│                                                              │
│  3. REAL-TIME SYNC (Convex)                                  │
│     ├─ Stores all data                                       │
│     ├─ Pushes updates to your UI                             │
│     └─ Tracks progress in real-time                          │
│                                                              │
│  4. AI EXECUTION (Kimi K2.5)                                 │
│     ├─ Reads spec requirements                               │
│     ├─ Follows checklist                                     │
│     └─ Reports progress per item                             │
│                                                              │
└─────────────────────────────────────────────────────────────┘
     │
     ▼
YOU SEE: Progress bar moving, checklist items completing
```

---

## System Components

### Frontend (What You Touch)

| Component | Technology | Purpose |
|-----------|------------|---------|
| Nova Command UI | React + TypeScript | Your interface |
| Real-time Updates | Convex subscriptions | Live data sync |
| Component Library | Tailwind + Radix | Consistent design |

### Backend (What Works for You)

| Component | Location | Purpose |
|-----------|----------|---------|
| **Convex** | Cloud | Database + real-time sync |
| **OpenSpec** | VPS | Generates specifications |
| **Claude-Flow** | VPS | Orchestrates AI agents |
| **Kimi K2.5** | Together AI | Executes tasks |
| **OpenClaw** | VPS | Your AI assistants |

---

## Data Flow Diagrams

### Task Delegation Flow

```
YOU                    NOVA COMMAND               BACKGROUND SERVICES
 │                          │                            │
 │  "@Friday add login"     │                            │
 │─────────────────────────>│                            │
 │                          │                            │
 │                          │  Generate spec             │
 │                          │───────────────────────────>│ OpenSpec
 │                          │                            │
 │                          │  Spec ready                │
 │                          │<───────────────────────────│
 │                          │                            │
 │  Shows spec preview      │                            │
 │<─────────────────────────│                            │
 │                          │                            │
 │  Click "Approve"         │                            │
 │─────────────────────────>│                            │
 │                          │                            │
 │                          │  Delegate to agent         │
 │                          │───────────────────────────>│ Claude-Flow
 │                          │                            │
 │                          │  Progress updates          │
 │                          │<───────────────────────────│
 │                          │                            │
 │  See progress: 3/10      │                            │
 │<─────────────────────────│                            │
 │                          │                            │
 │  ...                     │                            │
 │                          │                            │
 │  Task complete!          │                            │
 │<─────────────────────────│                            │
```

### Real-Time Update Flow

```
KIMI K2.5              CLAUDE-FLOW              CONVEX                YOU
    │                      │                      │                    │
    │ Completes item 1     │                      │                    │
    │─────────────────────>│                      │                    │
    │                      │                      │                    │
    │                      │ Webhook: item done   │                    │
    │                      │─────────────────────>│                    │
    │                      │                      │                    │
    │                      │                      │ Update spec        │
    │                      │                      │────────┐           │
    │                      │                      │<───────┘           │
    │                      │                      │                    │
    │                      │                      │ Push to UI         │
    │                      │                      │───────────────────>│
    │                      │                      │                    │
    │                      │                      │    [✓] Item 1      │
    │                      │                      │    [ ] Item 2      │
    │                      │                      │    [ ] Item 3      │
```

---

## Where Things Live

### Your Computer

```
~/projects/nova-command/
├── src/                    # React frontend
│   ├── components/         # UI components
│   ├── pages/              # Page views
│   └── hooks/              # Data hooks
├── convex/                 # Backend logic
├── docs/                   # Documentation
└── tests/                  # Test suites
```

### VPS (Hostinger)

```
/home/nova/
├── .claude-flow/           # Agent orchestration
│   ├── claude-flow.config.json
│   └── data/
├── openspec/               # Spec generation
│   └── changes/
│       ├── active-specs/
│       └── archive/
├── openspec-service/       # API wrapper
└── openclaw/               # AI assistants
```

### Cloud Services

| Service | URL | Purpose |
|---------|-----|---------|
| Convex | rare-bloodhound-226.convex.cloud | Database |
| Together AI | api.together.xyz | Kimi K2.5 API |
| Doppler | novaops-vps/prd | Secrets |

---

## Spec Lifecycle

```
┌──────────┐     ┌──────────┐     ┌──────────┐     ┌──────────┐     ┌──────────┐
│          │     │          │     │          │     │          │     │          │
│  DRAFT   │────>│ APPROVED │────>│IN_PROGRESS│────>│ COMPLETED│────>│ ARCHIVED │
│          │     │          │     │          │     │          │     │          │
└──────────┘     └──────────┘     └──────────┘     └──────────┘     └──────────┘
     │                                  │
     │           ┌──────────┐           │
     └──────────>│ REJECTED │<──────────┘
                 └──────────┘
                      │
                      └─────> Back to DRAFT (revise)
```

| Status | Meaning | Your Action |
|--------|---------|-------------|
| **Draft** | Spec generated, awaiting review | Review and approve/reject |
| **Approved** | Ready for agent | Wait for assignment |
| **In Progress** | Agent working | Monitor progress |
| **Completed** | All checklist items done | Review results |
| **Archived** | Stored for reference | None needed |
| **Rejected** | Needs revision | Edit and resubmit |

---

## Error Handling

### What Can Go Wrong & What You'll See

| Issue | What You See | What to Do |
|-------|--------------|------------|
| OpenSpec down | "Spec generation unavailable" | Try again in 1 min |
| Agent offline | "Agent unavailable" | Choose different agent |
| Task stuck | Progress not moving | Click "Retry" or "Reassign" |
| Service error | Red error toast | Usually auto-resolves |

### Automatic Recovery

The system automatically handles:
- ✅ Network interruptions (retries 3x)
- ✅ Duplicate events (deduplication)
- ✅ Stale specs (auto-cleanup after 24h)
- ✅ Agent failures (reassignment option)

---

## Cost Structure

### Per-Task Estimate

| Component | Cost |
|-----------|------|
| Spec generation | ~$0.01 |
| Task execution | ~$0.02-0.05 |
| **Total per task** | **~$0.03-0.06** |

### Monthly Estimate (100 tasks/day)

| Item | Cost |
|------|------|
| Kimi K2.5 (Together AI) | ~$90 |
| VPS (Hostinger) | ~$10 |
| Convex | Free tier |
| **Total** | **~$100/month** |

---

## Quick Reference

### Commands You Might Use

| Action | How |
|--------|-----|
| Delegate task | Type "@AgentName do something" |
| View spec | Click task card → "View Spec" |
| Approve spec | Click "Approve & Delegate" |
| Stop agent | Click red stop button in Codex |
| Retry task | Click "Retry" on stuck item |

### Status Indicators

| Icon | Meaning |
|------|---------|
| 🟢 | Agent online, ready |
| 🟡 | Agent busy, working |
| 🔴 | Agent offline/error |
| ⏳ | Spec generating |
| ✅ | Task complete |

---

## Troubleshooting

### "Spec won't generate"

1. Check VPS is online: `ssh hostinger "systemctl status openspec"`
2. Check logs: `ssh hostinger "journalctl -u openspec -f"`
3. Restart service: `ssh hostinger "sudo systemctl restart openspec"`

### "Agent not responding"

1. Check agent status in Telemetry Panel
2. Try reassigning to different agent
3. Check VPS: `ssh hostinger "systemctl status claude-flow"`

### "Progress stuck"

1. Click task to view details
2. Use "Retry Current Item" button
3. Or "Skip & Continue" if item is optional

---

## Summary

| Layer | You See | Technology |
|-------|---------|------------|
| **Interface** | Nova Command UI | React |
| **Data** | Real-time updates | Convex |
| **Specs** | Automatic proposals | OpenSpec |
| **Agents** | Progress tracking | Claude-Flow |
| **AI** | Task execution | Kimi K2.5 |

**The magic:** You type "@Friday add feature" and get structured, tracked, AI-powered development.

---

*Last Updated: February 9, 2026*
