import { useSyncExternalStore } from 'react'

export type Pattern = 'count' | 'keep' | 'best' | 'remind' | 'convert'

export interface Note {
  id: string
  title: string
  who: string
  goesIn: string
  rule: string
  comesOut: string
  weird: string
  small: string
  pattern: Pattern | ''
  /** The four questions: does it repeat, is there a rule, can you get the information, would someone be glad? */
  signs: [boolean, boolean, boolean, boolean]
}

export interface Play {
  id: string
  name: string
  code: string
}

export interface Save {
  v: 1
  name: string
  /** Lesson last opened, for the Continue button. */
  last: string
  /** Lessons finished, exercises solved, and where each lesson was left. */
  done: Record<string, true>
  solved: Record<string, true>
  at: Record<string, number>
  /** Code typed so far, by exercise. */
  code: Record<string, string>
  calls: { right: number; asked: number; best: number }
  notes: Note[]
  plays: Play[]
}

const KEY = 'whole-field'
const fresh: Save = {
  v: 1,
  name: '',
  last: '',
  done: {},
  solved: {},
  at: {},
  code: {},
  calls: { right: 0, asked: 0, best: 0 },
  notes: [],
  plays: [],
}

function load(): Save {
  try {
    return { ...fresh, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') }
  } catch {
    return fresh
  }
}

let save = load()
const listeners = new Set<() => void>()

export function update(change: (save: Save) => Partial<Save>) {
  save = { ...save, ...change(save) }
  try {
    localStorage.setItem(KEY, JSON.stringify(save))
  } catch {
    // Private windows can refuse storage. The app still works until it's closed.
  }
  listeners.forEach((tell) => tell())
}

export const readSave = () => save

export const useSave = () =>
  useSyncExternalStore(
    (tell) => (listeners.add(tell), () => void listeners.delete(tell)),
    () => save,
  )

export const newId = () => Math.random().toString(36).slice(2, 9)

export const blankNote = (): Note => ({
  id: newId(),
  title: '',
  who: '',
  goesIn: '',
  rule: '',
  comesOut: '',
  weird: '',
  small: '',
  pattern: '',
  signs: [false, false, false, false],
})

export const putNote = (note: Note) =>
  update((s) => ({
    notes: s.notes.some((n) => n.id === note.id) ? s.notes.map((n) => (n.id === note.id ? note : n)) : [note, ...s.notes],
  }))

export const exportSave = () => JSON.stringify(save)

/** Returns false when the text isn't one of our backups. */
export function importSave(text: string): boolean {
  try {
    const data = JSON.parse(text)
    if (data?.v !== 1 || !Array.isArray(data.notes) || typeof data.done !== 'object') return false
    update(() => ({ ...fresh, ...data }))
    return true
  } catch {
    return false
  }
}
