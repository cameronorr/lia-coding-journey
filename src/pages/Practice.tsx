import { useState } from 'react'
import { Bench } from '../components/Bench'
import { CallThePlay } from '../components/CallThePlay'
import { CopyButton } from '../components/CopyButton'
import { Crowd } from '../components/Fans'
import { drills } from '../content/drills'
import { patterns } from '../lib/brief'
import { newId, update, useSave } from '../lib/store'

const FIRST = `# This space is yours. Nothing is being checked.
friends = ["Mochi", "Juno", "Bao"]

for friend in friends:
    print(f"Hi {friend}!")
`

export function Practice({ tab }: { tab: 'free' | 'calls' }) {
  return (
    <main className="practice">
      <header className="page-top">
        <h1>Practice</h1>
        <nav className="tabs" aria-label="Kinds of practice">
          <a href="#practice" aria-current={tab === 'free' ? 'page' : undefined}>
            Free play
          </a>
          <a href="#calls" aria-current={tab === 'calls' ? 'page' : undefined}>
            Call the play
          </a>
        </nav>
        <Crowd count={5} size={76} from={3} />
      </header>
      {tab === 'free' ? <FreePlay /> : <Calls />}
    </main>
  )
}

function FreePlay() {
  const save = useSave()
  const code = save.code.practice ?? FIRST
  const [answers, setAnswers] = useState('')
  const [name, setName] = useState('')
  const setCode = (next: string) => update((s) => ({ code: { ...s.code, practice: next } }))
  const asks = /\binput\s*\(/.test(code)

  return (
    <Bench
      code={code}
      onCode={setCode}
      inputs={answers ? answers.split('\n') : []}
      extra={
        asks && (
          <label className="answers" htmlFor="answers">
            Answers for <code>input()</code>, one on each line
            <textarea id="answers" rows={2} value={answers} onChange={(e) => setAnswers(e.target.value)} />
          </label>
        )
      }
    >
      <h2>Try anything</h2>
      <p>Write some code, play it, and open Eagle Eye to see inside. You can’t break anything.</p>

      <h3>Start from a pattern</h3>
      <div className="pick">
        {Object.entries(patterns).map(([id, pattern]) => (
          <button key={id} type="button" onClick={() => setCode(pattern.code)}>
            <strong>{pattern.name}</strong>
            <span>{pattern.when}</span>
          </button>
        ))}
      </div>

      <h3>Your saved plays</h3>
      <form
        className="save-play"
        onSubmit={(event) => {
          event.preventDefault()
          if (!name.trim()) return
          update((s) => ({ plays: [{ id: newId(), name: name.trim(), code }, ...s.plays] }))
          setName('')
        }}
      >
        <label htmlFor="play-name">Name</label>
        <input id="play-name" value={name} onChange={(e) => setName(e.target.value)} />
        <button type="submit" disabled={!name.trim()}>
          Save
        </button>
      </form>
      <ul className="plays">
        {save.plays.map((play) => (
          <li key={play.id}>
            <button type="button" onClick={() => setCode(play.code)}>
              {play.name}
            </button>
            <button
              type="button"
              className="quiet"
              aria-label={`Delete ${play.name}`}
              onClick={() => update((s) => ({ plays: s.plays.filter((p) => p.id !== play.id) }))}
            >
              Delete
            </button>
          </li>
        ))}
        {save.plays.length === 0 && <li className="note">Save the code you want to keep. Opening a pattern replaces what’s in the editor.</li>}
      </ul>
      <CopyButton text={code} label="Copy my code" />
    </Bench>
  )
}

function Calls() {
  const { calls } = useSave()
  const [which, setWhich] = useState(0)
  return (
    <div className="bench">
      <div className="bench-brief">
        <h2>Which line runs next?</h2>
        <p>Read the program, keep the values in mind, and tap the next line before it happens. They get trickier as you go down.</p>
        {calls.best > 0 && (
          <p className="record">
            <strong>{calls.best}</strong> in a row is your best. You’ve called <strong>{calls.right}</strong> of {calls.asked} first time.
          </p>
        )}
        <div className="pick drills">
          {drills.map((drill, i) => (
            <button key={drill.title} type="button" aria-pressed={i === which} onClick={() => setWhich(i)}>
              <strong>{drill.title}</strong>
            </button>
          ))}
        </div>
      </div>
      <div className="bench-work">
        <CallThePlay key={which} code={drills[which].code} />
        {which < drills.length - 1 && (
          <div className="controls">
            <button type="button" onClick={() => setWhich(which + 1)}>
              Next program
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
