import { useState, type FormEvent, type ReactNode } from 'react'
import { Critter, nameOf, type Creature } from '../components/Critter'
import { isPlayer } from '../components/players'
import { lessons } from '../content'
import { changePassword, deleteAccount, makeAccount, Problem, signIn, signOut, useSync, type Sync } from '../lib/account'
import { useLink, useSave, type Link } from '../lib/store'

const STATUS: Record<Sync, string> = {
  saved: 'Everything is saved to your account.',
  saving: 'Saving to your account…',
  offline: 'I can’t reach your account right now. Your work is safe on this device, and I’ll keep trying.',
  'too-big': 'Your account is full, so new work is only on this device. Deleting a few saved plays will make room.',
  'signed-out': '',
}

export function Account({ joining }: { joining: boolean }) {
  const link = useLink()
  const sync = useSync()
  return <main className="account">{link && sync !== 'signed-out' ? <Mine link={link} sync={sync} /> : <Door key={`${joining}`} joining={joining} link={link} />}</main>
}

/** Runs a form's work once at a time and keeps what went wrong. */
function useTask() {
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState('')
  const run = async (work: () => Promise<unknown>) => {
    setBusy(true)
    setProblem('')
    try {
      await work()
    } catch (error) {
      setProblem(error instanceof Problem ? error.message : 'That didn’t work, and I’m not sure why. Try again in a moment.')
    }
    setBusy(false)
  }
  return { busy, problem, run }
}

function Portrait({ who, mood }: { who: Creature; mood?: 'happy' }) {
  return (
    <figure>
      <Critter who={who} mood={mood} size={200} className={mood ? 'party' : undefined} />
      <figcaption>{nameOf(who)}</figcaption>
    </figure>
  )
}

/** The way in: signing in, or making an account. */
function Door({ joining, link }: { joining: boolean; link: Link | null }) {
  const save = useSave()
  const [username, setUsername] = useState(link?.username ?? '')
  const [password, setPassword] = useState('')
  const { busy, problem, run } = useTask()
  const played = Object.keys(save.solved).length + Object.keys(save.done).length + save.notes.length > 0

  const submit = (event: FormEvent) => {
    event.preventDefault()
    void run(async () => {
      await (joining ? makeAccount : signIn)(username, password)
      location.hash = 'account'
    })
  }

  return (
    <div className="talk">
      <Portrait who="bao" />
      <div>
        <h1>{joining ? 'Make an account' : link ? 'Sign in again' : 'Sign in'}</h1>
        <p className="lead">
          {joining
            ? 'Then your progress, notes and code will be on every device you sign in on.'
            : link
              ? `You’ve been signed out, so new work is only on this device. Sign in and I’ll add it to ${link.username}’s account.`
              : 'Your progress, notes and code will come right to this device.'}
          {!link && played && ' What you’ve done on this device comes with you.'}
        </p>
        <form className="fields" onSubmit={submit}>
          <label htmlFor="username">
            Username
            <input
              id="username"
              name="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              autoComplete="username"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              maxLength={20}
              required
            />
          </label>
          <PasswordField label="Password" value={password} onChange={setPassword} isNew={joining} />
          {joining && (
            <p className="note">
              Use at least 8 characters, and keep it somewhere safe. There’s no email here, so there’s no “forgot my password” button.
            </p>
          )}
          {problem && (
            <p className="trouble" role="alert">
              {problem}
            </p>
          )}
          <div className="controls">
            <button type="submit" className="main" disabled={busy || !username.trim() || !password}>
              {busy ? 'One moment…' : joining ? 'Make my account' : 'Sign in'}
            </button>
            {!link && (
              <a className="button quiet" href={joining ? '#account' : '#join'}>
                {joining ? 'I already have one' : 'Make an account'}
              </a>
            )}
          </div>
          {joining && <p className="note">The person who runs this site can see what’s saved in accounts, so leave out anything secret.</p>}
        </form>
      </div>
    </div>
  )
}

function PasswordField(props: { label: string; value: string; onChange: (value: string) => void; isNew: boolean }) {
  const [seen, setSeen] = useState(false)
  return (
    <div className="password">
      <label htmlFor="password">{props.label}</label>
      <input
        id="password"
        name="password"
        type={seen ? 'text' : 'password'}
        value={props.value}
        onChange={(e) => props.onChange(e.target.value)}
        autoComplete={props.isNew ? 'new-password' : 'current-password'}
        autoCapitalize="none"
        autoCorrect="off"
        spellCheck={false}
        minLength={props.isNew ? 8 : undefined}
        required
      />
      <button type="button" aria-pressed={seen} onClick={() => setSeen(!seen)}>
        {seen ? 'Hide' : 'Show'}
      </button>
    </div>
  )
}

function Mine({ link, sync }: { link: Link; sync: Sync }) {
  const save = useSave()
  const [stuck, setStuck] = useState(false)
  const leaving = useTask()
  const leave = (evenIfUnsaved: boolean) =>
    leaving.run(async () => {
      if (await signOut(evenIfUnsaved)) location.hash = 'home'
      else setStuck(true)
    })

  return (
    <div className="talk">
      <Portrait who={isPlayer(save.me) ? save.me : 'kiwi'} mood="happy" />
      <div>
        <h1>You’re in, {link.username}</h1>
        <p className="lead">
          {Object.keys(save.done).length} of {lessons.length} lessons played. Sign in on another device and you’ll carry on from here.
        </p>
        <p className="chance" role="status">
          {STATUS[sync]}
        </p>
        {stuck ? (
          <div className="stuck">
            <p>Some of your latest work isn’t in your account yet. Signing out clears it from this device, so you’d lose it.</p>
            <div className="controls">
              <button type="button" className="main" onClick={() => setStuck(false)}>
                Stay signed in
              </button>
              <button type="button" className="danger" disabled={leaving.busy} onClick={() => leave(true)}>
                Sign out and lose it
              </button>
            </div>
          </div>
        ) : (
          <div className="controls">
            <a className="button main" href="#home">
              Back to the field
            </a>
            <a className="button" href="#player">
              {isPlayer(save.me) ? 'Swap character' : 'Pick a character'}
            </a>
            <button type="button" disabled={leaving.busy} onClick={() => leave(false)}>
              {leaving.busy ? 'One moment…' : 'Sign out'}
            </button>
          </div>
        )}
        {leaving.problem && (
          <p className="trouble" role="alert">
            {leaving.problem}
          </p>
        )}
        <Drawer title="Change my password">
          <NewPassword />
        </Drawer>
        <Drawer title="Delete my account">
          <Delete />
        </Drawer>
      </div>
    </div>
  )
}

const Drawer = ({ title, children }: { title: string; children: ReactNode }) => (
  <details>
    <summary>{title}</summary>
    {children}
  </details>
)

function NewPassword() {
  const [password, setPassword] = useState('')
  const [changed, setChanged] = useState(false)
  const { busy, problem, run } = useTask()
  return (
    <form
      className="fields"
      onSubmit={(event) => {
        event.preventDefault()
        setChanged(false)
        void run(async () => {
          await changePassword(password)
          setPassword('')
          setChanged(true)
        })
      }}
    >
      <PasswordField label="New password" value={password} onChange={setPassword} isNew />
      <button type="submit" disabled={busy || password.length < 8}>
        Change it
      </button>
      <p role="status">{problem || (changed && 'Done. Use the new one next time you sign in.')}</p>
    </form>
  )
}

function Delete() {
  const { busy, problem, run } = useTask()
  return (
    <div className="fields">
      <p>This deletes your account and everything saved in it, for good. What’s on this device stays here.</p>
      <button type="button" className="danger" disabled={busy} onClick={() => run(() => deleteAccount().then(() => (location.hash = 'home')))}>
        Yes, delete my account
      </button>
      {problem && <p role="alert">{problem}</p>}
    </div>
  )
}
