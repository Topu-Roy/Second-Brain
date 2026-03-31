"use client"

import { memo, useMemo, useState } from "react"
import { type Id } from "@/convex/_generated/dataModel"
import { Checkbox } from "@/components/ui/checkbox"
import { Skeleton } from "@/components/ui/skeleton"

type Priority = "low" | "medium" | "high"

interface Task {
  _id: Id<"task">
  name: string
  date: number
  priority: Priority
  status: "pending" | "in_progress" | "done" | "archived"
}

interface UpcomingDaysStripProps {
  tasks: Task[]
  selectedDate: number | null
  onSelectDate: (date: number | null) => void
  isLoading?: boolean
}

interface DayInfo {
  date: number
  dayName: string
  dayNumber: number
  isToday: boolean
  isPast: boolean
  taskCount: number
  highPriorityCount: number
}

const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]

function UpcomingDaysSkeleton() {
  return (
    <div className="space-y-3">
      <Skeleton className="h-6 w-20" />
      <div className="flex gap-2 overflow-x-auto pb-2">
        {[...Array(7)].map((_, i) => (
          <div key={i} className="flex min-w-[3.5rem] flex-col items-center rounded-lg p-3">
            <Skeleton className="mb-1 h-3 w-8" />
            <Skeleton className="mb-1 h-5 w-6" />
            <Skeleton className="h-2 w-2 rounded-full" />
          </div>
        ))}
      </div>
    </div>
  )
}

export const UpcomingDaysStrip = memo(function UpcomingDaysStrip({
  tasks,
  selectedDate,
  onSelectDate,
  isLoading,
}: UpcomingDaysStripProps) {
  if (isLoading) {
    return <UpcomingDaysSkeleton />
  }

  const days = useMemo((): DayInfo[] => {
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const todayTime = today.getTime()

    const result: DayInfo[] = []

    for (let i = 0; i < 7; i++) {
      const date = new Date(todayTime + i * 24 * 60 * 60 * 1000)
      const dateStart = date.getTime()
      const dateEnd = dateStart + 24 * 60 * 60 * 1000 - 1

      const dayTasks = tasks.filter(
        t => t.date >= dateStart && t.date <= dateEnd && t.status !== "done" && t.status !== "archived"
      )

      const highPriorityCount = dayTasks.filter(t => t.priority === "high").length

      result.push({
        date: dateStart,
        dayName: DAY_NAMES[date.getDay()],
        dayNumber: date.getDate(),
        isToday: i === 0,
        isPast: i < 0,
        taskCount: dayTasks.length,
        highPriorityCount,
      })
    }

    return result
  }, [tasks])

  return (
    <div className="space-y-3">
      <h2 className="text-lg font-semibold">Upcoming</h2>
      <div className="flex gap-2 overflow-x-auto pb-2">
        {days.map(day => (
          <button
            key={day.date}
            onClick={() => onSelectDate(selectedDate === day.date ? null : day.date)}
            className={`flex min-w-[3.5rem] flex-col items-center rounded-lg p-3 transition-colors ${
              selectedDate === day.date
                ? "bg-primary text-primary-foreground"
                : day.isToday
                  ? "bg-muted"
                  : day.isPast
                    ? "opacity-50 hover:bg-muted/50"
                    : "hover:bg-muted/50"
            }`}
          >
            <span className={`text-xs ${day.isToday ? "font-semibold" : "text-muted-foreground"}`}>
              {day.dayName}
            </span>
            <span className={`text-lg font-semibold ${day.isToday ? "text-primary-foreground" : ""}`}>
              {day.dayNumber}
            </span>
            <div className="mt-1">
              {day.highPriorityCount > 0 ? (
                <div className="h-2 w-2 rounded-full bg-red-500" />
              ) : day.taskCount > 0 ? (
                <div className="h-2 w-2 rounded-full bg-primary" />
              ) : (
                <div className="h-2 w-2 rounded-full bg-muted-foreground/30" />
              )}
            </div>
          </button>
        ))}
      </div>
    </div>
  )
})
