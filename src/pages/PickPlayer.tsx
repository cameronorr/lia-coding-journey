import { useState } from 'react'
import { Critter } from '../components/Critter'
import { isPlayer, PLAYERS, players } from '../components/players'
import { lessons } from '../content'
import { update, useSave } from '../lib/store'

/** Choosing the character that stands for you. */
export function PickPlayer() {
  const save = useSave()
  const [picked, setPicked] = useState(isPlayer(save.me) ? save.me : players[0])
  const [name, setName] = useState(save.name)
  const started = save.last !== '' || Object.keys(save.done).length > 0

  return (
    <main className="picker">
      <form
        onSubmit={(event) => {
          event.preventDefault()
          update(() => ({ me: picked, name: name.trim() }))
          location.hash = started ? 'home' : lessons[0].id
        }}
      >
        <h1>Which one is you?</h1>
        <p className="lead">Pick whoever feels most like you. The squad will talk to them while you play, and you can swap whenever you like.</p>
        <fieldset>
          <legend className="unseen">Characters</legend>
          {players.map((id) => (
            <label key={id}>
              <input type="radio" name="player" value={id} checked={id === picked} onChange={() => setPicked(id)} />
              <Critter who={id} mood={id === picked ? 'happy' : 'calm'} size={92} className={id === picked ? 'hop' : ''} />
              <strong>{PLAYERS[id].name}</strong>
              <span>{PLAYERS[id].line}</span>
            </label>
          ))}
        </fieldset>
        <div className="signing">
          <Critter key={picked} who={picked} mood="happy" size={72} className="party" />
          {started ? (
            <label htmlFor="your-name">
              What should the squad call you?
              <input id="your-name" value={name} maxLength={30} autoComplete="given-name" onChange={(e) => setName(e.target.value)} />
            </label>
          ) : (
            <p>
              You’re <strong>{PLAYERS[picked].name}</strong>.
            </p>
          )}
          <button type="submit" className="main">
            {started ? 'That’s me' : 'Kick off'}
          </button>
        </div>
      </form>
    </main>
  )
}
