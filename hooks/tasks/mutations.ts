"use client"

import { api } from "@/convex/_generated/api"
import { useMutation } from "convex/react"

export function useCreateTask() {
  return useMutation(api.tasks.create)
}

export function useUpdateTask() {
  return useMutation(api.tasks.update)
}

export function useSetStatus() {
  return useMutation(api.tasks.setStatus)
}

export function useDeleteTask() {
  return useMutation(api.tasks.deleteTask)
}
