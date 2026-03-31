"use client"

import { useMemo } from "react"
import { AlertCircle } from "lucide-react"
import { Skeleton } from "@/components/ui/skeleton"

interface TodayOverviewProps {
  totalTasks: number
  completedTasks: number
  overdueCount: number
  highPriorityPending: number
  isLoading?: boolean
}

export function TodayOverview({
  totalTasks,
  completedTasks,
  overdueCount,
  highPriorityPending,
  isLoading,
}: TodayOverviewProps) {
  const progress = useMemo(() => {
    if (totalTasks === 0) return 0
    return (completedTasks / totalTasks) * 100
  }, [totalTasks, completedTasks])

  if (isLoading) {
    return (
      <div className="flex items-center gap-4 rounded-lg border p-4">
        <Skeleton className="h-16 w-16 rounded-full" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-5 w-32" />
          <Skeleton className="h-4 w-24" />
        </div>
      </div>
    )
  }

  if (totalTasks === 0) {
    return (
      <div className="rounded-lg border p-4 text-center">
        <p className="text-muted-foreground">Nothing planned, enjoy your day or add something</p>
      </div>
    )
  }

  return (
    <div className="flex items-center gap-4 rounded-lg border p-4">
      <div className="relative h-16 w-16 shrink-0">
        <svg className="h-full w-full -rotate-90" viewBox="0 0 100 100">
          <circle
            cx="50"
            cy="50"
            r="40"
            fill="none"
            stroke="currentColor"
            strokeWidth="8"
            className="text-muted"
          />
          <circle
            cx="50"
            cy="50"
            r="40"
            fill="none"
            stroke="currentColor"
            strokeWidth="8"
            strokeDasharray={`${progress * 2.51} 251`}
            strokeLinecap="round"
            className="text-primary transition-all duration-500"
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-sm font-medium">{Math.round(progress)}%</span>
        </div>
      </div>

      <div className="flex-1">
        <p className="text-lg font-medium">
          {completedTasks} of {totalTasks} tasks done
        </p>
        {highPriorityPending > 0 && (
          <p className="flex items-center gap-1 text-sm text-orange-500">
            <AlertCircle className="h-3 w-3" />
            {highPriorityPending} high priority task needs attention
          </p>
        )}
      </div>

      {overdueCount > 0 && (
        <div className="rounded-full bg-destructive/10 px-3 py-1 text-sm font-medium text-destructive">
          {overdueCount} overdue
        </div>
      )}
    </div>
  )
}
