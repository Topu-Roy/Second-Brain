"use client"

import { useMutation, useQuery } from "@tanstack/react-query"
import { api } from "@/convex/_generated/api"
import { type Doc, type Id } from "@/convex/_generated/dataModel"
import { convexQuery, useConvexMutation } from "@convex-dev/react-query"

type TaskStatus = Doc<"task">["status"]
type Priority = "low" | "medium" | "high"

type Recurrence =
  | { frequency: "daily"; interval?: number; endDate?: number; maxOccurrences?: number }
  | { frequency: "weekly"; daysOfWeek?: string[]; endDate?: number; maxOccurrences?: number }
  | { frequency: "monthly"; endDate?: number; maxOccurrences?: number }
  | { frequency: "yearly"; endDate?: number; maxOccurrences?: number }

type Task = Doc<"task">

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

export function useListTasksByStatusQuery(userId: string, search?: string, priority?: string) {
  return useQuery({
    ...convexQuery(api.tasks.listTasksByStatus, {
      userId,
      search,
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

export function useGetTasksByDateQuery(userId: string, date: number) {
  return useQuery({
    ...convexQuery(api.tasks.getTasksByDateRaw, { userId, date }),
    enabled: !!userId && !!date,
  })
}

export function useCreateTaskMutation() {
  return useMutation({
    mutationFn: useConvexMutation(api.tasks.createTask),
  })
}

export function useCreateRecurringTaskMutation() {
  return useMutation({
    mutationFn: useConvexMutation(api.tasks.createRecurringTask),
  })
}

export function useUpdateTaskMutation() {
  return useMutation({
    mutationFn: useConvexMutation(api.tasks.updateTask),
  })
}

export function useUpdateRecurringTaskMutation() {
  return useMutation({
    mutationFn: useConvexMutation(api.tasks.updateRecurringTask),
  })
}

export function useDeleteTaskMutation() {
  return useMutation({
    mutationFn: useConvexMutation(api.tasks.deleteTask),
  })
}

export function useDeleteRecurringTaskMutation() {
  return useMutation({
    mutationFn: useConvexMutation(api.tasks.deleteRecurringTask),
  })
}

export function useUpdateTaskStatusMutation() {
  return useMutation({
    mutationFn: useConvexMutation(api.tasks.updateTaskStatus),
  })
}

export function useUpdateTaskOrderMutation() {
  return useMutation({
    mutationFn: useConvexMutation(api.tasks.updateTaskOrder),
  })
}

export type { Task, TaskStatus, Priority, Recurrence }
