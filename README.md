# Whole Field

A cute, very pink place to learn how code works, and then use it on problems in your own world.

The idea comes from football playmakers who see the whole pitch, know what's about to happen, and move their
teammates so the goal is easy. In code, that means:

| On the pitch | In code | Where it's practised |
| --- | --- | --- |
| See the whole field | Know every value and how the parts connect | **Eagle Eye**: step through any program, forwards or backwards |
| Know what's coming | Read a line and say what runs next | **Call the play** |
| Move your teammates | Functions, libraries, services, coding agents | Chapters 4 to 6 |
| Take the easiest goal | The smallest version that helps someone | **Notebook**, then **Practice** |

There are 24 lessons in 6 chapters, going from "a computer does exactly what you said" to finding a real problem,
scoping it, and either building it or writing a clear brief for someone else (or a coding agent) to build.

It runs real Python (via [Pyodide](https://pyodide.org)) entirely in the browser, with no AI. Progress is kept in the
browser's local storage. An optional account keeps a copy, so it can follow someone between devices.

## Run it

Needs Node 22.12 or newer.

```bash
npm install
npm run dev
```

`npm run build` writes a static site to `dist/`. It uses relative paths, so it works from any folder on any static
host. The first visit downloads about 6 MB of Python if the host compresses files.

## Test it

```bash
npm test
```

The tests run every exercise through the same Python runtime the app uses. Each solution has to pass, each untouched
starter has to fail, and each "what gets printed?" answer has to match what Python really prints.

## Accounts

Accounts are a username and a password, with no email address. They live in a Supabase project. The site works without
one, and carries on if Supabase can't be reached.

- `src/lib/account.ts` signs people in and syncs. `src/lib/merge.ts` joins work from two devices, so nothing is lost
  when both have changed.
- `supabase/migrations` holds the one table, `saves`. Its rules let each person reach only their own row.
- `supabase/functions/account` makes and deletes accounts. It's deployed with JWT checking off, because people making
  an account aren't signed in yet. It checks the token itself before deleting anything.
- `src/lib/cloud-address.ts` says which Supabase project to use. The key in it is meant to be public.

**Someone forgot their password.** Run this in the Supabase SQL editor, then have them change it from the account page:

```sql
update auth.users
set encrypted_password = extensions.crypt('a-new-password', extensions.gen_salt('bf'))
where email = 'their-username@whole-field.invalid';
```

**The account page says it can't reach the account.** Supabase pauses free projects after about a week without much
use. Open the project in the Supabase dashboard and resume it. Nothing is lost, and each device catches up by itself.

## Find your way around

| Path | What's there |
| --- | --- |
| `src/content/chapter*.ts` | The lessons, as plain data. `types.ts` lists the kinds of step. |
| `src/content/playbook.ts` | One plain-words entry for every idea |
| `src/content/drills.ts` | Extra programs for Call the play |
| `src/python/runtime.py` | Runs code, records each moment, narrates it, explains errors, referees the pitch, checks answers |
| `src/components/sprites.ts` | The squad and the fans, drawn as letters on a grid |
| `src/components/players.ts` | The characters you can choose to be. Add one here and it shows up in the picker |
| `src/components/Huddle.tsx` | Feedback, as something the squad says to your character |
| `src/lib/cheer.ts` | What the fans say |
| `src/lib/store.ts` | What gets saved on the device |
| `src/lib/account.ts` | Signing in, and keeping devices in step |

To add a lesson, add an entry to a chapter file and run the tests. To check the pixel art, run
`node scripts/sheet.mjs sheet.html` and open the file. After changing Pip, run `node scripts/icon.mjs` to redraw the
tab icon.

The characters are original.
