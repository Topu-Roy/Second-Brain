"use client"

import { useState } from "react"
import { Plus } from "lucide-react"
import { toast } from "sonner"
import { useCreateNoteMutation } from "@/hooks/note/queries"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"

interface CreateNoteDialogProps {
  userId: string
  onSuccess: () => void
  triggerVariant?: "default" | "outline" | "ghost"
  triggerSize?: "default" | "sm" | "lg" | "icon"
  showLabel?: boolean
}

export function CreateNoteDialog({
  userId,
  onSuccess,
  triggerVariant = "default",
  triggerSize = "sm",
  showLabel = true,
}: CreateNoteDialogProps) {
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)

  const createMutation = useCreateNoteMutation()

  const [formData, setFormData] = useState({
    title: "",
    content: "",
  })

  const resetForm = () => {
    setFormData({
      title: "",
      content: "",
    })
  }

  const handleOpenChange = (isOpen: boolean) => {
    setOpen(isOpen)
    if (!isOpen) {
      resetForm()
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      await createMutation.mutateAsync({
        userId,
        title: formData.title || undefined,
        content: formData.content,
      })
      toast.success("Note created successfully")
      setOpen(false)
      onSuccess()
    } catch {
      toast.error("Failed to create note")
    }
    setLoading(false)
  }

  const label = showLabel ? "New note" : ""
  const icon = <Plus className="mr-2 h-4 w-4" />

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <Button variant={triggerVariant} size={triggerSize} onClick={() => setOpen(true)}>
        {icon}
        {label}
      </Button>

      <DialogContent className="max-h-[90vh] max-w-lg overflow-y-auto">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Create Note</DialogTitle>
            <DialogDescription>Create a new note.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="title">Title (optional)</Label>
              <Input
                id="title"
                value={formData.title}
                onChange={e => setFormData({ ...formData, title: e.target.value })}
                placeholder="Note title"
                autoFocus
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="content">Content</Label>
              <Textarea
                id="content"
                value={formData.content}
                onChange={e => setFormData({ ...formData, content: e.target.value })}
                placeholder="Write your note here..."
                className="min-h-[150px]"
                required
              />
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => handleOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading || !formData.content.trim()}>
              {loading ? "Creating..." : "Create Note"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
