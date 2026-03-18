import { v } from "convex/values"
import { mutation, query } from "./_generated/server"

export const list = query({
  args: {
    startDate: v.number(),
    endDate: v.number(),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity()
    if (!identity) return []

    return ctx.db
      .query("task")
      .withIndex("userId_date", q =>
        q.eq("userId", identity.subject).gte("date", args.startDate).lte("date", args.endDate)
      )
      .collect()
  },
})

export const getByDate = query({
  args: { date: v.number() },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity()
    if (!identity) return []

    return ctx.db
      .query("task")
      .withIndex("userId_date", q => q.eq("userId", identity.subject).eq("date", args.date))
      .collect()
  },
})

export const get = query({
  args: { taskId: v.id("task") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity()
    if (!identity) return null

    const task = await ctx.db.get("task", args.taskId)
    if (task?.userId !== identity.subject) return null

    return task
  },
})

export const create = mutation({
  args: {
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
    const identity = await ctx.auth.getUserIdentity()
    if (!identity) throw new Error("Unauthorized")

    const taskId = await ctx.db.insert("task", {
      ...args,
      updatedAt: Date.now(),
      userId: identity.subject,
    })

    return taskId
  },
})

export const update = mutation({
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
    const identity = await ctx.auth.getUserIdentity()
    if (!identity) throw new Error("Unauthorized")

    const { taskId, ...updates } = args
    const task = await ctx.db.get("task", taskId)

    if (task?.userId !== identity.subject) {
      throw new Error("Task not found")
    }

    const filteredUpdates = Object.fromEntries(Object.entries(updates).filter(([, v]) => v !== undefined))

    await ctx.db.patch("task", taskId, {
      ...filteredUpdates,
      updatedAt: Date.now(),
    })
  },
})

export const setStatus = mutation({
  args: {
    taskId: v.id("task"),
    status: v.union(v.literal("pending"), v.literal("in_progress"), v.literal("done"), v.literal("archived")),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity()
    if (!identity) throw new Error("Unauthorized")

    const task = await ctx.db.get("task", args.taskId)
    if (task?.userId !== identity.subject) {
      throw new Error("Task not found")
    }

    await ctx.db.patch("task", args.taskId, {
      status: args.status,
      updatedAt: Date.now(),
    })
  },
})

export const deleteTask = mutation({
  args: { taskId: v.id("task") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity()
    if (!identity) throw new Error("Unauthorized")

    const task = await ctx.db.get("task", args.taskId)
    if (task?.userId !== identity.subject) {
      throw new Error("Task not found")
    }

    await ctx.db.delete("task", args.taskId)
  },
})
