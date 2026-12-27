import type { PitchRows } from '../content/types'
import type { PitchEvent } from '../lib/request'
import { BallArt, SpriteArt } from './Critter'
import { fans, spriteOf, type Teammate } from './sprites'

const CELL = 60
const FANS = fans.filter((fan) => fan !== 'bat') // too wide for a seat
const MARKS: Record<string, Teammate> = { M: 'mochi', J: 'juno', B: 'bao', K: 'kiwi' }

interface Spot {
  x: number
  y: number
}

function setUp(rows: PitchRows) {
  const players: Record<string, Spot> = {}
  const rivals: Spot[] = []
  rows.forEach((row, y) =>
    [...row].forEach((mark, x) => {
      if (mark === 'x') rivals.push({ x, y })
      else if (MARKS[mark]) players[MARKS[mark]] = { x, y }
    }),
  )
  return { players, rivals }
}

/** The pitch after the first `upto` events. */
export function Pitch({ rows, events, upto }: { rows: PitchRows; events: PitchEvent[]; upto: number }) {
  const { players, rivals } = setUp(rows)
  let holder = 'mochi'
  let loose: Spot | null = null
  let scorer = ''
  let trouble: Spot | null = null
  for (const event of events.slice(0, upto)) {
    if (event.t === 'run') players[event.who] = { x: event.x!, y: event.y! }
    if (event.t === 'pass') holder = event.who
    if (event.t === 'cut' || event.t === 'bump') trouble = { x: event.x!, y: event.y! }
    if (event.t === 'cut') loose = trouble
    if (event.t === 'goal') {
      scorer = event.who
      loose = { x: 9.15, y: players[event.who].y }
    }
  }
  const ball = loose ?? players[holder]
  const at = (spot: Spot, dx = 0, dy = 0) => ({ transform: `translate(${spot.x * CELL + dx}px, ${spot.y * CELL + dy}px)` })
  const W = CELL * 9
  const H = CELL * 5

  const story = [
    ...Object.entries(players).map(([who, p]) => `${who} at column ${p.x}, row ${p.y}${who === holder ? ' with the ball' : ''}`),
    rivals.length ? `rivals at ${rivals.map((r) => `column ${r.x}, row ${r.y}`).join('; ')}` : 'no rivals',
    scorer ? `${scorer} scored` : '',
  ].filter(Boolean)

  return (
    <svg className="pitch" viewBox={`-10 -42 ${W + 74} ${H + 70}`} role="img" aria-label={`Pitch: ${story.join('. ')}.`}>
      <g className={scorer ? 'stand-fans wild' : 'stand-fans'}>
        {Array.from({ length: 12 }, (_, i) => (
          <g key={i} transform={`translate(${8 + i * 45} -36) scale(2.2)`}>
            <g className="fan" style={{ animationDelay: `${((i * 7) % 10) / -10}s` }}>
              <SpriteArt sprite={spriteOf(FANS[(i * 3) % FANS.length])} />
            </g>
          </g>
        ))}
      </g>
      <rect x="0" y="0" width={W} height={H} fill="var(--field)" />
      {[1, 3, 5, 7].map((c) => (
        <rect key={c} x={c * CELL} y="0" width={CELL} height={H} fill="var(--field-stripe)" />
      ))}
      <rect x={6 * CELL} y={CELL} width={3 * CELL} height={3 * CELL} fill="#fff" opacity=".17" />
      <g stroke="#fff" strokeOpacity=".16" strokeWidth="1">
        {[1, 2, 3, 4].map((r) => (
          <path key={r} d={`M0 ${r * CELL}H${W}`} />
        ))}
      </g>
      <g fill="none" stroke="#fff" strokeWidth="3">
        <rect x="0" y="0" width={W} height={H} />
        <path d={`M${4.5 * CELL} 0V${H}`} opacity=".55" />
        <circle cx={4.5 * CELL} cy={H / 2} r={CELL * 0.8} opacity=".55" />
        <path d={`M${6 * CELL} ${CELL}V${4 * CELL}H${W}V${CELL}Z`} strokeDasharray="7 7" />
      </g>
      <g stroke="#fff" fill="none">
        <path d={`M${W} ${CELL}H${W + 42}V${4 * CELL}H${W}`} strokeWidth="5" strokeLinejoin="round" />
        <path
          d={[1, 2, 3].map((i) => `M${W + i * 10.5} ${CELL}V${4 * CELL}`).join('') + [1, 2, 3, 4, 5, 6, 7, 8].map((i) => `M${W} ${CELL + i * 20}H${W + 42}`).join('')}
          strokeWidth="1"
          opacity=".6"
        />
      </g>
      <g className="columns" aria-hidden="true">
        {Array.from({ length: 9 }, (_, x) => (
          <text key={x} x={x * CELL + CELL / 2} y={H + 20} textAnchor="middle">
            {x}
          </text>
        ))}
      </g>

      {rivals.map((r, i) => (
        <g key={i} style={at(r, 6, 1)}>
          <Shade />
          <g transform="scale(2)">
            <SpriteArt sprite={spriteOf('rival')} />
          </g>
        </g>
      ))}
      {Object.entries(players).map(([who, spot]) => (
        <g key={who} className={`mover${who === scorer ? ' scored' : ''}`} style={at(spot, 6, 1)}>
          <Shade />
          <g transform="scale(2)">
            <SpriteArt sprite={spriteOf(who as Teammate, who === scorer ? 'happy' : who === holder ? 'focus' : 'calm')} />
          </g>
        </g>
      ))}
      <g className="mover" style={at(ball, loose ? 4 : 40, loose ? 22 : 38)}>
        <g transform="scale(1.7)">
          <BallArt />
        </g>
      </g>
      {trouble && (
        <g style={at(trouble, CELL / 2, 4)}>
          <g className="pop">
            <rect x="-10" y="-14" width="20" height="26" fill="var(--ink)" />
            <path d="M-3 -10h6v11h-6zM-3 4h6v5h-6z" fill="var(--pink)" />
          </g>
        </g>
      )}
    </svg>
  )
}

const Shade = () => <rect x="6" y="50" width="36" height="5" fill="var(--ink)" opacity=".28" />
