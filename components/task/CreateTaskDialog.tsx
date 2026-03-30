"use client"

import { useState } from "react"
import { Calendar, CalendarDays, CalendarRange, Clock, Plus, Repeat } from "lucide-react"
import { toast } from "sonner"
import {
  useCreateRecurringTaskMutation,
  useCreateTaskMutation,
  type Priority,
  type TaskStatus,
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

interface CreateTaskDialogProps {
  userId: string
  onSuccess: () => void
  triggerVariant?: "default" | "outline" | "ghost"
  triggerSize?: "default" | "sm" | "lg" | "icon"
  showLabel?: boolean
}

type Frequency = "daily" | "weekly" | "monthly" | "yearly"

type DayOfWeek = "sunday" | "monday" | "tuesday" | "wednesday" | "thursday" | "friday" | "saturday"

type Recurrence =
  | { frequency: "daily"; interval: number; endDate?: number; maxOccurrences?: number }
  | { frequency: "weekly"; daysOfWeek: DayOfWeek[]; endDate?: number; maxOccurrences?: number }
  | { frequency: "monthly"; endDate?: number; maxOccurrences?: number }
  | { frequency: "yearly"; endDate?: number; maxOccurrences?: number }

const DAYS_OF_WEEK = [
  { id: "sunday", label: "Sun" },
  { id: "monday", label: "Mon" },
  { id: "tuesday", label: "Tue" },
  { id: "wednesday", label: "Wed" },
  { id: "thursday", label: "Thu" },
  { id: "friday", label: "Fri" },
  { id: "saturday", label: "Sat" },
]

type CreateMode = "single" | "daily" | "weekly" | "monthly" | "yearly"

export function CreateTaskDialog({
  userId,
  onSuccess,
  triggerVariant = "default",
  triggerSize = "sm",
  showLabel = true,
}: CreateTaskDialogProps) {
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [createMode, setCreateMode] = useState<CreateMode>("single")

  const createMutation = useCreateTaskMutation()
  const createRecurringMutation = useCreateRecurringTaskMutation()

  const getInitialDate = () => {
    const now = new Date()
    if (createMode === "daily") {
      return now.toISOString().split("T")[0]
    }
    return now.toISOString().split("T")[0]
  }

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    date: getInitialDate(),
    startTime: "",
    endTime: "",
    isAllDay: false,
    priority: "medium" as Priority,
    status: "pending" as TaskStatus,
  })

  const getInitialRecurrence = (): {
    frequency: Frequency
    interval: number
    daysOfWeek: DayOfWeek[]
    endDate: string
    maxOccurrences: string
  } => {
    switch (createMode) {
      case "daily":
        return { frequency: "daily", interval: 1, daysOfWeek: [], endDate: "", maxOccurrences: "" }
      case "weekly":
        return {
          frequency: "weekly",
          interval: 1,
          daysOfWeek: ["monday", "wednesday", "friday"],
          endDate: "",
          maxOccurrences: "",
        }
      case "monthly":
        return { frequency: "monthly", interval: 1, daysOfWeek: [], endDate: "", maxOccurrences: "" }
      case "yearly":
        return { frequency: "yearly", interval: 1, daysOfWeek: [], endDate: "", maxOccurrences: "" }
      default:
        return {
          frequency: "weekly",
          interval: 1,
          daysOfWeek: ["monday", "wednesday", "friday"],
          endDate: "",
          maxOccurrences: "",
        }
    }
  }

  const [recurrence, setRecurrence] = useState(getInitialRecurrence)

  const isRecurring = createMode !== "single"

  const resetForm = () => {
    setFormData({
      name: "",
      description: "",
      date: getInitialDate(),
      startTime: "",
      endTime: "",
      isAllDay: false,
      priority: "medium",
      status: "pending",
    })
    setRecurrence(getInitialRecurrence())
    setCreateMode("single")
  }

  const handleOpenChange = (isOpen: boolean) => {
    setOpen(isOpen)
    if (!isOpen) {
      resetForm()
    }
  }

  const handleModeChange = (mode: CreateMode) => {
    setCreateMode(mode)
    if (mode !== "single") {
      setFormData(prev => ({ ...prev, date: getInitialDate() }))
      setRecurrence(getInitialRecurrence())
    }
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
      if (isRecurring) {
        let recurrenceData: Recurrence
        if (recurrence.frequency === "daily") {
          recurrenceData = {
            frequency: "daily",
            interval: recurrence.interval,
            endDate: recurrence.endDate ? new Date(recurrence.endDate).getTime() : undefined,
            maxOccurrences: recurrence.maxOccurrences ? parseInt(recurrence.maxOccurrences) : undefined,
          }
        } else if (recurrence.frequency === "weekly") {
          recurrenceData = {
            frequency: "weekly",
            daysOfWeek: recurrence.daysOfWeek as (
              | "sunday"
              | "monday"
              | "tuesday"
              | "wednesday"
              | "thursday"
              | "friday"
              | "saturday"
            )[],
            endDate: recurrence.endDate ? new Date(recurrence.endDate).getTime() : undefined,
            maxOccurrences: recurrence.maxOccurrences ? parseInt(recurrence.maxOccurrences) : undefined,
          }
        } else if (recurrence.frequency === "monthly") {
          recurrenceData = {
            frequency: "monthly",
            endDate: recurrence.endDate ? new Date(recurrence.endDate).getTime() : undefined,
            maxOccurrences: recurrence.maxOccurrences ? parseInt(recurrence.maxOccurrences) : undefined,
          }
        } else {
          recurrenceData = {
            frequency: "yearly",
            endDate: recurrence.endDate ? new Date(recurrence.endDate).getTime() : undefined,
            maxOccurrences: recurrence.maxOccurrences ? parseInt(recurrence.maxOccurrences) : undefined,
          }
        }

        await createRecurringMutation.mutateAsync({
          userId,
          name: formData.name,
          description: formData.description || undefined,
          date: new Date(formData.date).getTime(),
          startTime: formData.startTime ? new Date(`2000-01-01T${formData.startTime}`).getTime() : undefined,
          endTime: formData.endTime ? new Date(`2000-01-01T${formData.endTime}`).getTime() : undefined,
          isAllDay: formData.isAllDay,
          priority: formData.priority,
          status: formData.status,
          recurrence: recurrenceData,
        })
        toast.success("Recurring task created successfully")
      } else {
        await createMutation.mutateAsync({
          userId,
          name: formData.name,
          description: formData.description || undefined,
          date: new Date(formData.date).getTime(),
          startTime: formData.startTime ? new Date(`2000-01-01T${formData.startTime}`).getTime() : undefined,
          endTime: formData.endTime ? new Date(`2000-01-01T${formData.endTime}`).getTime() : undefined,
          isAllDay: formData.isAllDay,
          priority: formData.priority,
          status: formData.status,
        })
        toast.success("Task created successfully")
      }
      setOpen(false)
      onSuccess()
    } catch {
      toast.error("Failed to create task")
    }
    setLoading(false)
  }

  const getTriggerButton = () => {
    const label = showLabel ? "Add Task" : ""

    if (isRecurring) {
      return (
        <Button variant={triggerVariant} size={triggerSize}>
          <Plus className="mr-2 h-4 w-4" />
          {label}
        </Button>
      )
    }

    return (
      <Button variant={triggerVariant} size={triggerSize}>
        <Plus className="mr-2 h-4 w-4" />
        {label}
      </Button>
    )
  }

  const getModeLabel = (): string => {
    switch (createMode) {
      case "single":
        return "Single Task"
      case "daily":
        return "Daily"
      case "weekly":
        return "Weekly"
      case "monthly":
        return "Monthly"
      case "yearly":
        return "Yearly"
      default:
        return "Create Task"
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>{getTriggerButton()}</DropdownMenuTrigger>
        <DropdownMenuContent align="start">
          <DropdownMenuItem onClick={() => handleModeChange("single")}>
            <Calendar className="mr-2 h-4 w-4" />
            Single Task
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={() => handleModeChange("daily")}>
            <Clock className="mr-2 h-4 w-4" />
            Daily Task
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => handleModeChange("weekly")}>
            <CalendarDays className="mr-2 h-4 w-4" />
            Weekly Task
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => handleModeChange("monthly")}>
            <CalendarRange className="mr-2 h-4 w-4" />
            Monthly Task
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => handleModeChange("yearly")}>
            <Calendar className="mr-2 h-4 w-4" />
            Yearly Task
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <DialogContent className="max-h-[90vh] max-w-lg overflow-y-auto">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              {isRecurring && <Repeat className="h-5 w-5" />}
              {getModeLabel()}
            </DialogTitle>
            <DialogDescription>
              {isRecurring
                ? `This task will repeat ${recurrence.frequency}. Configure below.`
                : "Add a new task to your list."}
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="name">Title</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={e => setFormData({ ...formData, name: e.target.value })}
                required
                placeholder={isRecurring ? "e.g., Morning workout, Weekly meeting" : "Task title"}
                autoFocus
              />
            </div>

            {isRecurring && recurrence.frequency === "weekly" && (
              <div className="grid gap-2">
                <Label>Repeat on</Label>
                <div className="flex flex-wrap gap-1.5">
                  {DAYS_OF_WEEK.map(day => (
                    <button
                      key={day.id}
                      type="button"
                      onClick={() => handleDayToggle(day.id as DayOfWeek)}
                      className={`flex h-9 w-9 items-center justify-center rounded-md text-sm font-medium transition-colors ${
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
            )}

            <div className="grid gap-2">
              <Label htmlFor="date">{isRecurring ? "Start date" : "Date"}</Label>
              <Input
                id="date"
                type="date"
                value={formData.date}
                onChange={e => setFormData({ ...formData, date: e.target.value })}
                required
              />
            </div>

            <div className="flex items-center gap-4">
              <div className="grid flex-1 gap-2">
                <Label htmlFor="startTime">Start Time</Label>
                <Input
                  id="startTime"
                  type="time"
                  value={formData.startTime}
                  onChange={e => setFormData({ ...formData, startTime: e.target.value })}
                  disabled={formData.isAllDay}
                />
              </div>
              <div className="grid flex-1 gap-2">
                <Label htmlFor="endTime">End Time</Label>
                <Input
                  id="endTime"
                  type="time"
                  value={formData.endTime}
                  onChange={e => setFormData({ ...formData, endTime: e.target.value })}
                  disabled={formData.isAllDay}
                />
              </div>
            </div>

            <div className="flex items-center gap-2">
              <input
                id="isAllDay"
                type="checkbox"
                checked={formData.isAllDay}
                onChange={e => setFormData({ ...formData, isAllDay: e.target.checked })}
                className="h-4 w-4"
              />
              <Label htmlFor="isAllDay" className="text-sm font-normal">
                All day event
              </Label>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="priority">Priority</Label>
                <Select
                  value={formData.priority}
                  onValueChange={val => setFormData({ ...formData, priority: val as Priority })}
                >
                  <SelectTrigger id="priority">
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
                <Label htmlFor="status">Status</Label>
                <Select
                  value={formData.status}
                  onValueChange={val => setFormData({ ...formData, status: val as TaskStatus })}
                >
                  <SelectTrigger id="status">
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

            {isRecurring && (
              <div className="grid gap-3 border-t pt-3">
                <div className="flex items-center justify-between">
                  <Label className="text-sm font-medium">Recurrence Options</Label>
                </div>

                {recurrence.frequency === "daily" && (
                  <div className="grid gap-2">
                    <Label htmlFor="interval" className="text-xs text-muted-foreground">
                      Repeat every
                    </Label>
                    <div className="flex items-center gap-2">
                      <Input
                        id="interval"
                        type="number"
                        min="1"
                        value={recurrence.interval}
                        onChange={e => setRecurrence({ ...recurrence, interval: parseInt(e.target.value) || 1 })}
                        className="w-20"
                      />
                      <span className="text-sm text-muted-foreground">day(s)</span>
                    </div>
                  </div>
                )}

                <div className="grid gap-2">
                  <Label htmlFor="endDate" className="text-xs text-muted-foreground">
                    Ends on (optional)
                  </Label>
                  <Input
                    id="endDate"
                    type="date"
                    value={recurrence.endDate}
                    onChange={e => setRecurrence({ ...recurrence, endDate: e.target.value })}
                    placeholder="Never"
                  />
                </div>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => handleOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading || !formData.name.trim()}>
              {loading ? "Creating..." : isRecurring ? "Create Recurring" : "Create Task"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
