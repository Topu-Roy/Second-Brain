"use client"

import { memo, useMemo } from "react"
import { type Id } from "@/convex/_generated/dataModel"
import { FileText, Link2, Plus } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"

interface Note {
  _id: Id<"note">
  title?: string
  content: string
  spaceId?: Id<"space">
  goalId?: Id<"goal">
  taskId?: Id<"task">
  updatedAt: number
}

interface NotesQuickAccessProps {
  notes: Note[]
  onNoteClick?: (noteId: Id<"note">) => void
  onNewNote?: () => void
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

export const NotesQuickAccess = memo(function NotesQuickAccess({
  notes,
  onNoteClick,
  onNewNote,
}: NotesQuickAccessProps) {
  const recentNotes = useMemo(() => {
    return [...notes].sort((a, b) => b.updatedAt - a.updatedAt).slice(0, 3)
  }, [notes])

  if (notes.length === 0) {
    return (
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">Notes</h2>
        </div>
        <Card className="p-4 text-center">
          <p className="text-sm text-muted-foreground">No notes yet</p>
          <Button variant="outline" size="sm" className="mt-2" onClick={onNewNote}>
            <Plus className="mr-1 h-4 w-4" /> New note
          </Button>
        </Card>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Notes</h2>
        <Button variant="ghost" size="sm" onClick={onNewNote}>
          <Plus className="mr-1 h-4 w-4" /> New note
        </Button>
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
              {(note.goalId || note.taskId) && (
                <Badge variant="outline" className="shrink-0 text-xs">
                  <Link2 className="mr-1 h-3 w-3" />
                  Linked
                </Badge>
              )}
            </div>
          </Card>
        ))}
      </div>
    </div>
  )
})
