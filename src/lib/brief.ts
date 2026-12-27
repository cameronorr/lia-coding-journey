import type { Note, Pattern } from './store'

export const patterns: Record<Pattern, { name: string; when: string; code: string }> = {
  count: {
    name: 'Count',
    when: 'How many? How much?',
    code: `things = [
    {"name": "first", "amount": 3},
    {"name": "second", "amount": 5},
]

total = 0
for thing in things:
    total = total + thing["amount"]

print(f"Total: {total}")
`,
  },
  keep: {
    name: 'Keep',
    when: 'Which ones? Show me only…',
    code: `things = [
    {"name": "first", "wanted": True},
    {"name": "second", "wanted": False},
]

keep = []
for thing in things:
    if thing["wanted"]:
        keep.append(thing["name"])

print(keep)
`,
  },
  best: {
    name: 'Find the best',
    when: 'Cheapest, nearest, longest, next…',
    code: `things = [
    {"name": "first", "price": 8},
    {"name": "second", "price": 5},
]

best = things[0]
for thing in things:
    if thing["price"] < best["price"]:
        best = thing

print(best["name"])
`,
  },
  remind: {
    name: 'Remind',
    when: 'Is it time yet?',
    code: `from datetime import date

last_done = date(2026, 1, 5)
every = 7

days_ago = (date.today() - last_done).days
if days_ago >= every:
    print("It's time!")
else:
    print(f"{every - days_ago} days to go")
`,
  },
  convert: {
    name: 'Convert',
    when: 'Turn this into that',
    code: `def convert(cups):
    return cups * 240

for cups in [1, 2, 3]:
    print(f"{cups} cups is {convert(cups)} ml")
`,
  },
}

const comment = (label: string, text: string) =>
  text.trim() ? `# ${label}: ${text.trim().replace(/\s*\n\s*/g, ' ')}\n` : ''

/** A runnable first draft: the note as comments, then the pattern to adapt. */
export function starterFrom(note: Note): string {
  const plan =
    comment('Problem', note.title) +
    comment('In', note.goesIn) +
    comment('Rule', note.rule) +
    comment('Out', note.comesOut) +
    comment('Weird day', note.weird) +
    comment('Easiest version', note.small)
  return `${plan}\n${patterns[note.pattern || 'keep'].code}`
}

/** Clear instructions for whoever builds it, a person or a coding agent. */
export function briefFrom(note: Note): string {
  const parts: [string, string][] = [
    ['The problem', note.title],
    ['Who it helps', note.who],
    ['What goes in', note.goesIn],
    ['The rule', note.rule],
    ['What comes out', note.comesOut],
    ['A weird day it must handle', note.weird],
    ['Build only this first', note.small],
  ]
  const blanks = parts.filter(([, text]) => !text.trim()).map(([label]) => label.toLowerCase())
  return [
    ...parts.filter(([, text]) => text.trim()).map(([label, text]) => `${label}:\n${text.trim()}`),
    `How to work with me:
- Keep it as small as you can. Plain Python, no extra libraries unless you ask me first.
- Use small functions that each do one thing, with clear names.
- Include a few asserts that check the rule, including the weird day.
- If anything here is unclear, ask me. Don't guess.
- Afterwards, explain how it works in plain English.`,
    ...(blanks.length ? [`I haven't decided these yet, so ask me about them: ${blanks.join(', ')}.`] : []),
  ].join('\n\n')
}

export function reading(note: Note): { name: string; say: string } {
  const yes = note.signs.filter(Boolean).length
  if (yes === 4) return { name: 'Open goal', say: 'This is a great one for code. Find its easiest version and start.' }
  if (yes >= 2) return { name: 'Half chance', say: 'There’s something here. Could a smaller version turn a no into a yes?' }
  return { name: 'Long shot', say: 'It may be better for a person, or for a calendar reminder. Keep it here in case it changes.' }
}
