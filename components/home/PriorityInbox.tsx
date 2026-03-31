"use client"

import { useState } from "react"
import { type Id } from "@/convex/_generated/dataModel"
import { Calendar, Check, Folder, Inbox, Trash2 } from "lucide-react"
import { useUnscheduledTasksQuery } from "@/hooks/space/queries"
import { useDeleteTaskMutation, useUpdateTaskMutation } from "@/hooks/task/queries"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Skeleton } from "@/components/ui/skeleton"

type Priority = "low" | "medium" | "high"
type TaskStatus = "pending" | "in_progress" | "done" | "archived"

interface Task {
  _id: Id<"task">
  name: string
  description?: string
  date: number
  priority: Priority
  status: TaskStatus
  spaceId?: Id<"space">
  goalId?: Id<"goal">
}

type PriorityInboxProps = {
  userId: string
  spaceId?: Id<"space">
  _onTaskClick?: (taskId: Id<"task">) => void
  onSchedule?: (taskId: Id<"task">) => void
  onAssignSpace?: (taskId: Id<"task">) => void
  onSuccess?: () => void
}

const priorityColors: Record<Priority, string> = {
  low: "bg-blue-500",
  medium: "bg-yellow-500",
  high: "bg-red-500",
}

function InboxSkeleton() {
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <Skeleton className="h-6 w-28" />
        <Skeleton className="h-5 w-24" />
      </div>
      <div className="space-y-2">
        <div className="rounded-lg border p-3">
          <div className="flex items-start gap-3">
            <Skeleton className="mt-1 h-4 w-4 rounded" />
            <div className="flex-1 space-y-2">
              <div className="flex items-center gap-2">
                <Skeleton className="h-4 w-40" />
                <Skeleton className="h-2 w-2 rounded-full" />
              </div>
              <Skeleton className="h-3 w-3/4" />
            </div>
          </div>
        </div>
        <div className="rounded-lg border p-3">
          <div className="flex items-start gap-3">
            <Skeleton className="mt-1 h-4 w-4 rounded" />
            <div className="flex-1 space-y-2">
              <div className="flex items-center gap-2">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-2 w-2 rounded-full" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export function PriorityInbox({
  userId,
  spaceId,
  _onTaskClick,
  onSchedule,
  onAssignSpace,
  onSuccess,
}: PriorityInboxProps) {
  const [expandedTaskId, setExpandedTaskId] = useState<Id<"task"> | null>(null)
  const updateTask = useUpdateTaskMutation()
  const deleteTask = useDeleteTaskMutation()
  const { data: unscheduledTasksData, isPending: isLoading } = useUnscheduledTasksQuery(userId)

  const unscheduledTasks = (unscheduledTasksData ?? []) as Task[]
  const filteredTasks = spaceId ? unscheduledTasks.filter(t => t.spaceId === spaceId) : unscheduledTasks

  if (isLoading) {
    return <InboxSkeleton />
  }

  function handleToggleComplete(task: Task) {
    const newStatus: TaskStatus = task.status === "done" ? "pending" : "done"
    void updateTask.mutateAsync({ taskId: task._id, status: newStatus }).then(() => {
      onSuccess?.()
    })
  }

  function handleDelete(taskId: Id<"task">) {
    void deleteTask.mutateAsync({ taskId }).then(() => {
      onSuccess?.()
    })
  }

  function toggleExpand(taskId: Id<"task">) {
    setExpandedTaskId(prev => (prev === taskId ? null : taskId))
  }

  const tasksToShow = filteredTasks.filter(
    t => !t.spaceId && !t.goalId && t.status !== "done" && t.status !== "archived"
  )

  if (tasksToShow.length === 0) {
    return (
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <h2 className="text-lg font-semibold">Needs attention</h2>
          <Badge variant="secondary" className="bg-green-100 text-green-700">
            <Check className="mr-1 h-3 w-3" /> All organized
          </Badge>
        </div>
        <div className="rounded-lg border border-dashed p-8 text-center">
          <Inbox className="mx-auto h-8 w-8 text-muted-foreground" />
          <p className="mt-2 text-sm text-muted-foreground">Everything is organized ✓</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <h2 className="text-lg font-semibold">Needs attention</h2>
        {tasksToShow.length > 0 ? <Badge variant="secondary">{tasksToShow.length} unscheduled</Badge> : null}
      </div>

      <div className="space-y-2">
        {tasksToShow.map(task => (
          <div key={task._id} className="group relative rounded-lg border p-3 transition-colors hover:bg-muted/50">
            <div className="flex cursor-pointer items-start gap-3" onClick={() => toggleExpand(task._id)}>
              <div
                onClick={e => {
                  e.stopPropagation()
                  handleToggleComplete(task)
                }}
              >
                <Checkbox checked={task.status === "done"} />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span
                    className={`truncate ${task.status === "done" ? "text-muted-foreground line-through" : ""}`}
                  >
                    {task.name}
                  </span>
                  <span className={`h-2 w-2 shrink-0 rounded-full ${priorityColors[task.priority]}`} />
                </div>
                {expandedTaskId === task._id && task.description ? (
                  <p className="mt-1 text-sm text-muted-foreground">{task.description}</p>
                ) : null}
              </div>
            </div>

            {expandedTaskId === task._id ? (
              <div className="mt-3 flex gap-2 pl-8">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={e => {
                    e.stopPropagation()
                    onSchedule?.(task._id)
                  }}
                >
                  <Calendar className="mr-1 h-3 w-3" /> Schedule
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={e => {
                    e.stopPropagation()
                    onAssignSpace?.(task._id)
                  }}
                >
                  <Folder className="mr-1 h-3 w-3" /> Assign space
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="text-destructive hover:text-destructive"
                  onClick={e => {
                    e.stopPropagation()
                    handleDelete(task._id)
                  }}
                >
                  <Trash2 className="mr-1 h-3 w-3" /> Delete
                </Button>
              </div>
            ) : null}
          </div>
        ))}
      </div>
    </div>
  )
}
