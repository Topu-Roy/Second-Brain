"use client"

import { useMutation, useQuery } from "@tanstack/react-query"
import { api } from "@/convex/_generated/api"
import { type Id } from "@/convex/_generated/dataModel"
import { convexQuery, useConvexMutation } from "@convex-dev/react-query"

type TaskStatus = "pending" | "in_progress" | "done" | "archived"
type Priority = "low" | "medium" | "high"

interface Task {
  _id: Id<"task">
  name: string
  description?: string
  date: number
  startTime?: number
  endTime?: number
  isAllDay: boolean
  priority: Priority
  tags: string[]
  status: TaskStatus
  updatedAt: number
  userId: string
}

export function useListTasksQuery(
  userId: string,
  limit: number,
  skip: number,
  search?: string,
  status?: string,
  priority?: string
) {
  return useQuery({
    ...convexQuery(api.tasks.listTasks, {
      userId,
      limit,
      skip,
      search,
      status,
      priority,
    }),
    enabled: !!userId,
  })
}

export function useGetTaskQuery(taskId: Id<"task"> | null) {
  return useQuery({
    ...convexQuery(api.tasks.getTaskById, { taskId: taskId! }),
    enabled: !!taskId,
  })
}

export function useCreateTaskMutation() {
  return useMutation({
    mutationFn: useConvexMutation(api.tasks.createTask),
  })
}

export function useUpdateTaskMutation() {
  return useMutation({
    mutationFn: useConvexMutation(api.tasks.updateTask),
  })
}

export function useDeleteTaskMutation() {
  return useMutation({
    mutationFn: useConvexMutation(api.tasks.deleteTask),
  })
}

export type { Task, TaskStatus, Priority }
