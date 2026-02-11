/**
 * Claude-Flow External Integration Service
 * 
 * Handles HTTP communication with the external Claude-Flow API
 * for agent spawning, task delegation, and status checking.
 */

const CLAUDE_FLOW_API_URL = import.meta.env.VITE_CLAUDE_FLOW_URL || 'https://api.claude-flow.io'
const CLAUDE_FLOW_API_KEY = import.meta.env.VITE_CLAUDE_FLOW_API_KEY

export interface ClaudeFlowResponse {
  success: boolean
  runId?: string
  error?: string
  status?: 'running' | 'completed' | 'error'
}

export interface SpawnAgentRequest {
  agentId: string
  agentName: string
  agentRole: string
  prompt: string
  priority?: 'low' | 'medium' | 'high'
  sessionKey?: string
}

export interface SpawnAgentResponse {
  success: boolean
  runId: string
  claudeFlowId: string
  error?: string
}

/**
 * Spawn a new agent in Claude-Flow
 */
export async function spawnAgent(params: SpawnAgentRequest): Promise<SpawnAgentResponse> {
  try {
    const response = await fetch(`${CLAUDE_FLOW_API_URL}/v1/agents/spawn`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${CLAUDE_FLOW_API_KEY}`,
      },
      body: JSON.stringify({
        agent_id: params.agentId,
        name: params.agentName,
        role: params.agentRole,
        prompt: params.prompt,
        priority: params.priority || 'medium',
        session_key: params.sessionKey,
        webhook_url: `${window.location.origin}/claude-flow/event`,
      }),
    })

    if (!response.ok) {
      const error = await response.text()
      throw new Error(`Claude-Flow spawn failed: ${error}`)
    }

    const data = await response.json()
    return {
      success: true,
      runId: data.run_id,
      claudeFlowId: data.agent_id,
    }
  } catch (error) {
    console.error('Failed to spawn agent:', error)
    return {
      success: false,
      runId: '',
      claudeFlowId: '',
      error: error instanceof Error ? error.message : 'Unknown error',
    }
  }
}

/**
 * Stop a running agent in Claude-Flow
 */
export async function stopAgent(runId: string, reason?: string): Promise<ClaudeFlowResponse> {
  try {
    const response = await fetch(`${CLAUDE_FLOW_API_URL}/v1/agents/stop`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${CLAUDE_FLOW_API_KEY}`,
      },
      body: JSON.stringify({
        run_id: runId,
        reason: reason || 'User requested stop',
      }),
    })

    if (!response.ok) {
      const error = await response.text()
      throw new Error(`Claude-Flow stop failed: ${error}`)
    }

    return { success: true }
  } catch (error) {
    console.error('Failed to stop agent:', error)
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    }
  }
}

/**
 * Get the status of a running agent
 */
export async function getAgentStatus(runId: string): Promise<ClaudeFlowResponse> {
  try {
    const response = await fetch(`${CLAUDE_FLOW_API_URL}/v1/agents/status/${runId}`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${CLAUDE_FLOW_API_KEY}`,
      },
    })

    if (!response.ok) {
      const error = await response.text()
      throw new Error(`Claude-Flow status check failed: ${error}`)
    }

    const data = await response.json()
    return {
      success: true,
      status: data.status,
      runId: data.run_id,
    }
  } catch (error) {
    console.error('Failed to get agent status:', error)
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    }
  }
}

/**
 * Check if Claude-Flow service is healthy
 */
export async function healthCheck(): Promise<boolean> {
  try {
    const response = await fetch(`${CLAUDE_FLOW_API_URL}/health`, {
      method: 'GET',
    })
    return response.ok
  } catch {
    return false
  }
}

/**
 * Delegate a task to an agent via Claude-Flow
 */
export async function delegateTask(
  agentId: string,
  agentName: string,
  agentRole: string,
  prompt: string,
  options?: {
    priority?: 'low' | 'medium' | 'high'
    taskId?: string
    sessionKey?: string
  }
): Promise<SpawnAgentResponse> {
  const sessionKey = options?.sessionKey || `agent:${agentRole.toLowerCase()}:${Date.now()}`
  
  return spawnAgent({
    agentId,
    agentName,
    agentRole,
    prompt,
    priority: options?.priority,
    sessionKey,
  })
}
