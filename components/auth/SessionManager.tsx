"use client"

import { useListAllSessionsQuery, useListCurrentSessionQuery } from "@/hooks/auth/queries"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { SessionManagement } from "./sessionManagement"

export function SessionManager() {
  const { data: sessions, isPending, isError } = useListAllSessionsQuery()
  const { data: currentSession } = useListCurrentSessionQuery()

  if (isPending) {
    return (
      <Card className="w-full">
        <CardHeader>
          <CardTitle className="text-2xl">Active Sessions</CardTitle>
          <CardDescription>Manage your active devices and sessions.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-3">
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-24 w-full" />
          </div>
        </CardContent>
      </Card>
    )
  }

  if (isError || sessions?.error) {
    return (
      <Card className="w-full">
        <CardHeader>
          <CardTitle className="text-2xl">Active Sessions</CardTitle>
          <CardDescription>Manage your active devices and sessions.</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-destructive">Error fetching sessions. Please try again.</p>
        </CardContent>
      </Card>
    )
  }

  if (!sessions?.data?.length) {
    return (
      <Card className="w-full">
        <CardHeader>
          <CardTitle className="text-2xl">Active Sessions</CardTitle>
          <CardDescription>Manage your active devices and sessions.</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">No active sessions found.</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="text-2xl">Active Sessions</CardTitle>
        <CardDescription>Manage your active devices and sessions.</CardDescription>
      </CardHeader>
      <CardContent>
        <SessionManagement
          currentSessionToken={currentSession?.data?.session.token ?? ""}
          sessions={sessions.data}
        />
      </CardContent>
    </Card>
  )
}
