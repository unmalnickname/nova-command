import { useQuery, useMutation } from 'convex/react'
import { api } from '../../../convex/_generated/api'
import type { Id } from '../../../convex/_generated/dataModel'

// ============================================
// POLL QUERIES
// ============================================

/**
 * Get a single poll with vote counts
 */
export function usePoll(pollId: Id<'polls'> | undefined) {
  return useQuery(api.polls.get, pollId ? { pollId } : 'skip')
}

/**
 * List polls in a channel
 */
export function useChannelPolls(
  channelId: Id<'channels'> | undefined,
  includeClosedOrExpired: boolean = false
) {
  return useQuery(
    api.polls.listByChannel,
    channelId ? { channelId, includeClosedOrExpired } : 'skip'
  )
}

/**
 * Get current user's votes on a poll
 */
export function useUserPollVotes(pollId: Id<'polls'> | undefined, voterName: string) {
  return useQuery(
    api.polls.getUserVotes,
    pollId && voterName ? { pollId, voterName } : 'skip'
  )
}

// ============================================
// POLL MUTATIONS
// ============================================

/**
 * Create a new poll
 */
export function useCreatePoll() {
  return useMutation(api.polls.create)
}

/**
 * Vote on a poll
 */
export function useVotePoll() {
  return useMutation(api.polls.vote)
}

/**
 * Remove a vote from a poll
 */
export function useRemoveVote() {
  return useMutation(api.polls.removeVote)
}

/**
 * Close a poll (creator only)
 */
export function useClosePoll() {
  return useMutation(api.polls.close)
}

/**
 * Delete a poll (creator only)
 */
export function useDeletePoll() {
  return useMutation(api.polls.remove)
}

// ============================================
// COMBINED HOOKS
// ============================================

/**
 * Hook that provides all poll operations for a channel
 */
export function usePollsFeature(channelId: Id<'channels'> | undefined, userName: string) {
  const polls = useChannelPolls(channelId, true)
  const createPoll = useCreatePoll()
  const votePoll = useVotePoll()
  const closePoll = useClosePoll()
  const deletePoll = useDeletePoll()

  const handleCreatePoll = async (data: {
    question: string
    options: Array<{ id: string; text: string }>
    multipleChoice?: boolean
    anonymous?: boolean
    endsAt?: number
  }) => {
    if (!channelId) return
    return createPoll({
      channelId,
      creatorName: userName,
      question: data.question,
      options: data.options,
      multipleChoice: data.multipleChoice,
      anonymous: data.anonymous,
      endsAt: data.endsAt,
    })
  }

  const handleVote = async (pollId: Id<'polls'>, optionId: string) => {
    return votePoll({
      pollId,
      optionId,
      voterName: userName,
    })
  }

  const handleClosePoll = async (pollId: Id<'polls'>) => {
    return closePoll({
      pollId,
      closerName: userName,
    })
  }

  const handleDeletePoll = async (pollId: Id<'polls'>) => {
    return deletePoll({
      pollId,
      deleterName: userName,
    })
  }

  return {
    polls,
    isLoading: polls === undefined,
    createPoll: handleCreatePoll,
    vote: handleVote,
    closePoll: handleClosePoll,
    deletePoll: handleDeletePoll,
  }
}

/**
 * Hook for a single poll with user votes
 */
export function usePollWithVotes(pollId: Id<'polls'> | undefined, voterName: string) {
  const poll = usePoll(pollId)
  const userVotes = useUserPollVotes(pollId, voterName)
  const votePoll = useVotePoll()

  const handleVote = async (optionId: string) => {
    if (!pollId) return
    return votePoll({
      pollId,
      optionId,
      voterName,
    })
  }

  return {
    poll,
    userVotes: userVotes ?? [],
    isLoading: poll === undefined || userVotes === undefined,
    vote: handleVote,
  }
}
