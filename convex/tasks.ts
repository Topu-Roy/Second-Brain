import { v } from "convex/values"
import { mutation, query } from "./_generated/server"

export const listTasks = query({
  args: {
    userId: v.string(),
    limit: v.number(),
    skip: v.number(),
    search: v.optional(v.string()),
    status: v.optional(v.string()),
    priority: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const tasksQuery = ctx.db.query("task").withIndex("userId", q => q.eq("userId", args.userId))

    let tasks = await tasksQuery.collect()

    if (args.search) {
      const searchLower = args.search.toLowerCase()
      tasks = tasks.filter(
        t =>
          t.name.toLowerCase().includes(searchLower) ||
          (t.description?.toLowerCase().includes(searchLower) ?? false)
      )
    }

    if (args.status && args.status !== "all") {
      tasks = tasks.filter(t => t.status === args.status)
    }

    if (args.priority && args.priority !== "all") {
      tasks = tasks.filter(t => t.priority === args.priority)
    }

    const total = tasks.length
    tasks = tasks.slice(args.skip, args.skip + args.limit)

    return { tasks, total }
  },
})

export const getTaskById = query({
  args: { taskId: v.id("task") },
  handler: async (ctx, args) => {
    const task = await ctx.db.get("task", args.taskId)
    return task
  },
})

export const createTask = mutation({
  args: {
    userId: v.string(),
    name: v.string(),
    description: v.optional(v.string()),
    date: v.number(),
    startTime: v.optional(v.number()),
    endTime: v.optional(v.number()),
    isAllDay: v.boolean(),
    priority: v.union(v.literal("low"), v.literal("medium"), v.literal("high")),
    tags: v.array(v.string()),
    status: v.union(v.literal("pending"), v.literal("in_progress"), v.literal("done"), v.literal("archived")),
  },
  handler: async (ctx, args) => {
    const taskId = await ctx.db.insert("task", {
      ...args,
      updatedAt: Date.now(),
    })
    return taskId
  },
})

export const updateTask = mutation({
  args: {
    taskId: v.id("task"),
    name: v.optional(v.string()),
    description: v.optional(v.string()),
    date: v.optional(v.number()),
    startTime: v.optional(v.number()),
    endTime: v.optional(v.number()),
    isAllDay: v.optional(v.boolean()),
    priority: v.optional(v.union(v.literal("low"), v.literal("medium"), v.literal("high"))),
    tags: v.optional(v.array(v.string())),
    status: v.optional(
      v.union(v.literal("pending"), v.literal("in_progress"), v.literal("done"), v.literal("archived"))
    ),
  },
  handler: async (ctx, args) => {
    const { taskId, ...updates } = args
    await ctx.db.patch("task", taskId, { ...updates, updatedAt: Date.now() })
  },
})

export const deleteTask = mutation({
  args: { taskId: v.id("task") },
  handler: async (ctx, args) => {
    await ctx.db.delete("task", args.taskId)
  },
})
