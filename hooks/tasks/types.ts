import type { Id } from "@/convex/_generated/dataModel"

export type Priority = "low" | "medium" | "high"

export type Status = "pending" | "in_progress" | "done" | "archived"

export interface Task {
  _id: Id<"task">
  _creationTime: number
  name: string
  description?: string
  date: number
  startTime?: number
  endTime?: number
  isAllDay: boolean
  priority: Priority
  tags: string[]
  status: Status
  updatedAt: number
  userId: string
}

export interface CreateTaskInput {
  name: string
  description?: string
  date: number
  startTime?: number
  endTime?: number
  isAllDay: boolean
  priority: Priority
  tags: string[]
  status: Status
}

export interface UpdateTaskInput {
  taskId: Id<"task">
  name?: string
  description?: string
  date?: number
  startTime?: number
  endTime?: number
  isAllDay?: boolean
  priority?: Priority
  tags?: string[]
  status?: Status
}
