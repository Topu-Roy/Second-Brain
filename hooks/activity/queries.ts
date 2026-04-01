"use client"

import { useMutation, useQuery } from "@tanstack/react-query"
import { api } from "@/convex/_generated/api"
import { type Doc } from "@/convex/_generated/dataModel"
import { convexQuery, useConvexMutation } from "@convex-dev/react-query"

type Activity = Doc<"activity">

export function useActivityQuery(
  userId: string,
  paginationOpts: { numItems: number; cursor: string | null },
  type?: string,
  entityType?: string,
  priority?: string,
  startDate?: number,
  endDate?: number
) {
  return useQuery({
    ...convexQuery(api.activity.getActivity, {
      userId,
      paginationOpts,
      type,
      entityType,
      priority,
      startDate,
      endDate,
    }),
    enabled: !!userId,
  })
}

export function useActivityStatsQuery(userId: string, days?: number) {
  return useQuery({
    ...convexQuery(api.activity.getActivityStats, {
      userId,
      days,
    }),
    enabled: !!userId,
  })
}

export function useCreateActivityMutation() {
  return useMutation({
    mutationFn: useConvexMutation(api.activity.createActivity),
  })
}

export type { Activity }
