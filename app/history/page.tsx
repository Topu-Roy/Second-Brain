"use client"

import { useState } from "react"
import { endOfDay, startOfDay, subDays } from "date-fns"
import { Filter, Loader2, X } from "lucide-react"
import { authClient } from "@/lib/auth-client"
import { ActivityFeed } from "@/components/history/ActivityFeed"
import { HistoryStats } from "@/components/history/HistoryStats"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

type EntityType = "all" | "task" | "note" | "goal"
type ActivityType =
  | "all"
  | "task_created"
  | "task_completed"
  | "task_missed"
  | "task_dismissed"
  | "task_status_changed"
  | "recurring_instance_completed"
  | "recurring_instance_missed"
  | "recurring_instance_created"
  | "note_created"
  | "note_edited"
  | "goal_created"
  | "goal_completed"
  | "goal_status_changed"
type Priority = "all" | "low" | "medium" | "high"
type DateRange = "7d" | "14d" | "30d" | "90d"

export default function HistoryPage() {
  const { data: session, isPending } = authClient.useSession()
  const [entityType, setEntityType] = useState<EntityType>("all")
  const [activityType, setActivityType] = useState<ActivityType>("all")
  const [priority, setPriority] = useState<Priority>("all")
  const [dateRange, setDateRange] = useState<DateRange>("30d")
  const [search, setSearch] = useState("")

  const daysMap: Record<DateRange, number> = { "7d": 7, "14d": 14, "30d": 30, "90d": 90 }
  const days = daysMap[dateRange]
  const startDate = startOfDay(subDays(new Date(), days)).getTime()
  const endDate = endOfDay(new Date()).getTime()

  const hasFilters = entityType !== "all" || activityType !== "all" || priority !== "all" || search !== ""

  const resetFilters = () => {
    setEntityType("all")
    setActivityType("all")
    setPriority("all")
    setSearch("")
  }

  if (isPending) {
    return (
      <div className="flex h-[50vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  if (!session) {
    return (
      <div className="flex h-[50vh] items-center justify-center">
        <p className="text-muted-foreground">Please sign in to view your history.</p>
      </div>
    )
  }

  return (
    <div className="container mx-auto py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold">History</h1>
        <p className="text-sm text-muted-foreground">Track all your activity across tasks, notes, and goals.</p>
      </div>

      <Card className="mb-6">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base">
            <Filter className="h-4 w-4" />
            Filters
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap items-center gap-3">
            <Input
              placeholder="Search activity..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-48"
            />
            <Select value={entityType} onValueChange={v => setEntityType(v as EntityType)}>
              <SelectTrigger className="w-32">
                <SelectValue placeholder="Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="task">Tasks</SelectItem>
                <SelectItem value="note">Notes</SelectItem>
                <SelectItem value="goal">Goals</SelectItem>
              </SelectContent>
            </Select>
            <Select value={activityType} onValueChange={v => setActivityType(v as ActivityType)}>
              <SelectTrigger className="w-44">
                <SelectValue placeholder="Activity" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Activity</SelectItem>
                <SelectItem value="task_created">Task Created</SelectItem>
                <SelectItem value="task_completed">Task Completed</SelectItem>
                <SelectItem value="task_missed">Task Missed</SelectItem>
                <SelectItem value="task_dismissed">Task Dismissed</SelectItem>
                <SelectItem value="recurring_instance_completed">Recurring Completed</SelectItem>
                <SelectItem value="recurring_instance_missed">Recurring Missed</SelectItem>
                <SelectItem value="note_created">Note Created</SelectItem>
                <SelectItem value="note_edited">Note Edited</SelectItem>
                <SelectItem value="goal_created">Goal Created</SelectItem>
                <SelectItem value="goal_completed">Goal Completed</SelectItem>
              </SelectContent>
            </Select>
            <Select value={priority} onValueChange={v => setPriority(v as Priority)}>
              <SelectTrigger className="w-32">
                <SelectValue placeholder="Priority" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Priority</SelectItem>
                <SelectItem value="low">Low</SelectItem>
                <SelectItem value="medium">Medium</SelectItem>
                <SelectItem value="high">High</SelectItem>
              </SelectContent>
            </Select>
            <Select value={dateRange} onValueChange={v => setDateRange(v as DateRange)}>
              <SelectTrigger className="w-28">
                <SelectValue placeholder="Range" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="7d">7 days</SelectItem>
                <SelectItem value="14d">14 days</SelectItem>
                <SelectItem value="30d">30 days</SelectItem>
                <SelectItem value="90d">90 days</SelectItem>
              </SelectContent>
            </Select>
            {hasFilters ? (
              <Button variant="ghost" size="sm" onClick={resetFilters} className="gap-1">
                <X className="h-3 w-3" />
                Reset
              </Button>
            ) : null}
          </div>
        </CardContent>
      </Card>

      <div className="mb-6">
        <HistoryStats userId={session.user.id} days={days} />
      </div>

      <ActivityFeed
        userId={session.user.id}
        entityType={entityType === "all" ? undefined : entityType}
        activityType={activityType === "all" ? undefined : activityType}
        priority={priority === "all" ? undefined : priority}
        startDate={startDate}
        endDate={endDate}
        search={search || undefined}
      />
    </div>
  )
}
