"use client"

import { type Doc } from "@/convex/_generated/dataModel"
import { formatDistanceToNow } from "date-fns"
import { CheckCircle2, CirclePlus, Clock, FileText, Repeat, Target, XCircle } from "lucide-react"
import { Badge } from "@/components/ui/badge"

type Activity = Doc<"activity">

const typeConfig: Record<
  Activity["type"],
  { label: string; icon: typeof CirclePlus; color: string; bgColor: string }
> = {
  task_created: { label: "Task Created", icon: CirclePlus, color: "text-blue-500", bgColor: "bg-blue-500/10" },
  task_completed: {
    label: "Task Completed",
    icon: CheckCircle2,
    color: "text-green-500",
    bgColor: "bg-green-500/10",
  },
  task_missed: { label: "Task Missed", icon: XCircle, color: "text-red-500", bgColor: "bg-red-500/10" },
  task_dismissed: {
    label: "Task Dismissed",
    icon: XCircle,
    color: "text-muted-foreground",
    bgColor: "bg-muted/50",
  },
  task_status_changed: {
    label: "Status Changed",
    icon: Clock,
    color: "text-amber-500",
    bgColor: "bg-amber-500/10",
  },
  recurring_instance_completed: {
    label: "Recurring Completed",
    icon: Repeat,
    color: "text-emerald-500",
    bgColor: "bg-emerald-500/10",
  },
  recurring_instance_missed: {
    label: "Recurring Missed",
    icon: Repeat,
    color: "text-orange-500",
    bgColor: "bg-orange-500/10",
  },
  recurring_instance_created: {
    label: "Recurring Created",
    icon: Repeat,
    color: "text-cyan-500",
    bgColor: "bg-cyan-500/10",
  },
  note_created: { label: "Note Created", icon: FileText, color: "text-purple-500", bgColor: "bg-purple-500/10" },
  note_edited: { label: "Note Edited", icon: FileText, color: "text-purple-500", bgColor: "bg-purple-500/10" },
  goal_created: { label: "Goal Created", icon: Target, color: "text-amber-500", bgColor: "bg-amber-500/10" },
  goal_completed: { label: "Goal Completed", icon: Target, color: "text-green-500", bgColor: "bg-green-500/10" },
  goal_status_changed: {
    label: "Goal Status Changed",
    icon: Clock,
    color: "text-amber-500",
    bgColor: "bg-amber-500/10",
  },
}

const priorityConfig: Record<string, { label: string; variant: "default" | "secondary" | "destructive" }> = {
  low: { label: "Low", variant: "secondary" },
  medium: { label: "Medium", variant: "default" },
  high: { label: "High", variant: "destructive" },
}

export function ActivityCard({ activity }: { activity: Activity }) {
  const config = typeConfig[activity.type]
  const Icon = config.icon
  const timeAgo = formatDistanceToNow(activity.createdAt, { addSuffix: true })
  const priority = activity.priority ? priorityConfig[activity.priority] : null

  return (
    <div className="flex items-start gap-3 rounded-lg border bg-card p-3 transition-colors hover:bg-accent/50">
      <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${config.bgColor}`}>
        <Icon className={`h-4 w-4 ${config.color}`} />
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium">{config.label}</span>
          {priority ? (
            <Badge variant={priority.variant} className="h-4 px-1.5 text-[10px]">
              {priority.label}
            </Badge>
          ) : null}
        </div>
        {activity.entityName ? (
          <p className="mt-0.5 text-sm text-muted-foreground">{activity.entityName}</p>
        ) : null}
        {activity.description ? (
          <p className="mt-0.5 line-clamp-1 text-xs text-muted-foreground">{activity.description}</p>
        ) : null}
      </div>
      <span className="shrink-0 text-xs text-muted-foreground">{timeAgo}</span>
    </div>
  )
}
