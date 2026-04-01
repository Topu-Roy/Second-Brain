import { v } from "convex/values"
import { config } from "../config"
import { internal } from "./_generated/api"
import { internalMutation, mutation, query } from "./_generated/server"

const DAY_MAP: Record<string, number> = {
  sunday: 0,
  monday: 1,
  tuesday: 2,
  wednesday: 3,
  thursday: 4,
  friday: 5,
  saturday: 6,
}

type Recurrence =
  | { frequency: "daily"; interval: number; endDate?: number; maxOccurrences?: number }
  | { frequency: "weekly"; daysOfWeek: string[]; endDate?: number; maxOccurrences?: number }
  | { frequency: "monthly"; endDate?: number; maxOccurrences?: number }
  | { frequency: "yearly"; endDate?: number; maxOccurrences?: number }

type TaskStatus = "pending" | "in_progress" | "done" | "archived"

function expandRecurrence(recurrence: Recurrence, from: Date, days = 90): Date[] {
  const dates: Date[] = []
  const cursor = new Date(from)
  const end = new Date(from)
  end.setDate(end.getDate() + days)

  if (recurrence.frequency === "daily") {
    const interval = recurrence.interval || 1
    while (cursor < end) {
      dates.push(new Date(cursor))
      cursor.setDate(cursor.getDate() + interval)
      if (recurrence.endDate && cursor.getTime() > recurrence.endDate) break
      if (recurrence.maxOccurrences && dates.length >= recurrence.maxOccurrences) break
    }
  }

  if (recurrence.frequency === "weekly") {
    const targetDays = recurrence.daysOfWeek?.map(d => DAY_MAP[d]) || []
    while (cursor < end) {
      if (targetDays.includes(cursor.getDay())) {
        dates.push(new Date(cursor))
      }
      cursor.setDate(cursor.getDate() + 1)
      if (recurrence.endDate && cursor.getTime() > recurrence.endDate) break
      if (recurrence.maxOccurrences && dates.length >= recurrence.maxOccurrences) break
    }
  }

  if (recurrence.frequency === "monthly") {
    while (cursor < end) {
      dates.push(new Date(cursor))
      cursor.setMonth(cursor.getMonth() + 1)
      if (recurrence.endDate && cursor.getTime() > recurrence.endDate) break
      if (recurrence.maxOccurrences && dates.length >= recurrence.maxOccurrences) break
    }
  }

  if (recurrence.frequency === "yearly") {
    while (cursor < end) {
      dates.push(new Date(cursor))
      cursor.setFullYear(cursor.getFullYear() + 1)
      if (recurrence.endDate && cursor.getTime() > recurrence.endDate) break
      if (recurrence.maxOccurrences && dates.length >= recurrence.maxOccurrences) break
    }
  }

  return dates
}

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
    const tasksQuery = ctx.db.query("task").withIndex("by_userId", q => q.eq("userId", args.userId))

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

export const listTasksByStatus = query({
  args: {
    userId: v.string(),
    search: v.optional(v.string()),
    priority: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const tasksQuery = ctx.db.query("task").withIndex("by_userId", q => q.eq("userId", args.userId))

    let tasks = await tasksQuery.filter(q => q.neq(q.field("taskType"), "template")).collect()

    tasks = tasks.filter(
      t => t.status === "pending" || t.status === "in_progress" || t.status === "done" || t.status === "archived"
    )

    // Auto-hide done tasks older than configured hours
    const cutoff = Date.now() - config.kanban.autoHideDoneHours * 60 * 60 * 1000
    tasks = tasks.filter(t => t.status !== "done" || t.updatedAt >= cutoff)

    if (args.search) {
      const searchLower = args.search.toLowerCase()
      tasks = tasks.filter(
        t =>
          t.name.toLowerCase().includes(searchLower) ||
          (t.description?.toLowerCase().includes(searchLower) ?? false)
      )
    }

    if (args.priority && args.priority !== "all") {
      tasks = tasks.filter(t => t.priority === args.priority)
    }

    const columns: Record<TaskStatus, typeof tasks> = {
      pending: [],
      in_progress: [],
      done: [],
      archived: [],
    }

    for (const task of tasks) {
      const status = task.status as keyof typeof columns
      if (status in columns) {
        columns[status].push(task)
      }
    }

    for (const status of Object.keys(columns) as TaskStatus[]) {
      columns[status].sort((a, b) => a.order - b.order)
    }

    return columns
  },
})

export const getTasksByDate = query({
  args: { date: v.number() },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity()
    if (!identity) return []

    const userId = identity.tokenIdentifier
    const startOfDay = new Date(args.date)
    startOfDay.setHours(0, 0, 0, 0)
    const endOfDay = new Date(args.date)
    endOfDay.setHours(23, 59, 59, 999)

    return ctx.db
      .query("task")
      .withIndex("by_userId_date", q =>
        q.eq("userId", userId).gte("date", startOfDay.getTime()).lte("date", endOfDay.getTime())
      )
      .filter(q => q.neq(q.field("taskType"), "template"))
      .collect()
  },
})

export const getTaskById = query({
  args: { taskId: v.id("task") },
  handler: async (ctx, args) => {
    const task = await ctx.db.get("task", args.taskId)
    return task
  },
})

export const getTasksByDateRaw = query({
  args: {
    userId: v.string(),
    date: v.number(),
  },
  handler: async (ctx, args) => {
    const startOfDay = new Date(args.date)
    startOfDay.setHours(0, 0, 0, 0)
    const endOfDay = new Date(args.date)
    endOfDay.setHours(23, 59, 59, 999)

    return ctx.db
      .query("task")
      .withIndex("by_userId_date", q =>
        q.eq("userId", args.userId).gte("date", startOfDay.getTime()).lte("date", endOfDay.getTime())
      )
      .filter(q => q.neq(q.field("taskType"), "template"))
      .collect()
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
    status: v.union(v.literal("pending"), v.literal("in_progress"), v.literal("done"), v.literal("archived")),
  },
  handler: async (ctx, args) => {
    const taskTime = args.isAllDay
      ? { isAllDay: true as const }
      : { startTime: args.startTime!, endTime: args.endTime }

    const taskId = await ctx.db.insert("task", {
      userId: args.userId,
      name: args.name,
      description: args.description,
      date: args.date,
      taskTime,
      priority: args.priority,
      status: args.status,
      order: 0,
      updatedAt: Date.now(),
      taskType: "standalone",
      recurringTaskId: undefined,
      recurrence: undefined,
    })

    await ctx.db.insert("activity", {
      userId: args.userId,
      type: "task_created",
      entityType: "task",
      entityId: taskId,
      entityName: args.name,
      description: args.description,
      priority: args.priority,
      createdAt: Date.now(),
    })

    return taskId
  },
})

const dailyRecurrence = v.object({
  frequency: v.literal("daily"),
  interval: v.number(),
  endDate: v.optional(v.number()),
  maxOccurrences: v.optional(v.number()),
})

const weeklyRecurrence = v.object({
  frequency: v.literal("weekly"),
  daysOfWeek: v.array(
    v.union(
      v.literal("sunday"),
      v.literal("monday"),
      v.literal("tuesday"),
      v.literal("wednesday"),
      v.literal("thursday"),
      v.literal("friday"),
      v.literal("saturday")
    )
  ),
  endDate: v.optional(v.number()),
  maxOccurrences: v.optional(v.number()),
})

const monthlyRecurrence = v.object({
  frequency: v.literal("monthly"),
  endDate: v.optional(v.number()),
  maxOccurrences: v.optional(v.number()),
})

const yearlyRecurrence = v.object({
  frequency: v.literal("yearly"),
  endDate: v.optional(v.number()),
  maxOccurrences: v.optional(v.number()),
})

export const createRecurringTask = mutation({
  args: {
    userId: v.string(),
    name: v.string(),
    description: v.optional(v.string()),
    date: v.number(),
    startTime: v.optional(v.number()),
    endTime: v.optional(v.number()),
    isAllDay: v.boolean(),
    priority: v.union(v.literal("low"), v.literal("medium"), v.literal("high")),
    status: v.union(v.literal("pending"), v.literal("in_progress"), v.literal("done"), v.literal("archived")),
    recurrence: v.union(dailyRecurrence, weeklyRecurrence, monthlyRecurrence, yearlyRecurrence),
    goalId: v.optional(v.id("goal")),
    spaceId: v.optional(v.id("space")),
  },
  handler: async (ctx, args) => {
    const taskTime = args.isAllDay
      ? { isAllDay: true as const }
      : { startTime: args.startTime!, endTime: args.endTime }

    const templateId = await ctx.db.insert("task", {
      userId: args.userId,
      name: args.name,
      description: args.description,
      date: args.date,
      taskTime,
      priority: args.priority,
      status: args.status,
      goalId: args.goalId,
      spaceId: args.spaceId,
      order: 0,
      updatedAt: Date.now(),
      taskType: "template",
      recurringTaskId: undefined,
      recurrence: args.recurrence,
    })

    await ctx.scheduler.runAfter(0, internal.tasks.generateInstances, {
      templateId,
      fromDate: args.date,
    })

    return templateId
  },
})

export const generateInstances = internalMutation({
  args: {
    templateId: v.id("task"),
    fromDate: v.number(),
  },
  handler: async (ctx, { templateId, fromDate }) => {
    const template = await ctx.db.get("task", templateId)
    if (!template?.recurrence) return

    const dates = expandRecurrence(template.recurrence as Recurrence, new Date(fromDate))

    for (const date of dates) {
      await ctx.db.insert("task", {
        userId: template.userId,
        goalId: template.goalId,
        spaceId: template.spaceId,
        name: template.name,
        description: template.description,
        date: date.getTime(),
        taskTime: template.taskTime,
        priority: template.priority,
        status: "pending",
        order: 0,
        updatedAt: Date.now(),
        taskType: "instance",
        recurringTaskId: templateId,
        recurrence: undefined,
      })
    }
  },
})

export const updateTaskStatus = mutation({
  args: {
    taskId: v.id("task"),
    status: v.union(v.literal("pending"), v.literal("in_progress"), v.literal("done"), v.literal("archived")),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db.get("task", args.taskId)
    if (!existing) return

    await ctx.db.patch("task", args.taskId, { status: args.status, updatedAt: Date.now() })

    if (args.status !== existing.status) {
      const newStatus = args.status as string
      let activityType: "task_completed" | "task_missed" | "task_dismissed" | "task_status_changed" =
        "task_status_changed"
      if (newStatus === "done") activityType = "task_completed"
      else if (newStatus === "missed") activityType = "task_missed"
      else if (newStatus === "dismiss") activityType = "task_dismissed"

      await ctx.db.insert("activity", {
        userId: existing.userId,
        type: activityType,
        entityType: "task",
        entityId: args.taskId,
        entityName: existing.name,
        fromStatus: existing.status,
        toStatus: newStatus,
        priority: existing.priority,
        createdAt: Date.now(),
      })
    }
  },
})

export const updateTaskOrder = mutation({
  args: {
    taskId: v.id("task"),
    newOrder: v.number(),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch("task", args.taskId, { order: args.newOrder, updatedAt: Date.now() })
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
    status: v.optional(
      v.union(v.literal("pending"), v.literal("in_progress"), v.literal("done"), v.literal("archived"))
    ),
  },
  handler: async (ctx, args) => {
    const { taskId, ...updates } = args
    const existing = await ctx.db.get("task", taskId)
    if (!existing) return

    await ctx.db.patch("task", taskId, { ...updates, updatedAt: Date.now() })

    if (updates.status && updates.status !== existing.status) {
      const newStatus = updates.status as string
      let activityType: "task_completed" | "task_missed" | "task_dismissed" | "task_status_changed" =
        "task_status_changed"
      if (newStatus === "done") activityType = "task_completed"
      else if (newStatus === "missed") activityType = "task_missed"
      else if (newStatus === "dismiss") activityType = "task_dismissed"

      await ctx.db.insert("activity", {
        userId: existing.userId,
        type: activityType,
        entityType: "task",
        entityId: taskId,
        entityName: existing.name,
        fromStatus: existing.status,
        toStatus: newStatus,
        priority: existing.priority,
        createdAt: Date.now(),
      })
    }
  },
})

const recurrenceArgs = v.optional(v.union(dailyRecurrence, weeklyRecurrence, monthlyRecurrence, yearlyRecurrence))

export const updateRecurringTask = mutation({
  args: {
    taskId: v.id("task"),
    mode: v.union(v.literal("just_this"), v.literal("this_and_future"), v.literal("all")),
    name: v.optional(v.string()),
    description: v.optional(v.string()),
    date: v.optional(v.number()),
    startTime: v.optional(v.number()),
    endTime: v.optional(v.number()),
    isAllDay: v.optional(v.boolean()),
    priority: v.optional(v.union(v.literal("low"), v.literal("medium"), v.literal("high"))),
    status: v.optional(
      v.union(v.literal("pending"), v.literal("in_progress"), v.literal("done"), v.literal("archived"))
    ),
    recurrence: recurrenceArgs,
  },
  handler: async (ctx, args) => {
    const { taskId, mode, recurrence, ...updates } = args
    const task = await ctx.db.get("task", taskId)
    if (!task) return

    if (mode === "just_this") {
      await ctx.db.patch("task", taskId, {
        ...updates,
        taskType: "standalone",
        recurringTaskId: undefined,
        recurrence: undefined,
        updatedAt: Date.now(),
      })
    } else if (mode === "all") {
      const templateId = task.recurringTaskId ?? taskId
      const instances = await ctx.db
        .query("task")
        .withIndex("by_recurringTaskId", q => q.eq("recurringTaskId", templateId))
        .collect()

      await ctx.db.patch("task", templateId, { ...updates, recurrence: undefined, updatedAt: Date.now() })

      for (const instance of instances) {
        await ctx.db.patch("task", instance._id, { ...updates, recurrence: undefined, updatedAt: Date.now() })
      }
    } else if (mode === "this_and_future") {
      const templateId = task.recurringTaskId ?? taskId
      const template = await ctx.db.get("task", templateId)
      if (!template) return

      const instanceDate = task.date

      if (recurrence) {
        await ctx.db.patch("task", templateId, {
          recurrence,
          updatedAt: Date.now(),
        })
      } else {
        await ctx.db.patch("task", templateId, { ...updates, recurrence: undefined, updatedAt: Date.now() })
      }

      const futureInstances = await ctx.db
        .query("task")
        .withIndex("by_recurringTaskId", q => q.eq("recurringTaskId", templateId))
        .collect()

      for (const instance of futureInstances) {
        if (instance.date >= instanceDate) {
          await ctx.db.delete("task", instance._id)
        }
      }

      await ctx.scheduler.runAfter(0, internal.tasks.generateInstances, {
        templateId,
        fromDate: instanceDate,
      })
    }
  },
})

export const deleteTask = mutation({
  args: { taskId: v.id("task") },
  handler: async (ctx, args) => {
    await ctx.db.delete("task", args.taskId)
  },
})

export const deleteRecurringTask = mutation({
  args: { taskId: v.id("task") },
  handler: async (ctx, args) => {
    const task = await ctx.db.get("task", args.taskId)
    if (!task) return

    const templateId = task.taskType === "template" ? args.taskId : task.recurringTaskId
    if (!templateId) return

    const instances = await ctx.db
      .query("task")
      .withIndex("by_recurringTaskId", q => q.eq("recurringTaskId", templateId))
      .collect()

    for (const instance of instances) {
      await ctx.db.delete("task", instance._id)
    }

    const template = await ctx.db.get("task", templateId)
    if (template?.taskType === "template") {
      await ctx.db.delete("task", templateId)
    }
  },
})

export const extendInstances = internalMutation({
  args: {},
  handler: async ctx => {
    const templates = await ctx.db
      .query("task")
      .filter(q => q.eq(q.field("taskType"), "template"))
      .collect()

    for (const template of templates) {
      const lastInstance = await ctx.db
        .query("task")
        .withIndex("by_recurringTaskId", q => q.eq("recurringTaskId", template._id))
        .order("desc")
        .first()

      if (!lastInstance) continue

      const thirtyDaysFromNow = Date.now() + 30 * 24 * 60 * 60 * 1000

      if (lastInstance.date < thirtyDaysFromNow) {
        await ctx.scheduler.runAfter(0, internal.tasks.generateInstances, {
          templateId: template._id,
          fromDate: lastInstance.date,
        })
      }
    }
  },
})
