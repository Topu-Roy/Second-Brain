import { defineSchema, defineTable } from "convex/server"
import { v } from "convex/values"

export const tables = {
  task: defineTable({
    name: v.string(),
    description: v.optional(v.string()),
    date: v.number(),
    startTime: v.optional(v.number()),
    endTime: v.optional(v.number()),
    isAllDay: v.boolean(),
    priority: v.union(v.literal("low"), v.literal("medium"), v.literal("high")),
    tags: v.array(v.string()),
    status: v.union(v.literal("pending"), v.literal("in_progress"), v.literal("done"), v.literal("archived")),
    updatedAt: v.number(),
    userId: v.string(),
  })
    .index("userId", ["userId"])
    .index("date", ["date"])
    .index("userId_date", ["userId", "date"])
    .index("userId_status", ["userId", "status"])
    .index("status", ["status"]),
}

const schema = defineSchema(tables)

export default schema
