"use client"

import { type Id } from "@/convex/_generated/dataModel"
import { FileText, Link2 } from "lucide-react"
import { useNotesQuery } from "@/hooks/note/queries"
import { CreateNoteDialog } from "@/components/note/CreateNoteDialog"
import { Badge } from "@/components/ui/badge"
import { Card } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"

interface Note {
  _id: Id<"note">
  title?: string
  content: string
  spaceId?: Id<"space">
  goalId?: Id<"goal">
  taskId?: Id<"task">
  updatedAt: number
}

type NotesQuickAccessProps = {
  userId: string
  spaceId?: Id<"space">
  onNoteClick?: (noteId: Id<"note">) => void
  onSuccess?: () => void
}

function formatRelativeTime(timestamp: number): string {
  const now = Date.now()
  const diff = now - timestamp

  const minutes = Math.floor(diff / (1000 * 60))
  const hours = Math.floor(diff / (1000 * 60 * 60))
  const days = Math.floor(diff / (1000 * 60 * 60 * 24))

  if (minutes < 1) return "Just now"
  if (minutes < 60) return `${minutes}m ago`
  if (hours < 24) return `${hours}h ago`
  if (days < 7) return `${days}d ago`

  return new Date(timestamp).toLocaleDateString()
}

function getNoteTitle(note: Note): string {
  if (note.title) return note.title
  const firstLine = note.content.split("\n")[0]
  return firstLine.slice(0, 50) + (firstLine.length > 50 ? "..." : "")
}

function NotesSkeleton() {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <Skeleton className="h-6 w-16" />
        <Skeleton className="h-8 w-24" />
      </div>
      <div className="grid gap-2">
        <Card className="p-3">
          <div className="flex items-start gap-2">
            <Skeleton className="mt-0.5 h-4 w-4" />
            <div className="flex-1 space-y-1">
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-3 w-1/2" />
            </div>
          </div>
        </Card>
        <Card className="p-3">
          <div className="flex items-start gap-2">
            <Skeleton className="mt-0.5 h-4 w-4" />
            <div className="flex-1 space-y-1">
              <Skeleton className="h-4 w-1/2" />
              <Skeleton className="h-3 w-1/3" />
            </div>
          </div>
        </Card>
      </div>
    </div>
  )
}

function noopCallback() {
  void 0
}

export function NotesQuickAccess({ userId, spaceId, onNoteClick, onSuccess }: NotesQuickAccessProps) {
  const { data: notesData, isPending: isLoading } = useNotesQuery(userId)

  const notes = (notesData ?? []) as Note[]
  const filteredNotes = spaceId ? notes.filter(n => n.spaceId === spaceId) : notes

  if (isLoading) {
    return <NotesSkeleton />
  }

  const recentNotes = [...notes].sort((a, b) => b.updatedAt - a.updatedAt).slice(0, 3)

  if (filteredNotes.length === 0) {
    return (
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">Notes</h2>
        </div>
        <Card className="p-4 text-center">
          <p className="text-sm text-muted-foreground">No notes yet</p>
          <CreateNoteDialog
            userId={userId}
            onSuccess={onSuccess ?? noopCallback}
            triggerVariant="outline"
            triggerSize="sm"
            showLabel={true}
          />
        </Card>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Notes</h2>
        <CreateNoteDialog
          userId={userId}
          onSuccess={onSuccess ?? noopCallback}
          triggerVariant="ghost"
          triggerSize="sm"
          showLabel={true}
        />
      </div>

      <div className="grid gap-2">
        {recentNotes.map(note => (
          <Card
            key={note._id}
            className="cursor-pointer p-3 transition-colors hover:bg-muted/50"
            onClick={() => onNoteClick?.(note._id)}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex min-w-0 items-start gap-2">
                <FileText className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{getNoteTitle(note)}</p>
                  <p className="text-xs text-muted-foreground">{formatRelativeTime(note.updatedAt)}</p>
                </div>
              </div>
              {note.goalId || note.taskId ? (
                <Badge variant="outline" className="shrink-0 text-xs">
                  <Link2 className="mr-1 h-3 w-3" />
                  Linked
                </Badge>
              ) : null}
            </div>
          </Card>
        ))}
      </div>
    </div>
  )
}
