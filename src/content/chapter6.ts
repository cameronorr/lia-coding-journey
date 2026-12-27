import type { Chapter } from './types'

export const chapter6: Chapter = {
  id: 'finish',
  title: 'The finish',
  promise: 'Spot a problem in your own world, shrink it to its easiest version, and get it built.',
  who: 'mochi',
  lessons: [
    {
      id: 'scout',
      title: 'Find the problem',
      gist: 'What to look for, and where to look.',
      learns: ['code-shaped'],
      steps: [
        {
          kind: 'talk',
          who: 'pip',
          title: 'Not every problem wants code',
          body: `Four questions tell you whether a problem is a good shape for code:

- **Does it repeat?** Once a year probably isn’t worth it. Every day is.
- **Could you explain the rule to Mochi?** If it’s “you just know”, that’s a job for a person.
- **Can you get the information?** Typed in, from a file, or from a service.
- **Would someone be glad?** You count as someone.

Four yeses is an open goal. Two or three might only need a smaller version.`,
        },
        {
          kind: 'sort',
          title: 'Open goal, or a job for a person?',
          buckets: ['Good for code', 'Better for a person'],
          items: [
            { text: 'Rename 300 trip photos by date', bucket: 0, why: 'Repeats, has a clear rule, and the dates are already in the files.' },
            { text: 'Decide whether to forgive a friend', bucket: 1, why: 'There’s no rule to write down, and you wouldn’t want one.' },
            { text: 'Tell me when a subscription’s price goes up', bucket: 0, why: 'Compare last month with this month. Computers never forget to check.' },
            { text: 'Work out whose turn it is to host next', bucket: 0, why: 'It happens every week, and everyone agrees on the rule.' },
            { text: 'Comfort someone who’s had a bad day', bucket: 1, why: 'A program can remind you to call. The call is yours.' },
          ],
        },
        {
          kind: 'talk',
          who: 'juno',
          title: 'Where to look',
          body: `You won’t find problems by sitting down to think of one. Listen for them:

- **Sighs.** “Not this again.”
- **Copying.** The same thing typed in two places.
- **Sticky notes** and alarms that all say the same thing.
- **“Who’s got the latest version?”**
- **Things you always forget**, or always have to ask someone.
- **Things that get wasted:** food, money, rides home with empty seats.

Spend a couple of days just noticing. Don’t solve anything yet.`,
        },
        {
          kind: 'scout',
          title: 'Write one down',
          body: 'Pick something real, from your life or from someone you know. It doesn’t have to be impressive. Small and annoying is perfect.',
        },
      ],
    },
    {
      id: 'easiest-goal',
      title: 'The easiest goal',
      gist: 'The smallest version that still helps someone.',
      learns: ['smallest-version'],
      steps: [
        {
          kind: 'talk',
          who: 'mochi',
          title: 'You don’t need the bicycle kick',
          body: `A tap-in counts the same. So ask: **what’s the easiest version that still scores?** Try cutting:

- everyone else, so it only has to work for one person
- saving, so you type the information in each time
- how it looks, so it’s words on a screen
- every rule but the main one

If the small version helps, you’ll know what to add next. If it doesn’t, you found out in an afternoon.`,
        },
        {
          kind: 'choice',
          title: 'Pick the first version',
          body: 'The dream: an app that helps your whole street share tools, with maps, bookings and reviews.',
          options: [
            { text: 'Build the bookings, then the map, then the reviews', why: 'Months go by before anyone borrows a drill.' },
            { text: 'A list of six tools from three neighbors, and a function that says who has the ladder', right: true, why: 'You could do it this week, and you’d find out whether anyone wants the ladder.' },
            { text: 'Design the logo and get feedback', why: 'People will be kind about it, and you’ll learn nothing about ladders.' },
          ],
        },
        {
          kind: 'choice',
          title: 'Does it need code at all?',
          body: 'Your household keeps forgetting whose turn it is to take the trash out. What would you try first?',
          options: [
            { text: 'A repeating event in a shared calendar', right: true, why: 'Five minutes and it’s done. Seeing that you don’t need to build something is the best sort of seeing.' },
            { text: 'An app with accounts for each person', why: 'It would work. So would the calendar, and nobody has to install that.' },
            { text: 'A program that messages everyone', why: 'A good second step, if the calendar turns out not to be enough.' },
          ],
        },
        {
          kind: 'arrange',
          title: 'Small, then a bit bigger',
          body: 'You’re building something that tells you which plants to water. Put the versions in order, so each one works before the next begins.',
          plain: true,
          lines: [
            'Three plants typed into the code, and it prints the thirsty ones',
            'Read all the plants from a file, so adding one doesn’t mean changing code',
            'Run by itself every morning and send you a message',
            'Let the rest of the house use it with their own plants',
          ],
          after: 'You could stop after any of these and still have something useful.',
        },
      ],
    },
    {
      id: 'directing',
      title: 'Directing a teammate',
      gist: 'When someone or something else writes the code, seeing clearly is your job.',
      learns: ['brief', 'review'],
      steps: [
        {
          kind: 'talk',
          who: 'pip',
          title: 'A teammate who writes code',
          body: `Coding agents are AI programs that write code when you describe what you want. There’s one big difference from Mochi: **they do guess**. Anything you leave out, they fill in, and they sound just as sure when they’re wrong.

So the skill isn’t typing. It’s everything you’ve practised: seeing the pieces, saying exactly what goes in and comes out, thinking of the weird days, and checking what comes back.

And if a dozen lines of plain Python will do the job, write them. They’ll run for years on almost nothing, with no AI involved.`,
        },
        {
          kind: 'choice',
          title: 'Which brief would you send?',
          options: [
            { text: 'Make me a plant app. Make it really good and don’t make any mistakes.', why: 'Good at what? Everything that matters would be a guess.' },
            {
              text: 'Write needs_water(days_since, every). It returns True once days_since has reached every. So (5, 5) is True, (4, 5) is False, and (0, 1) is False.',
              right: true,
              why: 'It has what goes in, the rule, what comes out, and examples that include the line itself. Anyone could build that, and you could check it.',
            },
            { text: 'I need something that uses a database and an API to optimize watering.', why: 'Impressive words, but it never says what should happen.' },
          ],
        },
        {
          kind: 'code',
          title: '“All done!”',
          body: `Your teammate sent this back and says it’s finished. The brief said: return \`True\` once \`days_since\` **has reached** \`every\`.

Check their work. Add an \`assert\` that proves whether it does what you asked.`,
          starter: `def needs_water(days_since, every):
    return days_since > every

assert needs_water(9, 5) == True
assert needs_water(1, 5) == False
`,
          solution: `def needs_water(days_since, every):
    return days_since > every

assert needs_water(9, 5) == True
assert needs_water(1, 5) == False
assert needs_water(5, 5) == True
`,
          uses: { assert: 'Use `assert` to check it.' },
          shouldCatch: true,
          check: `tests = "\\n".join(line for line in src.splitlines() if line.startswith("assert"))

def survives(rule):
    try:
        exec(rule + "\\n" + tests, {})
        return True
    except AssertionError:
        return False

assert not survives("def needs_water(days_since, every): return days_since > every"), "All your asserts pass, so if there is a mistake, it's still hiding."
assert survives("def needs_water(days_since, every): return days_since >= every"), "That assert would fail even if the function did what the brief says. Read the brief once more."`,
          hints: ['Both checks so far are far from the line. What’s right on it?', 'The brief gave you an example: `(5, 5)` should be `True`.'],
          after: 'It looked right, ran without errors and came with a confident message. You caught it because you knew what you’d asked for.',
        },
        {
          kind: 'choice',
          title: 'It works, but you can’t follow it',
          body: 'A teammate gives you 80 lines. They pass your checks, but there’s a part you don’t understand. What now?',
          options: [
            { text: 'Use it. It passed.', why: 'It’s passed so far. When it breaks one day, nobody will know how it works.' },
            { text: 'Step through that part, or ask for a simpler version, until you could explain it', right: true, why: 'If you can explain it, it’s yours, whoever typed it.' },
            { text: 'Throw it away and never use helpers', why: 'A bit much. Good playmakers use the whole team. They just know what everyone’s doing.' },
          ],
        },
      ],
    },
    {
      id: 'full-match',
      title: 'Your first full match',
      gist: 'One whole program, from brief to finish.',
      learns: [],
      steps: [
        {
          kind: 'talk',
          who: 'pip',
          title: 'The brief',
          body: `**The problem:** good food goes bad at the back of the fridge.
**In:** a list of food, each with a name and days left.
**Rule:** keep what’s nearly gone, most urgent first.
**Out:** one friendly sentence.
**Weird day:** nothing is about to go bad.

There are three pieces. You’ll build one at a time and check each before moving on. There’s less help from me this time, because you don’t need it.`,
        },
        {
          kind: 'code',
          title: 'Piece one: what’s nearly gone?',
          body: 'Write `soon(items, days)`. It returns a list of the items with `days_left` at or below `days`.',
          starter: `def soon(items, days):
    pass

fridge = [
    {"name": "cheese", "days_left": 12},
    {"name": "yogurt", "days_left": 2},
    {"name": "spinach", "days_left": 1},
]
print(soon(fridge, 3))
`,
          solution: `def soon(items, days):
    keep = []
    for item in items:
        if item["days_left"] <= days:
            keep.append(item)
    return keep

fridge = [
    {"name": "cheese", "days_left": 12},
    {"name": "yogurt", "days_left": 2},
    {"name": "spinach", "days_left": 1},
]
print(soon(fridge, 3))
`,
          check: `items = [{"name": "a", "days_left": 5}, {"name": "b", "days_left": 3}, {"name": "c", "days_left": 0}]
assert soon(items, 3) is not None, "It doesn't return anything yet."
assert soon(items, 3) == items[1:], "With days set to 3, I expected the items with 3 and 0 days left."
assert soon(items, 5) == items, "With days set to 5, all three should be kept."
assert soon([], 3) == [], "An empty fridge should give an empty list."`,
          hints: ['It’s the “keep” play. `pass` is only holding the space.', 'Empty list, loop, question, append, and return after the loop.'],
        },
        {
          kind: 'code',
          title: 'Piece two: most urgent first',
          body: `\`sorted\` puts a list in order. For cards, you tell it which detail to sort by, using a tiny function called a \`lambda\`:

\`sorted(songs, key=lambda song: song["length"])\`

Write \`urgent_first(items)\` to return them with the fewest days left first.`,
          starter: `def urgent_first(items):
    return items

food = [
    {"name": "yogurt", "days_left": 2},
    {"name": "spinach", "days_left": 1},
]
print(urgent_first(food))
`,
          solution: `def urgent_first(items):
    return sorted(items, key=lambda item: item["days_left"])

food = [
    {"name": "yogurt", "days_left": 2},
    {"name": "spinach", "days_left": 1},
]
print(urgent_first(food))
`,
          check: `a, b, c = {"name": "a", "days_left": 5}, {"name": "b", "days_left": 0}, {"name": "c", "days_left": 2}
got = urgent_first([a, b, c])
assert got is not None, "It doesn't return anything yet."
assert [i["name"] for i in got] == ["b", "c", "a"], "I tried items with 5, 0 and 2 days left, and expected them back as 0, 2, 5."`,
          hints: ['Copy the example’s shape: `sorted(items, key=lambda item: ...)`.', 'The detail to sort by is `item["days_left"]`.'],
        },
        {
          kind: 'code',
          title: 'Piece three: say it, and link it all up',
          body: `Write \`message(items)\`. It should return \`Eat first: spinach, yogurt\`, or \`Nothing urgent. Nice work!\` when the list is empty.

\`", ".join(words)\` glues a list of words together with commas.`,
          starter: `fridge = [
    {"name": "cheese", "days_left": 12},
    {"name": "yogurt", "days_left": 2},
    {"name": "spinach", "days_left": 1},
]

def soon(items, days):
    return [item for item in items if item["days_left"] <= days]

def urgent_first(items):
    return sorted(items, key=lambda item: item["days_left"])

def message(items):
    pass

print(message(fridge))
`,
          solution: `fridge = [
    {"name": "cheese", "days_left": 12},
    {"name": "yogurt", "days_left": 2},
    {"name": "spinach", "days_left": 1},
]

def soon(items, days):
    return [item for item in items if item["days_left"] <= days]

def urgent_first(items):
    return sorted(items, key=lambda item: item["days_left"])

def message(items):
    if len(items) == 0:
        return "Nothing urgent. Nice work!"
    names = [item["name"] for item in items]
    return "Eat first: " + ", ".join(names)

print(message(urgent_first(soon(fridge, 3))))
`,
          cases: [
            {
              set: {
                fridge: [
                  { name: 'cheese', days_left: 12 },
                  { name: 'yogurt', days_left: 2 },
                  { name: 'spinach', days_left: 1 },
                ],
              },
              out: 'Eat first: spinach, yogurt',
            },
            { set: { fridge: [{ name: 'rice', days_left: 200 }] }, out: 'Nothing urgent. Nice work!' },
            { set: { fridge: [] }, out: 'Nothing urgent. Nice work!' },
          ],
          hints: [
            'The last line has to change too. Pass the fridge through `soon` (with 3 days), then `urgent_first`, then `message`.',
            'Deal with the weird day first: `if len(items) == 0:`',
            '`print(message(urgent_first(soon(fridge, 3))))`',
          ],
          after: 'You took a problem, broke it into pieces, built each one, thought of the weird day and linked them up. That’s the whole job.',
        },
        {
          kind: 'talk',
          who: 'pip',
          title: 'Off you go',
          body: `This is where the training pitch ends and yours starts. To run something outside this app:

- Install Python from **python.org**. It’s free.
- Save your code in a file, like \`fridge.py\`.
- Open a terminal in that folder and type \`python3 fridge.py\` (on Windows, \`py fridge.py\`).

Then open your **notebook**. Pick the problem that bugs you most, find its easiest version, and start it in **Practice**. When you need a teammate, copy the brief from your notebook and hand it over.

You can see the field now. I’ll be up here if you want me.`,
        },
      ],
    },
  ],
}
