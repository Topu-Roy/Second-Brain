"use client"

import { useCallback, useMemo, useState } from "react"
import { type Id } from "@/convex/_generated/dataModel"
import { authClient } from "@/lib/auth-client"
import { useGoalsWithProgressQuery } from "@/hooks/goal/queries"
import { useNotesQuery } from "@/hooks/note/queries"
import {
  useOverdueTasksQuery,
  useSpacesQuery,
  useTodayTasksQuery,
  useUnscheduledTasksQuery,
  useUpcomingDaysTasksQuery,
} from "@/hooks/space/queries"
import { GoalsProgressSection } from "@/components/home/GoalsProgressSection"
import { Header } from "@/components/home/Header"
import { NotesQuickAccess } from "@/components/home/NotesQuickAccess"
import { PriorityInbox } from "@/components/home/PriorityInbox"
import { RecurringTasksStrip } from "@/components/home/RecurringTasksStrip"
import { SpaceBar } from "@/components/home/SpaceBar"
import { TimeBasedTaskView } from "@/components/home/TimeBasedTaskView"
import { TodayOverview } from "@/components/home/TodayOverview"
import { UpcomingDaysStrip } from "@/components/home/UpcomingDaysStrip"
import { Spinner } from "@/components/ui/spinner"

export default function Home() {
  const { data: session, isPending: sessionPending } = authClient.useSession()
  const [selectedSpaceId, setSelectedSpaceId] = useState<Id<"space"> | null>(null)
  const [selectedDate, setSelectedDate] = useState<number | null>(null)

  const userId = session?.user.id ?? ""

  const { data: spacesData, isPending: spacesLoading } = useSpacesQuery(userId)
  const { data: todayTasksData, isPending: todayLoading } = useTodayTasksQuery(
    userId,
    selectedSpaceId ?? undefined
  )
  const { data: upcomingTasksData, isPending: upcomingLoading } = useUpcomingDaysTasksQuery(userId, 7)
  const { data: unscheduledTasksData, isPending: unscheduledLoading } = useUnscheduledTasksQuery(userId)
  const { data: overdueTasksData, isPending: overdueLoading } = useOverdueTasksQuery(userId)
  const { data: goalsData, isPending: goalsLoading } = useGoalsWithProgressQuery(userId)
  const { data: notesData, isPending: notesLoading } = useNotesQuery(userId)

  const isLoading =
    sessionPending ||
    spacesLoading ||
    todayLoading ||
    upcomingLoading ||
    unscheduledLoading ||
    overdueLoading ||
    goalsLoading ||
    notesLoading

  const refreshData = useCallback(() => {
    window.location.reload()
  }, [])

  const todayTasks = useMemo(() => todayTasksData ?? [], [todayTasksData])
  const upcomingTasks = useMemo(() => upcomingTasksData ?? [], [upcomingTasksData])
  const unscheduledTasks = useMemo(() => unscheduledTasksData ?? [], [unscheduledTasksData])
  const overdueTasks = useMemo(() => overdueTasksData ?? [], [overdueTasksData])
  const goals = useMemo(() => goalsData ?? [], [goalsData])
  const notes = useMemo(() => notesData ?? [], [notesData])

  const filteredGoals = useMemo(() => {
    if (!selectedSpaceId) return goals
    return goals.filter(g => g.spaceId === selectedSpaceId)
  }, [goals, selectedSpaceId])

  const filteredNotes = useMemo(() => {
    if (!selectedSpaceId) return notes
    return notes.filter(n => n.spaceId === selectedSpaceId)
  }, [notes, selectedSpaceId])

  const filteredUnscheduled = useMemo(() => {
    if (!selectedSpaceId) return unscheduledTasks
    return unscheduledTasks.filter(t => t.spaceId === selectedSpaceId)
  }, [unscheduledTasks, selectedSpaceId])

  const todayOverviewData = useMemo(() => {
    const total = todayTasks.length
    const completed = todayTasks.filter(t => t.status === "done").length
    const overdue = overdueTasks.length
    const highPriority = todayTasks.filter(t => t.priority === "high" && t.status !== "done").length
    return { total, completed, overdue, highPriority }
  }, [todayTasks, overdueTasks])

  const taskCountsBySpace = useMemo(() => {
    const counts: Record<string, number> = {}
    todayTasks.forEach(task => {
      if (task.spaceId) {
        counts[task.spaceId] = (counts[task.spaceId] ?? 0) + 1
      }
    })
    return counts
  }, [todayTasks])

  if (isLoading) {
    return (
      <div className="flex h-[50vh] items-center justify-center">
        <Spinner />
      </div>
    )
  }

  if (!session) {
    return (
      <div className="flex h-[50vh] items-center justify-center">
        <p className="text-muted-foreground">Please sign in to view your tasks.</p>
      </div>
    )
  }

  return (
    <div className="container mx-auto max-w-4xl space-y-6 py-6">
      <Header
        userId={userId}
        onSuccess={refreshData}
        taskCount={todayOverviewData.total}
        completedCount={todayOverviewData.completed}
      />

      <TodayOverview
        totalTasks={todayOverviewData.total}
        completedTasks={todayOverviewData.completed}
        overdueCount={todayOverviewData.overdue}
        highPriorityPending={todayOverviewData.highPriority}
      />

      <SpaceBar
        spaces={(spacesData ?? []) as Array<{ _id: Id<"space">; name: string; type: string; order?: number }>}
        selectedSpaceId={selectedSpaceId}
        onSelectSpace={setSelectedSpaceId}
        taskCounts={taskCountsBySpace}
      />

      {selectedDate ? (
        <div className="space-y-2">
          <h2 className="text-lg font-semibold">
            {new Date(selectedDate).toLocaleDateString("en-US", {
              weekday: "long",
              month: "long",
              day: "numeric",
            })}
          </h2>
          <TimeBasedTaskView
            tasks={todayTasks.filter(t => {
              const taskDate = new Date(t.date)
              const selected = new Date(selectedDate)
              return taskDate.toDateString() === selected.toDateString()
            })}
            onSuccess={refreshData}
          />
        </div>
      ) : (
        <>
          <TimeBasedTaskView tasks={todayTasks} onSuccess={refreshData} />

          <RecurringTasksStrip tasks={todayTasks} onSuccess={refreshData} />

          <UpcomingDaysStrip tasks={upcomingTasks} selectedDate={selectedDate} onSelectDate={setSelectedDate} />

          <GoalsProgressSection goals={filteredGoals} />

          <NotesQuickAccess notes={filteredNotes} userId={userId} onSuccess={refreshData} />

          <PriorityInbox tasks={filteredUnscheduled} onSuccess={refreshData} />
        </>
      )}
    </div>
  )
}
