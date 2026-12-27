import type { Chapter } from './types'

export const chapter2: Chapter = {
  id: 'reading-the-play',
  title: 'Reading the play',
  promise: 'Make code that decides for itself and repeats itself, and know which line comes next before it happens.',
  who: 'juno',
  lessons: [
    {
      id: 'if-this',
      title: 'If this, then that',
      gist: 'Code that looks before it moves.',
      learns: ['if', 'indentation'],
      steps: [
        {
          kind: 'talk',
          who: 'juno',
          title: 'Look first, then go',
          body: `So far your orders ran no matter what. \`if\` asks a yes-or-no question first.

The lines pushed in underneath only run when the answer is yes. That gap at the start (four spaces) is how Python knows which lines belong to the question. When the gap stops, everybody’s back together.

\`else\` covers the no.`,
          code: `if raining:
    print("Take a coat")
else:
    print("Leave the coat")
print("Lock the door")`,
        },
        {
          kind: 'choice',
          title: 'What gets printed?',
          code: `raining = False
if raining:
    print("coat")
print("keys")`,
          printed: true,
          options: [
            { text: 'keys', right: true, why: 'The coat line is skipped. The keys line isn’t pushed in, so it runs either way.' },
            { text: 'coat', why: 'That line only runs when `raining` is `True`.' },
            { text: 'Nothing', why: 'The last line isn’t part of the `if`. Look at how far in it starts.' },
          ],
        },
        {
          kind: 'pitch',
          title: 'Two matches, one plan',
          body: `Now the same code plays **two matches**. Sometimes a rival is right in front of Mochi, sometimes not.

\`mochi.rival_ahead()\` answers \`True\` or \`False\`.`,
          matches: [
            ['.........', '.........', '.....M...', '.........', '.........'],
            ['.........', '.........', '.....Mx..', '.........', '.........'],
          ],
          starter: `if mochi.rival_ahead():
    # what should Mochi do here?
    pass

mochi.run("right")
mochi.shoot()
`,
          solution: `if mochi.rival_ahead():
    mochi.run("up")

mochi.run("right")
mochi.shoot()
`,
          uses: { if: 'Use an `if`, so that Mochi looks before moving.' },
          hints: [
            '`pass` is Python for “do nothing yet”. Swap it for a move.',
            'If there’s a rival ahead, step `"up"` first. The last two lines work in both matches.',
          ],
          after: 'One plan won two different matches. Programs are useful because they handle days you haven’t seen yet.',
        },
        {
          kind: 'call',
          title: 'Call the play',
          body: 'You see the whole program. **Tap the line that will run next**, before it does.',
          code: `battery = 15
if battery < 20:
    print("Save power")
else:
    print("All good")
print("Done")`,
        },
        {
          kind: 'pitch',
          title: 'Who’s free?',
          body: `Mochi can’t get through alone. In each match, only one teammate can be reached.

\`mochi.can_pass_to(juno)\` tells you whether the line is clear.`,
          matches: [
            ['.........', '...M.x.J.', '.........', '.......B.', '.........'],
            ['.........', '...M...J.', '.....x...', '.......B.', '.........'],
          ],
          starter: `if mochi.can_pass_to(juno):
    mochi.pass_to(juno)
    juno.shoot()
`,
          solution: `if mochi.can_pass_to(juno):
    mochi.pass_to(juno)
    juno.shoot()
else:
    mochi.pass_to(bao)
    bao.shoot()
`,
          uses: { if: 'Use an `if` to look before you pass.' },
          hints: ['What should happen when Juno isn’t free?', 'Add `else:` at the far left, then the same two moves for `bao` pushed in under it.'],
        },
      ],
    },
    {
      id: 'many-ways',
      title: 'Three or more ways to go',
      gist: 'Chain questions, combine them, and mind the order.',
      learns: ['comparison', 'and-or-not'],
      steps: [
        {
          kind: 'talk',
          who: 'kiwi',
          title: 'One question after another',
          body: `Hello! Kiwi here. \`elif\` means “otherwise, if”. Python works down the chain and takes the **first yes**. Then it ignores the rest.

The questions usually compare things:

- \`>\` more than, \`<\` less than
- \`>=\` at least, \`<=\` at most
- \`==\` the same as, \`!=\` not the same as

Two equals signs ask. One equals sign names.`,
          code: `if temp >= 25:
    print("T-shirt")
elif temp >= 15:
    print("Light layer")
else:
    print("Big coat")`,
        },
        {
          kind: 'choice',
          title: 'What gets printed?',
          body: 'It’s 31 degrees. Read slowly.',
          code: `temp = 31
if temp >= 10:
    print("Light layer")
elif temp >= 25:
    print("T-shirt")
else:
    print("Big coat")`,
          printed: true,
          options: [
            { text: 'T-shirt', why: 'It’s the sensible answer, but Python stops at the first yes, and 31 is at least 10.' },
            { text: 'Light layer', right: true, why: 'The first question already gets a yes, so nobody ever asks the second.' },
            { text: 'Light layer, then T-shirt', why: 'Only one branch of a chain ever runs.' },
          ],
        },
        {
          kind: 'code',
          title: 'Put it right',
          body: 'Same code. Make it say `T-shirt` from 25 up, `Light layer` from 10 up, and `Big coat` below that.',
          starter: `temp = 31

if temp >= 10:
    print("Light layer")
elif temp >= 25:
    print("T-shirt")
else:
    print("Big coat")
`,
          solution: `temp = 31

if temp >= 25:
    print("T-shirt")
elif temp >= 10:
    print("Light layer")
else:
    print("Big coat")
`,
          cases: [
            { set: { temp: 31 }, out: 'T-shirt' },
            { set: { temp: 25 }, out: 'T-shirt' },
            { set: { temp: 12 }, out: 'Light layer' },
            { set: { temp: -2 }, out: 'Big coat' },
          ],
          hints: ['Which question is harder to say yes to? Ask that one first.'],
        },
        {
          kind: 'code',
          title: 'Walk or bus?',
          body: `Join questions with \`and\` or \`or\`, and flip one with \`not\`. They read just like English.

Print \`Walk\` if it’s 20 minutes or less **and** it isn’t raining. Otherwise print \`Bus\`.`,
          starter: `minutes = 15
raining = False

if minutes <= 20:
    print("Walk")
else:
    print("Bus")
`,
          solution: `minutes = 15
raining = False

if minutes <= 20 and not raining:
    print("Walk")
else:
    print("Bus")
`,
          cases: [
            { set: { minutes: 15, raining: false }, out: 'Walk' },
            { set: { minutes: 15, raining: true }, out: 'Bus' },
            { set: { minutes: 20, raining: false }, out: 'Walk' },
            { set: { minutes: 45, raining: false }, out: 'Bus' },
          ],
          hints: ['You can write `not raining`.', '`if minutes <= 20 and not raining:`'],
          after: 'You just turned a decision you make without thinking into a rule something else can follow.',
        },
      ],
    },
    {
      id: 'for-each',
      title: 'Again, for each one',
      gist: 'Write it once and use it on everything.',
      learns: ['for', 'range'],
      steps: [
        {
          kind: 'talk',
          who: 'mochi',
          title: 'I never get bored',
          body: `This is where computers get good. A \`for\` loop takes a group of things and does the same lines **for each one**.

The name after \`for\` is yours to choose. Each time round, it moves on to the next thing in the group.

When you only want to repeat a number of times, use \`range(3)\`.`,
          code: `for friend in ["Juno", "Bao", "Kiwi"]:
    print(f"Hi {friend}")`,
        },
        {
          kind: 'call',
          title: 'Call the play',
          body: 'Loops jump backwards. Keep your eye on it.',
          code: `for snack in ["apple", "toast"]:
    print("Eat " + snack)
print("Full")`,
        },
        {
          kind: 'choice',
          title: 'What does range count?',
          code: `for n in range(3):
    print(n)`,
          printed: true,
          options: [
            { text: '1\n2\n3', why: 'Three numbers is right, but Python starts counting from 0.' },
            { text: '0\n1\n2', right: true, why: 'Three times round, starting from 0 and stopping before 3.' },
            { text: '0\n1\n2\n3', why: 'That’s four. `range` stops just before the number you give it.' },
          ],
        },
        {
          kind: 'pitch',
          title: 'Up the stairs',
          body: `You could write six runs. Look at the shape first: it’s the **same two moves, three times**.

Put the moves inside the loop, pushed in.`,
          matches: [['.........', '.........', '...x...x.', '.x...x...', 'M..x.....']],
          starter: `for stair in range(3):
    mochi.run("right", 2)

mochi.shoot()
`,
          solution: `for stair in range(3):
    mochi.run("right", 2)
    mochi.run("up")

mochi.shoot()
`,
          uses: { for: 'It works! Now see if you can do it with a `for` loop, so you write the moves once.' },
          hints: ['One stair is “right 2, then up 1”.', 'Add `mochi.run("up")` inside the loop, lined up with the other run.'],
          after: 'You saw a pattern and wrote it once. That habit is worth more than knowing any particular command.',
        },
        {
          kind: 'code',
          title: 'A list for the fridge door',
          body: `Print one line for each thing, like this:

\`Buy oats\``,
          starter: `shopping = ["oats", "lemons", "rice"]

print("Buy oats")
`,
          solution: `shopping = ["oats", "lemons", "rice"]

for item in shopping:
    print(f"Buy {item}")
`,
          uses: { for: 'Use a `for` loop, so it works however long the list gets.' },
          cases: [
            { set: { shopping: ['oats', 'lemons', 'rice'] }, out: 'Buy oats\nBuy lemons\nBuy rice' },
            { set: { shopping: ['soap'] }, out: 'Buy soap' },
          ],
          hints: ['Start with `for item in shopping:`', 'Inside the loop, use `item` in an f-string.'],
        },
      ],
    },
    {
      id: 'keep-going',
      title: 'Keep going until',
      gist: 'For when you don’t know how many times it will take.',
      learns: ['while', 'running-total'],
      steps: [
        {
          kind: 'talk',
          who: 'juno',
          title: 'Not there yet? Go again.',
          body: `\`for\` is for a group you already have. \`while\` keeps going **as long as something is true**, however long that takes.

It checks, does the lines, and checks again. So something inside has to change, or it will never stop.`,
          code: `energy = 3
while energy > 0:
    print("Another lap")
    energy = energy - 1
print("Lie down")`,
        },
        {
          kind: 'pitch',
          title: 'However far it is',
          body: `Three matches, and Mochi starts somewhere different each time. Counting steps won’t work.

\`mochi.x\` is how far along the pitch Mochi is. The shaded zone starts at \`6\`.`,
          matches: [
            ['.........', '.........', 'M........', '.........', '.........'],
            ['.........', '.........', '...M.....', '.........', '.........'],
            ['.........', '.........', '.....M...', '.........', '.........'],
          ],
          starter: `mochi.run("right", 6)
mochi.shoot()
`,
          solution: `while mochi.x < 6:
    mochi.run("right")
mochi.shoot()
`,
          uses: { while: 'Use a `while` loop, so Mochi keeps going until it’s far enough.' },
          hints: ['Mochi should keep running while `mochi.x` is less than 6.', '`while mochi.x < 6:` and then one step to the right, pushed in.'],
        },
        {
          kind: 'choice',
          title: 'What’s wrong here?',
          code: `plates = 5
while plates > 0:
    print("Wash a plate")`,
          options: [
            { text: 'It never stops.', right: true, why: 'Nothing in the loop changes `plates`, so the answer is yes forever. It needs `plates = plates - 1`.' },
            { text: 'It washes four plates.', why: 'Try being the computer. After one plate, what is `plates`?' },
            { text: 'Nothing, it’s fine.', why: 'Check what makes it stop. What would make `plates > 0` false?' },
          ],
        },
        {
          kind: 'code',
          title: 'How many weeks?',
          body: `You’re saving up. Each week you put away \`weekly\`. Count how many weeks until \`saved\` reaches the \`price\`, then print the number.`,
          starter: `price = 100
weekly = 15

saved = 0
weeks = 0
# keep going until you have enough

print(weeks)
`,
          solution: `price = 100
weekly = 15

saved = 0
weeks = 0
while saved < price:
    saved = saved + weekly
    weeks = weeks + 1

print(weeks)
`,
          uses: { while: 'Have a go with a `while` loop.' },
          cases: [
            { set: { price: 100, weekly: 15 }, out: '7' },
            { set: { price: 40, weekly: 20 }, out: '2' },
            { set: { price: 0, weekly: 5 }, out: '0' },
          ],
          hints: ['Keep looping while `saved < price`.', 'Two things change each week: `saved` goes up by `weekly`, and `weeks` goes up by 1.'],
          after: '`saved` and `weeks` start at 0 and build up as the loop runs. That trick is called a running total, and it’s everywhere.',
        },
        {
          kind: 'call',
          title: 'Call the play',
          body: 'This one checks, loops, and gets out. Can you call every step?',
          code: `tea = 2
while tea > 0:
    print("Sip")
    tea = tea - 1
print("More tea?")`,
        },
      ],
    },
  ],
}
