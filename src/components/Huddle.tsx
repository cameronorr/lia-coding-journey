import type { ReactNode } from 'react'
import type { CheerKind } from '../lib/cheer'
import { useSave } from '../lib/store'
import { Critter } from './Critter'
import { isPlayer } from './players'
import type { Mood, Teammate } from './sprites'

const FACES: Partial<Record<CheerKind, Mood>> = { win: 'happy', poke: 'happy', miss: 'focus', oops: 'focus' }

/** The character they chose, reacting to what it's told. Nothing until they've chosen. */
export function You({ hearing, size, className = '' }: { hearing?: CheerKind; size: number; className?: string }) {
  const { me } = useSave()
  if (!isPlayer(me)) return null
  const move = hearing === 'win' ? 'party' : hearing ? 'hop' : ''
  return <Critter who={me} mood={hearing && FACES[hearing]} size={size} className={`you ${move} ${className}`} />
}

/** Feedback, as something a teammate says to your character. */
export function Huddle({ who, good, children }: { who: Teammate; good: boolean; children: ReactNode }) {
  return (
    <div className="huddle" role="status">
      <div>
        <Critter who={who} mood={good ? 'happy' : 'calm'} size={76} className={good ? 'party' : 'hop'} />
        {children}
        <You hearing={good ? 'win' : 'miss'} size={76} />
      </div>
    </div>
  )
}
