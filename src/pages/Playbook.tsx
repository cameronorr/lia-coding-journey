import { useState } from 'react'
import { CodeBlock } from '../components/CodeView'
import { Crowd } from '../components/Fans'
import { chapters } from '../content'
import { entryById, playbook } from '../content/playbook'
import { Inline } from '../lib/text'

export function Playbook() {
  const [query, setQuery] = useState('')
  const words = query.toLowerCase().split(/\s+/).filter(Boolean)
  const found = new Set(
    playbook
      .filter((e) => words.every((w) => `${e.name} ${e.also ?? ''} ${e.plain} ${e.world}`.toLowerCase().includes(w)))
      .map((e) => e.id),
  )

  return (
    <main className="playbook">
      <header className="page-top">
        <h1>Playbook</h1>
        <p>Every idea in plain words, for when you half remember something.</p>
        <label htmlFor="playbook-search">
          Search
          <input id="playbook-search" type="search" value={query} placeholder="loop, list, filter…" onChange={(e) => setQuery(e.target.value)} />
        </label>
        <Crowd count={5} size={76} />
      </header>
      {found.size === 0 && <p className="note">Nothing by that name. Try a simpler word, like “repeat” or “text”.</p>}
      {chapters.map((chapter) => {
        const entries = chapter.lessons.flatMap((lesson) =>
          lesson.learns.filter((id) => found.has(id)).map((id) => ({ entry: entryById.get(id)!, lesson })),
        )
        if (!entries.length) return null
        return (
          <section key={chapter.id}>
            <h2>{chapter.title}</h2>
            <div className="entries">
              {entries.map(({ entry, lesson }) => (
                <article key={entry.id}>
                  <h3>{entry.name}</h3>
                  <p>
                    <Inline text={entry.plain} />
                  </p>
                  {entry.code && <CodeBlock code={entry.code} />}
                  <dl>
                    <div>
                      <dt>On the pitch</dt>
                      <dd>
                        <Inline text={entry.pitch} />
                      </dd>
                    </div>
                    <div>
                      <dt>In the world</dt>
                      <dd>{entry.world}</dd>
                    </div>
                  </dl>
                  <a href={`#${lesson.id}`}>Learned in “{lesson.title}”</a>
                </article>
              ))}
            </div>
          </section>
        )
      })}
    </main>
  )
}
