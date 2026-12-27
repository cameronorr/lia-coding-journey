import { useSyncExternalStore } from 'react'
import type { RunRequest, RunResult } from './request'

const BASE: string = import.meta.env.VITE_PYODIDE_URL || new URL('pyodide/', document.baseURI).href
const TIME_LIMIT = 8000

type Status = 'asleep' | 'waking' | 'ready' | 'failed'
let status: Status = 'asleep'
const listeners = new Set<() => void>()
const setStatus = (next: Status) => {
  status = next
  listeners.forEach((tell) => tell())
}

export const usePythonStatus = () =>
  useSyncExternalStore(
    (tell) => (listeners.add(tell), () => void listeners.delete(tell)),
    () => status,
  )

let worker: Worker | undefined
let lastId = 0
const waiting = new Map<number, { onReady: () => void; resolve: (r: string) => void; reject: (e: Error) => void }>()

function stop(reason: Error) {
  worker?.terminate()
  worker = undefined
  for (const job of waiting.values()) job.reject(reason)
  waiting.clear()
}

function getWorker() {
  if (worker) return worker
  worker = new Worker(new URL('../python/worker.ts', import.meta.url), { type: 'module' })
  setStatus('waking')
  worker.onmessage = ({ data }) => {
    const job = waiting.get(data.id)
    if (data.ready) {
      setStatus('ready')
      job?.onReady()
    } else if (data.failed) {
      setStatus('failed')
      stop(new Error(data.failed))
    } else {
      waiting.delete(data.id)
      job?.resolve(data.result)
    }
  }
  worker.onerror = (event) => {
    setStatus('failed')
    stop(new Error(event.message || 'Python could not start'))
  }
  return worker
}

function send(request?: string, onReady: () => void = () => {}) {
  const id = ++lastId
  return new Promise<string>((resolve, reject) => {
    waiting.set(id, { onReady, resolve, reject })
    getWorker().postMessage({ id, base: BASE, request })
  })
}

/** Start the download early, so the first Play is quick. */
export function wakePython() {
  if (!worker) send().catch(() => {})
}

const trouble = (say: string): RunResult => ({
  ok: false,
  feedback: null,
  runs: [{ steps: [], out: '', events: [], ok: false, error: { kind: 'Trouble', line: null, raw: '', say } }],
})

export async function runPython(request: RunRequest): Promise<RunResult> {
  let timer: ReturnType<typeof setTimeout> | undefined
  try {
    const reply = await send(JSON.stringify(request), () => {
      timer = setTimeout(() => stop(new Error('slow')), TIME_LIMIT)
    })
    return JSON.parse(reply)
  } catch (error) {
    if ((error as Error).message === 'slow') {
      wakePython()
      return trouble('That was taking far too long, so I stopped it. Is there a very big number or a loop that never ends?')
    }
    return trouble('Python couldn’t start. Check your connection and press Play again.')
  } finally {
    clearTimeout(timer)
  }
}
