import { v } from "convex/values"
import { mutation, query } from "./_generated/server"

export const listGoals = query({
  args: {
    userId: v.string(),
    status: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    let goals = await ctx.db
      .query("goal")
      .withIndex("by_userId", q => q.eq("userId", args.userId))
      .collect()

    if (args.status && args.status !== "all") {
      goals = goals.filter(g => g.status === args.status)
    }

    return goals.filter(g => g.status !== "done" && g.status !== "archived")
  },
})

export const getGoalById = query({
  args: { goalId: v.id("goal") },
  handler: async (ctx, args) => {
    return ctx.db.get("goal", args.goalId)
  },
})

export const getGoalsWithProgress = query({
  args: { userId: v.string() },
  handler: async (ctx, args) => {
    const goals = await ctx.db
      .query("goal")
      .withIndex("by_userId", q => q.eq("userId", args.userId))
      .collect()

    const activeGoals = goals.filter(g => g.status !== "done" && g.status !== "archived")

    const goalsWithProgress = await Promise.all(
      activeGoals.map(async goal => {
        const tasks = await ctx.db
          .query("task")
          .withIndex("by_goalId", q => q.eq("goalId", goal._id))
          .collect()

        const filteredTasks = tasks.filter(t => t.taskType !== "template")
        const totalTasks = filteredTasks.length
        const completedTasks = filteredTasks.filter(t => t.status === "done").length

        return {
          ...goal,
          totalTasks,
          completedTasks,
          progress: totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0,
        }
      })
    )

    return goalsWithProgress.sort((a, b) => {
      if (a.status === "in_progress" && b.status !== "in_progress") return -1
      if (b.status === "in_progress" && a.status !== "in_progress") return 1
      return 0
    })
  },
})

export const getGoalTasks = query({
  args: { goalId: v.id("goal") },
  handler: async (ctx, args) => {
    const tasks = await ctx.db
      .query("task")
      .withIndex("by_goalId", q => q.eq("goalId", args.goalId))
      .collect()

    return tasks.filter(t => t.taskType !== "template")
  },
})

export const createGoal = mutation({
  args: {
    userId: v.string(),
    name: v.string(),
    description: v.optional(v.string()),
    priority: v.union(v.literal("low"), v.literal("medium"), v.literal("high")),
    status: v.union(v.literal("pending"), v.literal("in_progress"), v.literal("done"), v.literal("archived")),
    startDate: v.optional(v.number()),
    endDate: v.optional(v.number()),
    spaceId: v.optional(v.id("space")),
  },
  handler: async (ctx, args) => {
    const goalId = await ctx.db.insert("goal", {
      ...args,
      updatedAt: Date.now(),
    })

    await ctx.db.insert("activity", {
      userId: args.userId,
      type: "goal_created",
      entityType: "goal",
      entityId: goalId,
      entityName: args.name,
      description: args.description,
      priority: args.priority,
      createdAt: Date.now(),
    })

    return goalId
  },
})

export const updateGoal = mutation({
  args: {
    goalId: v.id("goal"),
    name: v.optional(v.string()),
    description: v.optional(v.string()),
    priority: v.optional(v.union(v.literal("low"), v.literal("medium"), v.literal("high"))),
    status: v.optional(
      v.union(v.literal("pending"), v.literal("in_progress"), v.literal("done"), v.literal("archived"))
    ),
    startDate: v.optional(v.number()),
    endDate: v.optional(v.number()),
    spaceId: v.optional(v.id("space")),
  },
  handler: async (ctx, args) => {
    const { goalId, ...updates } = args
    const existing = await ctx.db.get("goal", goalId)
    if (!existing) return

    await ctx.db.patch("goal", goalId, { ...updates, updatedAt: Date.now() })

    if (updates.status && updates.status !== existing.status) {
      const activityType = updates.status === "done" ? "goal_completed" : "goal_status_changed"
      await ctx.db.insert("activity", {
        userId: existing.userId,
        type: activityType,
        entityType: "goal",
        entityId: goalId,
        entityName: updates.name ?? existing.name,
        fromStatus: existing.status,
        toStatus: updates.status,
        priority: existing.priority,
        createdAt: Date.now(),
      })
    }
  },
})

export const deleteGoal = mutation({
  args: { goalId: v.id("goal") },
  handler: async (ctx, args) => {
    await ctx.db.delete("goal", args.goalId)
  },
})
