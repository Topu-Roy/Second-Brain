"use client"

import { Loader2 } from "lucide-react"
import { authClient } from "@/lib/auth-client"
import { TasksTable } from "@/components/task/TasksTable"

export default function TasksPage() {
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
      <TasksTable userId={session.user.id} />
    </div>
  )
}
