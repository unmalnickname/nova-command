# Claude-Flow Integration Tests

Test suite for validating Nova Command's integration with claude-flow orchestration.

---

## Quick Start

```bash
# Run all claude-flow tests
./scripts/test-claude-flow.sh

# Run specific test suites
./scripts/test-claude-flow.sh unit        # Unit tests only
./scripts/test-claude-flow.sh integration # Integration tests only
./scripts/test-claude-flow.sh e2e         # E2E tests only
./scripts/test-claude-flow.sh watch       # Watch mode
```

---

## Test Structure

```
tests/
├── setup.ts                           # Global test setup
├── README.md                          # This file
├── convex/
│   └── claudeFlow.test.ts             # Convex backend tests
├── hooks/
│   └── useClaudeFlow.test.ts          # Frontend hook tests
└── integration/
    └── claudeFlowWebhook.test.ts      # Webhook flow tests

e2e/
└── claudeFlow.spec.ts                 # Playwright E2E tests
```

---

## Test Categories

### 1. Convex Backend Tests (`tests/convex/`)

Tests for Convex schema extensions and mutations:

| Test | Description |
|------|-------------|
| Schema: `claudeFlowId` field | Validates agents table has claude-flow ID field |
| Schema: `claudeFlowRunId` field | Validates agentStreams table extension |
| Schema: `source` field | Validates stream source discriminator |
| Mutation: `tasks.delegate` | Tests task delegation to agents |
| Mutation: `tasks.stopTask` | Tests force stop functionality |
| Mutation: `agents.updateAgent` | Tests full agent updates |
| Mutation: `agents.linkClaudeFlow` | Tests claude-flow ID linking |
| HTTP: `/claude-flow/event` | Tests webhook event handling |
| HTTP: `/claude-flow/agent-status` | Tests status sync endpoint |
| HTTP: `/claude-flow/task-complete` | Tests completion webhook |

### 2. Frontend Hook Tests (`tests/hooks/`)

Tests for React hooks:

| Hook | Tests |
|------|-------|
| `useDelegateTask()` | Returns delegate function, handles success/error, shows toasts |
| `useForceStopAgent()` | Returns stop function, handles confirmation, updates state |
| `useClaudeFlowStatus()` | Returns connection status, tracks heartbeats |

### 3. Integration Tests (`tests/integration/`)

End-to-end flow tests:

| Flow | Description |
|------|-------------|
| Task Delegation | UI → Convex → Claude-flow spawn |
| Event Streaming | Claude-flow → Webhook → Convex → UI |
| Force Stop | UI → Convex → Claude-flow terminate |
| Heartbeat Sync | Claude-flow → Webhook → Agent status |

### 4. E2E Tests (`e2e/`)

Playwright browser tests:

| Test | Description |
|------|-------------|
| Navigation | Agent Codex page navigation |
| Delegation Flow | Full UI delegation workflow |
| Stream Viewing | Real-time stream updates |
| Force Stop | Stop confirmation dialog |
| @Mention | Agent mention autocomplete |

---

## Prerequisites

### Required Dependencies

```bash
# Install test dependencies (if not present)
npm install -D @testing-library/react @testing-library/react-hooks
```

### For E2E Tests

```bash
# Install Playwright browsers
npx playwright install
```

### Running Dev Server

E2E tests require the dev server:

```bash
npm run dev
```

---

## Test Status Tracking

Use these tests to validate implementation progress:

| Component | Tests | Status |
|-----------|-------|--------|
| `convex/schema.ts` | Schema field tests | ⬜ Not implemented |
| `convex/tasks.ts` | delegate, stopTask | ⬜ Not implemented |
| `convex/agents.ts` | updateAgent, linkClaudeFlow | ⬜ Not implemented |
| `convex/http.ts` | /claude-flow/* endpoints | ⬜ Not implemented |
| `src/hooks/useClaudeFlow.ts` | Hook tests | ⬜ Not implemented |
| `src/pages/AgentCodex.tsx` | Stub replacement | ⬜ Not implemented |

**Legend:** ⬜ Pending | 🟡 In Progress | ✅ Complete

---

## Test Data Fixtures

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

### Mock Claude-Flow Event

```typescript
{
  runId: 'cf-run-789',
  action: 'start' | 'progress' | 'end' | 'error' | 'heartbeat',
  agentId: 'cf-agent-001',
  sessionKey: 'nova-agent:agent123:cf-agent-001:cf-run-789',
  timestamp: Date.now(),
}
```

### Session Key Format

```
nova-agent:{nova_agent_id}:{claude_flow_id}:{run_id}
```

---

## Debugging Tests

### Verbose Output

```bash
npm test -- tests/convex/claudeFlow.test.ts --reporter=verbose
```

### Single Test

```bash
npm test -- -t "should create a task and return runId"
```

### Coverage Report

```bash
npm test -- --coverage
```

---

## CI/CD Integration

Add to your workflow:

```yaml
- name: Run Claude-Flow Tests
  run: |
    npm install
    ./scripts/test-claude-flow.sh
```

---

## Writing New Tests

### Convex Tests

```typescript
import { describe, it, expect, vi } from 'vitest'

describe('New Convex Feature', () => {
  it('should do something', async () => {
    // Import the module
    const module = await import('../../convex/myModule')

    // Test the function exists
    expect(module.myFunction).toBeDefined()

    // Mock and test behavior
    // ...
  })
})
```

### Hook Tests

```typescript
import { renderHook, act } from '@testing-library/react'

it('should return expected values', () => {
  const { result } = renderHook(() => useMyHook())

  expect(result.current.value).toBe(expected)
})
```

---

## Related Files

- `vitest.config.ts` - Vitest configuration
- `tests/setup.ts` - Global test setup and mocks
- `playwright.config.ts` - Playwright configuration

---

*Last Updated: February 9, 2026*
