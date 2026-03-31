"use client"

import { type Id } from "@/convex/_generated/dataModel"
import { AlertCircle } from "lucide-react"
import { useOverdueTasksQuery, useTodayTasksQuery } from "@/hooks/space/queries"
import { Skeleton } from "@/components/ui/skeleton"

type TodayOverviewProps = {
  userId: string
  spaceId: Id<"space"> | undefined
}

export function TodayOverview({ userId, spaceId }: TodayOverviewProps) {
  const { data: todayTasksData, isPending: todayLoading } = useTodayTasksQuery(userId, spaceId)
  const { data: overdueTasksData, isPending: overdueLoading } = useOverdueTasksQuery(userId)

  const todayTasks = todayTasksData ?? []
  const overdueTasks = overdueTasksData ?? []

  const total = todayTasks.length
  const completed = todayTasks.filter(t => t.status === "done").length
  const overdue = overdueTasks.length
  const highPriority = todayTasks.filter(t => t.priority === "high" && t.status !== "done").length
  const progress = total === 0 ? 0 : (completed / total) * 100

  const isLoading = todayLoading || overdueLoading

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

  if (total === 0) {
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
          {completed} of {total} tasks done
        </p>
        {highPriority > 0 ? (
          <p className="flex items-center gap-1 text-sm text-orange-500">
            <AlertCircle className="h-3 w-3" />
            {highPriority} high priority task needs attention
          </p>
        ) : null}
      </div>

      {overdue > 0 ? (
        <div className="rounded-full bg-destructive/10 px-3 py-1 text-sm font-medium text-destructive">
          {overdue} overdue
        </div>
      ) : null}
    </div>
  )
}
