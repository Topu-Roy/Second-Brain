"use client"

import { useMemo } from "react"
import { type Id } from "@/convex/_generated/dataModel"
import { Skeleton } from "@/components/ui/skeleton"

interface Space {
  _id: Id<"space">
  name: string
  type: string
  imageUrl?: string
  order?: number
}

interface SpaceBarProps {
  spaces: Space[]
  selectedSpaceId: Id<"space"> | null
  onSelectSpace: (spaceId: Id<"space"> | null) => void
  taskCounts: Record<string, number>
  isLoading?: boolean
}

const SPACE_COLORS: Record<string, string> = {
  personal: "bg-blue-500",
  health: "bg-green-500",
  fitness: "bg-orange-500",
  finance: "bg-yellow-500",
  relationships: "bg-pink-500",
  hobbies: "bg-purple-500",
  travel: "bg-teal-500",
  spiritual: "bg-indigo-500",
  work: "bg-slate-500",
  study: "bg-amber-500",
  project: "bg-cyan-500",
  career: "bg-rose-500",
  business: "bg-emerald-500",
  freelance: "bg-violet-500",
  other: "bg-gray-500",
}

export function SpaceBar({ spaces, selectedSpaceId, onSelectSpace, taskCounts, isLoading }: SpaceBarProps) {
  const sortedSpaces = useMemo(() => [...spaces].sort((a, b) => (a.order ?? 0) - (b.order ?? 0)), [spaces])

  if (isLoading) {
    return (
      <div className="scrollbar-hide flex gap-2 overflow-x-auto pb-2">
        <Skeleton className="h-9 w-12 rounded-full" />
        <Skeleton className="h-9 w-20 rounded-full" />
        <Skeleton className="h-9 w-24 rounded-full" />
        <Skeleton className="h-9 w-16 rounded-full" />
      </div>
    )
  }

  return (
    <div className="scrollbar-hide flex gap-2 overflow-x-auto pb-2">
      <button
        onClick={() => onSelectSpace(null)}
        className={`shrink-0 rounded-full px-4 py-2 text-sm font-medium transition-colors ${
          selectedSpaceId === null ? "bg-primary text-primary-foreground" : "bg-muted hover:bg-muted/80"
        }`}
      >
        All
      </button>

      {sortedSpaces.map(space => {
        const count = taskCounts[space._id] || 0
        const colorClass = SPACE_COLORS[space.type] || SPACE_COLORS.other

        return (
          <button
            key={space._id}
            onClick={() => onSelectSpace(space._id)}
            className={`flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-colors ${
              selectedSpaceId === space._id ? "bg-primary text-primary-foreground" : "bg-muted hover:bg-muted/80"
            }`}
          >
            <span className={`h-2 w-2 rounded-full ${colorClass}`} />
            {space.name}
            {count > 0 && <span className="ml-1 rounded-full bg-primary/20 px-1.5 py-0.5 text-xs">{count}</span>}
          </button>
        )
      })}
    </div>
  )
}
