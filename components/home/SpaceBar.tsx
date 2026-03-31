"use client"

import { type Id } from "@/convex/_generated/dataModel"
import { useSpacesQuery, useTodayTasksQuery } from "@/hooks/space/queries"
import { Skeleton } from "@/components/ui/skeleton"

type SpaceBarProps = {
  userId: string
  selectedSpaceId: Id<"space"> | null
  onSelectSpace: (spaceId: Id<"space"> | null) => void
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

export function SpaceBar({ userId, selectedSpaceId, onSelectSpace }: SpaceBarProps) {
  const { data: spacesData, isPending: spacesLoading } = useSpacesQuery(userId)
  const { data: todayTasksData } = useTodayTasksQuery(userId)

  const spaces = spacesData ?? []
  const todayTasks = todayTasksData ?? []

  const sortedSpaces = [...spaces].sort((a, b) => (a.order ?? 0) - (b.order ?? 0))

  const taskCountsBySpace: Record<string, number> = {}
  todayTasks.forEach(task => {
    if (task.spaceId) {
      taskCountsBySpace[task.spaceId] = (taskCountsBySpace[task.spaceId] ?? 0) + 1
    }
  })

  if (spacesLoading) {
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
        const count = taskCountsBySpace[space._id] ?? 0
        const colorClass = SPACE_COLORS[space.type] ?? SPACE_COLORS.other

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
            {count > 0 ? (
              <span className="ml-1 rounded-full bg-primary/20 px-1.5 py-0.5 text-xs">{count}</span>
            ) : null}
          </button>
        )
      })}
    </div>
  )
}
