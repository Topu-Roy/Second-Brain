"use client"

import type { CreateTaskInput, Task } from "@/hooks/tasks"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { TaskForm } from "./task-form"

interface TaskDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  initialTask?: Task
  initialDate?: number
  initialStartTime?: number
  onSubmit: (data: CreateTaskInput) => void
  onDelete?: () => void
  isLoading?: boolean
}

export function TaskDialog({
  open,
  onOpenChange,
  initialTask,
  initialDate,
  initialStartTime,
  onSubmit,
  onDelete,
  isLoading,
}: TaskDialogProps) {
  const isEditing = !!initialTask

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{isEditing ? "Edit Task" : "Create Task"}</DialogTitle>
          <DialogDescription>
            {isEditing ? "Make changes to your task below." : "Add a new task to your calendar."}
          </DialogDescription>
        </DialogHeader>
        <TaskForm
          initialTask={initialTask}
          initialDate={initialDate}
          initialStartTime={initialStartTime}
          onSubmit={onSubmit}
          onDelete={isEditing ? onDelete : undefined}
          onCancel={() => onOpenChange(false)}
          isLoading={isLoading}
          className="pt-2"
        />
      </DialogContent>
    </Dialog>
  )
}
