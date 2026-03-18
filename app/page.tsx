"use client"

import * as React from "react"
import dayjs from "dayjs"
import { ChevronLeft, ChevronRight, Plus } from "lucide-react"
import {
  useCreateTask,
  useDeleteTask,
  useSetStatus,
  useTasks,
  useUpdateTask,
  type CreateTaskInput,
  type Task,
} from "@/hooks/tasks"
import { TaskCalendar, TaskCard, TaskDialog } from "@/components/tasks"
import { Button } from "@/components/ui/button"

export default function HomePage() {
  const [selectedDate, setSelectedDate] = React.useState(() => dayjs().startOf("day").valueOf())
  const [dialogOpen, setDialogOpen] = React.useState(false)
  const [selectedTask, setSelectedTask] = React.useState<Task | null>(null)
  const [initialSlotDate, setInitialSlotDate] = React.useState<number>()
  const [initialSlotTime, setInitialSlotTime] = React.useState<number>()
  const [isSubmitting, setIsSubmitting] = React.useState(false)

  const tasks = useTasks(selectedDate)
  const createTask = useCreateTask()
  const updateTask = useUpdateTask()
  const deleteTask = useDeleteTask()
  const setStatus = useSetStatus()

  const handleSelectTask = (task: Task) => {
    setSelectedTask(task)
    setInitialSlotDate(undefined)
    setInitialSlotTime(undefined)
    setDialogOpen(true)
  }

  const handleSelectSlot = (date: number, startTime: number | undefined) => {
    setSelectedTask(null)
    setInitialSlotDate(date)
    setInitialSlotTime(startTime)
    setDialogOpen(true)
  }

  const handleSubmit = async (data: CreateTaskInput) => {
    setIsSubmitting(true)
    try {
      if (selectedTask) {
        await updateTask({
          taskId: selectedTask._id,
          ...data,
        })
      } else {
        await createTask(data)
      }
      setDialogOpen(false)
      setSelectedTask(null)
    } catch (error) {
      console.error("Failed to save task:", error)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDelete = async () => {
    if (!selectedTask) return
    try {
      await deleteTask({ taskId: selectedTask._id })
      setDialogOpen(false)
      setSelectedTask(null)
    } catch (error) {
      console.error("Failed to delete task:", error)
    }
  }

  const handleStatusChange = async (task: Task, status: Task["status"]) => {
    try {
      await setStatus({ taskId: task._id, status })
    } catch (error) {
      console.error("Failed to update status:", error)
    }
  }

  return (
    <div className="flex h-screen flex-col">
      <header className="flex items-center justify-between border-b px-6 py-4">
        <div className="flex items-center gap-4">
          <h1 className="text-lg font-semibold">Second Brain</h1>
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setSelectedDate(d => dayjs(d).subtract(1, "day").valueOf())}
            >
              <ChevronLeft className="size-4" />
            </Button>
            <span className="min-w-40 text-center text-sm font-medium">
              {dayjs(selectedDate).format("MMMM D, YYYY")}
            </span>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setSelectedDate(d => dayjs(d).add(1, "day").valueOf())}
            >
              <ChevronRight className="size-4" />
            </Button>
          </div>
        </div>
        <Button onClick={() => handleSelectSlot(selectedDate, undefined)}>
          <Plus className="mr-2 size-4" />
          Add Task
        </Button>
      </header>

      <main className="flex flex-1 overflow-hidden">
        <div className="flex-1 border-r">
          <TaskCalendar
            tasks={tasks ?? []}
            selectedDate={selectedDate}
            onSelectDate={setSelectedDate}
            onSelectTask={handleSelectTask}
            onSelectSlot={handleSelectSlot}
            className="bg-black"
          />
        </div>

        <aside className="w-80 overflow-y-auto p-4">
          <h2 className="mb-4 text-sm font-medium">Tasks for Today</h2>
          <div className="space-y-3">
            {tasks?.length === 0 && (
              <p className="text-sm text-muted-foreground">
                No tasks for this day. Click on the calendar or press &quot;Add Task&quot; to create one.
              </p>
            )}
            {tasks?.map(task => (
              <div key={task._id} className="space-y-2">
                <TaskCard task={task} onClick={() => handleSelectTask(task)} />
                {task.status !== "done" && task.status !== "archived" && (
                  <div className="flex gap-1">
                    <Button
                      size="xs"
                      variant="ghost"
                      onClick={() => handleStatusChange(task, "in_progress")}
                      disabled={task.status === "in_progress"}
                    >
                      Start
                    </Button>
                    <Button size="xs" variant="ghost" onClick={() => handleStatusChange(task, "done")}>
                      Done
                    </Button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </aside>
      </main>

      <TaskDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        initialTask={selectedTask ?? undefined}
        initialDate={initialSlotDate}
        initialStartTime={initialSlotTime}
        onSubmit={handleSubmit}
        onDelete={handleDelete}
        isLoading={isSubmitting}
      />
    </div>
  )
}
