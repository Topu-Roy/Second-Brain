"use client"

import { useState } from "react"
import { type Doc } from "@/convex/_generated/dataModel"
import { useSortable } from "@dnd-kit/react/sortable"
import { MoreHorizontal } from "lucide-react"
import { toast } from "sonner"
import { useDeleteTaskMutation, useUpdateTaskStatusMutation } from "@/hooks/task/queries"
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

type Task = Doc<"task">
type KanbanStatus = "pending" | "in_progress" | "done" | "archived"

type TaskCardProps = {
  task: Task
  index: number
}

const priorityConfig = {
  low: { label: "Low", variant: "secondary" as const },
  medium: { label: "Medium", variant: "default" as const },
  high: { label: "High", variant: "destructive" as const },
}

export function TaskCard({ task, index }: TaskCardProps) {
  const { ref, isDragging } = useSortable({
    id: task._id,
    index,
    transition: null,
  })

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

  const handleStatusChange = async (status: KanbanStatus) => {
    setUpdatingStatusId(task._id)
    try {
      await updateStatusMutation.mutateAsync({
        taskId: task._id,
        status: status as "pending" | "in_progress" | "done" | "archived",
      })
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
        ref={ref}
        className={`rounded-lg border p-3 transition-all duration-200 ${isDragging ? "border-dashed border-accent bg-accent/20 shadow-none" : "bg-background shadow-sm hover:shadow-md"} cursor-grab active:cursor-grabbing`}
      >
        {isDragging ? (
          <div className="flex h-12 items-center justify-center">
            <div className="h-2 w-24 rounded bg-accent/50" />
          </div>
        ) : (
          <>
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0 flex-1">
                <div className="truncate font-medium">{task.name}</div>
                {task.description ? (
                  <div className="mt-1 line-clamp-2 text-xs text-muted-foreground">{task.description}</div>
                ) : null}
              </div>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-6 w-6 shrink-0"
                    aria-label="Task actions"
                    onClick={e => e.stopPropagation()}
                  >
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
                    <DropdownMenuItem
                      onClick={() => handleStatusChange("in_progress")}
                      disabled={isUpdatingStatus}
                    >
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
          </>
        )}
      </div>

      {editOpen ? (
        <EditTaskDialog task={task} open={editOpen} onOpenChange={setEditOpen} onSuccess={() => void 0} />
      ) : null}
    </>
  )
}
