"use client"

import * as React from "react"
import dayjs from "dayjs"
import { cn } from "@/lib/utils"
import type { CreateTaskInput, Priority, Status, Task } from "@/hooks/tasks"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { TagInput } from "./tag-input"

interface TaskFormProps {
  initialTask?: Task
  initialDate?: number
  initialStartTime?: number
  onSubmit: (data: CreateTaskInput) => void
  onDelete?: () => void
  onCancel?: () => void
  isLoading?: boolean
  className?: string
}

const priorities: { value: Priority; label: string }[] = [
  { value: "low", label: "Low" },
  { value: "medium", label: "Medium" },
  { value: "high", label: "High" },
]

const statuses: { value: Status; label: string }[] = [
  { value: "pending", label: "Pending" },
  { value: "in_progress", label: "In Progress" },
  { value: "done", label: "Done" },
  { value: "archived", label: "Archived" },
]

function TimeInput({
  value,
  onChange,
  label,
  className,
}: {
  value: number | undefined
  onChange: (value: number | undefined) => void
  label: string
  className?: string
}) {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const [hours, minutes] = e.target.value.split(":").map(Number)
    if (!isNaN(hours) && !isNaN(minutes)) {
      onChange(hours * 60 + minutes)
    } else {
      onChange(undefined)
    }
  }

  const formatValue = (minutes: number | undefined): string => {
    if (minutes === undefined) return ""
    const hours = Math.floor(minutes / 60)
    const mins = minutes % 60
    return `${hours.toString().padStart(2, "0")}:${mins.toString().padStart(2, "0")}`
  }

  return (
    <div className={cn("space-y-1.5", className)}>
      <Label>{label}</Label>
      <Input type="time" value={formatValue(value)} onChange={handleChange} className="w-32" />
    </div>
  )
}

export function TaskForm({
  initialTask,
  initialDate,
  initialStartTime,
  onSubmit,
  onDelete,
  onCancel,
  isLoading,
  className,
}: TaskFormProps) {
  const [name, setName] = React.useState(initialTask?.name ?? "")
  const [description, setDescription] = React.useState(initialTask?.description ?? "")
  const [date, setDate] = React.useState(initialTask?.date ?? initialDate ?? dayjs().startOf("day").valueOf())
  const [startTime, setStartTime] = React.useState(initialTask?.startTime ?? initialStartTime)
  const [endTime, setEndTime] = React.useState(initialTask?.endTime)
  const [isAllDay, setIsAllDay] = React.useState(initialTask?.isAllDay ?? false)
  const [priority, setPriority] = React.useState<Priority>(initialTask?.priority ?? "medium")
  const [tags, setTags] = React.useState<string[]>(initialTask?.tags ?? [])
  const [status, setStatus] = React.useState<Status>(initialTask?.status ?? "pending")

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) return

    onSubmit({
      name: name.trim(),
      description: description.trim() || undefined,
      date,
      startTime: isAllDay ? undefined : startTime,
      endTime: isAllDay ? undefined : endTime,
      isAllDay,
      priority,
      tags,
      status,
    })
  }

  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const d = dayjs(e.target.value).startOf("day")
    setDate(d.valueOf())
  }

  return (
    <form onSubmit={handleSubmit} className={cn("space-y-4", className)}>
      <div className="space-y-1.5">
        <Label htmlFor="name">Name *</Label>
        <Input id="name" value={name} onChange={e => setName(e.target.value)} placeholder="Task name" required />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="description">Description</Label>
        <Textarea
          id="description"
          value={description}
          onChange={e => setDescription(e.target.value)}
          placeholder="Add a description..."
          rows={3}
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="date">Date</Label>
        <Input
          id="date"
          type="date"
          value={dayjs(date).format("YYYY-MM-DD")}
          onChange={handleDateChange}
          className="w-40"
        />
      </div>

      <div className="flex items-center gap-4">
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={isAllDay}
            onChange={e => setIsAllDay(e.target.checked)}
            className="rounded border-input"
          />
          All day
        </label>
      </div>

      {!isAllDay && (
        <div className="flex gap-4">
          <TimeInput value={startTime} onChange={setStartTime} label="Start Time" />
          <TimeInput value={endTime} onChange={setEndTime} label="End Time" />
        </div>
      )}

      <div className="space-y-1.5">
        <Label>Priority</Label>
        <div className="flex gap-2">
          {priorities.map(p => (
            <button
              key={p.value}
              type="button"
              onClick={() => setPriority(p.value)}
              className={cn(
                "rounded-md border px-3 py-1.5 text-sm transition-colors",
                priority === p.value
                  ? "border-ring bg-ring/10 text-foreground"
                  : "border-input bg-background hover:bg-muted"
              )}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-1.5">
        <Label>Status</Label>
        <div className="flex flex-wrap gap-2">
          {statuses.map(s => (
            <button
              key={s.value}
              type="button"
              onClick={() => setStatus(s.value)}
              className={cn(
                "rounded-md border px-3 py-1.5 text-sm transition-colors",
                status === s.value
                  ? "border-ring bg-ring/10 text-foreground"
                  : "border-input bg-background hover:bg-muted"
              )}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-1.5">
        <Label>Tags</Label>
        <TagInput value={tags} onChange={setTags} placeholder="Add tags..." />
      </div>

      <div className="flex justify-end gap-2 pt-2">
        {onDelete && (
          <Button type="button" variant="destructive" onClick={onDelete}>
            Delete
          </Button>
        )}
        <div className="flex-1" />
        {onCancel && (
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancel
          </Button>
        )}
        <Button type="submit" disabled={isLoading ?? !name.trim()}>
          {isLoading ? "Saving..." : initialTask !== null ? "Update" : "Create"}
        </Button>
      </div>
    </form>
  )
}
