import { v } from "convex/values"
import { mutation, query } from "./_generated/server"

export const listNotes = query({
  args: {
    userId: v.string(),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const notes = await ctx.db
      .query("note")
      .withIndex("by_userId", q => q.eq("userId", args.userId))
      .collect()

    const sorted = notes.sort((a, b) => b.updatedAt - a.updatedAt)
    return args.limit ? sorted.slice(0, args.limit) : sorted
  },
})

export const getAllNotes = query({
  args: { userId: v.string() },
  handler: async (ctx, args) => {
    const notes = await ctx.db
      .query("note")
      .withIndex("by_userId", q => q.eq("userId", args.userId))
      .collect()

    return notes.sort((a, b) => b.updatedAt - a.updatedAt)
  },
})

export const searchNotes = query({
  args: { userId: v.string(), query: v.string() },
  handler: async (ctx, args) => {
    if (!args.query.trim()) {
      const notes = await ctx.db
        .query("note")
        .withIndex("by_userId", q => q.eq("userId", args.userId))
        .collect()

      return notes.sort((a, b) => b.updatedAt - a.updatedAt)
    }

    const results = await ctx.db
      .query("note")
      .withSearchIndex("search_content", q => q.search("content", args.query).eq("userId", args.userId))
      .collect()

    return results.sort((a, b) => b.updatedAt - a.updatedAt)
  },
})

export const getNoteById = query({
  args: { noteId: v.id("note") },
  handler: async (ctx, args) => {
    return ctx.db.get("note", args.noteId)
  },
})

export const getNotesForToday = query({
  args: { userId: v.string() },
  handler: async (ctx, args) => {
    const now = new Date()
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime()

    const notes = await ctx.db
      .query("note")
      .withIndex("by_userId", q => q.eq("userId", args.userId))
      .collect()

    const todayTasks = await ctx.db
      .query("task")
      .withIndex("by_userId_date", q => q.eq("userId", args.userId).gte("date", startOfToday))
      .collect()

    const todayTaskIds = new Set(todayTasks.map(t => t._id))

    const linkedToToday = notes.filter(n => n.taskId && todayTaskIds.has(n.taskId))
    const others = notes.filter(n => !n.taskId || !todayTaskIds.has(n.taskId))

    return [...linkedToToday, ...others].slice(0, 10)
  },
})

export const createNote = mutation({
  args: {
    userId: v.string(),
    title: v.optional(v.string()),
    content: v.string(),
    spaceId: v.optional(v.id("space")),
    goalId: v.optional(v.id("goal")),
    taskId: v.optional(v.id("task")),
  },
  handler: async (ctx, args) => {
    const now = Date.now()
    const noteId = await ctx.db.insert("note", {
      ...args,
      createdAt: now,
      updatedAt: now,
    })

    await ctx.db.insert("activity", {
      userId: args.userId,
      type: "note_created",
      entityType: "note",
      entityId: noteId,
      entityName: args.title,
      description: args.content.slice(0, 100),
      createdAt: now,
    })

    return noteId
  },
})

export const updateNote = mutation({
  args: {
    noteId: v.id("note"),
    title: v.optional(v.string()),
    content: v.optional(v.string()),
    spaceId: v.optional(v.id("space")),
    goalId: v.optional(v.id("goal")),
    taskId: v.optional(v.id("task")),
  },
  handler: async (ctx, args) => {
    const { noteId, ...updates } = args
    const existing = await ctx.db.get("note", noteId)
    if (!existing) return

    await ctx.db.patch("note", noteId, { ...updates, updatedAt: Date.now() })

    await ctx.db.insert("activity", {
      userId: existing.userId,
      type: "note_edited",
      entityType: "note",
      entityId: noteId,
      entityName: updates.title ?? existing.title,
      description: (updates.content ?? existing.content).slice(0, 100),
      createdAt: Date.now(),
    })
  },
})

export const deleteNote = mutation({
  args: { noteId: v.id("note") },
  handler: async (ctx, args) => {
    await ctx.db.delete("note", args.noteId)
  },
})
