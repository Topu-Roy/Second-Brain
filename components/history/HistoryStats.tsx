"use client"

import { CheckCircle2, FileText, Flag, Target, XCircle } from "lucide-react"
import { useActivityStatsQuery } from "@/hooks/activity/queries"
import { Card, CardContent } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"

export function HistoryStats({ userId, days }: { userId: string; days: number }) {
  const { data: stats, isPending } = useActivityStatsQuery(userId, days)

  if (isPending) {
    return (
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
        {Array.from({ length: 8 }).map((_, i) => (
          <Skeleton key={i} className="h-20 w-full" />
        ))}
      </div>
    )
  }

  if (!stats) return null

  const items = [
    { label: "Tasks Created", value: stats.tasksCreated, icon: Flag, color: "text-blue-500" },
    { label: "Tasks Done", value: stats.tasksCompleted, icon: CheckCircle2, color: "text-green-500" },
    { label: "Tasks Missed", value: stats.tasksMissed, icon: XCircle, color: "text-red-500" },
    { label: "Tasks Dismissed", value: stats.tasksDismissed, icon: XCircle, color: "text-muted-foreground" },
    { label: "Recurring Done", value: stats.recurringCompleted, icon: CheckCircle2, color: "text-emerald-500" },
    { label: "Recurring Missed", value: stats.recurringMissed, icon: XCircle, color: "text-orange-500" },
    { label: "Notes", value: stats.notesCreated, icon: FileText, color: "text-purple-500" },
    { label: "Goals Done", value: stats.goalsCompleted, icon: Target, color: "text-amber-500" },
  ]

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
      {items.map(item => {
        const Icon = item.icon
        return (
          <Card key={item.label}>
            <CardContent className="flex flex-col items-center gap-1 p-3">
              <Icon className={`h-5 w-5 ${item.color}`} />
              <span className="text-xl font-bold">{item.value}</span>
              <span className="text-center text-xs text-muted-foreground">{item.label}</span>
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}
