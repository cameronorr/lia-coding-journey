import { useState, type CSSProperties } from 'react'
import { Tick } from '../components/Bench'
import { Ball, Critter } from '../components/Critter'
import { Crowd } from '../components/Fans'
import { You } from '../components/Huddle'
import { isPlayer, PLAYERS } from '../components/players'
import { chapters, lessonById, lessons } from '../content'
import type { Chapter } from '../content/types'
import { update, useLink, useSave, type Save } from '../lib/store'
import { Inline } from '../lib/text'

/** Where each chapter stands, in percent: wide screens, then narrow ones. */
const SPOTS = [
  { x: 11, y: 76, mx: 24, my: 9 },
  { x: 28, y: 67, mx: 72, my: 23 },
  { x: 43, y: 79, mx: 28, my: 39 },
  { x: 58, y: 55, mx: 73, my: 54 },
  { x: 72, y: 76, mx: 28, my: 69 },
  { x: 86, y: 50, mx: 66, my: 86 },
]

const WING = [
  'kk..............',
  'kkkk............',
  '.kkkkk.........k',
  '.kkkkkkk......kk',
  '..kkkkkkkk....kk',
  '..kkkkkkkkkkkkkk',
  '...kkkkkkkkkkkkk',
  '....k.kkkkkkkkkk',
  '......k.kkkkkkkk',
  '........k.kkkkkk',
  '............kkkk',
  '............kkkk',
  '...........kkkkk',
  '...........kk.kk',
]
const SHADOW = WING.map((half, y) =>
  [...half, ...[...half].reverse()].map((pixel, x) => (pixel === 'k' ? `M${x} ${y}h1v1h-1z` : '')).join(''),
).join('')

const pathThrough = (points: [number, number][]) =>
  points.map(([x, y], i) => {
    if (i === 0) return `M${x} ${y}`
    const [px, py] = points[i - 1]
    return `Q${(px + x) / 2} ${Math.min(py, y) - 3} ${x} ${y}`
  }).join('')

const nextIn = (chapter: Chapter, save: Save) => chapter.lessons.find((l) => !(l.id in save.done)) ?? chapter.lessons[0]

export function Home() {
  const save = useSave()
  const link = useLink()
  const [name, setName] = useState('')
  const started = save.last !== '' || Object.keys(save.done).length > 0
  const last = lessonById.get(save.last)
  const upNext = last && !(last.id in save.done) ? last : (lessons.find((l) => !(l.id in save.done)) ?? null)
  const target = upNext ?? lessons[0]
  const current = chapters.findIndex((c) => c.lessons.includes(target))

  const kickOff = () => {
    if (name.trim()) update(() => ({ name: name.trim() }))
    location.hash = isPlayer(save.me) ? target.id : 'player'
  }

  return (
    <main className="home">
      <section className="hero">
        <svg className="turf" viewBox="0 0 1200 640" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <rect width="1200" height="640" fill="var(--field)" />
          {[0, 2, 4, 6, 8, 10].map((i) => (
            <path key={i} d={`M${i * 120 - 60} 0h120l-90 640h-120Z`} fill="var(--field-stripe)" />
          ))}
          <g fill="none" stroke="#fff" strokeWidth="6" opacity=".6">
            <path d="M600 0V640" />
            <circle cx="600" cy="320" r="104" />
            <path d="M1200 130H1010V510H1200M1200 215H1110V425H1200M1010 250A84 84 0 0 0 1010 390" />
            <path d="M0 130H190V510H0M0 215H90V425H0M190 250A84 84 0 0 1 190 390" />
          </g>
          <circle cx="600" cy="320" r="7" fill="#fff" opacity=".6" />
          {/* Pip's shadow, from high above */}
          <g className="shadow" transform="translate(650 60) scale(11)" fill="var(--ink)" opacity=".2" shapeRendering="crispEdges">
            <path d={SHADOW} />
          </g>
        </svg>

        <div className="hero-words">
          <h1>See the whole field</h1>
          <p>
            {started
              ? `${save.name ? `Good to see you, ${save.name}. ` : 'Good to see you. '}${Object.keys(save.done).length} of ${lessons.length} lessons played.`
              : 'Learn how code thinks, one play at a time. Then use it on your own world.'}
          </p>
          <form
            onSubmit={(event) => {
              event.preventDefault()
              kickOff()
            }}
          >
            {!started && (
              <label htmlFor="squad-name">
                What should the squad call you?
                <input id="squad-name" value={name} maxLength={30} autoComplete="given-name" onChange={(e) => setName(e.target.value)} />
              </label>
            )}
            <button type="submit" className="main">
              {started ? (upNext ? `Continue: ${upNext.title}` : 'Play it all again') : 'Kick off'}
            </button>
          </form>
          {started && (
            <p className="elsewhere">
              {isPlayer(save.me) && `Playing as ${PLAYERS[save.me].name}. `}
              <a href="#player" className={isPlayer(save.me) ? undefined : 'button'}>
                {isPlayer(save.me) ? 'Swap' : 'Pick a character to be you'}
              </a>
            </p>
          )}
          {!link && (
            <p className="elsewhere">
              {started ? (
                <>
                  <a href="#join">Make an account</a> to play on your other devices too.
                </>
              ) : (
                <>
                  Already playing? <a href="#account">Sign in</a>
                </>
              )}
            </p>
          )}
        </div>

        <div className="formation">
          <svg className="passes" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            <path className="for-wide" d={pathThrough(SPOTS.map((s) => [s.x, s.y]))} />
            <path className="for-narrow" d={pathThrough(SPOTS.map((s) => [s.mx, s.my]))} />
          </svg>
          <ol>
            {chapters.map((chapter, i) => {
              const spot = SPOTS[i]
              const played = chapter.lessons.filter((l) => l.id in save.done).length
              const here = i === current
              return (
                <li
                  key={chapter.id}
                  className={here ? 'here' : ''}
                  style={{ '--x': `${spot.x}%`, '--y': `${spot.y}%`, '--mx': `${spot.mx}%`, '--my': `${spot.my}%` } as CSSProperties}
                >
                  <a href={`#${nextIn(chapter, save).id}`}>
                    <span className="stand">
                      <Critter who={chapter.who} size={104} mood={played === chapter.lessons.length ? 'happy' : here ? 'focus' : 'calm'} />
                      {here && <Ball size={30} />}
                      {here && <You size={80} />}
                    </span>
                    <strong>{chapter.title}</strong>
                    <span className="dots" role="img" aria-label={`${played} of ${chapter.lessons.length} lessons played`}>
                      {chapter.lessons.map((l) => (
                        <i key={l.id} className={l.id in save.done ? 'on' : ''} />
                      ))}
                    </span>
                  </a>
                </li>
              )
            })}
          </ol>
        </div>
        <Crowd count={24} size={54} />
      </section>

      <section className="chapters">
        <h2>The season</h2>
        <p className="lead">Go in order or jump to what you’re curious about. Nothing is locked.</p>
        {chapters.map((chapter) => (
          <article key={chapter.id}>
            <Critter who={chapter.who} size={88} />
            <div>
              <h3>{chapter.title}</h3>
              <p>{chapter.promise}</p>
            </div>
            <ul>
              {chapter.lessons.map((lesson) => (
                <li key={lesson.id}>
                  <a href={`#${lesson.id}`}>
                    <span>
                      <strong>{lesson.title}</strong>
                      <Inline text={lesson.gist} />
                    </span>
                    {lesson.id in save.done && <Tick label="Finished" />}
                  </a>
                </li>
              ))}
            </ul>
          </article>
        ))}
      </section>

      <section className="vision">
        <h2>How a playmaker sees code</h2>
        <dl>
          <div>
            <dt>See everything at once</dt>
            <dd>
              Know what every value is and how the parts connect. <strong>Eagle Eye</strong> lets you stop any program at any moment and look
              around.
            </dd>
          </div>
          <div>
            <dt>Know what’s coming</dt>
            <dd>
              Read a line and say what happens next. <a href="#calls">Call the play</a> trains exactly that.
            </dd>
          </div>
          <div>
            <dt>Move the whole team</dt>
            <dd>Your functions, borrowed code, other people’s services and coding agents are all teammates. You decide who does what.</dd>
          </div>
          <div>
            <dt>Take the easiest goal</dt>
            <dd>
              Find the smallest version that helps someone and build that first. Your <a href="#notebook">notebook</a> is where those start.
            </dd>
          </div>
        </dl>
        <Crowd count={24} size={48} from={5} happy />
      </section>
    </main>
  )
}
