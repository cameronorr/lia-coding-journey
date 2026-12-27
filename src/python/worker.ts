import runtime from './runtime.py?raw'

let python: Promise<{ run_json: (request: string) => string }> | undefined

async function start(base: string) {
  const { loadPyodide } = await import(/* @vite-ignore */ `${base}pyodide.mjs`)
  const py = await loadPyodide({ indexURL: base })
  py.FS.writeFile('runtime.py', runtime)
  return py.pyimport('runtime')
}

self.onmessage = async ({ data }: MessageEvent<{ id: number; base: string; request?: string }>) => {
  try {
    python ??= start(data.base)
    const engine = await python
    // Sent before running, so the page only times the code and not the download.
    self.postMessage({ id: data.id, ready: true })
    if (data.request) self.postMessage({ id: data.id, result: engine.run_json(data.request) })
  } catch (error) {
    python = undefined
    self.postMessage({ id: data.id, failed: String(error) })
  }
}
