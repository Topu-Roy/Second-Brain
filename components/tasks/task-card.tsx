"use client"

import dayjs from "dayjs"
import { Clock } from "lucide-react"
import { cn } from "@/lib/utils"
import type { Task } from "@/hooks/tasks"
import { Card } from "@/components/ui/card"
import { PriorityBadge } from "./priority-badge"
import { StatusBadge } from "./status-badge"

interface TaskCardProps {
  task: Task
  onClick?: () => void
  className?: string
}

function minutesToTime(minutes: number): string {
  const hours = Math.floor(minutes / 60)
  const mins = minutes % 60
  return `${hours.toString().padStart(2, "0")}:${mins.toString().padStart(2, "0")}`
}

export function TaskCard({ task, onClick, className }: TaskCardProps) {
  return (
    <Card
      onClick={onClick}
      className={cn(
        "cursor-pointer p-3 transition-colors hover:bg-muted/50",
        task.status === "done" && "opacity-60",
        className
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <h4 className="leading-tight font-medium">{task.name}</h4>
          {task.description && (
            <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{task.description}</p>
          )}
        </div>
        <PriorityBadge priority={task.priority} />
      </div>

      <div className="mt-2 flex items-center gap-2">
        <StatusBadge status={task.status} />
        {!task.isAllDay && task.startTime !== undefined && (
          <span className="flex items-center gap-1 text-xs text-muted-foreground">
            <Clock className="size-3" />
            {minutesToTime(task.startTime)}
            {task.endTime !== undefined && ` - ${minutesToTime(task.endTime)}`}
          </span>
        )}
        <span className="text-xs text-muted-foreground">{dayjs(task.date).format("MMM D")}</span>
      </div>

      {task.tags.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1">
          {task.tags.map((tag, index) => (
            <span key={index} className="rounded-4xl bg-muted px-1.5 py-0.5 text-xs text-muted-foreground">
              {tag}
            </span>
          ))}
        </div>
      )}
    </Card>
  )
}
