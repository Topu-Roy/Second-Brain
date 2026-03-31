"use client"

import { type Id } from "@/convex/_generated/dataModel"
import { FileText } from "lucide-react"
import { NoteCard } from "@/components/notes/NoteCard"
import { Skeleton } from "@/components/ui/skeleton"

type NotesByDateSkeletonProps = {
  count?: number
}

export function NotesByDateSkeleton({ count = 3 }: NotesByDateSkeletonProps) {
  return (
    <div className="space-y-3">
      <Skeleton className="h-5 w-28" />
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="rounded-lg border p-4">
          <div className="flex items-start gap-3">
            <Skeleton className="mt-0.5 h-4 w-4" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-3 w-full" />
              <Skeleton className="h-3 w-1/2" />
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}

type NoteGroup = {
  date: string
  dateLabel: string
  notes: Array<{
    _id: Id<"note">
    title?: string
    content: string
    spaceId?: Id<"space">
    goalId?: Id<"goal">
    taskId?: Id<"task">
    updatedAt: number
  }>
}

type NotesByDateProps = {
  groups: NoteGroup[]
  onDelete: () => void
  onEdit: () => void
  isLoading: boolean
}

export function NotesByDate({ groups, onDelete, onEdit, isLoading }: NotesByDateProps) {
  if (isLoading) {
    return <NotesByDateSkeleton />
  }

  if (groups.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-lg border border-dashed py-16 text-center">
        <FileText className="mb-3 h-10 w-10 text-muted-foreground/50" />
        <p className="text-sm font-medium">No notes yet</p>
        <p className="text-sm text-muted-foreground">Create your first note to get started</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {groups.map(group => (
        <div key={group.date} className="space-y-3">
          <h2 className="text-sm font-medium text-muted-foreground">{group.dateLabel}</h2>
          <div className="space-y-2">
            {group.notes.map(note => (
              <NoteCard key={note._id} note={note} onDelete={onDelete} onEdit={onEdit} />
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}
