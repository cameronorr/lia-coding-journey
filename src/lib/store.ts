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
  /** The character they play as. Empty until they pick one. */
  me: string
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

/** What ties this device to an account. */
export interface Link {
  user: string
  username: string
  /** The save when this device and the account last agreed, so later changes on either side can be told apart. */
  base: Save
  /** The version `base` has in the account. 0 means nothing is stored there yet, and -1 that we haven't looked. */
  version: number
  /** What we last sent, until we hear that it arrived. */
  sent?: Save
}

const KEY = 'whole-field'
export const fresh: Save = {
  v: 1,
  me: '',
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

function load(): { save: Save; link: Link | null } {
  try {
    const { link = null, ...save } = JSON.parse(localStorage.getItem(KEY) ?? '{}')
    return { save: { ...fresh, ...save }, link }
  } catch {
    return { save: fresh, link: null }
  }
}

let { save, link } = load()
const listeners = new Set<() => void>()
const editors = new Set<() => void>()
const tellAll = () => listeners.forEach((tell) => tell())

/** Replaces everything at once. The save and its link are stored together, so they can never disagree. */
export function adopt(nextSave: Save, nextLink: Link | null) {
  save = nextSave
  link = nextLink
  try {
    localStorage.setItem(KEY, JSON.stringify({ ...save, link: link ?? undefined }))
  } catch {
    // Private windows can refuse storage. The app still works until it's closed.
  }
  tellAll()
}

export function update(change: (save: Save) => Partial<Save>) {
  adopt({ ...save, ...change(save) }, link)
  editors.forEach((tell) => tell())
}

/** Calls back after each change made here, but not after changes that arrive from the account. */
export const onEdit = (tell: () => void) => void editors.add(tell)

// Another tab saved something: use it, so that two open tabs don't undo each other.
if (typeof window !== 'undefined')
  window.addEventListener('storage', (event) => {
    if (event.key !== KEY) return
    ;({ save, link } = load())
    tellAll()
  })

export const readSave = () => save
export const readLink = () => link

const listen = (tell: () => void) => (listeners.add(tell), () => void listeners.delete(tell))
export const useSave = () => useSyncExternalStore(listen, () => save)
export const useLink = () => useSyncExternalStore(listen, () => link)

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
