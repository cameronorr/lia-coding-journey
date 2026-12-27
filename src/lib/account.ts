import { useSyncExternalStore } from 'react'
import { HOST, KEY, SESSION } from './cloud-address'
import { merge, same, tidy } from './merge'
import { adopt, fresh, onEdit, readLink, readSave, type Save } from './store'

/**
 * An account keeps a copy of the save, so it can follow someone between devices. The device always has its own copy
 * and works without a connection. This file sends changes to the account and brings back other devices' changes.
 */
export type Sync = 'saved' | 'saving' | 'offline' | 'signed-out' | 'too-big'

let state: Sync = 'saved'
const watchers = new Set<() => void>()
function show(next: Sync) {
  if (next === state) return
  state = next
  watchers.forEach((tell) => tell())
}
export const useSync = () =>
  useSyncExternalStore(
    (tell) => (watchers.add(tell), () => void watchers.delete(tell)),
    () => state,
  )

const open = () => import('./cloud').then((m) => m.cloud)

/** Something to tell the person, in plain words. */
export class Problem extends Error {}
class SignedOut extends Error {}
class TooBig extends Error {}
const UNREACHABLE = 'I couldn’t reach your account just now. Everything is still safe on this device. Try again in a moment.'

// Supabase signs people in by email address. Accounts here only have usernames, so this one is made up
// and can't receive mail. supabase/functions/account makes it the same way.
const addressFor = (username: string) => `${username.trim().toLowerCase()}@whole-field.invalid`

/* ------------------------------------------------ Keeping up to date */

const PAUSE = 3000
const RETRY = 60_000
let timer: ReturnType<typeof setTimeout> | undefined
let running: Promise<void> | null = null

function later(delay: number) {
  clearTimeout(timer)
  timer = setTimeout(() => void sync(), delay)
}

/** Brings this device and the account into line. Safe to call at any time, as often as you like. */
export function sync(): Promise<void> {
  if (!readLink()) return Promise.resolve()
  running ??= (async () => {
    clearTimeout(timer)
    show('saving')
    try {
      await settle()
      show('saved')
    } catch (error) {
      show(error instanceof SignedOut ? 'signed-out' : error instanceof TooBig ? 'too-big' : 'offline')
      if (state === 'offline') later(RETRY)
    } finally {
      running = null
    }
  })()
  return running
}

function check(error: { code?: string; message: string } | null) {
  if (!error) return
  // The sign-in was refused, or the account has been deleted from another device.
  if (['PGRST301', 'PGRST302', 'PGRST303', '42501', '23503'].includes(error.code ?? '')) throw new SignedOut()
  if (error.code === '23514') throw new TooBig()
  throw new Error(error.message)
}

async function settle() {
  const cloud = await open()
  const { data, error } = await cloud.auth.getSession()
  if (!data.session) {
    if (error?.name === 'AuthRetryableFetchError') throw error
    throw new SignedOut()
  }
  const user = data.session.user.id

  /** Reads the account and folds what it holds into this device. */
  const look = async () => {
    const { data: row, error } = await cloud.from('saves').select('data, version').maybeSingle()
    check(error)
    const link = readLink()
    if (link?.user !== user) return
    const theirs = tidy(row?.data)
    // If our last send did arrive and only the reply was lost, those changes aren't new any more.
    const base = link.sent && same(link.sent, theirs) ? link.sent : link.base
    // With nothing stored yet, everything on this device counts as new and goes up next.
    const save = row ? merge(base, readSave(), theirs, link.version < 0) : readSave()
    adopt(save, { ...link, base: theirs, version: row?.version ?? 0, sent: undefined })
  }

  let looked = false
  for (let tries = 0; tries < 6; tries++) {
    const link = readLink()
    if (!link) return
    if (link.user !== user) throw new SignedOut()
    const mine = readSave()
    const changed = !same(mine, link.base)
    if (!changed && looked && link.version > 0) return

    // Look before sending when we don't know what's there, or whether our last send arrived.
    if (link.version < 0 || link.sent || (!changed && !looked)) {
      await look()
      looked = true
      continue
    }
    adopt(mine, { ...link, sent: mine })
    const { data: rows, error } = link.version
      ? await cloud.from('saves').update({ data: mine }).eq('user_id', user).eq('version', link.version).select('version')
      : await cloud.from('saves').insert({ data: mine }).select('version')
    if (error?.code !== '23505') check(error)
    if (rows?.length) {
      arrived(user, mine, rows[0].version)
      return
    }
    // Another device saved first. See what it did, then try again.
    await look()
    looked = true
  }
  throw new Error('The account kept changing.')
}

function arrived(user: string, sent: Save, version: number) {
  const link = readLink()
  if (link?.user === user) adopt(readSave(), { ...link, base: sent, version, sent: undefined })
}

/**
 * Sends what's waiting as the page goes away. A closing page has no time for the usual steps, so this is one request,
 * sent at once, that the browser finishes by itself. If it doesn't get through, the next sync sorts it out.
 */
function sendBeforeLeaving() {
  const link = readLink()
  const mine = readSave()
  if (!link || running || state === 'signed-out' || same(mine, link.base)) return
  const session = JSON.parse(localStorage.getItem(SESSION) ?? 'null')
  const body = JSON.stringify({ data: mine })
  const ready = link.version > 0 && !link.sent && session?.user?.id === link.user && session.expires_at * 1000 > Date.now()
  // Browsers finish at most 64 KB for a page that's gone.
  if (!ready || new Blob([body]).size > 60_000) return void sync()

  adopt(mine, { ...link, sent: mine })
  running = fetch(`${HOST}/rest/v1/saves?user_id=eq.${link.user}&version=eq.${link.version}`, {
    method: 'PATCH',
    keepalive: true,
    headers: { apikey: KEY, Authorization: `Bearer ${session.access_token}`, 'Content-Type': 'application/json', Prefer: 'return=representation' },
    body,
  })
    .then((reply) => (reply.ok ? reply.json() : []))
    .then((rows) => rows.length && arrived(link.user, mine, rows[0].version))
    .catch(() => {})
    .finally(() => {
      running = null
      later(PAUSE) // for a page that was only hidden
    })
}

/** Starts syncing, if this device has an account. */
export function startSyncing() {
  onEdit(() => {
    if (readLink() && state !== 'signed-out') later(PAUSE)
  })
  addEventListener('online', () => void sync())
  document.addEventListener('visibilitychange', () => {
    // Coming back: see what other devices did.
    if (document.visibilityState === 'visible') void sync()
    else sendBeforeLeaving()
  })
  void sync()
}

/* ------------------------------------------------ Signing in and out */

export async function signIn(username: string, password: string) {
  const cloud = await open().catch(() => {
    throw new Problem(UNREACHABLE)
  })
  const { data, error } = await cloud.auth.signInWithPassword({ email: addressFor(username), password })
  if (error?.code === 'invalid_credentials') throw new Problem('That username and password don’t match. Check them both and try again.')
  if (error?.status === 429) throw new Problem('That’s a lot of tries. Wait a few minutes, then have another go.')
  if (error || !data.user) throw new Problem(UNREACHABLE)

  const link = readLink()
  const user = data.user.id
  if (link?.user !== user) {
    const name = String(data.user.user_metadata.username ?? username.trim().toLowerCase())
    // Progress that belongs to someone else's account stays in theirs. Progress with no account comes along.
    adopt(link ? fresh : readSave(), { user, username: name, base: fresh, version: -1 })
  }
  await sync()
}

const REFUSED: Record<string, string> = {
  taken: 'Someone already has that username. Try another one, or sign in if it’s yours.',
  bad_username: 'Usernames are 3 to 20 letters, numbers, dashes or underscores, with no spaces.',
  weak_password: 'Pick a password with at least 8 characters that isn’t your username.',
  full: 'There’s no room for new accounts right now. Ask whoever shared this site with you.',
}

async function ask(method: 'POST' | 'DELETE', init: RequestInit) {
  const reply = await fetch(`${HOST}/functions/v1/account`, { method, ...init, headers: { apikey: KEY, ...init.headers } }).catch(() => null)
  if (reply?.ok) return
  const code = await reply?.json().then(
    (body) => body.code,
    () => '',
  )
  throw new Problem(REFUSED[code] ?? UNREACHABLE)
}

export async function makeAccount(username: string, password: string) {
  await ask('POST', { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username, password }) })
  await signIn(username, password)
}

/** Clears this device once its work is in the account. Returns false, and changes nothing, if some of it isn't. */
export async function signOut(evenIfUnsaved = false): Promise<boolean> {
  const waiting = () => state !== 'saved' || !same(readSave(), readLink()?.base ?? readSave())
  if (!evenIfUnsaved) {
    await sync()
    if (waiting()) await sync() // the first may have started before the latest change
    if (waiting()) return false
  }
  await forgetSession()
  adopt(fresh, null)
  return true
}

export async function changePassword(password: string) {
  const cloud = await open()
  const { error } = await cloud.auth.updateUser({ password })
  if (error?.code === 'same_password') throw new Problem('That’s already your password.')
  if (error?.code === 'weak_password') throw new Problem(REFUSED.weak_password)
  if (error) throw new Problem(UNREACHABLE)
}

/** Deletes the account and its copy of the save. The copy on this device stays. */
export async function deleteAccount() {
  const cloud = await open()
  const { data } = await cloud.auth.getSession()
  if (!data.session) throw new Problem(UNREACHABLE)
  await ask('DELETE', { headers: { Authorization: `Bearer ${data.session.access_token}` } })
  await forgetSession()
  adopt(readSave(), null)
}

async function forgetSession() {
  clearTimeout(timer)
  await open()
    .then((cloud) => cloud.auth.signOut({ scope: 'local' }))
    .catch(() => {})
  localStorage.removeItem(SESSION) // signing out has to work without a connection too
  show('saved')
}
