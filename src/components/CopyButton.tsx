import { useState } from 'react'

export function CopyButton({ text, label, className }: { text: string; label: string; className?: string }) {
  const [state, setState] = useState<'idle' | 'done' | 'failed'>('idle')
  return (
    <>
      <button
        type="button"
        className={className}
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(text)
            setState('done')
            setTimeout(() => setState('idle'), 2000)
          } catch {
            setState('failed')
          }
        }}
      >
        {state === 'done' ? 'Copied' : label}
      </button>
      {state === 'failed' && (
        <label className="copy-by-hand">
          This browser won’t let me copy, so select it here:
          <textarea readOnly rows={6} value={text} onFocus={(e) => e.target.select()} />
        </label>
      )}
    </>
  )
}
