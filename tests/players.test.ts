import { expect, it } from 'vitest'
import { isPlayer, PLAYERS, players, type PlayerArt } from '../src/components/players'
import { spriteOf } from '../src/components/sprites'

it.each(players)('draws %s on the same grid as the squad', (id) => {
  const art: PlayerArt = PLAYERS[id]
  expect(art.ears).toHaveLength(7)
  for (const row of art.ears) expect(row).toHaveLength(12)
  for (const mood of ['calm', 'focus', 'happy'] as const) {
    const { width, height, layers } = spriteOf(id, mood)
    expect([width, height]).toEqual([24, 26])
    expect(layers.length).toBeGreaterThan(4)
  }
})

it('makes every one of them different, with something to say about them', () => {
  expect(new Set(players.map((id) => JSON.stringify(spriteOf(id).layers))).size).toBe(players.length)
  expect(new Set(players.map((id) => PLAYERS[id].line)).size).toBe(players.length)
})

it('doesn’t mistake anything else for a player', () => {
  for (const id of ['', 'mochi', 'toString']) expect(isPlayer(id)).toBe(false)
})
