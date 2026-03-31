"use client"

import { useState } from "react"
import { type Id } from "@/convex/_generated/dataModel"
import { ChevronRight, Target } from "lucide-react"
import { useGoalsWithProgressQuery } from "@/hooks/goal/queries"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Skeleton } from "@/components/ui/skeleton"

type Priority = "low" | "medium" | "high"

interface Goal {
  _id: Id<"goal">
  userId: string
  name: string
  description?: string
  priority: Priority
  status: "pending" | "in_progress" | "done" | "archived"
  startDate?: number
  endDate?: number
  spaceId?: Id<"space">
  updatedAt: number
  totalTasks?: number
  completedTasks?: number
  progress?: number
}

type GoalsProgressSectionProps = {
  userId: string
  spaceId?: Id<"space">
  onGoalClick?: (goalId: Id<"goal">) => void
  onAddTask?: (goalId: Id<"goal">) => void
}

const priorityColors: Record<Priority, string> = {
  low: "bg-blue-500",
  medium: "bg-yellow-500",
  high: "bg-red-500",
}

function getDaysRemaining(endDate?: number): number | null {
  if (!endDate) return null
  const now = new Date().getTime()
  const diff = endDate - now
  return Math.ceil(diff / (1000 * 60 * 60 * 24))
}

function getDaysRemainingColor(days: number | null): string {
  if (days === null) return "text-muted-foreground"
  if (days <= 3) return "text-red-500"
  if (days <= 7) return "text-orange-500"
  return "text-muted-foreground"
}

function GoalsSkeleton() {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <Skeleton className="h-6 w-16" />
        <Skeleton className="h-4 w-20" />
      </div>
      <div className="space-y-3">
        <Card className="space-y-3 p-4">
          <div className="flex items-center gap-2">
            <Skeleton className="h-4 w-4 rounded" />
            <Skeleton className="h-4 w-32" />
          </div>
          <Skeleton className="h-2 w-full" />
          <Skeleton className="h-3 w-24" />
        </Card>
        <Card className="space-y-3 p-4">
          <div className="flex items-center gap-2">
            <Skeleton className="h-4 w-4 rounded" />
            <Skeleton className="h-4 w-28" />
          </div>
          <Skeleton className="h-2 w-full" />
          <Skeleton className="h-3 w-20" />
        </Card>
      </div>
    </div>
  )
}

export function GoalsProgressSection({ userId, spaceId, onGoalClick, onAddTask }: GoalsProgressSectionProps) {
  const [expandedGoalId, setExpandedGoalId] = useState<Id<"goal"> | null>(null)
  const { data: goalsData, isPending: isLoading } = useGoalsWithProgressQuery(userId)

  const goals = (goalsData ?? []) as Goal[]
  const filteredGoals = spaceId ? goals.filter(g => g.spaceId === spaceId) : goals

  if (isLoading) {
    return <GoalsSkeleton />
  }

  const activeGoals = filteredGoals.filter(g => g.status !== "done" && g.status !== "archived").slice(0, 3)

  function toggleExpand(goalId: Id<"goal">) {
    setExpandedGoalId(prev => (prev === goalId ? null : goalId))
  }

  if (activeGoals.length === 0) {
    return null
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Goals</h2>
        <Button variant="ghost" size="sm" className="text-muted-foreground">
          View all <ChevronRight className="ml-1 h-4 w-4" />
        </Button>
      </div>

      <div className="space-y-3">
        {activeGoals.map(goal => {
          const daysRemaining = getDaysRemaining(goal.endDate)
          const progressPercent = goal.progress ?? 0

          return (
            <Card
              key={goal._id}
              className="cursor-pointer p-4 transition-colors hover:bg-muted/50"
              onClick={() => {
                if (onGoalClick) {
                  onGoalClick(goal._id)
                } else {
                  toggleExpand(goal._id)
                }
              }}
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2">
                  <Target className="h-4 w-4 text-muted-foreground" />
                  <span className="font-medium">{goal.name}</span>
                  <span className={`h-2 w-2 rounded-full ${priorityColors[goal.priority]}`} />
                </div>
                {daysRemaining !== null ? (
                  <span className={`text-sm ${getDaysRemainingColor(daysRemaining)}`}>
                    {daysRemaining} days left
                  </span>
                ) : null}
              </div>

              <div className="mt-3 space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">
                    {goal.completedTasks ?? 0} / {goal.totalTasks ?? 0} tasks
                  </span>
                  <span className="text-muted-foreground">{progressPercent}%</span>
                </div>
                <Progress value={progressPercent} className="h-2" />
              </div>

              {(goal.totalTasks ?? 0) === 0 ? (
                <p
                  className="mt-2 text-sm text-muted-foreground"
                  onClick={e => {
                    e.stopPropagation()
                    onAddTask?.(goal._id)
                  }}
                >
                  No tasks yet — <span className="cursor-pointer text-primary hover:underline">add one</span>
                </p>
              ) : null}

              {expandedGoalId === goal._id && goal.description ? (
                <p className="mt-3 text-sm text-muted-foreground">{goal.description}</p>
              ) : null}
            </Card>
          )
        })}
      </div>
    </div>
  )
}
