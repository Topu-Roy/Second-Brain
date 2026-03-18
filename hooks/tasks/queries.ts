"use client"

import { api } from "@/convex/_generated/api"
import type { Id } from "@/convex/_generated/dataModel"
import { useQuery } from "convex/react"

export function useTasks(date: number) {
  return useQuery(api.tasks.getByDate, { date })
}

export function useTask(taskId: string | null) {
  return useQuery(api.tasks.get, taskId ? { taskId: taskId as Id<"task"> } : "skip")
}

export function useTasksByRange(startDate: number, endDate: number) {
  return useQuery(api.tasks.list, { startDate, endDate })
}
