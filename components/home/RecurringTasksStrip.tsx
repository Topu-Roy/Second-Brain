"use client"

import { memo } from "react"
import { type Id } from "@/convex/_generated/dataModel"
import { Info, Repeat } from "lucide-react"
import { useUpdateTaskMutation } from "@/hooks/task/queries"
import { Badge } from "@/components/ui/badge"
import { Checkbox } from "@/components/ui/checkbox"
import { Skeleton } from "@/components/ui/skeleton"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"

type Priority = "low" | "medium" | "high"
type TaskStatus = "pending" | "in_progress" | "done" | "archived"

interface Task {
  _id: Id<"task">
  name: string
  date: number
  priority: Priority
  status: TaskStatus
  taskType?: "standalone" | "template" | "instance"
  recurringTaskId?: Id<"task">
  recurrence?: {
    frequency: "daily" | "weekly" | "monthly" | "yearly"
    interval?: number
    daysOfWeek?: string[]
  }
}

interface RecurringTasksStripProps {
  tasks: Task[]
  onTaskClick?: (taskId: Id<"task">) => void
  onSuccess?: () => void
  isLoading?: boolean
}

function getFrequencyLabel(recurrence?: Task["recurrence"]): string {
  if (!recurrence) return "Recurring"

  switch (recurrence.frequency) {
    case "daily":
      return recurrence.interval && recurrence.interval > 1 ? `Every ${recurrence.interval} days` : "Daily"
    case "weekly":
      if (recurrence.daysOfWeek && recurrence.daysOfWeek.length > 0) {
        const dayNames = recurrence.daysOfWeek.map(d => d.slice(0, 3).charAt(0).toUpperCase() + d.slice(1, 3))
        return `Every ${dayNames.join("/")}`
      }
      return "Weekly"
    case "monthly":
      return "Monthly"
    case "yearly":
      return "Yearly"
    default:
      return "Recurring"
  }
}

function RecurringTasksSkeleton() {
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <Skeleton className="h-6 w-32" />
        <Skeleton className="h-4 w-4 rounded" />
      </div>
      <div className="space-y-2">
        <div className="flex items-center gap-3 rounded-lg p-2">
          <Skeleton className="h-4 w-4 rounded" />
          <Skeleton className="h-4 w-4 rounded" />
          <Skeleton className="h-4 flex-1" />
          <Skeleton className="h-5 w-16" />
        </div>
        <div className="flex items-center gap-3 rounded-lg p-2">
          <Skeleton className="h-4 w-4 rounded" />
          <Skeleton className="h-4 w-4 rounded" />
          <Skeleton className="h-4 flex-1" />
          <Skeleton className="h-5 w-20" />
        </div>
      </div>
    </div>
  )
}

export const RecurringTasksStrip = memo(function RecurringTasksStrip({
  tasks,
  onTaskClick,
  onSuccess,
  isLoading,
}: RecurringTasksStripProps) {
  const updateTask = useUpdateTaskMutation()

  if (isLoading) {
    return <RecurringTasksSkeleton />
  }

  const recurringTasks = tasks.filter(
    t => t.taskType === "instance" && t.recurringTaskId && t.status !== "done" && t.status !== "archived"
  )

  const handleToggleComplete = async (task: Task) => {
    const newStatus: TaskStatus = task.status === "done" ? "pending" : "done"
    await updateTask.mutateAsync({ taskId: task._id, status: newStatus })
    onSuccess?.()
  }

  if (recurringTasks.length === 0) {
    return null
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <h2 className="text-lg font-semibold">Recurring Today</h2>
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger>
              <Info className="h-4 w-4 text-muted-foreground" />
            </TooltipTrigger>
            <TooltipContent>
              <p>Completing a recurring task marks only today&apos;s instance as done.</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      </div>

      <div className="space-y-2">
        {recurringTasks.map(task => (
          <div
            key={task._id}
            className="flex cursor-pointer items-center gap-3 rounded-lg p-2 transition-colors hover:bg-muted/50"
            onClick={() => onTaskClick?.(task._id)}
          >
            <div
              onClick={e => {
                e.stopPropagation()
                handleToggleComplete(task)
              }}
            >
              <Checkbox checked={task.status === "done"} />
            </div>
            <div className="flex flex-1 items-center gap-2">
              <Repeat className="h-4 w-4 text-muted-foreground" />
              <span className={task.status === "done" ? "text-muted-foreground line-through" : ""}>
                {task.name}
              </span>
            </div>
            <Badge variant="outline" className="text-xs">
              {getFrequencyLabel(task.recurrence)}
            </Badge>
          </div>
        ))}
      </div>
    </div>
  )
})
