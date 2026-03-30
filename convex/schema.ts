import { defineSchema, defineTable } from "convex/server"
import { v, type Infer } from "convex/values"

const statusValidator = v.union(
  v.literal("pending"),
  v.literal("in_progress"),
  v.literal("done"),
  v.literal("archived")
)
const priorityValidator = v.union(v.literal("low"), v.literal("medium"), v.literal("high"))
const tagTypeValidator = v.union(v.literal("task"), v.literal("goal"), v.literal("note"), v.literal("space"))
const taskTimeValidator = v.union(
  v.object({ isAllDay: v.literal(true) }),
  v.object({ isAllDay: v.literal(false), startTime: v.number(), endTime: v.optional(v.number()) })
)
const spaceTypeValidator = v.union(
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

export const tables = {
  space: defineTable({
    userId: v.string(),
    name: v.string(),
    description: v.optional(v.string()),
    type: spaceTypeValidator,
    imageUrl: v.optional(v.string()),
    order: v.number(),
    updatedAt: v.number(),
  }).index("by_userId", ["userId"]),

  tag: defineTable({
    userId: v.string(),
    tagType: tagTypeValidator,
    parentId: v.string(),
    tag: v.string(),
  })
    .index("by_userId_tag", ["userId", "tag"])
    .index("by_parentId", ["parentId"]),

  goal: defineTable({
    userId: v.string(),
    spaceId: v.optional(v.id("space")),
    name: v.string(),
    description: v.optional(v.string()),
    priority: priorityValidator,
    status: statusValidator,
    startDate: v.optional(v.number()),
    endDate: v.optional(v.number()),
    updatedAt: v.number(),
  })
    .index("by_userId", ["userId"])
    .index("by_userId_spaceId", ["userId", "spaceId"])
    .index("by_userId_status", ["userId", "status"])
    .index("by_spaceId", ["spaceId"])
    .searchIndex("search_name", {
      searchField: "name",
      filterFields: ["userId", "status", "priority"],
    }),

  task: defineTable({
    userId: v.string(),
    goalId: v.optional(v.id("goal")),
    spaceId: v.optional(v.id("space")),
    parentId: v.optional(v.id("task")),
    name: v.string(),
    description: v.optional(v.string()),
    date: v.number(),
    taskTime: taskTimeValidator,
    priority: priorityValidator,
    status: statusValidator,
    order: v.number(),
    updatedAt: v.number(),
  })
    .index("by_userId", ["userId"])
    .index("by_spaceId", ["spaceId"])
    .index("by_goalId", ["goalId"])
    .index("by_userId_date", ["userId", "date"])
    .index("by_userId_status", ["userId", "status"])
    .index("by_parentId", ["parentId"])
    .searchIndex("search_name", {
      searchField: "name",
      filterFields: ["userId", "status", "priority", "date"],
    }),

  note: defineTable({
    userId: v.string(),
    spaceId: v.optional(v.id("space")),
    goalId: v.optional(v.id("goal")),
    taskId: v.optional(v.id("task")),
    title: v.optional(v.string()),
    content: v.string(),
    updatedAt: v.number(),
  })
    .index("by_userId", ["userId"])
    .index("by_spaceId", ["spaceId"])
    .index("by_goalId", ["goalId"])
    .index("by_taskId", ["taskId"])
    .searchIndex("search_content", {
      searchField: "content",
      filterFields: ["userId", "spaceId"],
    }),
}

const schema = defineSchema(tables)

export default schema

// Types
export type TaskStatusUnion = Infer<typeof statusValidator>
export type PriorityUnion = Infer<typeof priorityValidator>
export type TaskTimeUnion = Infer<typeof taskTimeValidator>
export type TagTypeUnion = Infer<typeof tagTypeValidator>
export type SpaceTypeUnion = Infer<typeof spaceTypeValidator>
