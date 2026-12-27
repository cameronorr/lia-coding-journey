import { useEffect, useState, useSyncExternalStore } from 'react'
import { CopyButton } from './components/CopyButton'
import { Critter } from './components/Critter'
import { lessonById } from './content'
import { exportSave, importSave, useSave } from './lib/store'
import { Home } from './pages/Home'
import { Lesson } from './pages/Lesson'
import { Notebook } from './pages/Notebook'
import { Playbook } from './pages/Playbook'
import { Practice } from './pages/Practice'

const useRoute = () =>
  useSyncExternalStore(
    (tell) => {
      addEventListener('hashchange', tell)
      return () => removeEventListener('hashchange', tell)
    },
    () => location.hash.slice(1),
  )

const LINKS = [
  ['home', 'Field'],
  ['practice', 'Practice'],
  ['notebook', 'Notebook'],
  ['playbook', 'Playbook'],
]

export function App() {
  const route = useRoute()
  const lesson = lessonById.get(route)
  const page = lesson ? 'home' : route === 'calls' ? 'practice' : LINKS.some(([id]) => id === route) ? route : 'home'

  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [route])

  return (
    <>
      <header className="bar">
        <a className="logo" href="#home">
          <Critter who="pip" mood="focus" size={46} />
          Whole Field
        </a>
        <nav aria-label="Main">
          {LINKS.map(([id, name]) => (
            <a key={id} href={`#${id}`} aria-current={id === page ? 'page' : undefined}>
              {name}
            </a>
          ))}
        </nav>
      </header>
      {lesson ? (
        <Lesson key={lesson.id} lesson={lesson} />
      ) : page === 'practice' ? (
        <Practice tab={route === 'calls' ? 'calls' : 'free'} />
      ) : page === 'notebook' ? (
        <Notebook />
      ) : page === 'playbook' ? (
        <Playbook />
      ) : (
        <Home />
      )}
      {!lesson && <Backup />}
    </>
  )
}

function Backup() {
  useSave() // so the copied text is always current
  const [text, setText] = useState('')
  const [said, setSaid] = useState('')
  return (
    <footer>
      <p>
        Everything runs in your browser. Your code, notes and progress stay on this device, and no AI is involved. Clearing your browser’s data
        clears them too, so keep a backup.
      </p>
      <details>
        <summary>Back up or move to another device</summary>
        <CopyButton text={exportSave()} label="Copy my backup" />
        <form
          onSubmit={(event) => {
            event.preventDefault()
            const ok = importSave(text)
            setSaid(ok ? 'Welcome back. Everything’s restored.' : 'That doesn’t look like a backup from here. Copy the whole thing and try again.')
            if (ok) setText('')
          }}
        >
          <label htmlFor="backup">
            Paste a backup to restore it. This replaces what’s on this device.
            <textarea id="backup" rows={3} value={text} onChange={(e) => (setText(e.target.value), setSaid(''))} />
          </label>
          <button type="submit" disabled={!text.trim()}>
            Restore
          </button>
          <p role="status">{said}</p>
        </form>
      </details>
    </footer>
  )
}
