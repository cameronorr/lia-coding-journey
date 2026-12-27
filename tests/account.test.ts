import { beforeEach, expect, it, vi } from 'vitest'
import { merge, same } from '../src/lib/merge'
import { blankNote, fresh, type Save } from '../src/lib/store'

/* A stand-in for the database with the same rules: one row per account, and a write only lands on the version it names. */
interface Row {
  data: unknown
  version: number
}
let rows: Record<string, Row>
let online: boolean
let writes: number
let beforeWrite: (() => Promise<void> | void) | null
let loseReply: boolean

/** Like jsonb, it doesn't keep the order of an object's keys. */
const shuffleKeys = (value: unknown): unknown =>
  Array.isArray(value)
    ? value.map(shuffleKeys)
    : value && typeof value === 'object'
      ? Object.fromEntries(Object.entries(value).sort(([a], [b]) => (a < b ? 1 : -1)).map(([k, v]) => [k, shuffleKeys(v)]))
      : value

/** A browser of its own: separate storage, separate copy of the app. */
async function device() {
  vi.resetModules()
  const box = new Map<string, string>()
  const storage = { getItem: (k: string) => box.get(k) ?? null, setItem: (k: string, v: string) => void box.set(k, v), removeItem: (k: string) => void box.delete(k) }
  let user: string | null = null
  const wait = async () => {
    await Promise.resolve()
    return online ? null : { data: null, error: { code: '', message: 'Failed to fetch' } }
  }
  const cloud = {
    auth: {
      getSession: async () => ({ data: { session: user && { user: { id: user }, access_token: user } }, error: null }),
      signInWithPassword: async ({ email }: { email: string }) => {
        if (!online) return { data: {}, error: { message: 'Failed to fetch' } }
        user = email
        return { data: { user: { id: email, user_metadata: { username: email.split('@')[0] } } }, error: null }
      },
      signOut: async () => void (user = null),
    },
    from: () => ({
      select: () => ({ maybeSingle: async () => (await wait()) ?? { data: rows[user!] ? structuredClone(rows[user!]) : null, error: null } }),
      insert: ({ data }: { data: unknown }) => ({
        select: async () => {
          await beforeWrite?.()
          const down = await wait()
          if (down) return down
          if (rows[user!]) return { data: null, error: { code: '23505', message: 'duplicate' } }
          writes++
          rows[user!] = { data: shuffleKeys(data), version: 1 }
          return { data: [{ version: 1 }], error: null }
        },
      }),
      update: ({ data }: { data: unknown }) => ({
        eq: () => ({
          eq: (_: string, version: number) => ({
            select: async () => {
              await beforeWrite?.()
              const down = await wait()
              if (down) return down
              if (rows[user!]?.version !== version) return { data: [], error: null }
              writes++
              rows[user!] = { data: shuffleKeys(data), version: version + 1 }
              if (loseReply) return { data: null, error: { code: '', message: 'Failed to fetch' } }
              return { data: [{ version: version + 1 }], error: null }
            },
          }),
        }),
      }),
    }),
  }
  vi.stubGlobal('localStorage', storage)
  vi.doMock('../src/lib/cloud', () => ({ cloud }))
  const store = await import('../src/lib/store')
  const account = await import('../src/lib/account')
  await import('../src/lib/cloud')
  // The app reaches storage through the global, so point it at this device for each call.
  const here =
    <A extends unknown[], R>(work: (...args: A) => R) =>
    (...args: A) => (vi.stubGlobal('localStorage', storage), work(...args))
  return {
    save: store.readSave,
    link: store.readLink,
    update: here(store.update),
    sync: here(account.sync),
    signIn: here(account.signIn),
    signOut: here(account.signOut),
    loseSession: () => (user = null),
    stored: () => JSON.parse(box.get('whole-field') ?? 'null'),
  }
}

const note = (id: string, title: string) => ({ ...blankNote(), id, title })

beforeEach(() => {
  rows = {}
  online = true
  writes = 0
  beforeWrite = null
  loseReply = false
})

it('carries everything to a second device', async () => {
  const laptop = await device()
  laptop.update(() => ({ name: 'Sam', me: 'hexie', done: { hello: true }, code: { a: 'print(1)' }, notes: [note('n', 'Bins')] }))
  await laptop.signIn('sam', 'password')
  const phone = await device()
  await phone.signIn('Sam ', 'password')
  expect(phone.save()).toEqual(laptop.save())
  expect(phone.save().notes[0].title).toBe('Bins')
  expect(phone.save().me).toBe('hexie')
})

it('keeps work from both devices when they were apart', async () => {
  const laptop = await device()
  await laptop.signIn('sam', 'password')
  const phone = await device()
  await phone.signIn('sam', 'password')
  online = false
  laptop.update((s) => ({ done: { ...s.done, one: true }, notes: [note('l', 'Laptop'), ...s.notes], calls: { right: 2, asked: 3, best: 2 } }))
  phone.update((s) => ({ done: { ...s.done, two: true }, notes: [note('p', 'Phone'), ...s.notes], calls: { right: 4, asked: 5, best: 4 } }))
  await laptop.sync()
  await phone.sync()
  expect(laptop.save().done).toEqual({ one: true })
  online = true
  await laptop.sync()
  await phone.sync()
  await laptop.sync()
  for (const { save } of [laptop, phone]) {
    expect(save().done).toEqual({ one: true, two: true })
    expect(save().notes.map((n) => n.id).sort()).toEqual(['l', 'p'])
    expect(save().calls).toEqual({ right: 6, asked: 8, best: 4 })
  }
  expect(laptop.save()).toEqual(phone.save())
})

it('settles down: with nothing new, nothing more is written', async () => {
  const laptop = await device()
  laptop.update(() => ({ notes: [note('a', 'A'), note('b', 'B')] }))
  await laptop.signIn('sam', 'password')
  const phone = await device()
  phone.update(() => ({ notes: [note('c', 'C')] }))
  await phone.signIn('sam', 'password')
  const before = writes
  for (let i = 0; i < 4; i++) for (const d of [laptop, phone]) await d.sync()
  expect(writes).toBe(before)
})

it('never loses a change made in the middle of a save', async () => {
  const laptop = await device()
  await laptop.signIn('sam', 'password')
  const phone = await device()
  await phone.signIn('sam', 'password')
  phone.update(() => ({ code: { p: 'phone' }, calls: { right: 1, asked: 1, best: 1 } }))
  laptop.update(() => ({ code: { l: 'laptop' }, calls: { right: 1, asked: 1, best: 1 } }))
  beforeWrite = async () => {
    beforeWrite = null
    await phone.sync() // the other device gets in first
    laptop.update((s) => ({ code: { ...s.code, late: 'typed while saving' } }))
  }
  await laptop.sync()
  await laptop.sync()
  await phone.sync()
  expect(phone.save().code).toEqual({ p: 'phone', l: 'laptop', late: 'typed while saving' })
  expect(phone.save().calls).toEqual({ right: 2, asked: 2, best: 1 })
  expect(laptop.save()).toEqual(phone.save())
})

it('doesn’t count work twice when a save arrives but the reply is lost', async () => {
  const laptop = await device()
  laptop.update(() => ({ name: 'Sam' }))
  await laptop.signIn('sam', 'password')
  laptop.update(() => ({ calls: { right: 1, asked: 1, best: 1 } }))
  loseReply = true
  await laptop.sync()
  loseReply = false
  laptop.update(() => ({ calls: { right: 2, asked: 2, best: 2 } }))
  await laptop.sync()
  expect(laptop.save().calls).toEqual({ right: 2, asked: 2, best: 2 })
  expect((rows['sam@whole-field.invalid'].data as Save).calls).toEqual({ right: 2, asked: 2, best: 2 })
  expect(laptop.stored().link.sent).toBeUndefined()
})

it('only clears a device once its work is in the account', async () => {
  const laptop = await device()
  await laptop.signIn('sam', 'password')
  online = false
  laptop.update(() => ({ done: { hello: true } }))
  expect(await laptop.signOut()).toBe(false)
  expect(laptop.save().done).toEqual({ hello: true })
  online = true
  expect(await laptop.signOut()).toBe(true)
  expect(laptop.save()).toEqual(fresh)
  expect(laptop.stored().link).toBeUndefined()
  await laptop.signIn('sam', 'password')
  expect(laptop.save().done).toEqual({ hello: true })
})

it('keeps the work on the device when a sign-in runs out, and catches up afterwards', async () => {
  const laptop = await device()
  await laptop.signIn('sam', 'password')
  laptop.loseSession()
  laptop.update(() => ({ done: { hello: true } }))
  await laptop.sync()
  expect(laptop.save().done).toEqual({ hello: true })
  await laptop.signIn('sam', 'password')
  expect((rows['sam@whole-field.invalid'].data as Save).done).toEqual({ hello: true })
})

it('never mixes two people’s accounts', async () => {
  const shared = await device()
  shared.update(() => ({ done: { hello: true } }))
  await shared.signIn('sam', 'password')
  shared.loseSession()
  await shared.signIn('alex', 'password')
  expect(shared.save().done).toEqual({})
  expect((rows['sam@whole-field.invalid'].data as Save).done).toEqual({ hello: true })
})

const base: Save = { ...fresh, code: { a: 'old' }, notes: [note('n', 'Old')] }

it('takes exactly what’s in the account when nothing changed here', () => {
  const theirs: Save = { ...base, name: 'Sam', code: {}, notes: [note('m', 'New'), note('n', 'Old')], calls: { right: 3, asked: 4, best: 2 } }
  expect(merge(base, base, theirs)).toEqual(theirs)
})

it('deletes what was deleted, unless the other device kept working on it', () => {
  const gone: Save = { ...base, notes: [] }
  const edited: Save = { ...base, notes: [note('n', 'Edited')] }
  expect(merge(base, gone, base).notes).toEqual([])
  expect(merge(base, base, gone).notes).toEqual([])
  expect(merge(base, gone, edited).notes[0].title).toBe('Edited')
  expect(merge(base, edited, gone).notes[0].title).toBe('Edited')
})

it('lets the account win when a device joins it, and keeps the free play it replaces', () => {
  const mine: Save = { ...fresh, name: 'Tester', code: { practice: 'print("mine")' } }
  const theirs: Save = { ...fresh, name: 'Sam', code: { practice: 'print("theirs")' } }
  const joined = merge(fresh, mine, theirs, true)
  expect(joined.name).toBe('Sam')
  expect(joined.code.practice).toBe('print("theirs")')
  expect(joined.plays.map((p) => p.code)).toEqual(['print("mine")'])
})

it('compares content, not key order', () => {
  expect(same({ a: 1, b: [{ c: 2, d: 3 }] }, { b: [{ d: 3, c: 2 }], a: 1 })).toBe(true)
  expect(same({ a: 1 }, { a: 1, b: undefined })).toBe(false)
  expect(same([1, 2], [2, 1])).toBe(false)
})
