import { useState } from 'react'
import { runPython } from '../lib/python'
import type { Run } from '../lib/request'
import { EyeIcon } from './Bench'
import { EagleEye } from './EagleEye'

/** Opens any snippet in Eagle Eye. */
export function EagleEyeButton({ code }: { code: string }) {
  const [run, setRun] = useState<Run | null>(null)
  const [at, setAt] = useState(0)
  const [busy, setBusy] = useState(false)

  if (run?.steps.length) return <EagleEye code={code} run={run} at={at} onMove={setAt} onClose={() => setRun(null)} closeLabel="Close" />
  return (
    <div className="controls">
      <button
        type="button"
        className="see"
        disabled={busy}
        onClick={async () => {
          setBusy(true)
          setAt(0)
          setRun((await runPython({ code })).runs[0])
          setBusy(false)
        }}
      >
        <EyeIcon /> {busy ? 'Opening…' : 'Watch it in Eagle Eye'}
      </button>
      {run && !run.steps.length && run.error && <p className="note">{run.error.say}</p>}
    </div>
  )
}
