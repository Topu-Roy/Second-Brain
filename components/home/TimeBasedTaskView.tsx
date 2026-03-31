"use client"

import { useState } from "react"
import { type Id } from "@/convex/_generated/dataModel"
import { Check, Clock, Repeat } from "lucide-react"
import { useUpdateTaskMutation } from "@/hooks/task/queries"
import { Badge } from "@/components/ui/badge"
import { Checkbox } from "@/components/ui/checkbox"
import { Skeleton } from "@/components/ui/skeleton"

type TaskStatus = "pending" | "in_progress" | "done" | "archived"
type Priority = "low" | "medium" | "high"

type TaskTime = { isAllDay?: boolean; startTime?: number; endTime?: number }

interface Task {
  _id: Id<"task">
  name: string
  description?: string
  date: number
  taskTime: TaskTime
  priority: Priority
  status: TaskStatus
  order?: number
  updatedAt: number
  userId: string
  goalId?: Id<"goal">
  spaceId?: Id<"space">
  parentId?: Id<"task">
  taskType?: "standalone" | "template" | "instance"
  recurringTaskId?: Id<"task">
  recurrence?: Record<string, unknown>
}

interface TimeBasedTaskViewProps {
  tasks: Task[]
  onTaskClick?: (taskId: Id<"task">) => void
  onSuccess?: () => void
  isLoading?: boolean
}

const priorityColors: Record<Priority, string> = {
  low: "bg-blue-500",
  medium: "bg-yellow-500",
  high: "bg-red-500",
}

function formatTime(timestamp: number): string {
  const date = new Date(timestamp)
  return date.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", hour12: true })
}

function isPastDue(task: Task): boolean {
  if (task.status === "done" || task.status === "archived") return false
  if (!("endTime" in task.taskTime) || !task.taskTime.endTime) return false

  const now = new Date()
  const endTime = new Date(task.taskTime.endTime)
  return endTime < now
}

function TaskViewSkeleton() {
  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Skeleton className="h-4 w-16" />
        <div className="space-y-1">
          <div className="flex items-center gap-3 rounded-lg p-2">
            <Skeleton className="h-4 w-4 rounded" />
            <Skeleton className="h-4 flex-1" />
          </div>
          <div className="flex items-center gap-3 rounded-lg p-2">
            <Skeleton className="h-4 w-4 rounded" />
            <Skeleton className="h-4 flex-1" />
          </div>
        </div>
      </div>
      <div className="space-y-2">
        <Skeleton className="h-4 w-20" />
        <div className="space-y-1">
          <div className="flex items-center gap-3 rounded-lg p-2">
            <Skeleton className="h-4 w-4 rounded" />
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-4 flex-1" />
          </div>
        </div>
      </div>
    </div>
  )
}

export function TimeBasedTaskView({ tasks, onTaskClick, onSuccess, isLoading }: TimeBasedTaskViewProps) {
  const [expandedTaskId, setExpandedTaskId] = useState<Id<"task"> | null>(null)
  const updateTask = useUpdateTaskMutation()

  if (isLoading) {
    return <TaskViewSkeleton />
  }

  const { allDayTasks, scheduledTasks, now } = useMemo(() => {
    const now = new Date().getTime()
    const allDay: Task[] = []
    const scheduled: Task[] = []

    tasks
      .filter(t => t.status !== "done" && t.status !== "archived")
      .forEach(task => {
        if ("isAllDay" in task.taskTime && task.taskTime.isAllDay) {
          allDay.push(task)
        } else {
          scheduled.push(task)
        }
      })

    scheduled.sort((a, b) => {
      const aTime = "startTime" in a.taskTime ? a.taskTime.startTime || 0 : 0
      const bTime = "startTime" in b.taskTime ? b.taskTime.startTime || 0 : 0
      return aTime - bTime
    })

    return { allDayTasks: allDay, scheduledTasks: scheduled, now }
  }, [tasks])

  const completedTasks = useMemo(() => tasks.filter(t => t.status === "done" || t.status === "archived"), [tasks])

  const handleToggleComplete = async (task: Task) => {
    const newStatus: TaskStatus = task.status === "done" ? "pending" : "done"
    await updateTask.mutateAsync({ taskId: task._id, status: newStatus })
    onSuccess?.()
  }

  const toggleExpand = (taskId: Id<"task">) => {
    setExpandedTaskId(prev => (prev === taskId ? null : taskId))
  }

  if (tasks.length === 0 && !isLoading) {
    return (
      <div className="rounded-lg border border-dashed p-8 text-center">
        <p className="text-muted-foreground">No tasks scheduled for this date</p>
      </div>
    )
  }

  if (tasks.length === 0) {
    return null
  }

  return (
    <div className="space-y-4">
      {allDayTasks.length > 0 && (
        <div className="space-y-2">
          <h3 className="text-sm font-medium text-muted-foreground">All Day</h3>
          <div className="space-y-1">
            {allDayTasks.map(task => (
              <TaskItem
                key={task._id}
                task={task}
                isExpanded={expandedTaskId === task._id}
                onToggleComplete={handleToggleComplete}
                onToggleExpand={toggleExpand}
                onTaskClick={onTaskClick}
              />
            ))}
          </div>
        </div>
      )}

      {scheduledTasks.length > 0 && (
        <div className="space-y-2">
          <h3 className="text-sm font-medium text-muted-foreground">Scheduled</h3>
          <div className="relative space-y-1">
            {scheduledTasks.length > 0 && <div className="absolute top-0 left-0 h-full w-px bg-border" />}
            {scheduledTasks.map(task => {
              const taskStartTime = "startTime" in task.taskTime ? task.taskTime.startTime : null
              const isPast = taskStartTime ? taskStartTime < now : false

              return (
                <div key={task._id} className="relative flex gap-3">
                  <div className="flex w-16 flex-col items-end pt-1">
                    <span className={`text-xs ${isPast ? "text-muted-foreground" : "text-foreground"}`}>
                      {taskStartTime ? formatTime(taskStartTime) : ""}
                    </span>
                  </div>
                  <div className="absolute top-6 left-16 h-px w-8 bg-border" />
                  <div className="flex-1 pb-2">
                    <TaskItem
                      task={task}
                      isExpanded={expandedTaskId === task._id}
                      onToggleComplete={handleToggleComplete}
                      onToggleExpand={toggleExpand}
                      onTaskClick={onTaskClick}
                      isLate={isPastDue(task)}
                    />
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {completedTasks.length > 0 && (
        <div className="space-y-2 pt-2">
          <h3 className="text-sm font-medium text-muted-foreground">Completed</h3>
          <div className="space-y-1">
            {completedTasks.slice(0, 3).map(task => (
              <TaskItem
                key={task._id}
                task={task}
                isExpanded={false}
                onToggleComplete={handleToggleComplete}
                onToggleExpand={() => {}}
                onTaskClick={onTaskClick}
                isCompleted
              />
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

interface TaskItemProps {
  task: Task
  isExpanded: boolean
  onToggleComplete: (task: Task) => void
  onToggleExpand: (taskId: Id<"task">) => void
  onTaskClick?: (taskId: Id<"task">) => void
  isLate?: boolean
  isCompleted?: boolean
}

const TaskItem = memo(function TaskItem({
  task,
  isExpanded,
  onToggleComplete,
  onToggleExpand,
  onTaskClick,
  isLate = false,
  isCompleted = false,
}: TaskItemProps) {
  const handleCheckboxClick = (e: React.MouseEvent) => {
    e.stopPropagation()
    onToggleComplete(task)
  }

  const handleClick = () => {
    if (onTaskClick) {
      onTaskClick(task._id)
    } else {
      onToggleExpand(task._id)
    }
  }

  return (
    <div
      className={`group flex cursor-pointer items-start gap-3 rounded-lg p-2 transition-colors hover:bg-muted/50 ${
        isLate ? "opacity-70" : ""
      } ${isCompleted ? "opacity-60" : ""}`}
      onClick={handleClick}
    >
      <div onClick={handleCheckboxClick}>
        <Checkbox checked={isCompleted || task.status === "done"} />
      </div>
      <div className="flex-1 space-y-1">
        <div className="flex items-center gap-2">
          <span
            className={`text-sm ${
              isCompleted || task.status === "done" ? "text-muted-foreground line-through" : ""
            }`}
          >
            {task.name}
          </span>
          {task.taskType === "instance" && <Repeat className="h-3 w-3 text-muted-foreground" />}
          {isLate && (
            <Badge variant="destructive" className="h-5 text-xs">
              Late
            </Badge>
          )}
        </div>
        {isExpanded && task.description && <p className="text-xs text-muted-foreground">{task.description}</p>}
        {isExpanded && (
          <div className="flex items-center gap-2 pt-1">
            <span className={`h-2 w-2 rounded-full ${priorityColors[task.priority]}`} />
            <span className="text-xs text-muted-foreground capitalize">{task.priority}</span>
          </div>
        )}
      </div>
    </div>
  )
})
