import { useState } from 'react'
import { CopyButton } from '../components/CopyButton'
import { Critter } from '../components/Critter'
import { Crowd } from '../components/Fans'
import { briefFrom, patterns, reading, starterFrom } from '../lib/brief'
import { blankNote, putNote, update, useSave, type Note, type Pattern } from '../lib/store'

const QUESTIONS = ['Does it repeat?', 'Could you explain the rule to Mochi?', 'Can you get the information?', 'Would someone be glad?']

type TextKey = 'title' | 'who' | 'goesIn' | 'rule' | 'comesOut' | 'weird' | 'small'

export function Notebook() {
  const { notes } = useSave()
  const [openId, setOpenId] = useState<string | null>(notes[0]?.id ?? null)
  const open = notes.find((n) => n.id === openId)
  const add = () => {
    const note = blankNote()
    putNote(note)
    setOpenId(note.id)
    requestAnimationFrame(() => document.getElementById('note-title')?.focus())
  }

  return (
    <main className="notebook">
      <header className="page-top">
        <h1>Notebook</h1>
        <p>Problems worth solving, from your world. Jot one down when you hear a sigh, and fill in the rest later.</p>
        <button type="button" className="main" onClick={add}>
          New problem
        </button>
        <Crowd count={5} size={76} from={6} />
      </header>
      {notes.length === 0 ? (
        <div className="blank">
          <Critter who="pip" size={150} />
          <div>
            <h2>Nothing scouted yet</h2>
            <p>Listen for “not this again”, things typed twice, sticky notes, and things that get wasted. Small and annoying is perfect.</p>
          </div>
        </div>
      ) : (
        <div className="notes">
          <ul className="note-list">
            {notes.map((note) => (
              <li key={note.id}>
                <button type="button" aria-pressed={note.id === openId} onClick={() => setOpenId(note.id)}>
                  <strong>{note.title.trim() || 'Untitled problem'}</strong>
                  <span>{reading(note).name}</span>
                </button>
              </li>
            ))}
          </ul>
          {open && <NoteForm key={open.id} note={open} onGone={() => setOpenId(notes.find((n) => n.id !== open.id)?.id ?? null)} />}
        </div>
      )}
    </main>
  )
}

function NoteForm({ note, onGone }: { note: Note; onGone: () => void }) {
  const [sure, setSure] = useState(false)
  const chance = reading(note)

  const text = (key: TextKey, label: string, hint: string, long = false) => {
    const shared = {
      id: `note-${key}`,
      value: note[key],
      placeholder: hint,
      onChange: (e: { target: { value: string } }) => putNote({ ...note, [key]: e.target.value }),
    }
    return (
      <label htmlFor={`note-${key}`}>
        {label}
        {long ? <textarea rows={2} {...shared} /> : <input {...shared} />}
      </label>
    )
  }

  return (
    <form className="fields note-form" onSubmit={(e) => e.preventDefault()}>
      <div className="col">
        <h2>Spot it</h2>
        {text('title', 'What’s the problem?', 'Good food goes bad at the back of the fridge')}
        {text('who', 'Who would be glad if it was solved?', 'Me, and whoever I live with')}
        <fieldset>
          <legend>Is it a good shape for code?</legend>
          {QUESTIONS.map((question, i) => (
            <label key={question} className="check" htmlFor={`note-sign-${i}`}>
              <input
                id={`note-sign-${i}`}
                type="checkbox"
                checked={note.signs[i]}
                onChange={(e) => putNote({ ...note, signs: note.signs.map((s, j) => (j === i ? e.target.checked : s)) as Note['signs'] })}
              />
              {question}
            </label>
          ))}
        </fieldset>
        <p className="chance" role="status">
          <strong>{chance.name}.</strong> {chance.say}
        </p>
      </div>
      <div className="col">
        <h2>Take it apart</h2>
        {text('goesIn', 'What goes in?', 'A list of food, each with days left', true)}
        {text('rule', 'What’s the rule?', 'Keep what has 3 days or fewer, most urgent first', true)}
        {text('comesOut', 'What comes out?', 'One sentence: “Eat first: spinach, yogurt”', true)}
        {text('weird', 'What’s a weird day it should handle?', 'The fridge is empty', true)}
        {text('small', 'What’s the easiest version that still helps?', 'I type in five things, and it prints what to eat', true)}
        <label htmlFor="note-pattern">
          Which play does it look like?
          <select id="note-pattern" value={note.pattern} onChange={(e) => putNote({ ...note, pattern: e.target.value as Pattern | '' })}>
            <option value="">Not sure yet</option>
            {Object.entries(patterns).map(([id, p]) => (
              <option key={id} value={id}>
                {p.name}: {p.when}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="col actions">
        <h2>Go for goal</h2>
        <p>
          <strong>Build it yourself.</strong> This opens Practice with your plan as comments and a working pattern to change. It keeps what was in
          the editor as a saved play.
        </p>
        <button
          type="button"
          className="main"
          onClick={() => {
            update((s) => ({
              code: { ...s.code, practice: starterFrom(note) },
              plays: s.code.practice ? [{ id: `${Date.now()}`, name: 'Before starting a problem', code: s.code.practice }, ...s.plays] : s.plays,
            }))
            location.hash = 'practice'
          }}
        >
          Start it in Practice
        </button>
        <p>
          <strong>Direct a teammate.</strong> This is a clear brief you can hand to a person or a coding agent.
        </p>
        <CopyButton text={briefFrom(note)} label="Copy the brief" />
        <div className="remove">
          {sure ? (
            <>
              <span>Delete this problem?</span>
              <button
                type="button"
                className="danger"
                onClick={() => {
                  onGone()
                  update((s) => ({ notes: s.notes.filter((n) => n.id !== note.id) }))
                }}
              >
                Yes, delete it
              </button>
              <button type="button" className="quiet" onClick={() => setSure(false)}>
                Keep it
              </button>
            </>
          ) : (
            <button type="button" className="quiet" onClick={() => setSure(true)}>
              Delete this problem
            </button>
          )}
        </div>
      </div>
    </form>
  )
}
