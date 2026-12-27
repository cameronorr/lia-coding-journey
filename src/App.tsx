import { useEffect, useState, useSyncExternalStore } from 'react'
import { CopyButton } from './components/CopyButton'
import { Critter } from './components/Critter'
import { You } from './components/Huddle'
import { lessonById } from './content'
import { useSync } from './lib/account'
import { exportSave, importSave, useLink, useSave } from './lib/store'
import { Account } from './pages/Account'
import { Home } from './pages/Home'
import { Lesson } from './pages/Lesson'
import { Notebook } from './pages/Notebook'
import { Playbook } from './pages/Playbook'
import { PickPlayer } from './pages/PickPlayer'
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
  const page = lesson ? 'home' : route === 'calls' ? 'practice' : route === 'join' ? 'account' : route === 'account' ? route : LINKS.some(([id]) => id === route) ? route : 'home'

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
        <Me here={page === 'account'} />
      </header>
      {lesson ? (
        <Lesson key={lesson.id} lesson={lesson} />
      ) : page === 'practice' ? (
        <Practice tab={route === 'calls' ? 'calls' : 'free'} />
      ) : page === 'notebook' ? (
        <Notebook />
      ) : page === 'playbook' ? (
        <Playbook />
      ) : route === 'player' ? (
        <PickPlayer />
      ) : page === 'account' ? (
        <Account joining={route === 'join'} />
      ) : (
        <Home />
      )}
      {!lesson && <Backup />}
    </>
  )
}

function Me({ here }: { here: boolean }) {
  const link = useLink()
  const sync = useSync()
  return (
    <a className="me" href="#account" aria-current={here ? 'page' : undefined}>
      <You size={28} />
      <span>{!link ? 'Sign in' : sync === 'signed-out' ? 'Sign in again' : link.username}</span>
    </a>
  )
}

function Backup() {
  useSave() // so the copied text is always current
  const link = useLink()
  const [text, setText] = useState('')
  const [said, setSaid] = useState('')
  return (
    <footer>
      {link ? (
        <p>
          Your code runs in your browser, and no AI is involved. Your code, notes and progress are kept on this device and in{' '}
          <a href="#account">your account</a>.
        </p>
      ) : (
        <p>
          Everything runs in your browser. Your code, notes and progress stay on this device, and no AI is involved. Clearing your browser’s data
          clears them too, so <a href="#join">make an account</a> or keep a backup.
        </p>
      )}
      <details>
        <summary>Keep a backup</summary>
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
