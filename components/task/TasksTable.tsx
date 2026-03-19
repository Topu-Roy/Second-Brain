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
import { useListTasksQuery, type Task } from "@/hooks/task/queries"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { CreateTaskDialog } from "./CreateTaskDialog"
import { TaskRowActions } from "./TaskRowActions"

interface TasksTableProps {
  userId: string
}

const priorityColors = {
  low: "secondary",
  medium: "default",
  high: "destructive",
} as const

const statusColors = {
  pending: "outline",
  in_progress: "default",
  done: "secondary",
  archived: "outline",
} as const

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

  const formatDate = (timestamp: number) => dayjs(timestamp).format("MMM D, YYYY")
  const formatTime = (timestamp: number) => dayjs(timestamp).format("h:mm A")

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>Task Management</CardTitle>
        {userId && <CreateTaskDialog userId={userId} onSuccess={() => refetch()} />}
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <Input
            placeholder="Search tasks..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="max-w-xs"
          />
          <Select value={statusFilter ?? "all"} onValueChange={val => setStatusFilter(val === "all" ? null : val)}>
            <SelectTrigger className="w-[140px]">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="in_progress">In Progress</SelectItem>
              <SelectItem value="done">Done</SelectItem>
              <SelectItem value="archived">Archived</SelectItem>
            </SelectContent>
          </Select>
          <Select
            value={priorityFilter ?? "all"}
            onValueChange={val => setPriorityFilter(val === "all" ? null : val)}
          >
            <SelectTrigger className="w-[140px]">
              <SelectValue placeholder="Priority" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Priority</SelectItem>
              <SelectItem value="low">Low</SelectItem>
              <SelectItem value="medium">Medium</SelectItem>
              <SelectItem value="high">High</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Title</TableHead>
                <TableHead>Date & Time</TableHead>
                <TableHead>Priority</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Tags</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isPending ? (
                <TableRow>
                  <TableCell colSpan={6} className="h-24 text-center">
                    Loading tasks...
                  </TableCell>
                </TableRow>
              ) : tasks.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="h-24 text-center">
                    No tasks found.
                  </TableCell>
                </TableRow>
              ) : (
                tasks.map(task => (
                  <TableRow key={task._id}>
                    <TableCell>
                      <div className="font-medium">{task.name}</div>
                      {task.description && (
                        <div className="max-w-[200px] truncate text-sm text-muted-foreground">
                          {task.description}
                        </div>
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="text-sm">{formatDate(task.date)}</div>
                      <div className="text-xs text-muted-foreground">
                        {task.isAllDay ? (
                          "All day"
                        ) : task.startTime ? (
                          <>
                            {formatTime(task.startTime)}
                            {task.endTime && ` - ${formatTime(task.endTime)}`}
                          </>
                        ) : (
                          "No time set"
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant={priorityColors[task.priority]}>{task.priority}</Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant={statusColors[task.status]}>{task.status.replace("_", " ")}</Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1">
                        {task.tags.slice(0, 3).map(tag => (
                          <Badge key={tag} variant="outline" className="text-xs">
                            {tag}
                          </Badge>
                        ))}
                        {task.tags.length > 3 && (
                          <Badge variant="outline" className="text-xs">
                            +{task.tags.length - 3}
                          </Badge>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <TaskRowActions task={task} refetch={refetch} />
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>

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
      </CardContent>
    </Card>
  )
}
