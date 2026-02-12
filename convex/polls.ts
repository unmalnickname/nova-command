import { v } from "convex/values";
import { query, mutation } from "./_generated/server";

// Create a new poll
export const create = mutation({
  args: {
    channelId: v.id("channels"),
    creatorName: v.string(),
    question: v.string(),
    options: v.array(v.object({
      id: v.string(),
      text: v.string(),
    })),
    multipleChoice: v.optional(v.boolean()),
    anonymous: v.optional(v.boolean()),
    endsAt: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    // Validate at least 2 options
    if (args.options.length < 2) {
      throw new Error("Poll must have at least 2 options");
    }

    // Validate options have unique IDs
    const optionIds = args.options.map((o) => o.id);
    if (new Set(optionIds).size !== optionIds.length) {
      throw new Error("Option IDs must be unique");
    }

    const pollId = await ctx.db.insert("polls", {
      channelId: args.channelId,
      creatorName: args.creatorName,
      question: args.question,
      options: args.options,
      multipleChoice: args.multipleChoice ?? false,
      anonymous: args.anonymous ?? false,
      endsAt: args.endsAt,
      isClosed: false,
    });

    return pollId;
  },
});

// Cast a vote on a poll
export const vote = mutation({
  args: {
    pollId: v.id("polls"),
    optionId: v.string(),
    voterName: v.string(),
  },
  handler: async (ctx, args) => {
    const poll = await ctx.db.get(args.pollId);
    if (!poll) {
      throw new Error("Poll not found");
    }

    // Check if poll is closed
    if (poll.isClosed) {
      throw new Error("Poll is closed");
    }

    // Check if poll has ended
    if (poll.endsAt && poll.endsAt < Date.now()) {
      throw new Error("Poll has ended");
    }

    // Validate option exists
    const optionExists = poll.options.some((o) => o.id === args.optionId);
    if (!optionExists) {
      throw new Error("Invalid option");
    }

    // Get existing votes by this voter
    const existingVotes = await ctx.db
      .query("pollVotes")
      .withIndex("by_voter", (q) =>
        q.eq("pollId", args.pollId).eq("voterName", args.voterName)
      )
      .collect();

    // If not multiple choice, check if already voted
    if (!poll.multipleChoice && existingVotes.length > 0) {
      // Check if voting for same option (toggle off)
      const sameOptionVote = existingVotes.find(
        (v) => v.optionId === args.optionId
      );
      if (sameOptionVote) {
        // Remove the vote (toggle off)
        await ctx.db.delete(sameOptionVote._id);
        return null;
      }
      // Remove existing vote and add new one
      for (const vote of existingVotes) {
        await ctx.db.delete(vote._id);
      }
    } else if (poll.multipleChoice) {
      // For multiple choice, toggle the specific option
      const sameOptionVote = existingVotes.find(
        (v) => v.optionId === args.optionId
      );
      if (sameOptionVote) {
        await ctx.db.delete(sameOptionVote._id);
        return null;
      }
    }

    // Add the vote
    return await ctx.db.insert("pollVotes", {
      pollId: args.pollId,
      optionId: args.optionId,
      voterName: args.voterName,
    });
  },
});

// Remove a vote from a poll
export const removeVote = mutation({
  args: {
    pollId: v.id("polls"),
    optionId: v.string(),
    voterName: v.string(),
  },
  handler: async (ctx, args) => {
    const poll = await ctx.db.get(args.pollId);
    if (!poll) {
      throw new Error("Poll not found");
    }

    if (poll.isClosed) {
      throw new Error("Poll is closed");
    }

    // Find and delete the vote
    const vote = await ctx.db
      .query("pollVotes")
      .withIndex("by_voter", (q) =>
        q.eq("pollId", args.pollId).eq("voterName", args.voterName)
      )
      .filter((q) => q.eq(q.field("optionId"), args.optionId))
      .first();

    if (vote) {
      await ctx.db.delete(vote._id);
      return true;
    }

    return false;
  },
});

// Close a poll (only creator can close)
export const close = mutation({
  args: {
    pollId: v.id("polls"),
    closerName: v.string(),
  },
  handler: async (ctx, args) => {
    const poll = await ctx.db.get(args.pollId);
    if (!poll) {
      throw new Error("Poll not found");
    }

    // Only creator can close the poll
    if (poll.creatorName !== args.closerName) {
      throw new Error("Only the poll creator can close this poll");
    }

    await ctx.db.patch(args.pollId, { isClosed: true });
    return args.pollId;
  },
});

// Get a single poll with vote counts
export const get = query({
  args: { pollId: v.id("polls") },
  handler: async (ctx, args) => {
    const poll = await ctx.db.get(args.pollId);
    if (!poll) {
      return null;
    }

    // Get all votes for this poll
    const votes = await ctx.db
      .query("pollVotes")
      .withIndex("by_poll", (q) => q.eq("pollId", args.pollId))
      .collect();

    // Calculate vote counts per option
    const voteCounts: Record<string, number> = {};
    const votersByOption: Record<string, string[]> = {};

    for (const option of poll.options) {
      voteCounts[option.id] = 0;
      votersByOption[option.id] = [];
    }

    for (const vote of votes) {
      if (voteCounts[vote.optionId] !== undefined) {
        voteCounts[vote.optionId]++;
        if (!poll.anonymous) {
          votersByOption[vote.optionId].push(vote.voterName);
        }
      }
    }

    const totalVotes = votes.length;
    const uniqueVoters = new Set(votes.map((v) => v.voterName)).size;

    // Check if poll has expired
    const isExpired = poll.endsAt ? poll.endsAt < Date.now() : false;

    return {
      ...poll,
      voteCounts,
      votersByOption: poll.anonymous ? undefined : votersByOption,
      totalVotes,
      uniqueVoters,
      isExpired,
    };
  },
});

// List polls in a channel
export const listByChannel = query({
  args: {
    channelId: v.id("channels"),
    includeClosedOrExpired: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    let polls = await ctx.db
      .query("polls")
      .withIndex("by_channel", (q) => q.eq("channelId", args.channelId))
      .order("desc")
      .collect();

    // Filter out closed/expired if not requested
    if (!args.includeClosedOrExpired) {
      const now = Date.now();
      polls = polls.filter(
        (p) => !p.isClosed && (!p.endsAt || p.endsAt > now)
      );
    }

    // Get vote counts for each poll
    const pollsWithCounts = await Promise.all(
      polls.map(async (poll) => {
        const votes = await ctx.db
          .query("pollVotes")
          .withIndex("by_poll", (q) => q.eq("pollId", poll._id))
          .collect();

        const voteCounts: Record<string, number> = {};
        for (const option of poll.options) {
          voteCounts[option.id] = 0;
        }
        for (const vote of votes) {
          if (voteCounts[vote.optionId] !== undefined) {
            voteCounts[vote.optionId]++;
          }
        }

        const totalVotes = votes.length;
        const uniqueVoters = new Set(votes.map((v) => v.voterName)).size;
        const isExpired = poll.endsAt ? poll.endsAt < Date.now() : false;

        return {
          ...poll,
          voteCounts,
          totalVotes,
          uniqueVoters,
          isExpired,
        };
      })
    );

    return pollsWithCounts;
  },
});

// Get user's votes on a poll
export const getUserVotes = query({
  args: {
    pollId: v.id("polls"),
    voterName: v.string(),
  },
  handler: async (ctx, args) => {
    const votes = await ctx.db
      .query("pollVotes")
      .withIndex("by_voter", (q) =>
        q.eq("pollId", args.pollId).eq("voterName", args.voterName)
      )
      .collect();

    return votes.map((v) => v.optionId);
  },
});

// Delete a poll (only creator can delete)
export const remove = mutation({
  args: {
    pollId: v.id("polls"),
    deleterName: v.string(),
  },
  handler: async (ctx, args) => {
    const poll = await ctx.db.get(args.pollId);
    if (!poll) {
      throw new Error("Poll not found");
    }

    if (poll.creatorName !== args.deleterName) {
      throw new Error("Only the poll creator can delete this poll");
    }

    // Delete all votes first
    const votes = await ctx.db
      .query("pollVotes")
      .withIndex("by_poll", (q) => q.eq("pollId", args.pollId))
      .collect();

    for (const vote of votes) {
      await ctx.db.delete(vote._id);
    }

    // Delete the poll
    await ctx.db.delete(args.pollId);

    return true;
  },
});
