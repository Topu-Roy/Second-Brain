import { paginationOptsValidator } from "convex/server"
import { v } from "convex/values"
import { mutation, query } from "./_generated/server"

export const createActivity = mutation({
  args: {
    userId: v.string(),
    type: v.union(
      v.literal("task_created"),
      v.literal("task_completed"),
      v.literal("task_missed"),
      v.literal("task_dismissed"),
      v.literal("task_status_changed"),
      v.literal("recurring_instance_completed"),
      v.literal("recurring_instance_missed"),
      v.literal("recurring_instance_created"),
      v.literal("note_created"),
      v.literal("note_edited"),
      v.literal("goal_created"),
      v.literal("goal_completed"),
      v.literal("goal_status_changed")
    ),
    entityType: v.union(v.literal("task"), v.literal("note"), v.literal("goal")),
    entityId: v.string(),
    entityName: v.optional(v.string()),
    description: v.optional(v.string()),
    fromStatus: v.optional(v.string()),
    toStatus: v.optional(v.string()),
    priority: v.optional(v.union(v.literal("low"), v.literal("medium"), v.literal("high"))),
    spaceId: v.optional(v.id("space")),
    goalId: v.optional(v.id("goal")),
    taskId: v.optional(v.id("task")),
  },
  handler: async (ctx, args) => {
    await ctx.db.insert("activity", {
      ...args,
      createdAt: Date.now(),
    })
  },
})

export const getActivity = query({
  args: {
    userId: v.string(),
    paginationOpts: paginationOptsValidator,
    type: v.optional(v.string()),
    entityType: v.optional(v.string()),
    priority: v.optional(v.string()),
    startDate: v.optional(v.number()),
    endDate: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const activities = await ctx.db
      .query("activity")
      .withIndex("by_userId_createdAt", q => q.eq("userId", args.userId))
      .order("desc")
      .paginate(args.paginationOpts)

    let filteredPage = activities.page

    if (args.type && args.type !== "all") {
      filteredPage = filteredPage.filter(a => a.type === args.type)
    }

    if (args.entityType && args.entityType !== "all") {
      filteredPage = filteredPage.filter(a => a.entityType === args.entityType)
    }

    if (args.priority && args.priority !== "all") {
      filteredPage = filteredPage.filter(a => a.priority === args.priority)
    }

    if (args.startDate) {
      filteredPage = filteredPage.filter(a => a.createdAt >= args.startDate!)
    }

    if (args.endDate) {
      filteredPage = filteredPage.filter(a => a.createdAt <= args.endDate!)
    }

    return {
      ...activities,
      page: filteredPage,
    }
  },
})

export const getActivityStats = query({
  args: {
    userId: v.string(),
    days: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const days = args.days ?? 30
    const cutoff = Date.now() - days * 24 * 60 * 60 * 1000

    const activities = await ctx.db
      .query("activity")
      .withIndex("by_userId_createdAt", q => q.eq("userId", args.userId))
      .collect()

    const recent = activities.filter(a => a.createdAt >= cutoff)

    const completedTaskIds = new Set<string>()
    const missedTaskIds = new Set<string>()
    const dismissedTaskIds = new Set<string>()
    const recurringCompletedIds = new Set<string>()
    const recurringMissedIds = new Set<string>()
    const createdTaskIds = new Set<string>()
    const createdNoteIds = new Set<string>()
    const createdGoalIds = new Set<string>()
    const completedGoalIds = new Set<string>()

    for (const a of recent) {
      switch (a.type) {
        case "task_created":
          createdTaskIds.add(a.entityId)
          break
        case "task_completed":
          completedTaskIds.add(a.entityId)
          break
        case "task_missed":
          missedTaskIds.add(a.entityId)
          break
        case "task_dismissed":
          dismissedTaskIds.add(a.entityId)
          break
        case "recurring_instance_completed":
          recurringCompletedIds.add(a.entityId)
          break
        case "recurring_instance_missed":
          recurringMissedIds.add(a.entityId)
          break
        case "note_created":
        case "note_edited":
          createdNoteIds.add(a.entityId)
          break
        case "goal_created":
          createdGoalIds.add(a.entityId)
          break
        case "goal_completed":
          completedGoalIds.add(a.entityId)
          break
      }
    }

    return {
      tasksCreated: createdTaskIds.size,
      tasksCompleted: completedTaskIds.size,
      tasksMissed: missedTaskIds.size,
      tasksDismissed: dismissedTaskIds.size,
      recurringCompleted: recurringCompletedIds.size,
      recurringMissed: recurringMissedIds.size,
      notesCreated: createdNoteIds.size,
      goalsCreated: createdGoalIds.size,
      goalsCompleted: completedGoalIds.size,
    }
  },
})
