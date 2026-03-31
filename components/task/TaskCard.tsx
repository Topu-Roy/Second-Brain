"use client"

import { useState } from "react"
import { useSortable } from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"
import { GripVertical, MoreHorizontal } from "lucide-react"
import { toast } from "sonner"
import {
  useDeleteTaskMutation,
  useUpdateTaskStatusMutation,
  type Task,
  type TaskStatus,
} from "@/hooks/task/queries"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { EditTaskDialog } from "./EditTaskDialog"

type TaskCardProps = {
  task: Task
  isDragging?: boolean
}

const priorityConfig = {
  low: { label: "Low", variant: "secondary" as const },
  medium: { label: "Medium", variant: "default" as const },
  high: { label: "High", variant: "destructive" as const },
}

export function TaskCard({ task, isDragging = false }: TaskCardProps) {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({
    id: task._id,
  })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  }

  const [editOpen, setEditOpen] = useState(false)
  const [deletingTaskId, setDeletingTaskId] = useState<string | null>(null)
  const [updatingStatusId, setUpdatingStatusId] = useState<string | null>(null)

  const deleteMutation = useDeleteTaskMutation()
  const updateStatusMutation = useUpdateTaskStatusMutation()

  const isDeleting = deletingTaskId === task._id
  const isUpdatingStatus = updatingStatusId === task._id

  const handleDelete = async () => {
    setDeletingTaskId(task._id)
    try {
      await deleteMutation.mutateAsync({ taskId: task._id })
      toast.success("Task deleted")
    } catch {
      toast.error("Failed to delete task")
    } finally {
      setDeletingTaskId(null)
    }
  }

  const handleStatusChange = async (status: TaskStatus) => {
    setUpdatingStatusId(task._id)
    try {
      await updateStatusMutation.mutateAsync({ taskId: task._id, status })
      toast.success("Task status updated")
    } catch {
      toast.error("Failed to update task status")
    } finally {
      setUpdatingStatusId(null)
    }
  }

  const priority = priorityConfig[task.priority]

  return (
    <>
      <div
        ref={setNodeRef}
        style={style}
        className={`rounded-lg border bg-background p-3 shadow-sm transition-shadow hover:shadow-md ${isDragging ? "opacity-50" : ""}`}
      >
        <div className="flex items-start justify-between gap-2">
          <div className="flex min-w-0 flex-1 items-start gap-1">
            <button
              type="button"
              className="mt-0.5 cursor-grab text-muted-foreground hover:text-foreground"
              aria-label={`Drag to reorder ${task.name}`}
              {...attributes}
              {...listeners}
            >
              <GripVertical className="h-4 w-4" />
            </button>
            <div className="min-w-0 flex-1">
              <div className="truncate font-medium">{task.name}</div>
              {task.description ? (
                <div className="mt-1 line-clamp-2 text-xs text-muted-foreground">{task.description}</div>
              ) : null}
            </div>
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-6 w-6 shrink-0" aria-label="Task actions">
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => setEditOpen(true)}>Edit</DropdownMenuItem>
              <DropdownMenuSeparator />
              {task.status !== "pending" ? (
                <DropdownMenuItem onClick={() => handleStatusChange("pending")} disabled={isUpdatingStatus}>
                  Move to To Do
                </DropdownMenuItem>
              ) : null}
              {task.status !== "in_progress" ? (
                <DropdownMenuItem onClick={() => handleStatusChange("in_progress")} disabled={isUpdatingStatus}>
                  Move to In Progress
                </DropdownMenuItem>
              ) : null}
              {task.status !== "done" ? (
                <DropdownMenuItem onClick={() => handleStatusChange("done")} disabled={isUpdatingStatus}>
                  Move to Done
                </DropdownMenuItem>
              ) : null}
              {task.status !== "archived" ? (
                <DropdownMenuItem onClick={() => handleStatusChange("archived")} disabled={isUpdatingStatus}>
                  Move to Archived
                </DropdownMenuItem>
              ) : null}
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={handleDelete} className="text-destructive" disabled={isDeleting}>
                {isDeleting ? "Deleting..." : "Delete"}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
        <div className="mt-2 flex items-center gap-2">
          <Badge variant={priority.variant} className="text-xs">
            {priority.label}
          </Badge>
        </div>
      </div>

      {editOpen ? (
        <EditTaskDialog task={task} open={editOpen} onOpenChange={setEditOpen} onSuccess={() => void 0} />
      ) : null}
    </>
  )
}
