"use client"

import {
  taskLimitAtom,
  taskPageAtom,
  taskPriorityFilterAtom,
  taskSearchAtom,
  taskStatusFilterAtom,
} from "@/store/taskTable"
import dayjs from "dayjs"
import { useAtom, useAtomValue } from "jotai"
import { Calendar, Clock, Repeat } from "lucide-react"
import { useListTasksQuery, type Task } from "@/hooks/task/queries"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { CreateTaskDialog } from "./CreateTaskDialog"
import { TaskRowActions } from "./TaskRowActions"

type TasksTableProps = {
  userId: string
}

const priorityConfig = {
  low: { label: "Low", variant: "secondary" as const },
  medium: { label: "Medium", variant: "default" as const },
  high: { label: "High", variant: "destructive" as const },
}

const statusConfig = {
  pending: { label: "Pending", variant: "outline" as const },
  in_progress: { label: "In Progress", variant: "default" as const },
  done: { label: "Done", variant: "secondary" as const },
  archived: { label: "Archived", variant: "outline" as const },
  dismiss: { label: "Dismissed", variant: "outline" as const },
  missed: { label: "Missed", variant: "destructive" as const },
}

const formatDate = (timestamp: number) => dayjs(timestamp).format("MMM D, YYYY")
const formatTime = (timestamp: number) => dayjs(timestamp).format("h:mm A")

function getTaskTimes(task: Task): { isAllDay: boolean; startTime?: number; endTime?: number } {
  const tt = task.taskTime as { isAllDay?: boolean; startTime?: number; endTime?: number }
  if (tt.isAllDay) {
    return { isAllDay: true, startTime: undefined, endTime: undefined }
  }
  return { isAllDay: false, startTime: tt.startTime, endTime: tt.endTime }
}

function getRecurrenceLabel(recurrence: Task["recurrence"]): string {
  if (!recurrence) return ""

  switch (recurrence.frequency) {
    case "daily":
      if (recurrence.interval && recurrence.interval > 1) {
        return `Every ${recurrence.interval} days`
      }
      return "Daily"
    case "weekly":
      if (recurrence.daysOfWeek && recurrence.daysOfWeek.length > 0) {
        const days = recurrence.daysOfWeek.map(d => d.slice(0, 3).charAt(0).toUpperCase() + d.slice(1, 3))
        return `Weekly on ${days.join(", ")}`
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

type TaskRowProps = {
  task: Task
  refetch: () => void
}

function TaskRow({ task, refetch }: TaskRowProps) {
  const { isAllDay, startTime, endTime } = getTaskTimes(task)
  const isRecurring = task.taskType === "instance" || task.taskType === "template"
  const priority = priorityConfig[task.priority]
  const status = statusConfig[task.status]

  return (
    <TableRow>
      <TableCell>
        <div className="flex items-center gap-2">
          {isRecurring ? (
            <div className="relative" title={getRecurrenceLabel(task.recurrence)}>
              <Repeat className="h-4 w-4 text-muted-foreground" />
            </div>
          ) : null}
          <div className="font-medium">{task.name}</div>
        </div>
        {task.description ? (
          <div className="max-w-[250px] truncate text-sm text-muted-foreground">{task.description}</div>
        ) : null}
        {isRecurring && task.recurrence ? (
          <div className="mt-1 text-xs text-muted-foreground">{getRecurrenceLabel(task.recurrence)}</div>
        ) : null}
      </TableCell>
      <TableCell>
        <div className="flex items-center gap-1 text-sm">
          <Calendar className="h-3 w-3 text-muted-foreground" />
          {formatDate(task.date)}
        </div>
        <div className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground">
          <Clock className="h-3 w-3" />
          {isAllDay ? (
            "All day"
          ) : startTime ? (
            <>
              {formatTime(startTime)}
              {endTime ? ` - ${formatTime(endTime)}` : null}
            </>
          ) : (
            "No time set"
          )}
        </div>
      </TableCell>
      <TableCell>
        <Badge variant={priority.variant}>{priority.label}</Badge>
      </TableCell>
      <TableCell>
        <Badge variant={status.variant}>{status.label}</Badge>
      </TableCell>
      <TableCell className="text-right">
        <TaskRowActions task={task} refetch={refetch} />
      </TableCell>
    </TableRow>
  )
}

const TABLE_HEADERS = (
  <>
    <TableHead>Task</TableHead>
    <TableHead>Date & Time</TableHead>
    <TableHead>Priority</TableHead>
    <TableHead>Status</TableHead>
    <TableHead className="text-right">Actions</TableHead>
  </>
)

const STATUS_OPTIONS = [
  { value: "all", label: "All Status" },
  { value: "pending", label: "Pending" },
  { value: "in_progress", label: "In Progress" },
  { value: "done", label: "Done" },
  { value: "archived", label: "Archived" },
]

const PRIORITY_OPTIONS = [
  { value: "all", label: "All Priority" },
  { value: "low", label: "Low" },
  { value: "medium", label: "Medium" },
  { value: "high", label: "High" },
]

export function TasksTable({ userId }: TasksTableProps) {
  const limit = useAtomValue(taskLimitAtom)
  const [page, setPage] = useAtom(taskPageAtom)
  const [search, setSearch] = useAtom(taskSearchAtom)
  const [statusFilter, setStatusFilter] = useAtom(taskStatusFilterAtom)
  const [priorityFilter, setPriorityFilter] = useAtom(taskPriorityFilterAtom)

  const skip = (page - 1) * limit

  const {
    data: result,
    isPending,
    refetch,
  } = useListTasksQuery(
    userId,
    limit,
    skip,
    search ?? undefined,
    statusFilter ?? undefined,
    priorityFilter ?? undefined
  )

  const tasks: Task[] = result?.tasks ?? []
  const total = result?.total ?? 0
  const totalPages = Math.ceil(total / limit)

  const handleStatusChange = (val: string) => setStatusFilter(val === "all" ? null : val)
  const handlePriorityChange = (val: string) => setPriorityFilter(val === "all" ? null : val)

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>Tasks</CardTitle>
        {userId ? <CreateTaskDialog userId={userId} onSuccess={() => refetch()} /> : null}
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <Input
            placeholder="Search tasks..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="max-w-xs"
          />
          <Select value={statusFilter ?? "all"} onValueChange={handleStatusChange}>
            <SelectTrigger className="w-[140px]">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              {STATUS_OPTIONS.map(opt => (
                <SelectItem key={opt.value} value={opt.value}>
                  {opt.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={priorityFilter ?? "all"} onValueChange={handlePriorityChange}>
            <SelectTrigger className="w-[140px]">
              <SelectValue placeholder="Priority" />
            </SelectTrigger>
            <SelectContent>
              {PRIORITY_OPTIONS.map(opt => (
                <SelectItem key={opt.value} value={opt.value}>
                  {opt.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>{TABLE_HEADERS}</TableRow>
            </TableHeader>
            <TableBody>
              {isPending ? (
                <TableRow>
                  <TableCell colSpan={5}>
                    <div className="space-y-3">
                      <Skeleton className="h-6 w-full" />
                      <Skeleton className="h-6 w-full" />
                      <Skeleton className="h-6 w-3/4" />
                    </div>
                  </TableCell>
                </TableRow>
              ) : tasks.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="h-24 text-center">
                    <div className="flex flex-col items-center gap-2 text-muted-foreground">
                      <Calendar className="h-8 w-8" />
                      <p>No tasks found</p>
                      <Button variant="outline" size="sm" asChild>
                        <CreateTaskDialog userId={userId} onSuccess={() => refetch()} />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                tasks.map(task => <TaskRow key={task._id} task={task} refetch={refetch} />)
              )}
            </TableBody>
          </Table>
        </div>

        {tasks.length > 0 ? (
          <div className="flex items-center justify-between">
            <div className="text-sm text-muted-foreground">
              Showing {Math.min(skip + 1, total)} to {Math.min(skip + limit, total)} of {total} tasks
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1}
              >
                Previous
              </Button>
              <div className="text-sm">
                Page {page} of {totalPages || 1}
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                disabled={page === totalPages || totalPages === 0}
              >
                Next
              </Button>
            </div>
          </div>
        ) : null}
      </CardContent>
    </Card>
  )
}
