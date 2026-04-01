"use client"

import { useState } from "react"
import type { Doc } from "@/convex/_generated/dataModel"
import { format, isToday, isYesterday } from "date-fns"
import { History } from "lucide-react"
import { useActivityQuery } from "@/hooks/activity/queries"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { ActivityCard } from "./ActivityCard"

type ActivityFeedProps = {
  userId: string
  entityType?: string
  activityType?: string
  priority?: string
  startDate?: number
  endDate?: number
  search?: string
}

export function ActivityFeed({
  userId,
  entityType,
  activityType,
  priority,
  startDate,
  endDate,
  search,
}: ActivityFeedProps) {
  const [cursor, setCursor] = useState<string | null>(null)
  const [allActivities, setAllActivities] = useState<Doc<"activity">[]>([])

  const { data, isPending, isError } = useActivityQuery(
    userId,
    { numItems: 30, cursor },
    activityType,
    entityType,
    priority,
    startDate,
    endDate
  )

  const activities = data?.page ?? []
  const isDone = data?.isDone ?? true
  const continueCursor = data?.continueCursor ?? null

  const displayActivities = cursor === null ? activities : [...allActivities, ...activities]

  const loadMore = () => {
    if (continueCursor && !isDone) {
      setAllActivities(displayActivities)
      setCursor(continueCursor)
    }
  }

  if (isPending && cursor === null) {
    return (
      <div className="space-y-4">
        {Array.from({ length: 5 }).map((_, i) => (
          <Skeleton key={i} className="h-16 w-full" />
        ))}
      </div>
    )
  }

  if (isError) {
    return (
      <Card>
        <CardContent className="py-8 text-center">
          <p className="text-muted-foreground">Failed to load activity.</p>
        </CardContent>
      </Card>
    )
  }

  if (displayActivities.length === 0) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center gap-2 py-12">
          <History className="h-8 w-8 text-muted-foreground" />
          <p className="text-muted-foreground">
            {search || entityType || activityType || priority
              ? "No activity matches your filters."
              : "No activity yet. Start creating tasks, notes, or goals!"}
          </p>
        </CardContent>
      </Card>
    )
  }

  const grouped: Record<string, typeof displayActivities> = {}
  for (const activity of displayActivities) {
    const date = new Date(activity.createdAt)
    let dayLabel: string
    if (isToday(date)) {
      dayLabel = "Today"
    } else if (isYesterday(date)) {
      dayLabel = "Yesterday"
    } else {
      dayLabel = format(date, "EEEE, MMMM d")
    }
    if (!grouped[dayLabel]) {
      grouped[dayLabel] = []
    }
    grouped[dayLabel].push(activity)
  }

  return (
    <div className="space-y-6">
      {Object.entries(grouped).map(([day, items]) => (
        <div key={day}>
          <h3 className="mb-2 text-sm font-medium text-muted-foreground">{day}</h3>
          <div className="space-y-2">
            {items.map(activity => (
              <ActivityCard key={activity._id} activity={activity} />
            ))}
          </div>
        </div>
      ))}
      {!isDone ? (
        <div className="flex justify-center">
          <Button variant="outline" size="sm" onClick={loadMore} disabled={isPending}>
            {isPending ? "Loading..." : "Load more"}
          </Button>
        </div>
      ) : null}
    </div>
  )
}
