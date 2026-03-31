"use client"

import { useState } from "react"
import { LayoutGrid, List, Loader2 } from "lucide-react"
import { authClient } from "@/lib/auth-client"
import { KanbanBoard } from "@/components/task/KanbanBoard"
import { TasksTable } from "@/components/task/TasksTable"
import { Button } from "@/components/ui/button"

type ViewMode = "table" | "kanban"

export default function TasksPage() {
  const [viewMode, setViewMode] = useState<ViewMode>("kanban")
  const { data: session, isPending } = authClient.useSession()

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
        <p className="text-muted-foreground">Please sign in to view your tasks.</p>
      </div>
    )
  }

  return (
    <div className="container mx-auto py-8">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Tasks</h1>
        <div className="flex items-center gap-2">
          <Button
            variant={viewMode === "table" ? "default" : "outline"}
            size="sm"
            onClick={() => setViewMode("table")}
          >
            <List className="mr-2 h-4 w-4" />
            List
          </Button>
          <Button
            variant={viewMode === "kanban" ? "default" : "outline"}
            size="sm"
            onClick={() => setViewMode("kanban")}
          >
            <LayoutGrid className="mr-2 h-4 w-4" />
            Kanban
          </Button>
        </div>
      </div>

      {viewMode === "table" ? <TasksTable userId={session.user.id} /> : <KanbanBoard userId={session.user.id} />}
    </div>
  )
}
