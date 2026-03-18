"use client"

import * as React from "react"
import dayjs from "dayjs"
import { Calendar, dateFnsLocalizer } from "react-big-calendar"
import withDragAndDrop from "react-big-calendar/lib/addons/dragAndDrop"
import { cn } from "@/lib/utils"
import type { Task } from "@/hooks/tasks"
import { PriorityBadge } from "./priority-badge"
import "react-big-calendar/lib/css/react-big-calendar.css"
import "react-big-calendar/lib/addons/dragAndDrop/styles.css"

const localizer = dateFnsLocalizer({
  format: (date: Date, formatStr: string) => dayjs(date).format(formatStr),
  parse: (dateStr: string, formatStr: string) => dayjs(dateStr, formatStr).toDate(),
  validate: (date: unknown) => typeof date === "object" && date !== null,
  locales: {},
})

interface CalendarEvent {
  id: string
  title: string
  start: Date
  end: Date
  allDay: boolean
  resource: Task
}

interface TaskCalendarProps {
  tasks: Task[]
  selectedDate: number
  onSelectDate: (date: number) => void
  onSelectTask: (task: Task) => void
  onSelectSlot: (date: number, startTime: number | undefined) => void
  className?: string
}

function minutesToDate(minutes: number, baseDate: Date): Date {
  const date = new Date(baseDate)
  date.setHours(Math.floor(minutes / 60), minutes % 60, 0, 0)
  return date
}

function dateToMinutes(date: Date): number {
  return date.getHours() * 60 + date.getMinutes()
}

function taskToEvent(task: Task, _: Date): CalendarEvent {
  const baseDate = new Date(task.date)

  if (task.isAllDay) {
    return {
      id: task._id,
      title: task.name,
      start: baseDate,
      end: new Date(baseDate.getTime() + 24 * 60 * 60 * 1000),
      allDay: true,
      resource: task,
    }
  }

  const startMinutes = task.startTime ?? 9 * 60
  const endMinutes = task.endTime ?? (task.startTime !== undefined ? task.startTime + 60 : 10 * 60)

  return {
    id: task._id,
    title: task.name,
    start: minutesToDate(startMinutes, baseDate),
    end: minutesToDate(endMinutes, baseDate),
    allDay: false,
    resource: task,
  }
}

const DnDCalendar = withDragAndDrop(Calendar)

export function TaskCalendar({
  tasks,
  selectedDate,
  onSelectDate,
  onSelectTask,
  onSelectSlot,
  className,
}: TaskCalendarProps) {
  const selectedDateObj = React.useMemo(() => {
    return new Date(selectedDate)
  }, [selectedDate])

  const events = React.useMemo(() => {
    return tasks.map(task => taskToEvent(task, selectedDateObj))
  }, [tasks, selectedDateObj])

  const handleSelectEvent = (event: CalendarEvent) => {
    onSelectTask(event.resource)
  }

  const handleSelectSlot = (slotInfo: { start: Date }) => {
    const startMinutes = dateToMinutes(slotInfo.start)
    onSelectSlot(selectedDate, startMinutes)
  }

  const handleNavigate = (action: "PREV" | "NEXT" | "TODAY") => {
    const newDate = dayjs(selectedDateObj).add(action === "PREV" ? -1 : 1, "day")
    onSelectDate(newDate.valueOf())
  }

  const eventStyleGetter = (event: CalendarEvent) => {
    const task = event.resource
    const baseStyles: React.CSSProperties = {
      borderRadius: "4px",
      border: "none",
      padding: "2px 6px",
      fontSize: "12px",
      cursor: "pointer",
    }

    if (task.status === "done") {
      return {
        style: {
          ...baseStyles,
          backgroundColor: "var(--muted)",
          color: "var(--muted-foreground)",
          textDecoration: "line-through",
        },
      }
    }

    const priorityColors: Record<string, string> = {
      low: "var(--primary)",
      medium: "var(--yellow-500)",
      high: "var(--destructive)",
    }

    return {
      style: {
        ...baseStyles,
        backgroundColor: priorityColors[task.priority] ?? "var(--primary)",
        color: "white",
      },
    }
  }

  return (
    <div className={cn("h-full", className)}>
      {/* @ts-expect-error - react-big-calendar types are complex */}
      <DnDCalendar
        localizer={localizer}
        date={selectedDateObj}
        view="day"
        views={["day"]}
        events={events}
        onSelectEvent={handleSelectEvent}
        onSelectSlot={handleSelectSlot}
        onNavigate={handleNavigate}
        selectable
        step={30}
        timeslots={2}
        min={new Date(0, 0, 0, 7, 0)}
        max={new Date(0, 0, 0, 22, 0)}
        eventPropGetter={eventStyleGetter}
        style={{ height: "100%" }}
        toolbar={false}
        formats={{
          timeGutterFormat: (date: Date) => dayjs(date).format("HH:mm"),
          eventTimeRangeFormat: ({ start, end }: { start: Date; end: Date }) =>
            `${dayjs(start).format("HH:mm")} - ${dayjs(end).format("HH:mm")}`,
        }}
        components={{
          event: ({ event }: { event: CalendarEvent }) => (
            <div className="flex items-center gap-1 overflow-hidden">
              <span className="truncate">{event.title}</span>
              {event.resource.status !== "done" && (
                <PriorityBadge priority={event.resource.priority} className="text-[10px]" />
              )}
            </div>
          ),
        }}
      />
    </div>
  )
}
