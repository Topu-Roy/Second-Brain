"use client"

import { useState } from "react"
import { useQueryClient } from "@tanstack/react-query"
import { type Id } from "@/convex/_generated/dataModel"
import { authClient } from "@/lib/auth-client"
import { useTodayTasksQuery, useUpcomingDaysTasksQuery } from "@/hooks/space/queries"
import { GoalsProgressSection } from "@/components/home/GoalsProgressSection"
import { Header } from "@/components/home/Header"
import { NotesQuickAccess } from "@/components/home/NotesQuickAccess"
import { PriorityInbox } from "@/components/home/PriorityInbox"
import { RecurringTasksStrip } from "@/components/home/RecurringTasksStrip"
import { SpaceBar } from "@/components/home/SpaceBar"
import { TimeBasedTaskView } from "@/components/home/TimeBasedTaskView"
import { TodayOverview } from "@/components/home/TodayOverview"
import { UpcomingDaysStrip } from "@/components/home/UpcomingDaysStrip"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"

export default function Home() {
  const queryClient = useQueryClient()
  const { data: session, isPending: sessionPending } = authClient.useSession()
  const [selectedSpaceId, setSelectedSpaceId] = useState<Id<"space"> | null>(null)
  const [selectedDate, setSelectedDate] = useState<number | null>(null)

  const userId = session?.user.id ?? ""

  const { data: todayTasksData, isPending: todayLoading } = useTodayTasksQuery(
    userId,
    selectedSpaceId ?? undefined
  )
  const { data: upcomingTasksData, isPending: upcomingLoading } = useUpcomingDaysTasksQuery(userId, 7)

  const isLoading = sessionPending

  function refreshTasks() {
    void queryClient.invalidateQueries({ queryKey: ["convex-query:api.tasks.listTasks"] })
    void queryClient.invalidateQueries({ queryKey: ["convex-query:api.tasks.getTodayTasks"] })
    void queryClient.invalidateQueries({ queryKey: ["convex-query:api.tasks.getUpcomingDaysTasks"] })
    void queryClient.invalidateQueries({ queryKey: ["convex-query:api.tasks.getUnscheduledTasks"] })
    void queryClient.invalidateQueries({ queryKey: ["convex-query:api.tasks.getOverdueTasks"] })
  }

  function refreshNotes() {
    void queryClient.invalidateQueries({ queryKey: ["convex-query:api.notes.listNotes"] })
  }

  const todayTasks = (todayTasksData ?? []).filter(
    t => t.status === "pending" || t.status === "in_progress" || t.status === "done" || t.status === "archived"
  )
  const upcomingTasks = (upcomingTasksData ?? []).filter(
    t => t.status === "pending" || t.status === "in_progress" || t.status === "done" || t.status === "archived"
  )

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
      <Header userId={userId} onSuccess={refreshTasks} />

      <TodayOverview userId={userId} spaceId={selectedSpaceId ?? undefined} />

      <SpaceBar userId={userId} selectedSpaceId={selectedSpaceId} onSelectSpace={setSelectedSpaceId} />

      {selectedDate ? (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">
              {new Date(selectedDate).toLocaleDateString("en-US", {
                weekday: "long",
                month: "long",
                day: "numeric",
              })}
            </h2>
            <Button variant="ghost" size="sm" onClick={() => setSelectedDate(null)}>
              Show Today&apos;s Tasks
            </Button>
          </div>
          <TimeBasedTaskView
            tasks={upcomingTasks.filter(t => {
              const taskDate = new Date(t.date)
              const selected = new Date(selectedDate)
              return taskDate.toDateString() === selected.toDateString()
            })}
            onSuccess={refreshTasks}
            isLoading={upcomingLoading}
          />
          <UpcomingDaysStrip
            tasks={upcomingTasks}
            selectedDate={selectedDate}
            onSelectDate={setSelectedDate}
            isLoading={upcomingLoading}
          />
          <NotesQuickAccess userId={userId} spaceId={selectedSpaceId ?? undefined} onSuccess={refreshNotes} />
          <PriorityInbox userId={session.user.id} onSuccess={refreshTasks} />
        </div>
      ) : (
        <>
          <TimeBasedTaskView tasks={todayTasks} onSuccess={refreshTasks} isLoading={todayLoading} />

          <RecurringTasksStrip tasks={todayTasks} onSuccess={refreshTasks} isLoading={todayLoading} />

          <UpcomingDaysStrip
            tasks={upcomingTasks}
            selectedDate={selectedDate}
            onSelectDate={setSelectedDate}
            isLoading={upcomingLoading}
          />

          <GoalsProgressSection userId={userId} spaceId={selectedSpaceId ?? undefined} />

          <NotesQuickAccess userId={userId} spaceId={selectedSpaceId ?? undefined} onSuccess={refreshNotes} />

          <PriorityInbox userId={userId} spaceId={selectedSpaceId ?? undefined} onSuccess={refreshTasks} />
        </>
      )}
    </div>
  )
}
