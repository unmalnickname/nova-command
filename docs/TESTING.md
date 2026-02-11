# Nova Command Test Documentation

> TDD-first testing strategy for claude-flow and OpenSpec integration

---

## Quick Start

```bash
# Run all tests
./scripts/test-full-stack.sh

# Quick unit tests only
./scripts/test-full-stack.sh quick

# Specific suite
npm test -- tests/convex/openspec.test.ts
```

---

## Test Suites Overview

| Suite | File | Tests | Status |
|-------|------|-------|--------|
| **Claude-Flow Convex** | `tests/convex/claudeFlow.test.ts` | 26 | 7 fail (TDD) |
| **OpenSpec Integration** | `tests/convex/openspec.test.ts` | 30 | Ready |
| **React Hooks** | `tests/hooks/useClaudeFlow.test.ts` | 18 | Ready |
| **Webhook Integration** | `tests/integration/claudeFlowWebhook.test.ts` | 18 | Ready |
| **Bug Catcher** | `tests/integration/bugCatcher.test.ts` | 35 | Ready |
| **E2E (Playwright)** | `e2e/claudeFlow.spec.ts` | 12 | Ready |

**Total: ~139 tests**

---

## Test Categories

### 1. Schema Tests

Validates Convex schema extensions:

```typescript
// Claude-Flow fields
agents.claudeFlowId       // Link to claude-flow agent
agentStreams.claudeFlowRunId  // Run tracking
agentStreams.source       // 'manual' | 'claude-flow'

// OpenSpec fields
specs.changeId           // OpenSpec change ID
specs.proposal           // Generated proposal
specs.checklist          // Implementation steps
tasks.specId             // Link to spec
tasks.hasSpec            // Boolean flag
```

### 2. Mutation Tests

Validates backend functions:

| Function | Purpose |
|----------|---------|
| `tasks.delegate` | Delegate task to agent via claude-flow |
| `tasks.stopTask` | Force stop running agent |
| `agents.updateAgent` | Full agent state update |
| `agents.linkClaudeFlow` | Associate claude-flow ID |
| `specs.create` | Store generated spec |
| `specs.approve` | Approve spec for execution |
| `specs.updateChecklistItem` | Track progress |

### 3. HTTP Endpoint Tests

Validates webhook handlers:

| Endpoint | Purpose |
|----------|---------|
| `/claude-flow/event` | Receive agent events |
| `/claude-flow/agent-status` | Sync agent status |
| `/claude-flow/task-complete` | Mark completion |
| `/openspec/generate` | Generate spec |
| `/openspec/progress` | Update checklist |

### 4. Bug Catcher Tests

Error handling and resilience:

- Service failure handling (OpenSpec, claude-flow, Convex)
- Invalid data handling (XSS, injection, malformed JSON)
- State corruption prevention
- Race condition handling
- Timeout handling
- Graceful degradation
- Recovery procedures

---

## TDD Approach (London School)

Tests are written **before** implementation:

```
1. Write failing test     → Tests define the contract
2. Implement minimum code → Make test pass
3. Refactor               → Clean up while green
```

### Current Failing Tests (Expected)

These 7 tests fail because implementation doesn't exist yet:

| Test | Required Implementation |
|------|-------------------------|
| `claudeFlowId` field | Add to `convex/schema.ts` agents table |
| `claudeFlowRunId` field | Add to `convex/schema.ts` agentStreams table |
| `source` field | Add to `convex/schema.ts` agentStreams table |
| `tasks.delegate` exists | Create function in `convex/tasks.ts` |
| `tasks.stopTask` exists | Create function in `convex/tasks.ts` |
| `agents.updateAgent` exists | Create function in `convex/agents.ts` |
| `agents.linkClaudeFlow` exists | Create function in `convex/agents.ts` |

---

## Running Tests

### Full Stack

```bash
./scripts/test-full-stack.sh
```

Output:
```
╔══════════════════════════════════════════════════════════════╗
║         NOVA COMMAND - FULL STACK TEST RUNNER                ║
╚══════════════════════════════════════════════════════════════╝

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  Unit Tests
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

✓ Claude-Flow Convex Tests PASSED
✓ OpenSpec Convex Tests PASSED
✓ React Hook Tests PASSED

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  Integration Tests
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

✓ Claude-Flow Webhook Tests PASSED
✓ Bug Catcher Tests PASSED
```

### Specific Suite

```bash
# Unit tests only
./scripts/test-full-stack.sh unit

# Integration only
./scripts/test-full-stack.sh integration

# Watch mode
./scripts/test-full-stack.sh watch

# Coverage
./scripts/test-full-stack.sh coverage
```

### Single Test

```bash
npm test -- -t "should create a task and return runId"
```

---

## Test Fixtures

### Mock Agent

```typescript
{
  _id: 'agent-friday-001',
  name: 'Friday',
  role: 'developer',
  status: 'online',
  sessionKey: 'agent:developer:main',
  claudeFlowId: null,
}
```

### Mock Task

```typescript
{
  _id: 'task-123',
  title: 'Add dark mode',
  status: 'backlog',
  priority: 'medium',
}
```

### Mock Spec

```typescript
{
  _id: 'spec-001',
  changeId: 'add-dark-mode',
  proposal: '# Add Dark Mode...',
  checklist: [
    { id: 'task-001', task: 'Create ThemeContext', completed: false },
    { id: 'task-002', task: 'Add CSS variables', completed: false },
  ],
  status: 'draft',
}
```

### Session Key Format

```
nova-agent:{nova_agent_id}:{claude_flow_id}:{run_id}
```

---

## CI/CD Integration

Add to GitHub Actions:

```yaml
name: Tests
on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
      - run: npm ci
      - run: ./scripts/test-full-stack.sh ci
```

---

## Files Reference

```
tests/
├── setup.ts                           # Global mocks
├── README.md                          # Test guide
├── convex/
│   ├── claudeFlow.test.ts             # Claude-flow backend
│   └── openspec.test.ts               # OpenSpec backend
├── hooks/
│   └── useClaudeFlow.test.ts          # React hooks
└── integration/
    ├── claudeFlowWebhook.test.ts      # Webhook flows
    └── bugCatcher.test.ts             # Error handling

e2e/
└── claudeFlow.spec.ts                 # Playwright E2E

scripts/
├── test-claude-flow.sh                # Claude-flow tests
└── test-full-stack.sh                 # All tests

docs/
├── ARCHITECTURE.md                    # System overview
├── TESTING.md                         # This file
└── architecture/
    └── openspec-integration.md        # OpenSpec design
```

---

*Last Updated: February 9, 2026*
