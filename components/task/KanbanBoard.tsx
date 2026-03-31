"use client"

import { useState } from "react"
import {
  closestCorners,
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from "@dnd-kit/core"
import { sortableKeyboardCoordinates } from "@dnd-kit/sortable"
import {
  useListTasksByStatusQuery,
  useUpdateTaskStatusMutation,
  type Task,
  type TaskStatus,
} from "@/hooks/task/queries"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Spinner } from "@/components/ui/spinner"
import { KanbanColumn, KanbanColumnSkeleton } from "./KanbanColumn"
import { TaskCard } from "./TaskCard"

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
  const [hasLoadedOnce, setHasLoadedOnce] = useState(false)
  const [clientBoard, setClientBoard] = useState<TasksByStatus>(emptyBoard)

  const {
    data: serverBoard,
    isPending,
    isError,
    isFetching,
    refetch,
  } = useListTasksByStatusQuery(userId, search || undefined, priorityFilter !== "all" ? priorityFilter : undefined)
  const updateStatusMutation = useUpdateTaskStatusMutation()

  if (!hasLoadedOnce && serverBoard) {
    setClientBoard(serverBoard)
    setHasLoadedOnce(true)
  }

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  )

  const findTask = (id: string, board: TasksByStatus): Task | undefined => {
    for (const columnTasks of Object.values(board)) {
      const found = columnTasks.find(t => t._id === id)
      if (found) return found
    }
    return undefined
  }

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id as string)
  }

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event
    setActiveId(null)

    if (!over) return

    const activeId = active.id as string
    const overId = over.id as string

    const activeTask = findTask(activeId, clientBoard)
    if (!activeTask) return

    const overColumn = COLUMNS.find(c => c.id === overId)
    const overTask = findTask(overId, clientBoard)

    let newStatus: TaskStatus | null = null

    if (overColumn) {
      newStatus = overColumn.id
    } else if (overTask) {
      newStatus = overTask.status
    }

    if (newStatus && newStatus !== activeTask.status) {
      setClientBoard(prev => {
        const oldColumn = prev[activeTask.status].filter(t => t._id !== activeId)
        const newColumn = [...prev[newStatus], { ...activeTask, status: newStatus }]
        return {
          ...prev,
          [activeTask.status]: oldColumn,
          [newStatus]: newColumn,
        }
      })

      void updateStatusMutation
        .mutateAsync({ taskId: activeTask._id, status: newStatus })
        .then(() => {
          void refetch()
        })
        .catch(() => {
          void refetch()
        })
    }
  }

  if (isPending && !hasLoadedOnce) {
    return (
      <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
        {COLUMNS.map(column => (
          <KanbanColumnSkeleton key={column.id} />
        ))}
      </div>
    )
  }

  if (isError) {
    return (
      <div className="flex flex-col items-center justify-center py-12">
        <p className="text-muted-foreground">Failed to load tasks.</p>
        <Button variant="outline" className="mt-4" onClick={() => void refetch()}>
          Try again
        </Button>
      </div>
    )
  }

  const totalTasks = Object.values(clientBoard).reduce((sum, columnTasks) => sum + columnTasks.length, 0)

  if (totalTasks === 0) {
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
        </div>
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <p className="text-muted-foreground">
            {search || priorityFilter !== "all"
              ? "No tasks match your filters."
              : "No tasks yet. Create one to get started."}
          </p>
        </div>
      </div>
    )
  }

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
      </div>

      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
          {COLUMNS.map(column => {
            const columnTasks = clientBoard[column.id] || []
            return (
              <KanbanColumn
                key={column.id}
                id={column.id}
                title={column.title}
                taskIds={columnTasks.map(t => t._id)}
                count={columnTasks.length}
              >
                {columnTasks.map(task => (
                  <TaskCard key={task._id} task={task} />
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
                const task = findTask(activeId, clientBoard)
                return task ? <TaskCard task={task} isDragging /> : null
              })()
            : null}
        </DragOverlay>
      </DndContext>
    </div>
  )
}
