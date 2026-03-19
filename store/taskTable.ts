import { atom } from "jotai"

export const taskLimitAtom = atom(10)
export const taskPageAtom = atom(1)
export const taskSearchAtom = atom("")
export const taskStatusFilterAtom = atom<string | null>("all")
export const taskPriorityFilterAtom = atom<string | null>("all")
