import { defineSchema, defineTable } from "convex/server"
import { v, type Infer } from "convex/values"

const statusValidator = v.union(
  v.literal("pending"),
  v.literal("in_progress"),
  v.literal("done"),
  v.literal("archived")
)
const priorityValidator = v.union(v.literal("low"), v.literal("medium"), v.literal("high"))
const taskTimeValidator = v.union(
  v.object({ isAllDay: v.literal(true) }),
  v.object({ isAllDay: v.literal(false), startTime: v.number(), endTime: v.optional(v.number()) })
)

export const tables = {
  goal: defineTable({
    userId: v.string(),
    name: v.string(),
    description: v.optional(v.string()),
    priority: priorityValidator,
    status: statusValidator,
    startDate: v.optional(v.number()),
    tags: v.array(v.string()),
    updatedAt: v.number(),
  })
    .index("by_userId", ["userId"])
    .index("by_userId_status", ["userId", "status"])
    .index("by_userId_tags", ["userId", "tags"]),

  task: defineTable({
    userId: v.string(),
    goalId: v.optional(v.id("goal")),
    parentId: v.optional(v.id("task")),
    name: v.string(),
    description: v.optional(v.string()),
    date: v.number(),
    taskTime: taskTimeValidator,
    priority: priorityValidator,
    status: statusValidator,
    tags: v.array(v.string()),
    order: v.number(),
    updatedAt: v.number(),
  })
    .index("by_userId", ["userId"])
    .index("by_date", ["date"])
    .index("by_userId_date", ["userId", "date"])
    .index("by_status", ["status"])
    .index("by_userId_status", ["userId", "status"])
    .index("by_parentId", ["parentId"])
    .index("by_userId_tags", ["userId", "tags"]),
}

const schema = defineSchema(tables)

export default schema

// Types
export type TaskStatusUnion = Infer<typeof statusValidator>
export type PriorityUnion = Infer<typeof priorityValidator>
export type TaskTimeUnion = Infer<typeof taskTimeValidator>
