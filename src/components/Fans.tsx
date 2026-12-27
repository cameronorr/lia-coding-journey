import { useEffect, useState } from 'react'
import { lineFor, onCheer, type CheerKind } from '../lib/cheer'
import { Critter, type Creature } from './Critter'
import { You } from './Huddle'
import { fans } from './sprites'

/** One fan with something to say. Reacts to what happens, and can be poked for a pep talk. */
export function Buddy({ mood, seed }: { mood: CheerKind; seed: number }) {
  const [said, setSaid] = useState(() => ({ kind: mood, line: lineFor(mood), n: 0 }))
  const say = (kind: CheerKind) => setSaid((old) => ({ kind, line: lineFor(kind), n: old.n + 1 }))
  useEffect(() => onCheer(say), [])
  return (
    <div className="buddy">
      <button type="button" onClick={() => say('poke')} aria-label="Pep talk, please">
        <Critter key={said.n} who={fans[seed % fans.length]} size={56} className={said.kind === 'win' ? 'party' : 'hop'} />
      </button>
      <p key={said.n} role="status">
        {said.line}
      </p>
      <You key={`you-${said.n}`} hearing={said.kind} size={56} />
    </div>
  )
}

const EVERYONE: Creature[] = ['ghost', 'mochi', 'heart', 'cat', 'bao', 'star', 'skull', 'juno', 'mushroom', 'bat', 'kiwi', 'cupcake']

/** A row of fans, bouncing out of step with each other. */
export function Crowd({ count = 12, size = 52, from = 0, happy = false }: { count?: number; size?: number; from?: number; happy?: boolean }) {
  return (
    <div className="crowd" aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <span key={i} style={{ animationDelay: `${((i * 7) % 10) / -8}s` }}>
          <Critter who={EVERYONE[(i + from) % EVERYONE.length]} size={size} mood={happy ? 'happy' : 'calm'} />
        </span>
      ))}
    </div>
  )
}
