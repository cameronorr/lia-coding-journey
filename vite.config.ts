import { createReadStream, readFileSync } from 'node:fs'
import { join } from 'node:path'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'

const PYODIDE = join(import.meta.dirname, 'node_modules/pyodide')
const FILES: Record<string, string> = {
  'pyodide.mjs': 'text/javascript',
  'pyodide.asm.mjs': 'text/javascript',
  'pyodide.asm.wasm': 'application/wasm',
  'python_stdlib.zip': 'application/zip',
  'pyodide-lock.json': 'application/json',
}

/** Serves Python from this site, so the app needs no other server. */
function bundledPython(): Plugin {
  return {
    name: 'bundled-python',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const file = req.url?.split('?')[0].match(/\/pyodide\/([\w.-]+)$/)?.[1]
        if (!file || !FILES[file]) return next()
        res.setHeader('Content-Type', FILES[file])
        createReadStream(join(PYODIDE, file)).pipe(res)
      })
    },
    generateBundle() {
      for (const file of Object.keys(FILES)) {
        this.emitFile({ type: 'asset', fileName: `pyodide/${file}`, source: readFileSync(join(PYODIDE, file)) })
      }
    },
  }
}

export default defineConfig({
  // Relative paths, so the build works from any folder on any host.
  base: './',
  plugins: [react(), bundledPython()],
  define: { __VERSION__: JSON.stringify(process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 7) ?? 'dev') },
  worker: { format: 'es' },
  build: { target: 'es2023', chunkSizeWarningLimit: 900 },
})
