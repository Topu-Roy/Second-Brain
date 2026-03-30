"use client"

import { useMutation, useQuery } from "@tanstack/react-query"
import { api } from "@/convex/_generated/api"
import { type Id } from "@/convex/_generated/dataModel"
import { convexQuery, useConvexMutation } from "@convex-dev/react-query"

type Priority = "low" | "medium" | "high"
type GoalStatus = "pending" | "in_progress" | "done" | "archived"

interface Goal {
  _id: Id<"goal">
  userId: string
  name: string
  description?: string
  priority: Priority
  status: GoalStatus
  startDate?: number
  endDate?: number
  spaceId?: Id<"space">
  updatedAt: number
  totalTasks?: number
  completedTasks?: number
  progress?: number
}

export function useGoalsQuery(userId: string, status?: string) {
  return useQuery({
    ...convexQuery(api.goals.listGoals, { userId, status }),
    enabled: !!userId,
  })
}

export function useGoalsWithProgressQuery(userId: string) {
  return useQuery({
    ...convexQuery(api.goals.getGoalsWithProgress, { userId }),
    enabled: !!userId,
  })
}

export function useGoalQuery(goalId: Id<"goal"> | null) {
  return useQuery({
    ...convexQuery(api.goals.getGoalById, { goalId: goalId! }),
    enabled: !!goalId,
  })
}

export function useGoalTasksQuery(goalId: Id<"goal">) {
  return useQuery({
    ...convexQuery(api.goals.getGoalTasks, { goalId }),
    enabled: !!goalId,
  })
}

export function useCreateGoalMutation() {
  return useMutation({
    mutationFn: useConvexMutation(api.goals.createGoal),
  })
}

export function useUpdateGoalMutation() {
  return useMutation({
    mutationFn: useConvexMutation(api.goals.updateGoal),
  })
}

export function useDeleteGoalMutation() {
  return useMutation({
    mutationFn: useConvexMutation(api.goals.deleteGoal),
  })
}

export type { Goal, GoalStatus, Priority }
