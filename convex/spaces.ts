import { v } from "convex/values"
import { mutation, query } from "./_generated/server"

export const listSpaces = query({
  args: { userId: v.string() },
  handler: async (ctx, args) => {
    return ctx.db
      .query("space")
      .withIndex("by_userId", q => q.eq("userId", args.userId))
      .collect()
  },
})

export const getSpaceById = query({
  args: { spaceId: v.id("space") },
  handler: async (ctx, args) => {
    return ctx.db.get("space", args.spaceId)
  },
})

export const createSpace = mutation({
  args: {
    userId: v.string(),
    name: v.string(),
    description: v.optional(v.string()),
    type: v.union(
      v.literal("personal"),
      v.literal("health"),
      v.literal("fitness"),
      v.literal("finance"),
      v.literal("relationships"),
      v.literal("hobbies"),
      v.literal("travel"),
      v.literal("spiritual"),
      v.literal("work"),
      v.literal("study"),
      v.literal("project"),
      v.literal("career"),
      v.literal("business"),
      v.literal("freelance"),
      v.literal("other")
    ),
    imageUrl: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const existingSpaces = await ctx.db
      .query("space")
      .withIndex("by_userId", q => q.eq("userId", args.userId))
      .collect()

    const maxOrder = existingSpaces.reduce((max, s) => Math.max(max, s.order), -1)

    const spaceId = await ctx.db.insert("space", {
      ...args,
      order: maxOrder + 1,
      updatedAt: Date.now(),
    })
    return spaceId
  },
})

export const updateSpace = mutation({
  args: {
    spaceId: v.id("space"),
    name: v.optional(v.string()),
    description: v.optional(v.string()),
    type: v.optional(
      v.union(
        v.literal("personal"),
        v.literal("health"),
        v.literal("fitness"),
        v.literal("finance"),
        v.literal("relationships"),
        v.literal("hobbies"),
        v.literal("travel"),
        v.literal("spiritual"),
        v.literal("work"),
        v.literal("study"),
        v.literal("project"),
        v.literal("career"),
        v.literal("business"),
        v.literal("freelance"),
        v.literal("other")
      )
    ),
    imageUrl: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const { spaceId, ...updates } = args
    await ctx.db.patch("space", spaceId, { ...updates, updatedAt: Date.now() })
  },
})

export const deleteSpace = mutation({
  args: { spaceId: v.id("space") },
  handler: async (ctx, args) => {
    await ctx.db.delete("space", args.spaceId)
  },
})

export const getTasksForDateRange = query({
  args: {
    userId: v.string(),
    startDate: v.number(),
    endDate: v.number(),
    spaceId: v.optional(v.id("space")),
  },
  handler: async (ctx, args) => {
    let tasks = await ctx.db
      .query("task")
      .withIndex("by_userId_date", q =>
        q.eq("userId", args.userId).gte("date", args.startDate).lte("date", args.endDate)
      )
      .collect()

    tasks = tasks.filter(t => t.taskType !== "template")

    if (args.spaceId) {
      tasks = tasks.filter(t => t.spaceId === args.spaceId)
    }

    return tasks
  },
})

export const getTodayTasks = query({
  args: {
    userId: v.string(),
    spaceId: v.optional(v.id("space")),
  },
  handler: async (ctx, args) => {
    const now = new Date()
    const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime()
    const endOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999).getTime()

    return ctx.db
      .query("task")
      .withIndex("by_userId_date", q => q.eq("userId", args.userId).gte("date", startOfDay).lte("date", endOfDay))
      .collect()
      .then(tasks => {
        let filtered = tasks.filter(t => t.taskType !== "template")
        if (args.spaceId) {
          filtered = filtered.filter(t => t.spaceId === args.spaceId)
        }
        return filtered
      })
  },
})

export const getUnscheduledTasks = query({
  args: {
    userId: v.string(),
  },
  handler: async (ctx, args) => {
    const now = new Date()
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime()

    const allTasks = await ctx.db
      .query("task")
      .withIndex("by_userId", q => q.eq("userId", args.userId))
      .collect()

    const tasks = allTasks.filter(
      t => t.taskType !== "template" && !t.spaceId && !t.goalId && t.status !== "done" && t.status !== "archived"
    )

    return tasks
  },
})

export const getOverdueTasks = query({
  args: {
    userId: v.string(),
  },
  handler: async (ctx, args) => {
    const now = new Date()
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime()

    const allTasks = await ctx.db
      .query("task")
      .withIndex("by_userId", q => q.eq("userId", args.userId))
      .collect()

    const overdue = allTasks.filter(
      t => t.taskType !== "template" && t.date < startOfToday && t.status !== "done" && t.status !== "archived"
    )

    return overdue
  },
})

export const getUpcomingDaysTasks = query({
  args: {
    userId: v.string(),
    days: v.number(),
  },
  handler: async (ctx, args) => {
    const now = new Date()
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime()
    const endDate = new Date(now.getTime() + args.days * 24 * 60 * 60 * 1000).getTime()

    const tasks = await ctx.db
      .query("task")
      .withIndex("by_userId_date", q => q.eq("userId", args.userId).gte("date", startOfToday).lte("date", endDate))
      .collect()

    return tasks.filter(t => t.taskType !== "template")
  },
})
