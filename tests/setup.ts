/**
 * Vitest Test Setup
 *
 * Global setup for all tests including:
 * - DOM environment
 * - Mock globals
 * - Test utilities
 */

/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unused-vars */

import { vi, beforeAll, afterAll, afterEach } from 'vitest'

// ============================================
// GLOBAL MOCKS
// ============================================

// Mock fetch globally
global.fetch = vi.fn()

// Mock localStorage
const localStorageMock = {
  getItem: vi.fn(),
  setItem: vi.fn(),
  removeItem: vi.fn(),
  clear: vi.fn(),
}
Object.defineProperty(window, 'localStorage', { value: localStorageMock })

// Mock sessionStorage
Object.defineProperty(window, 'sessionStorage', { value: localStorageMock })

// Mock matchMedia
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: vi.fn().mockImplementation(query => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })),
})

// Mock ResizeObserver
global.ResizeObserver = vi.fn().mockImplementation(() => ({
  observe: vi.fn(),
  unobserve: vi.fn(),
  disconnect: vi.fn(),
}))

// Mock IntersectionObserver
global.IntersectionObserver = vi.fn().mockImplementation(() => ({
  observe: vi.fn(),
  unobserve: vi.fn(),
  disconnect: vi.fn(),
}))

// ============================================
// CONVEX MOCKS
// ============================================

// Create mock API structure
const createMockApi = () => {
  const handler = {
    get: (_target: unknown, _prop: string) => {
      // _target and _prop are intentionally unused - this is a proxy handler
      // Return a proxy that returns mock functions for any property
      return new Proxy({}, {
        get: () => vi.fn()
      })
    }
  }
  return new Proxy({}, handler)
}

const mockApi = createMockApi()

// Generic function factory for Convex - returns a callable mock function
const createGenericFn = () => vi.fn((config: any) => {
  // Return a mock function that simulates the Convex handler
  const mockFn = vi.fn(async (...args: any[]) => {
    if (config?.handler) {
      return config.handler(...args)
    }
    return { success: true }
  })
  // Attach the config for inspection
  mockFn._config = config
  return mockFn
})

// Mock Convex functions for schema imports
vi.mock('convex/server', () => ({
  defineSchema: vi.fn((schema) => ({
    tables: schema,
  })),
  defineTable: vi.fn((validator) => ({
    validator: {
      ...validator,
      fields: validator, // Make fields accessible for tests
    },
    index: vi.fn().mockReturnThis(),
    searchIndex: vi.fn().mockReturnThis(),
  })),
  mutation: vi.fn((fn) => fn),
  query: vi.fn((fn) => fn),
  action: vi.fn((fn) => fn),
  httpAction: vi.fn((fn) => fn),
  httpRouter: vi.fn(() => ({
    route: vi.fn(),
  })),
  anyApi: mockApi,
  componentsGeneric: vi.fn(() => ({})),
  // Generic functions used by generated server.js
  queryGeneric: createGenericFn(),
  mutationGeneric: createGenericFn(),
  actionGeneric: createGenericFn(),
  httpActionGeneric: createGenericFn(),
  internalQueryGeneric: createGenericFn(),
  internalMutationGeneric: createGenericFn(),
  internalActionGeneric: createGenericFn(),
}))

// Mock the generated Convex API
vi.mock('../../convex/_generated/api', () => ({
  api: mockApi,
  internal: mockApi,
  components: {},
}))

// Mock convex/react for hooks
vi.mock('convex/react', () => ({
  useQuery: vi.fn(),
  useMutation: vi.fn(() => vi.fn()),
  useAction: vi.fn(() => vi.fn()),
  ConvexProvider: ({ children }: { children: any }) => children,
  ConvexReactClient: vi.fn(),
}))

vi.mock('convex/values', () => ({
  v: {
    id: vi.fn((table: string) => ({ type: 'id', table })),
    string: vi.fn(() => ({ type: 'string' })),
    number: vi.fn(() => ({ type: 'number' })),
    boolean: vi.fn(() => ({ type: 'boolean' })),
    array: vi.fn((inner: any) => ({ type: 'array', inner })),
    object: vi.fn((fields: any) => ({ type: 'object', fields })),
    optional: vi.fn((inner: any) => ({ type: 'optional', inner })),
    union: vi.fn((...args: any[]) => ({ type: 'union', variants: args })),
    literal: vi.fn((val: any) => ({ type: 'literal', value: val })),
    null: vi.fn(() => ({ type: 'null' })),
  },
}))

// ============================================
// TEST LIFECYCLE HOOKS
// ============================================

beforeAll(() => {
  // Setup before all tests
  console.log('🧪 Starting Claude-Flow Integration Tests')
})

afterEach(() => {
  // Reset mocks after each test
  vi.clearAllMocks()
})

afterAll(() => {
  // Cleanup after all tests
  vi.restoreAllMocks()
  console.log('🧪 Claude-Flow Integration Tests Complete')
})

// ============================================
// CUSTOM MATCHERS
// ============================================

// Add custom matchers if needed
expect.extend({
  toBeValidSessionKey(received: string) {
    const pattern = /^nova-agent:[^:]+:[^:]+:[^:]+$/
    const pass = pattern.test(received)
    return {
      message: () =>
        pass
          ? `expected ${received} not to be a valid session key`
          : `expected ${received} to be a valid session key (format: nova-agent:{novaId}:{cfId}:{runId})`,
      pass,
    }
  },
})

// ============================================
// TEST UTILITIES
// ============================================

/**
 * Create a mock Convex context for testing mutations/queries
 */
export function createMockConvexContext() {
  return {
    db: {
      get: vi.fn(),
      query: vi.fn().mockReturnThis(),
      collect: vi.fn(),
      first: vi.fn(),
      insert: vi.fn(),
      patch: vi.fn(),
      replace: vi.fn(),
      delete: vi.fn(),
    },
    auth: {
      getUserIdentity: vi.fn(),
    },
    scheduler: {
      runAfter: vi.fn(),
      runAt: vi.fn(),
    },
  }
}

/**
 * Create mock agent data
 */
export function createMockAgent(overrides = {}) {
  return {
    _id: 'agent-mock-001',
    _creationTime: Date.now(),
    name: 'MockAgent',
    role: 'developer',
    status: 'online',
    avatar: '/avatars/mock.png',
    sessionKey: 'agent:developer:mock',
    claudeFlowId: null,
    currentTaskId: null,
    ...overrides,
  }
}

/**
 * Create mock task data
 */
export function createMockTask(overrides = {}) {
  return {
    _id: 'task-mock-001',
    _creationTime: Date.now(),
    title: 'Mock Task',
    description: 'A mock task for testing',
    status: 'backlog',
    assigneeIds: [],
    priority: 'medium',
    progress: 0,
    tags: [],
    ...overrides,
  }
}

/**
 * Create mock stream data
 */
export function createMockStream(overrides = {}) {
  return {
    _id: 'stream-mock-001',
    _creationTime: Date.now(),
    agentId: 'agent-mock-001',
    runId: 'cf-run-mock-001',
    status: 'running',
    progress: 0,
    startedAt: Date.now(),
    completedAt: null,
    claudeFlowRunId: 'cf-run-mock-001',
    source: 'claude-flow',
    ...overrides,
  }
}

/**
 * Wait for async updates
 */
export function waitForUpdates(ms = 100) {
  return new Promise(resolve => setTimeout(resolve, ms))
}

// Type augmentation for custom matchers
declare module 'vitest' {
  interface Assertion<T = any> {
    toBeValidSessionKey(): T
  }
  interface AsymmetricMatchersContaining {
    toBeValidSessionKey(): any
  }
}
