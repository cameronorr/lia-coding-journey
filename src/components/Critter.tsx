import { isPlayer, PLAYERS, type Player } from './players'
import { BALL, spriteOf, type Fan, type Mood, type Sprite, type Teammate } from './sprites'

export type Creature = Teammate | Fan | Player

export const SpriteArt = ({ sprite }: { sprite: Sprite }) => (
  <g shapeRendering="crispEdges">
    {sprite.layers.map(([colour, path]) => (
      <path key={colour} fill={colour} d={path} />
    ))}
  </g>
)

interface Props {
  who: Creature
  mood?: Mood
  /** Height in CSS pixels. */
  size?: number
  label?: string
  className?: string
}

export function Critter({ who, mood, size = 96, label, className = '' }: Props) {
  const sprite = spriteOf(who, mood)
  return (
    <svg
      className={`critter ${className}`}
      viewBox={`0 0 ${sprite.width} ${sprite.height}`}
      height={size}
      width={Math.round((size * sprite.width) / sprite.height)}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      <SpriteArt sprite={sprite} />
    </svg>
  )
}

export const nameOf = (who: Creature) => (isPlayer(who) ? PLAYERS[who].name : who[0].toUpperCase() + who.slice(1))

export const Ball = ({ size = 22 }: { size?: number }) => (
  <svg className="ball" viewBox={`0 0 ${BALL.width} ${BALL.height}`} width={size} height={size} aria-hidden="true">
    <SpriteArt sprite={BALL} />
  </svg>
)

export const BallArt = () => <SpriteArt sprite={BALL} />
