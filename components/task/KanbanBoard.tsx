"use client"

import { useState } from "react"
import { type Doc } from "@/convex/_generated/dataModel"
import { DragDropProvider, DragOverlay } from "@dnd-kit/react"
import {
  useListTasksByStatusQuery,
  useUpdateTaskOrderMutation,
  useUpdateTaskStatusMutation,
} from "@/hooks/task/queries"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Spinner } from "@/components/ui/spinner"
import { CreateTaskDialog } from "./CreateTaskDialog"
import { KanbanColumn, KanbanColumnSkeleton } from "./KanbanColumn"
import { TaskCard } from "./TaskCard"

type TaskStatus = "pending" | "in_progress" | "done" | "archived"
type Task = Doc<"task">

const COLUMNS: { id: TaskStatus; title: string }[] = [
  { id: "pending", title: "To Do" },
  { id: "in_progress", title: "In Progress" },
  { id: "done", title: "Done" },
  { id: "archived", title: "Archived" },
]

type TasksByStatus = Record<TaskStatus, Task[]>

const emptyBoard: TasksByStatus = { pending: [], in_progress: [], done: [], archived: [] }

export function KanbanBoard({ userId }: { userId: string }) {
  const [search, setSearch] = useState("")
  const [priorityFilter, setPriorityFilter] = useState<string>("all")
  const [activeId, setActiveId] = useState<string | null>(null)
  const [optimisticBoard, setOptimisticBoard] = useState<TasksByStatus | null>(null)

  const {
    data: serverBoard,
    isPending,
    isError,
    isFetching,
    refetch,
  } = useListTasksByStatusQuery(userId, search || undefined, priorityFilter !== "all" ? priorityFilter : undefined)
  const updateStatusMutation = useUpdateTaskStatusMutation()
  const updateOrderMutation = useUpdateTaskOrderMutation()

  const board = (serverBoard ?? emptyBoard) as TasksByStatus
  const displayBoard = optimisticBoard ?? board

  const findTask = (id: string, boardData: TasksByStatus): Task | undefined => {
    for (const columnTasks of Object.values(boardData)) {
      const found = columnTasks.find(t => t._id === id)
      if (found) return found
    }
    return undefined
  }

  const handleDragStart = (event: { operation: { source: { id: string | number } | null } }) => {
    setActiveId(event.operation.source?.id != null ? String(event.operation.source.id) : null)
  }

  const handleDragEnd = (event: {
    operation: { source: { id: string | number } | null; target: { id: string | number } | null }
  }) => {
    const { operation } = event
    setActiveId(null)
    if (!operation.target || !operation.source) return

    const activeId = String(operation.source.id)
    const overId = String(operation.target.id)

    const activeTask = findTask(activeId, displayBoard)
    if (!activeTask) return

    const overColumn = COLUMNS.find(c => c.id === overId)
    const overTask = findTask(overId, displayBoard)

    let newStatus: TaskStatus | null = null

    if (overColumn) {
      newStatus = overColumn.id
    } else if (overTask) {
      newStatus = overTask.status as TaskStatus
    }

    if (!newStatus) return

    if (newStatus !== activeTask.status) {
      const prevBoard = displayBoard
      const movedTask = { ...activeTask, status: newStatus }
      setOptimisticBoard({
        ...prevBoard,
        [activeTask.status as TaskStatus]: prevBoard[activeTask.status as TaskStatus].filter(
          (t: Task) => t._id !== activeTask._id
        ),
        [newStatus]: [...prevBoard[newStatus], movedTask],
      })

      void updateStatusMutation
        .mutateAsync({ taskId: activeTask._id, status: newStatus })
        .then(() => {
          setOptimisticBoard(null)
          void refetch()
        })
        .catch(() => {
          setOptimisticBoard(null)
          void refetch()
        })
    } else if (overTask && overTask._id !== activeTask._id) {
      const columnTasks = displayBoard[newStatus]
      const oldIndex = columnTasks.findIndex(t => t._id === activeTask._id)
      const newIndex = columnTasks.findIndex(t => t._id === overTask._id)

      if (oldIndex !== -1 && newIndex !== -1 && oldIndex !== newIndex) {
        const reordered = [...columnTasks]
        const [movedTask] = reordered.splice(oldIndex, 1)
        reordered.splice(newIndex, 0, movedTask)

        const prevBoard = displayBoard
        setOptimisticBoard({
          ...prevBoard,
          [newStatus]: reordered,
        })

        const updates = reordered.map((task, index) =>
          updateOrderMutation.mutateAsync({ taskId: task._id, newOrder: index })
        )

        void Promise.allSettled(updates).then(() => {
          setOptimisticBoard(null)
          void refetch()
        })
      }
    }
  }

  const totalTasks = Object.values(displayBoard).reduce((sum, columnTasks) => sum + columnTasks.length, 0)

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative w-64">
          <Input
            placeholder="Search tasks..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pr-8"
          />
          {isFetching ? (
            <div className="absolute top-1/2 right-2 -translate-y-1/2">
              <Spinner className="h-4 w-4" />
            </div>
          ) : null}
        </div>
        <Select value={priorityFilter} onValueChange={setPriorityFilter}>
          <SelectTrigger className="w-40">
            <SelectValue placeholder="Priority" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Priority</SelectItem>
            <SelectItem value="low">Low</SelectItem>
            <SelectItem value="medium">Medium</SelectItem>
            <SelectItem value="high">High</SelectItem>
          </SelectContent>
        </Select>
        <CreateTaskDialog userId={userId} onSuccess={() => void refetch()} />
      </div>

      {isError ? (
        <div className="flex flex-col items-center justify-center py-12">
          <p className="text-muted-foreground">Failed to load tasks.</p>
          <Button variant="outline" className="mt-4" onClick={() => void refetch()}>
            Try again
          </Button>
        </div>
      ) : isPending ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
          {COLUMNS.map(column => (
            <KanbanColumnSkeleton key={column.id} />
          ))}
        </div>
      ) : totalTasks === 0 ? (
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <p className="text-muted-foreground">
            {search || priorityFilter !== "all"
              ? "No tasks match your filters."
              : "No tasks yet. Create one to get started."}
          </p>
        </div>
      ) : (
        <DragDropProvider onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
            {COLUMNS.map(column => {
              const columnTasks = displayBoard[column.id] || []
              return (
                <KanbanColumn
                  key={column.id}
                  id={column.id}
                  title={column.title}
                  taskIds={columnTasks.map(t => t._id)}
                  count={columnTasks.length}
                >
                  {columnTasks.map((task, index) => (
                    <TaskCard key={task._id} task={task} index={index} />
                  ))}
                  {columnTasks.length === 0 ? (
                    <div className="flex flex-1 items-center justify-center py-8 text-sm text-muted-foreground">
                      No tasks
                    </div>
                  ) : null}
                </KanbanColumn>
              )
            })}
          </div>

          <DragOverlay>
            {activeId
              ? (() => {
                  const task = findTask(activeId, displayBoard)
                  return task ? <TaskCard task={task} index={0} /> : null
                })()
              : null}
          </DragOverlay>
        </DragDropProvider>
      )}
    </div>
  )
}
