import type { Chapter } from './types'

export const chapter1: Chapter = {
  id: 'first-touch',
  title: 'First touch',
  promise: 'Give a computer clear orders, and see any program as something going in, a rule, and something coming out.',
  who: 'mochi',
  lessons: [
    {
      id: 'exactly-what-you-said',
      title: 'Exactly what you said',
      gist: 'Orders run from top to bottom, one at a time.',
      learns: ['instruction'],
      steps: [
        {
          kind: 'talk',
          who: 'pip',
          title: 'Hi, I’m Pip. I watch from up here.',
          body: `That’s Mochi down on the pitch. Mochi does whatever you say, instantly, and never wonders whether you meant it.

Computers are the same. They’re fast and tireless, and they don’t guess. So coding comes down to two skills: **seeing** what should happen, and **saying** it in steps small enough that nobody has to guess.

You’ll get better at the seeing first. The typing follows.`,
        },
        {
          kind: 'pitch',
          title: 'Get Mochi a goal',
          body: `Each line is one order. Mochi follows them from top to bottom.

Shots only reach from the shaded zone. Press **Play** to see what happens now, then fix it.`,
          matches: [['.........', '.........', '....M....', '.........', '.........']],
          starter: `mochi.run("right")
mochi.shoot()
`,
          solution: `mochi.run("right")
mochi.run("right")
mochi.shoot()
`,
          hints: [
            'Mochi is one square short of the shaded zone.',
            'Add another `mochi.run("right")` before the shot.',
          ],
          after: 'That’s a program: orders, in order. You can also say how far to go, like `mochi.run("right", 2)`.',
        },
        {
          kind: 'pitch',
          title: 'Someone’s in the way',
          body: `Go round the rival. Mochi can run \`"up"\`, \`"down"\`, \`"left"\` and \`"right"\`, and you can add a number of steps.

Once you’ve played it, open **Eagle Eye** and step through. You’ll see which line caused which move.`,
          matches: [['.........', '.........', '..M..x...', '.........', '.........']],
          starter: `mochi.run("right", 4)
mochi.shoot()
`,
          solution: `mochi.run("up")
mochi.run("right", 4)
mochi.shoot()
`,
          hints: [
            'The straight line is blocked. Which rows are empty?',
            'Change rows first with `mochi.run("up")`, then run right.',
          ],
        },
        {
          kind: 'pitch',
          title: 'Use your teammate',
          body: `Mochi is boxed in, but Juno is free. The easiest goal doesn’t have to be Mochi’s.

Pass with \`mochi.pass_to(juno)\`. After that, Juno has the ball and takes the same orders Mochi does.`,
          matches: [['.....J...', '.x.......', 'M.x......', '.x.......', '.........']],
          starter: `mochi.pass_to(juno)
`,
          solution: `mochi.pass_to(juno)
juno.run("right")
juno.run("down")
juno.shoot()
`,
          hints: [
            'After the pass, give your orders to `juno`.',
            'The goal faces the middle three rows, so Juno needs to come down one and get into the shaded zone.',
          ],
          after: 'You looked up, saw who was free, and gave them the ball. A surprising amount of coding is exactly that.',
        },
        {
          kind: 'choice',
          title: 'A quick read',
          body: 'Mochi ends up in the wrong corner. What’s the most useful first thought?',
          options: [
            {
              text: 'Mochi did what the code says, so the code says something I didn’t mean.',
              right: true,
              why: 'Yes. It’s good news, too: the answer is always somewhere in the code, where you can find it.',
            },
            { text: 'Mochi is confused.', why: 'Mochi can’t be confused. There’s no guessing going on down there, only following.' },
            { text: 'Coding isn’t for me.', why: 'Wrong corners happen to everyone who codes, every day. Finding out why is most of the job.' },
          ],
        },
      ],
    },
    {
      id: 'names',
      title: 'Names for things',
      gist: 'Give a value a name so you can use it again.',
      learns: ['variable', 'value'],
      steps: [
        {
          kind: 'talk',
          who: 'bao',
          title: 'I’m Bao. I hold on to things.',
          body: `A program often needs to remember something, like a score, a price or somebody’s name. You give the thing a name, then use the name.

\`=\` doesn’t mean “equals” here. Read it as **“is now the name for”**. The right side gets worked out first, then the name on the left is attached to it.`,
          code: `goals = 2
print(goals)`,
        },
        {
          kind: 'choice',
          title: 'What gets printed?',
          code: `goals = 2
goals = goals + 1
print(goals)`,
          printed: true,
          options: [
            { text: '3', right: true, why: 'The right side is worked out first: 2 + 1. Then `goals` becomes the name for 3.' },
            { text: '2', why: 'That was true after the first line. The second line moved the name to a new value.' },
            { text: 'goals + 1', why: 'Without quote marks, `goals` means the value it’s holding, not the word.' },
          ],
        },
        {
          kind: 'code',
          title: 'How much water?',
          body: `Print how many milliliters that is altogether. Use the names rather than typing the numbers again.

\`*\` means times.`,
          starter: `cups = 5
cup_size = 250

print(cups)
`,
          solution: `cups = 5
cup_size = 250

print(cups * cup_size)
`,
          cases: [
            { set: { cups: 5, cup_size: 250 }, out: '1250' },
            { set: { cups: 3, cup_size: 400 }, out: '1200' },
          ],
          hints: ['You can do sums inside the brackets of `print`.', 'Try `print(cups * cup_size)`.'],
          after: 'I also tried it with 3 cups of 400. Because you used names, it worked for a day you never planned for.',
        },
        {
          kind: 'choice',
          title: 'Which name helps the most?',
          body: 'You’ll read this again in three months. It holds the number of days until the milk goes bad.',
          options: [
            { text: 'd', why: 'Quick to type, but in three months it could be days, distance or dinner.' },
            { text: 'days_left', right: true, why: 'It says what it is and what it’s measured in. Underscores join the words, since names can’t have spaces.' },
            { text: 'the_number', why: 'True, but you still can’t tell which number.' },
          ],
        },
      ],
    },
    {
      id: 'kinds',
      title: 'Text, numbers, yes or no',
      gist: 'What kind of value it is decides what you can do with it.',
      learns: ['type', 'f-string'],
      steps: [
        {
          kind: 'talk',
          who: 'juno',
          title: 'Same symbol, different thing',
          body: `Values come in kinds, and the kind decides what’s possible. Three will take you a long way:

- **Numbers**, like \`7\` or \`2.5\`. You can do sums with them.
- **Text**, like \`"seven"\`. It always has quote marks round it.
- **Yes or no**, written \`True\` or \`False\`.

\`"7"\` in quotes is text. It looks like a number to you, but Python only sees a character.`,
          code: `age = 7
sign = "7"
is_open = True`,
        },
        {
          kind: 'choice',
          title: 'What gets printed?',
          code: `print("2" + "2")`,
          printed: true,
          options: [
            { text: '4', why: 'It would be, without the quotes. These are two pieces of text.' },
            { text: '22', right: true, why: 'For text, `+` means “stick together”. Same symbol, different kind, different result.' },
            { text: '2 + 2', why: 'The `+` is outside the quotes, so it’s something to do rather than something to show.' },
          ],
        },
        {
          kind: 'code',
          title: 'Say it nicely',
          body: `To drop values into a sentence, put an \`f\` before the quote mark and curly brackets round each name.

Make it print: \`Mochi has a match in 12 days\``,
          starter: `name = "Mochi"
days = 12

print(f"{name} has a match")
`,
          solution: `name = "Mochi"
days = 12

print(f"{name} has a match in {days} days")
`,
          cases: [
            { set: { name: 'Mochi', days: 12 }, out: 'Mochi has a match in 12 days' },
            { set: { name: 'Juno', days: 3 }, out: 'Juno has a match in 3 days' },
          ],
          hints: ['`{name}` already works. Do the same for `days`.', 'Everything outside the curly brackets is printed exactly as you type it.'],
        },
        {
          kind: 'code',
          title: 'Your first proper error',
          body: `This one breaks. Press **Play** and read what Python says.

Things typed into forms arrive as text, even when they look like numbers. \`int(age)\` turns text into a whole number.`,
          starter: `age = "30"

next_birthday = age + 1
print(next_birthday)
`,
          solution: `age = "30"

next_birthday = int(age) + 1
print(next_birthday)
`,
          cases: [
            { set: { age: '30' }, out: '31' },
            { set: { age: '41' }, out: '42' },
          ],
          hints: ['Leave the first line alone. The fix belongs where the adding happens.', '`int(age) + 1`'],
          after: 'An error is Python telling you exactly where it got stuck. It’s the most helpful thing it ever says.',
        },
      ],
    },
    {
      id: 'in-rule-out',
      title: 'In, rule, out',
      gist: 'The shape that every program shares.',
      learns: ['in-rule-out'],
      steps: [
        {
          kind: 'talk',
          who: 'pip',
          title: 'This is what I see from up here',
          body: `Every program has the same shape. Something goes **in**, a **rule** is applied, and something comes **out**.

- A weather app: your location goes in, it looks up the forecast, a little cloud comes out.
- A smoke alarm: air goes in, it checks for smoke, noise comes out.
- A checkout: barcodes go in, it adds up prices, a total comes out.

Once you can spot those three parts, you can look at nearly anything and see how it might be built.`,
        },
        {
          kind: 'sort',
          title: 'Take apart a bus app',
          body: 'Where does each piece belong?',
          buckets: ['In', 'Rule', 'Out'],
          items: [
            { text: 'Which stop you’re standing at', bucket: 0, why: 'The app can’t work this out alone. It has to be told, or get it from your phone.' },
            { text: '“Next bus in 4 minutes”', bucket: 2, why: 'This is what you came for.' },
            { text: 'Arrival time minus the time now', bucket: 1, why: 'A rule turns what you have into what you want.' },
            { text: 'Where every bus is right now', bucket: 0, why: 'It comes from trackers on the buses, so it goes in too.' },
            { text: 'Only show buses that haven’t left', bucket: 1, why: 'Deciding what to leave out is a rule.' },
          ],
        },
        {
          kind: 'code',
          title: 'Split the bill',
          body: `**In:** the bill, the tip as a percentage, and how many people.
**Rule:** add the tip, then share it out.
**Out:** what each person pays.

\`round(x, 2)\` keeps two decimal places. \`/\` means divided by.`,
          starter: `bill = 48
tip = 10
people = 3

total = bill
print(round(total, 2))
`,
          solution: `bill = 48
tip = 10
people = 3

total = bill + bill * tip / 100
print(round(total / people, 2))
`,
          cases: [
            { set: { bill: 48, tip: 10, people: 3 }, out: '17.6' },
            { set: { bill: 30, tip: 0, people: 4 }, out: '7.5' },
            { set: { bill: 95, tip: 12, people: 5 }, out: '21.28' },
          ],
          hints: [
            'Ten percent of the bill is `bill * tip / 100`.',
            'Do it in two moves: first make `total` include the tip, then divide by `people` when you print.',
          ],
          after: 'Open Eagle Eye and watch `total` appear. Giving the middle step a name makes the rule easy to check.',
        },
        {
          kind: 'scout',
          title: 'Catch one in the wild',
          body: `Think of something from today that took information in, followed a rule and gave you something back. An elevator, a recipe, how you decide what to wear. It doesn’t need a screen.

It goes in your **notebook**, which is where you’ll collect things worth solving.`,
        },
      ],
    },
  ],
}
