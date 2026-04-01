import { defineSchema, defineTable } from "convex/server"
import { v, type Infer } from "convex/values"

const statusValidator = v.union(
  v.literal("pending"),
  v.literal("in_progress"),
  v.literal("done"),
  v.literal("archived"),
  v.literal("dismiss"),
  v.literal("missed")
)
const priorityValidator = v.union(v.literal("low"), v.literal("medium"), v.literal("high"))
const tagTypeValidator = v.union(v.literal("task"), v.literal("goal"), v.literal("note"), v.literal("space"))
const taskTimeValidator = v.union(
  v.object({ isAllDay: v.literal(true) }),
  v.object({ startTime: v.number(), endTime: v.optional(v.number()) })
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
const dayOfWeekValidator = v.union(
  v.literal("saturday"),
  v.literal("sunday"),
  v.literal("monday"),
  v.literal("tuesday"),
  v.literal("wednesday"),
  v.literal("thursday"),
  v.literal("friday")
)
const recurrenceValidator = v.union(
  v.object({
    frequency: v.literal("daily"),
    interval: v.number(),
    endDate: v.optional(v.number()),
    maxOccurrences: v.optional(v.number()),
  }),
  v.object({
    frequency: v.literal("weekly"),
    daysOfWeek: v.array(dayOfWeekValidator),
    endDate: v.optional(v.number()),
    maxOccurrences: v.optional(v.number()),
  }),
  v.object({
    frequency: v.literal("monthly"),
    endDate: v.optional(v.number()),
    maxOccurrences: v.optional(v.number()),
  }),
  v.object({
    frequency: v.literal("yearly"),
    endDate: v.optional(v.number()),
    maxOccurrences: v.optional(v.number()),
  })
)

const taskTypeValidator = v.union(
  v.literal("standalone"), // normal task, no recurring
  v.literal("template"), // holds the rule, never shown to user
  v.literal("instance") // generated from template, shown to user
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

    // Recurring
    taskType: taskTypeValidator,
    recurringTaskId: v.optional(v.id("task")), // instances only
    recurrence: v.optional(recurrenceValidator), // template only
  })
    .index("by_userId", ["userId"])
    .index("by_spaceId", ["spaceId"])
    .index("by_goalId", ["goalId"])
    .index("by_userId_date", ["userId", "date"])
    .index("by_userId_status", ["userId", "status"])
    .index("by_parentId", ["parentId"])
    .index("by_userId_taskType", ["userId", "taskType"])
    .index("by_recurringTaskId", ["recurringTaskId"])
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
    createdAt: v.optional(v.number()),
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

  activity: defineTable({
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
    priority: v.optional(priorityValidator),
    spaceId: v.optional(v.id("space")),
    goalId: v.optional(v.id("goal")),
    taskId: v.optional(v.id("task")),
    createdAt: v.number(),
  })
    .index("by_userId_createdAt", ["userId", "createdAt"])
    .index("by_userId_type", ["userId", "type"]),
}

const schema = defineSchema(tables)

export default schema

// Types
export type TaskStatus = Infer<typeof statusValidator>
export type Priority = Infer<typeof priorityValidator>
export type TaskTime = Infer<typeof taskTimeValidator>
export type TagType = Infer<typeof tagTypeValidator>
export type SpaceType = Infer<typeof spaceTypeValidator>
export type TaskTypeValidator = Infer<typeof taskTypeValidator>
export type DayOfWeekValidator = Infer<typeof dayOfWeekValidator>
export type RecurrenceValidator = Infer<typeof recurrenceValidator>
