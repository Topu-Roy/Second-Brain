"use client"

import { useMutation, useQuery } from "@tanstack/react-query"
import { api } from "@/convex/_generated/api"
import { type Id } from "@/convex/_generated/dataModel"
import { convexQuery, useConvexMutation } from "@convex-dev/react-query"

interface Note {
  _id: Id<"note">
  userId: string
  title?: string
  content: string
  spaceId?: Id<"space">
  goalId?: Id<"goal">
  taskId?: Id<"task">
  createdAt?: number
  updatedAt: number
}

export function useNotesQuery(userId: string, limit?: number) {
  return useQuery({
    ...convexQuery(api.notes.listNotes, { userId, limit }),
    enabled: !!userId,
  })
}

export function useAllNotesQuery(userId: string) {
  return useQuery({
    ...convexQuery(api.notes.getAllNotes, { userId }),
    enabled: !!userId,
  })
}

export function useSearchNotesQuery(userId: string, query: string) {
  return useQuery({
    ...convexQuery(api.notes.searchNotes, { userId, query }),
    enabled: !!userId,
  })
}

export function useNoteQuery(noteId: Id<"note"> | null) {
  return useQuery({
    ...convexQuery(api.notes.getNoteById, { noteId: noteId! }),
    enabled: !!noteId,
  })
}

export function useTodayNotesQuery(userId: string) {
  return useQuery({
    ...convexQuery(api.notes.getNotesForToday, { userId }),
    enabled: !!userId,
  })
}

export function useCreateNoteMutation() {
  return useMutation({
    mutationFn: useConvexMutation(api.notes.createNote),
  })
}

export function useUpdateNoteMutation() {
  return useMutation({
    mutationFn: useConvexMutation(api.notes.updateNote),
  })
}

export function useDeleteNoteMutation() {
  return useMutation({
    mutationFn: useConvexMutation(api.notes.deleteNote),
  })
}

export type { Note }
