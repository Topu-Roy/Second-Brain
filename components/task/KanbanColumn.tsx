"use client"

import { useDroppable } from "@dnd-kit/core"
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"

type KanbanColumnProps = {
  id: string
  title: string
  taskIds: string[]
  children: React.ReactNode
  count: number
}

export function KanbanColumn({ id, title, taskIds, children, count }: KanbanColumnProps) {
  const { setNodeRef, isOver } = useDroppable({
    id,
  })

  return (
    <div
      ref={setNodeRef}
      className={cn(
        "flex h-full min-h-[200px] flex-col rounded-lg border bg-muted/30 transition-colors",
        isOver ? "ring-2 ring-primary" : null
      )}
    >
      <div className="flex items-center justify-between border-b p-3">
        <div className="flex items-center gap-2">
          <h3 className="font-semibold">{title}</h3>
          <Badge variant="outline" className="text-xs">
            {count}
          </Badge>
        </div>
      </div>
      <div className="flex flex-1 flex-col gap-2 p-2">
        <SortableContext items={taskIds} strategy={verticalListSortingStrategy}>
          {children}
        </SortableContext>
      </div>
    </div>
  )
}

export function KanbanColumnSkeleton() {
  return (
    <div className="flex h-full min-h-[200px] flex-col rounded-lg border bg-muted/30">
      <div className="flex items-center justify-between border-b p-3">
        <Skeleton className="h-6 w-24" />
        <Skeleton className="h-5 w-6 rounded-full" />
      </div>
      <div className="flex flex-1 flex-col gap-2 p-2">
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-24 w-full" />
      </div>
    </div>
  )
}
