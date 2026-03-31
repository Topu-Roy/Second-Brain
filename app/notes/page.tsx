"use client"

import { useState } from "react"
import { type Id } from "@/convex/_generated/dataModel"
import { Search, X } from "lucide-react"
import { authClient } from "@/lib/auth-client"
import { useAllNotesQuery, useSearchNotesQuery } from "@/hooks/note/queries"
import { CreateNoteDialog } from "@/components/note/CreateNoteDialog"
import { NotesByDate } from "@/components/notes/NotesByDate"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Spinner } from "@/components/ui/spinner"

type Note = {
  _id: Id<"note">
  title?: string
  content: string
  spaceId?: Id<"space">
  goalId?: Id<"goal">
  taskId?: Id<"task">
  createdAt?: number
  updatedAt: number
}

type NoteGroup = {
  date: string
  dateLabel: string
  notes: Note[]
}

function groupNotesByDate(notes: Note[]): NoteGroup[] {
  const groups: Record<string, Note[]> = {}

  for (const note of notes) {
    const date = new Date(note.updatedAt)
    const dateKey = date.toISOString().split("T")[0]

    if (!groups[dateKey]) {
      groups[dateKey] = []
    }
    groups[dateKey].push(note)
  }

  const sortedKeys = Object.keys(groups).sort((a, b) => b.localeCompare(a))

  return sortedKeys.map(key => {
    const date = new Date(key + "T00:00:00")
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const yesterday = new Date(today)
    yesterday.setDate(yesterday.getDate() - 1)

    let dateLabel: string
    if (key === today.toISOString().split("T")[0]) {
      dateLabel = "Today"
    } else if (key === yesterday.toISOString().split("T")[0]) {
      dateLabel = "Yesterday"
    } else {
      dateLabel = date.toLocaleDateString("en-US", {
        weekday: "long",
        month: "long",
        day: "numeric",
        year: date.getFullYear() !== today.getFullYear() ? "numeric" : undefined,
      })
    }

    return {
      date: key,
      dateLabel,
      notes: groups[key],
    }
  })
}

export default function NotesPage() {
  const { data: session, isPending: sessionPending } = authClient.useSession()
  const [refreshKey, setRefreshKey] = useState(0)
  const [searchQuery, setSearchQuery] = useState("")

  const userId = session?.user.id ?? ""

  const isSearching = searchQuery.trim().length > 0
  const { data: allNotesData, isPending: allNotesPending } = useAllNotesQuery(userId)
  const { data: searchedNotesData, isPending: searchPending } = useSearchNotesQuery(userId, searchQuery)

  const notes = ((isSearching ? searchedNotesData : allNotesData) ?? []) as Note[]
  const groups = groupNotesByDate(notes)
  const isLoading = sessionPending || (isSearching ? searchPending : allNotesPending)

  function handleRefresh() {
    setRefreshKey(prev => prev + 1)
  }

  if (sessionPending) {
    return (
      <div className="flex h-[50vh] items-center justify-center">
        <Spinner />
      </div>
    )
  }

  if (!session) {
    return (
      <div className="flex h-[50vh] items-center justify-center">
        <p className="text-muted-foreground">Please sign in to view your notes.</p>
      </div>
    )
  }

  return (
    <div className="container mx-auto max-w-3xl space-y-6 py-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Notes</h1>
          <p className="text-sm text-muted-foreground">
            {notes.length} note{notes.length !== 1 ? "s" : ""} total
            {isSearching ? ` matching "${searchQuery}"` : null}
          </p>
        </div>
        <CreateNoteDialog userId={userId} onSuccess={handleRefresh} triggerVariant="default" showLabel={true} />
      </div>

      <div className="relative">
        <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Search notes..."
          value={searchQuery}
          onChange={e => setSearchQuery(e.target.value)}
          className="pl-10"
        />
        {searchQuery ? (
          <Button
            variant="ghost"
            size="icon"
            className="absolute top-1/2 right-1 h-6 w-6 -translate-y-1/2"
            onClick={() => setSearchQuery("")}
          >
            <X className="h-3 w-3" />
          </Button>
        ) : null}
      </div>

      <NotesByDate
        key={refreshKey}
        groups={groups}
        onDelete={handleRefresh}
        onEdit={handleRefresh}
        isLoading={isLoading}
      />
    </div>
  )
}
