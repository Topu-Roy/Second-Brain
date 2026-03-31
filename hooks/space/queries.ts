"use client"

import { useMutation, useQuery } from "@tanstack/react-query"
import { api } from "@/convex/_generated/api"
import { type Id } from "@/convex/_generated/dataModel"
import { convexQuery, useConvexMutation } from "@convex-dev/react-query"

type Priority = "low" | "medium" | "high"
type TaskStatus = "pending" | "in_progress" | "done" | "archived"

interface Space {
  _id: Id<"space">
  userId: string
  name: string
  description?: string
  type: string
  imageUrl?: string
  order: number
  updatedAt: number
}

interface Task {
  _id: Id<"task">
  name: string
  description?: string
  date: number
  taskTime: { isAllDay?: boolean; startTime?: number; endTime?: number }
  priority: Priority
  status: TaskStatus
  updatedAt: number
  userId: string
  goalId?: Id<"goal">
  spaceId?: Id<"space">
  taskType?: "standalone" | "template" | "instance"
  recurringTaskId?: Id<"task">
  recurrence?: Record<string, unknown>
}

export function useSpacesQuery(userId: string) {
  return useQuery({
    ...convexQuery(api.spaces.listSpaces, { userId }),
    enabled: !!userId,
  })
}

export function useSpaceQuery(spaceId: Id<"space"> | null) {
  return useQuery({
    ...convexQuery(api.spaces.getSpaceById, { spaceId: spaceId! }),
    enabled: !!spaceId,
  })
}

export function useTodayTasksQuery(userId: string | undefined, spaceId?: Id<"space">) {
  return useQuery({
    ...convexQuery(api.spaces.getTodayTasks, { userId: userId ?? "", spaceId: spaceId ?? undefined }),
    enabled: !!userId,
  })
}

export function useTasksForDateRangeQuery(
  userId: string,
  startDate: number,
  endDate: number,
  spaceId?: Id<"space">
) {
  return useQuery({
    ...convexQuery(api.spaces.getTasksForDateRange, {
      userId,
      startDate,
      endDate,
      spaceId: spaceId ?? undefined,
    }),
    enabled: !!userId,
  })
}

export function useUnscheduledTasksQuery(userId: string) {
  return useQuery({
    ...convexQuery(api.spaces.getUnscheduledTasks, { userId }),
    enabled: !!userId,
  })
}

export function useOverdueTasksQuery(userId: string) {
  return useQuery({
    ...convexQuery(api.spaces.getOverdueTasks, { userId }),
    enabled: !!userId,
  })
}

export function useUpcomingDaysTasksQuery(userId: string, days: number) {
  return useQuery({
    ...convexQuery(api.spaces.getUpcomingDaysTasks, { userId, days }),
    enabled: !!userId,
  })
}

export function useCreateSpaceMutation() {
  return useMutation({
    mutationFn: useConvexMutation(api.spaces.createSpace),
  })
}

export function useUpdateSpaceMutation() {
  return useMutation({
    mutationFn: useConvexMutation(api.spaces.updateSpace),
  })
}

export function useDeleteSpaceMutation() {
  return useMutation({
    mutationFn: useConvexMutation(api.spaces.deleteSpace),
  })
}

export type { Space, Task }
