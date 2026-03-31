"use client"

import { type Id } from "@/convex/_generated/dataModel"
import { Clock, FileText, Link2, MoreHorizontal, Trash2 } from "lucide-react"
import { useDeleteNoteMutation } from "@/hooks/note/queries"
import { EditNoteDialog } from "@/components/notes/EditNoteDialog"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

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

type NoteCardProps = {
  note: Note
  onDelete: () => void
  onEdit: () => void
}

function getNoteTitle(note: Note): string {
  if (note.title) return note.title
  const firstLine = note.content.split("\n")[0]
  return firstLine.slice(0, 60) + (firstLine.length > 60 ? "..." : "")
}

function getNotePreview(note: Note): string {
  if (note.title && note.content) return note.content.slice(0, 120) + (note.content.length > 120 ? "..." : "")
  const content = note.title ?? note.content
  return content.slice(0, 120) + (content.length > 120 ? "..." : "")
}

function formatFullTime(timestamp: number): string {
  return new Date(timestamp).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  })
}

function formatFullDate(timestamp: number): string {
  return new Date(timestamp).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  })
}

export function NoteCard({ note, onDelete, onEdit }: NoteCardProps) {
  const deleteMutation = useDeleteNoteMutation()

  function handleDelete() {
    void deleteMutation.mutateAsync({ noteId: note._id }).then(() => {
      onDelete()
    })
  }

  const createdDate = note.createdAt ? formatFullDate(note.createdAt) : null
  const createdTime = note.createdAt ? formatFullTime(note.createdAt) : null
  const updatedDate = formatFullDate(note.updatedAt)
  const updatedTime = formatFullTime(note.updatedAt)
  const isEdited = note.createdAt !== undefined && note.updatedAt !== note.createdAt

  return (
    <div className="group rounded-lg border bg-card p-4 transition-colors hover:bg-accent/50">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 flex-1 items-start gap-3">
          <FileText className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
          <div className="min-w-0 flex-1">
            <h3 className="truncate font-medium">{getNoteTitle(note)}</h3>
            {getNotePreview(note) ? (
              <p className="mt-1 text-sm text-muted-foreground">{getNotePreview(note)}</p>
            ) : null}
            <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
              <span className="flex items-center gap-1">
                <Clock className="h-3 w-3" />
                Created {createdDate ?? updatedDate} at {createdTime ?? updatedTime}
              </span>
              {isEdited ? (
                <span className="flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  Edited {updatedDate} at {updatedTime}
                </span>
              ) : null}
              {(note.goalId ?? note.taskId) ? (
                <Badge variant="outline" className="text-xs">
                  <Link2 className="mr-1 h-3 w-3" />
                  Linked
                </Badge>
              ) : null}
            </div>
          </div>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 shrink-0 opacity-0 transition-opacity group-hover:opacity-100"
            >
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem asChild>
              <EditNoteDialog noteId={note._id} title={note.title} content={note.content} onSuccess={onEdit} />
            </DropdownMenuItem>
            <DropdownMenuItem className="text-destructive focus:text-destructive" onClick={handleDelete}>
              <Trash2 className="mr-2 h-4 w-4" />
              Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  )
}
