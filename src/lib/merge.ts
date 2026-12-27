import { fresh, newId, type Save } from './store'

/** Equal in content. The database hands objects back with their keys in a different order. */
export function same(a: unknown, b: unknown): boolean {
  if (a === b) return true
  if (typeof a !== 'object' || typeof b !== 'object' || !a || !b || Array.isArray(a) !== Array.isArray(b)) return false
  const keys = Object.keys(a)
  return keys.length === Object.keys(b).length && keys.every((k) => k in b && same(a[k as keyof typeof a], b[k as keyof typeof b]))
}

/**
 * Joins the work from this device with the work in the account.
 *
 * `base` is what the two last agreed on, so whichever side differs from it is the side that changed. If both changed
 * the same thing, this device wins, except when it's just joining the account: then the account does. If nothing
 * changed here, the result is exactly what's in the account.
 */
export function merge(base: Save, mine: Save, theirs: Save, joining = false): Save {
  const pick = <T>(b: T, m: T, t: T): T => {
    if (same(m, t) || same(m, b)) return t
    if (same(t, b)) return m
    // One side deleted it while the other kept working on it: keep the work.
    if (m === undefined || t === undefined) return m ?? t
    return joining ? t : m
  }
  const map = <T>(b: Record<string, T>, m: Record<string, T>, t: Record<string, T>) => {
    const out: Record<string, T> = {}
    for (const key of new Set([...Object.keys(t), ...Object.keys(m)])) {
      const value = pick<T | undefined>(b[key], m[key], t[key])
      if (value !== undefined) out[key] = value
    }
    return out
  }
  const list = <T extends { id: string }>(b: T[], m: T[], t: T[]) => {
    const byId = (items: T[]) => Object.fromEntries(items.map((item) => [item.id, item]))
    const kept = map(byId(b), byId(m), byId(t))
    const known = new Set(t.map((item) => item.id))
    // The account's order, with this device's new ones first.
    return [...m.filter((item) => !known.has(item.id)), ...t].flatMap((item) => kept[item.id] ?? [])
  }
  const sum = (b: number, m: number, t: number) => Math.max(0, t + m - b)

  const code = map(base.code, mine.code, theirs.code)
  const plays = list(base.plays, mine.plays, theirs.plays)
  // Free play has one editor, so keep the version that lost as a saved play.
  const [here, there] = [mine.code.practice, theirs.code.practice]
  const lost = [here, there].find((c) => c && c !== code.practice && c !== base.code.practice)
  if (lost && !plays.some((p) => p.code === lost)) plays.unshift({ id: newId(), name: 'From your other device', code: lost })

  return {
    v: 1,
    me: pick(base.me, mine.me, theirs.me) || mine.me || theirs.me,
    name: pick(base.name, mine.name, theirs.name) || mine.name,
    last: pick(base.last, mine.last, theirs.last),
    done: map(base.done, mine.done, theirs.done),
    solved: map(base.solved, mine.solved, theirs.solved),
    at: map(base.at, mine.at, theirs.at),
    code,
    calls: {
      right: sum(base.calls.right, mine.calls.right, theirs.calls.right),
      asked: sum(base.calls.asked, mine.calls.asked, theirs.calls.asked),
      best: Math.max(mine.calls.best, theirs.calls.best),
    },
    notes: list(base.notes, mine.notes, theirs.notes),
    plays,
  }
}

/** A save from the account, with anything missing filled in. */
export const tidy = (data: unknown): Save => ({ ...fresh, ...(data && typeof data === 'object' ? data : {}) })
