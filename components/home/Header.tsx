"use client"

import { useMemo, useState } from "react"
import { Plus, Search, X } from "lucide-react"
import { CreateTaskDialog } from "@/components/task/CreateTaskDialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"

interface HeaderProps {
  userId: string
  onSuccess: () => void
  taskCount?: number
  completedCount?: number
}

function getGreeting(): string {
  const hour = new Date().getHours()
  if (hour < 12) return "Good morning"
  if (hour < 17) return "Good afternoon"
  return "Good evening"
}

function formatFullDate(): string {
  const now = new Date()
  return now.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  })
}

export function Header({ userId, onSuccess, taskCount = 0, completedCount = 0 }: HeaderProps) {
  const [searchOpen, setSearchOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")

  const greeting = useMemo(() => getGreeting(), [])
  const fullDate = useMemo(() => formatFullDate(), [])

  const motivationalText = useMemo(() => {
    const remaining = taskCount - completedCount
    if (remaining === 0 && taskCount > 0) return "All done for today 🎉"
    if (remaining === 0 && taskCount === 0) return "Nothing planned, enjoy your day"
    if (remaining === 1) return "1 task left for today"
    return `${remaining} tasks left for today`
  }, [taskCount, completedCount])

  return (
    <header className="space-y-1">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">{greeting}</h1>
          <p className="text-sm text-muted-foreground">{fullDate}</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" onClick={() => setSearchOpen(true)}>
            <Search className="h-5 w-5" />
          </Button>
          <CreateTaskDialog userId={userId} onSuccess={onSuccess} triggerVariant="default" showLabel={true} />
        </div>
      </div>

      <p className="text-sm text-muted-foreground">{motivationalText}</p>

      <Sheet open={searchOpen} onOpenChange={setSearchOpen}>
        <SheetContent side="top" className="w-full">
          <SheetHeader>
            <SheetTitle>Search</SheetTitle>
          </SheetHeader>
          <div className="relative">
            <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search tasks, goals, notes..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="pl-10"
              autoFocus
            />
            {searchQuery && (
              <Button
                variant="ghost"
                size="icon"
                className="absolute top-1/2 right-1 h-6 w-6 -translate-y-1/2"
                onClick={() => setSearchQuery("")}
              >
                <X className="h-3 w-3" />
              </Button>
            )}
          </div>
        </SheetContent>
      </Sheet>
    </header>
  )
}
