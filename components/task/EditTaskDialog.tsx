"use client"

import { useState } from "react"
import { Repeat, Trash2 } from "lucide-react"
import { toast } from "sonner"
import {
  useDeleteRecurringTaskMutation,
  useUpdateRecurringTaskMutation,
  useUpdateTaskMutation,
  type Priority,
  type Task,
} from "@/hooks/task/queries"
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
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

type KanbanStatus = "pending" | "in_progress" | "done" | "archived"

type EditTaskDialogProps = {
  task: Task
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: () => void
}

type Frequency = "daily" | "weekly" | "monthly" | "yearly"
type DayOfWeek = "sunday" | "monday" | "tuesday" | "wednesday" | "thursday" | "friday" | "saturday"

const DAYS_OF_WEEK = [
  { id: "sunday", label: "S" },
  { id: "monday", label: "M" },
  { id: "tuesday", label: "T" },
  { id: "wednesday", label: "W" },
  { id: "thursday", label: "T" },
  { id: "friday", label: "F" },
  { id: "saturday", label: "S" },
]

function getInitialFormData(task: Task) {
  const taskDate = new Date(task.date)
  const tt = task.taskTime as { isAllDay?: boolean; startTime?: number; endTime?: number }
  const isAllDay = tt.isAllDay ?? false
  const startTime = tt.startTime ? new Date(tt.startTime).toTimeString().slice(0, 5) : ""
  const endTime = tt.endTime ? new Date(tt.endTime).toTimeString().slice(0, 5) : ""
  return {
    name: task.name,
    description: task.description ?? "",
    date: taskDate.toISOString().split("T")[0],
    startTime,
    endTime,
    isAllDay,
    priority: task.priority,
    status: task.status,
  }
}

function getInitialRecurrence(task: Task) {
  const rec = task.recurrence as
    | { frequency?: string; interval?: number; daysOfWeek?: string[]; endDate?: number; maxOccurrences?: number }
    | undefined
  return {
    frequency: (rec?.frequency as Frequency) ?? "weekly",
    interval: rec?.interval ?? 1,
    daysOfWeek: (rec?.daysOfWeek as DayOfWeek[]) ?? ["monday", "wednesday", "friday"],
    endDate: rec?.endDate ? new Date(rec.endDate).toISOString().split("T")[0] : "",
    maxOccurrences: rec?.maxOccurrences?.toString() ?? "",
  }
}

function getRecurrenceSummary(recurrence: { frequency: string; daysOfWeek?: string[] }): string {
  switch (recurrence.frequency) {
    case "daily":
      return "Repeats daily"
    case "weekly":
      if (recurrence.daysOfWeek && recurrence.daysOfWeek.length > 0) {
        return `Weekly on ${recurrence.daysOfWeek.map(d => d.charAt(0).toUpperCase() + d.slice(1, 3)).join(", ")}`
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

export function EditTaskDialog({ task, open, onOpenChange, onSuccess }: EditTaskDialogProps) {
  const [loading, setLoading] = useState(false)
  const [showAdvanced, setShowAdvanced] = useState(false)

  const updateMutation = useUpdateTaskMutation()
  const updateRecurringMutation = useUpdateRecurringTaskMutation()
  const deleteRecurringMutation = useDeleteRecurringTaskMutation()

  const [formData, setFormData] = useState(() => getInitialFormData(task))
  const [editMode, setEditMode] = useState<"just_this" | "this_and_future" | "all">("just_this")
  const [recurrence, setRecurrence] = useState(() => getInitialRecurrence(task))

  const isInstance = task.taskType === "instance"
  const isTemplate = task.taskType === "template"
  const isRecurring = isInstance || isTemplate

  const handleOpenChange = (isOpen: boolean) => {
    if (isOpen) {
      setFormData(getInitialFormData(task))
      setEditMode("just_this")
      setShowAdvanced(false)
      setRecurrence(getInitialRecurrence(task))
    }
    onOpenChange(isOpen)
  }

  const handleDayToggle = (dayId: DayOfWeek) => {
    setRecurrence(prev => ({
      ...prev,
      daysOfWeek: prev.daysOfWeek.includes(dayId)
        ? prev.daysOfWeek.filter(d => d !== dayId)
        : [...prev.daysOfWeek, dayId],
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      if (isRecurring && editMode !== "just_this") {
        const recurrenceData =
          recurrence.frequency === "daily"
            ? {
                frequency: "daily" as const,
                interval: recurrence.interval,
                endDate: recurrence.endDate ? new Date(recurrence.endDate).getTime() : undefined,
                maxOccurrences: recurrence.maxOccurrences ? parseInt(recurrence.maxOccurrences) : undefined,
              }
            : recurrence.frequency === "weekly"
              ? {
                  frequency: "weekly" as const,
                  daysOfWeek: recurrence.daysOfWeek,
                  endDate: recurrence.endDate ? new Date(recurrence.endDate).getTime() : undefined,
                  maxOccurrences: recurrence.maxOccurrences ? parseInt(recurrence.maxOccurrences) : undefined,
                }
              : recurrence.frequency === "monthly"
                ? {
                    frequency: "monthly" as const,
                    endDate: recurrence.endDate ? new Date(recurrence.endDate).getTime() : undefined,
                    maxOccurrences: recurrence.maxOccurrences ? parseInt(recurrence.maxOccurrences) : undefined,
                  }
                : {
                    frequency: "yearly" as const,
                    endDate: recurrence.endDate ? new Date(recurrence.endDate).getTime() : undefined,
                    maxOccurrences: recurrence.maxOccurrences ? parseInt(recurrence.maxOccurrences) : undefined,
                  }

        await updateRecurringMutation.mutateAsync({
          taskId: task._id,
          mode: editMode,
          name: formData.name,
          description: formData.description || undefined,
          date: new Date(formData.date).getTime(),
          startTime: formData.startTime ? new Date(`2000-01-01T${formData.startTime}`).getTime() : undefined,
          endTime: formData.endTime ? new Date(`2000-01-01T${formData.endTime}`).getTime() : undefined,
          isAllDay: formData.isAllDay,
          priority: formData.priority,
          status: formData.status as "pending" | "in_progress" | "done" | "archived",
          recurrence: recurrenceData,
        })
        toast.success("Task updated successfully")
      } else {
        await updateMutation.mutateAsync({
          taskId: task._id,
          name: formData.name,
          description: formData.description || undefined,
          date: new Date(formData.date).getTime(),
          startTime: formData.startTime ? new Date(`2000-01-01T${formData.startTime}`).getTime() : undefined,
          endTime: formData.endTime ? new Date(`2000-01-01T${formData.endTime}`).getTime() : undefined,
          isAllDay: formData.isAllDay,
          priority: formData.priority,
          status: formData.status as "pending" | "in_progress" | "done" | "archived",
        })

        if (isInstance) {
          await updateRecurringMutation.mutateAsync({
            taskId: task._id,
            mode: "just_this",
          })
        }
        toast.success("Task updated successfully")
      }
      onOpenChange(false)
      onSuccess()
    } catch {
      toast.error("Failed to update task")
    }
    setLoading(false)
  }

  const handleDelete = async () => {
    if (!confirm("Are you sure you want to delete this recurring task and all its occurrences?")) {
      return
    }
    setLoading(true)
    try {
      await deleteRecurringMutation.mutateAsync({
        taskId: task._id,
      })
      toast.success("Recurring task deleted")
      onOpenChange(false)
      onSuccess()
    } catch {
      toast.error("Failed to delete task")
    }
    setLoading(false)
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-h-[90vh] max-w-lg overflow-y-auto">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Edit Task</DialogTitle>
            <DialogDescription>
              {isRecurring ? getRecurrenceSummary(recurrence) : "Update the task details."}
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="edit-name">Title</Label>
              <Input
                id="edit-name"
                value={formData.name}
                onChange={e => setFormData({ ...formData, name: e.target.value })}
                required
                autoFocus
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
                <Label htmlFor="edit-startTime">Start</Label>
                <Input
                  id="edit-startTime"
                  type="time"
                  value={formData.startTime}
                  onChange={e => setFormData({ ...formData, startTime: e.target.value })}
                  disabled={formData.isAllDay}
                />
              </div>
              <div className="grid flex-1 gap-2">
                <Label htmlFor="edit-endTime">End</Label>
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
              <Label htmlFor="edit-isAllDay" className="text-sm font-normal">
                All day
              </Label>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="grid gap-2">
                <Label htmlFor="edit-priority">Priority</Label>
                <Select
                  value={formData.priority}
                  onValueChange={val => setFormData({ ...formData, priority: val as Priority })}
                >
                  <SelectTrigger id="edit-priority">
                    <SelectValue />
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
                  onValueChange={val => setFormData({ ...formData, status: val as KanbanStatus })}
                >
                  <SelectTrigger id="edit-status">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="in_progress">In Progress</SelectItem>
                    <SelectItem value="done">Done</SelectItem>
                    <SelectItem value="archived">Archived</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {isRecurring ? (
              <div className="grid gap-3 border-t pt-3">
                <button
                  type="button"
                  onClick={() => setShowAdvanced(!showAdvanced)}
                  className="flex items-center justify-between text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
                >
                  <span className="flex items-center gap-2">
                    <Repeat className="h-4 w-4" />
                    Recurrence options
                  </span>
                  <span>{showAdvanced ? "−" : "+"}</span>
                </button>

                {showAdvanced ? (
                  <>
                    <div className="grid gap-2 pl-2">
                      <Label className="text-xs text-muted-foreground">Apply changes to</Label>
                      <RadioGroup
                        value={editMode}
                        onValueChange={val => setEditMode(val as "just_this" | "this_and_future" | "all")}
                        className="flex flex-col gap-1.5"
                      >
                        <div className="flex items-center gap-2">
                          <RadioGroupItem value="just_this" id="just_this" />
                          <Label htmlFor="just_this" className="cursor-pointer text-sm font-normal">
                            This task only
                          </Label>
                        </div>
                        <div className="flex items-center gap-2">
                          <RadioGroupItem value="this_and_future" id="this_and_future" />
                          <Label htmlFor="this_and_future" className="cursor-pointer text-sm font-normal">
                            This and future tasks
                          </Label>
                        </div>
                        <div className="flex items-center gap-2">
                          <RadioGroupItem value="all" id="all" />
                          <Label htmlFor="all" className="cursor-pointer text-sm font-normal">
                            All tasks in series
                          </Label>
                        </div>
                      </RadioGroup>
                    </div>

                    {editMode !== "just_this" ? (
                      <>
                        {recurrence.frequency === "weekly" ? (
                          <div className="grid gap-2 pl-2">
                            <Label className="text-xs text-muted-foreground">Repeat on</Label>
                            <div className="flex gap-1">
                              {DAYS_OF_WEEK.map(day => (
                                <button
                                  key={day.id}
                                  type="button"
                                  onClick={() => handleDayToggle(day.id as DayOfWeek)}
                                  className={`flex h-8 w-8 items-center justify-center rounded text-xs font-medium transition-colors ${
                                    recurrence.daysOfWeek.includes(day.id as DayOfWeek)
                                      ? "bg-primary text-primary-foreground"
                                      : "bg-muted text-muted-foreground hover:bg-muted/80"
                                  }`}
                                >
                                  {day.label}
                                </button>
                              ))}
                            </div>
                          </div>
                        ) : null}

                        <div className="grid gap-2 pl-2">
                          <Label htmlFor="edit-endDate" className="text-xs text-muted-foreground">
                            End date
                          </Label>
                          <Input
                            id="edit-endDate"
                            type="date"
                            value={recurrence.endDate}
                            onChange={e => setRecurrence({ ...recurrence, endDate: e.target.value })}
                          />
                        </div>
                      </>
                    ) : null}
                  </>
                ) : null}
              </div>
            ) : null}
          </div>
          <DialogFooter className="flex items-center justify-between">
            {isRecurring ? (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={handleDelete}
                className="mr-auto text-destructive hover:text-destructive"
              >
                <Trash2 className="mr-2 h-4 w-4" />
                Delete series
              </Button>
            ) : (
              <div />
            )}
            <div className="flex gap-2">
              <Button type="button" variant="outline" onClick={() => handleOpenChange(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={loading || !formData.name.trim()}>
                {loading ? "Saving..." : "Save Changes"}
              </Button>
            </div>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
