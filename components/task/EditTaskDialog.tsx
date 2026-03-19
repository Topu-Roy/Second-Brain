"use client"

import { useState } from "react"
import { toast } from "sonner"
import { useUpdateTaskMutation, type Priority, type Task, type TaskStatus } from "@/hooks/task/queries"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"

interface EditTaskDialogProps {
  task: Task
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: () => void
}

function getInitialFormData(task: Task) {
  const taskDate = new Date(task.date)
  return {
    name: task.name,
    description: task.description ?? "",
    date: taskDate.toISOString().split("T")[0],
    startTime: task.startTime ? new Date(task.startTime).toTimeString().slice(0, 5) : "",
    endTime: task.endTime ? new Date(task.endTime).toTimeString().slice(0, 5) : "",
    isAllDay: task.isAllDay,
    priority: task.priority,
    tags: task.tags.join(", "),
    status: task.status,
  }
}

export function EditTaskDialog({ task, open, onOpenChange, onSuccess }: EditTaskDialogProps) {
  const [loading, setLoading] = useState(false)
  const updateMutation = useUpdateTaskMutation()
  const [formData, setFormData] = useState(() => getInitialFormData(task))

  const handleOpenChange = (isOpen: boolean) => {
    onOpenChange(isOpen)
    if (isOpen) {
      setFormData(getInitialFormData(task))
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      await updateMutation.mutateAsync({
        taskId: task._id,
        name: formData.name,
        description: formData.description || undefined,
        date: new Date(formData.date).getTime(),
        startTime: formData.startTime ? new Date(`2000-01-01T${formData.startTime}`).getTime() : undefined,
        endTime: formData.endTime ? new Date(`2000-01-01T${formData.endTime}`).getTime() : undefined,
        isAllDay: formData.isAllDay,
        priority: formData.priority,
        tags: formData.tags
          ? formData.tags
              .split(",")
              .map(t => t.trim())
              .filter(Boolean)
          : [],
        status: formData.status,
      })
      toast.success("Task updated successfully")
      onOpenChange(false)
      onSuccess()
    } catch {
      toast.error("Failed to update task")
    }
    setLoading(false)
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-h-[90vh] max-w-lg overflow-y-auto">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Edit Task</DialogTitle>
            <DialogDescription>Update the task details.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="edit-name">Title</Label>
              <Input
                id="edit-name"
                value={formData.name}
                onChange={e => setFormData({ ...formData, name: e.target.value })}
                required
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="edit-description">Description</Label>
              <Textarea
                id="edit-description"
                value={formData.description}
                onChange={e => setFormData({ ...formData, description: e.target.value })}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="edit-date">Date</Label>
              <Input
                id="edit-date"
                type="date"
                value={formData.date}
                onChange={e => setFormData({ ...formData, date: e.target.value })}
                required
              />
            </div>
            <div className="flex items-center gap-4">
              <div className="grid flex-1 gap-2">
                <Label htmlFor="edit-startTime">Start Time</Label>
                <Input
                  id="edit-startTime"
                  type="time"
                  value={formData.startTime}
                  onChange={e => setFormData({ ...formData, startTime: e.target.value })}
                  disabled={formData.isAllDay}
                />
              </div>
              <div className="grid flex-1 gap-2">
                <Label htmlFor="edit-endTime">End Time</Label>
                <Input
                  id="edit-endTime"
                  type="time"
                  value={formData.endTime}
                  onChange={e => setFormData({ ...formData, endTime: e.target.value })}
                  disabled={formData.isAllDay}
                />
              </div>
            </div>
            <div className="flex items-center gap-2">
              <input
                id="edit-isAllDay"
                type="checkbox"
                checked={formData.isAllDay}
                onChange={e => setFormData({ ...formData, isAllDay: e.target.checked })}
                className="h-4 w-4"
              />
              <Label htmlFor="edit-isAllDay" className="font-normal">
                All day event
              </Label>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="edit-priority">Priority</Label>
              <Select
                value={formData.priority}
                onValueChange={val => setFormData({ ...formData, priority: val as Priority })}
              >
                <SelectTrigger id="edit-priority">
                  <SelectValue placeholder="Select priority" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">Low</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="edit-status">Status</Label>
              <Select
                value={formData.status}
                onValueChange={val => setFormData({ ...formData, status: val as TaskStatus })}
              >
                <SelectTrigger id="edit-status">
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="in_progress">In Progress</SelectItem>
                  <SelectItem value="done">Done</SelectItem>
                  <SelectItem value="archived">Archived</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="edit-tags">Tags (comma-separated)</Label>
              <Input
                id="edit-tags"
                value={formData.tags}
                onChange={e => setFormData({ ...formData, tags: e.target.value })}
              />
            </div>
          </div>
          <DialogFooter>
            <Button type="submit" disabled={loading}>
              {loading ? "Saving..." : "Save Changes"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
