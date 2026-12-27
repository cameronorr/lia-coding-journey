import type { Chapter } from './types'

export const chapter4: Chapter = {
  id: 'teammates',
  title: 'Teammates',
  promise: 'Hand work to functions, yours and other people’s, and trust what comes back.',
  who: 'kiwi',
  lessons: [
    {
      id: 'teach-a-move',
      title: 'Teach a new move',
      gist: 'Name a few lines, then call them whenever you like.',
      learns: ['function', 'parameter'],
      steps: [
        {
          kind: 'talk',
          who: 'kiwi',
          title: 'Learn it once, call it anytime',
          body: `A function is a move you teach the team. \`def\` gives it a name. The lines pushed in underneath are what it does.

Teaching a move isn’t playing it. Nothing happens until you **call** it, by its name with brackets.

What goes in the brackets gets handed to the function, so one move can work on different things.`,
          code: `def cheer(player):
    print(f"Go {player}!")

cheer("Mochi")
cheer("Bao")`,
        },
        {
          kind: 'call',
          title: 'Call the play',
          body: 'Functions make the action jump around. Where does it go first?',
          code: `def knock(name):
    print("Knock knock")
    print("Is that " + name + "?")

print("Walk up")
knock("Kiwi")
print("Go in")`,
        },
        {
          kind: 'pitch',
          title: 'Same dodge, twice',
          body: `Two rivals, both beaten the same way: up, right 2, down. Finish the \`dodge\` move, then call it twice.`,
          matches: [['.........', '.........', 'M.x..x...', '.........', '.........']],
          starter: `def dodge(player):
    player.run("up")
    # and then?

mochi.run("right")
dodge(mochi)
`,
          solution: `def dodge(player):
    player.run("up")
    player.run("right", 2)
    player.run("down")

mochi.run("right")
dodge(mochi)
mochi.run("right")
dodge(mochi)
mochi.shoot()
`,
          uses: { def: 'Keep the dodge in a function made with `def`.' },
          hints: [
            'Inside `dodge`, use `player` rather than `mochi`. Then anyone can do it.',
            'After the first dodge, run right once to reach the next rival, dodge again, and shoot.',
          ],
          after: 'Now you can think “dodge” instead of “up, right, right, down”. Naming things leaves more room in your head for the whole field.',
        },
        {
          kind: 'code',
          title: 'A move with two inputs',
          body: `Write \`label(name, box)\`. It should **print** something like \`Box 3: books\`.`,
          starter: `def label(name, box):
    print(name)

label("books", 3)
label("plates", 4)
`,
          solution: `def label(name, box):
    print(f"Box {box}: {name}")

label("books", 3)
label("plates", 4)
`,
          out: 'Box 3: books\nBox 4: plates',
          hints: ['Use an f-string with both names in it.'],
        },
      ],
    },
    {
      id: 'pass-it-back',
      title: 'Passing it back',
      gist: '`return` gives you an answer you can use.',
      learns: ['return'],
      steps: [
        {
          kind: 'talk',
          who: 'bao',
          title: 'Showing isn’t giving',
          body: `\`print\` shows something on the screen. \`return\` **hands it back** to whoever asked, so the program can keep using it.

It’s the difference between a teammate shouting “I’ve got the ball!” and one who passes it to you.

Most functions should return. Then you decide what to do with the answer.`,
          code: `def double(n):
    return n * 2

big = double(4) + 1
print(big)`,
        },
        {
          kind: 'choice',
          title: 'What gets printed?',
          code: `def add(a, b):
    total = a + b

print(add(2, 3))`,
          printed: true,
          options: [
            { text: '5', why: 'It works out 5, then keeps it to itself. There’s no `return`.' },
            { text: 'None', right: true, why: 'Nothing was handed back, and Python’s word for nothing is `None`. If you ever see a surprise `None`, look for a missing `return`.' },
            { text: 'total', why: '`total` only exists inside the function, and nobody returned it.' },
          ],
        },
        {
          kind: 'code',
          title: 'Was it worth it?',
          body: `A $60 pair of boots worn 120 times costs $0.50 a wear. A $15 top worn twice costs $7.50.

Write \`cost_per_wear(price, wears)\` so that it **returns** the price divided by the wears.`,
          starter: `def cost_per_wear(price, wears):
    print(price)

boots = cost_per_wear(60, 120)
top = cost_per_wear(15, 2)
print(boots, top)
`,
          solution: `def cost_per_wear(price, wears):
    return price / wears

boots = cost_per_wear(60, 120)
top = cost_per_wear(15, 2)
print(boots, top)
`,
          check: `result = cost_per_wear(60, 120)
assert result is not None, "The function doesn't hand anything back yet. Use \`return\`."
assert result == 0.5, f"cost_per_wear(60, 120) should be 0.5, but it gave {result}."
assert cost_per_wear(15, 2) == 7.5, f"cost_per_wear(15, 2) should be 7.5, but it gave {cost_per_wear(15, 2)}."`,
          hints: ['Swap `print` for `return`.', '`return price / wears`'],
        },
        {
          kind: 'call',
          title: 'Call the play',
          body: 'Follow the ball in and back out again.',
          code: `def with_tip(bill):
    tip = bill / 10
    return bill + tip

lunch = with_tip(20)
print(lunch)`,
        },
      ],
    },
    {
      id: 'chains',
      title: 'Chains of passes',
      gist: 'Small functions, each doing one job, handing over to the next.',
      learns: ['composition'],
      steps: [
        {
          kind: 'talk',
          who: 'pip',
          title: 'This is how goals happen',
          body: `Nobody dribbles past eleven players. The ball goes from one teammate to the next, and each does one simple thing well.

Good programs are the same. One function finds, the next tidies, the next shows. What one returns, the next takes in.

Because each piece is small, you can check each one alone, and swap one without touching the rest.`,
          code: `words = split_up(note)
useful = drop_short(words)
print(most_common(useful))`,
        },
        {
          kind: 'arrange',
          title: 'Build the move',
          body: 'Put these in order to make a function that returns the longest word in a list.',
          lines: [
            'def longest(words):',
            '    best = words[0]',
            '    for word in words:',
            '        if len(word) > len(best):',
            '            best = word',
            '    return best',
          ],
          then: 'print(longest(["map", "field", "kick"]))',
          check: `assert longest(["map", "field", "kick"]) == "field", f"I tried map, field and kick, and got {longest(['map', 'field', 'kick'])!r}."
assert longest(["a", "bb", "cc"]) == "bb", "With two equally long words, keep the first."`,
          after: 'You’ve met this one: it’s “find the best”, wrapped up as a move you can call.',
        },
        {
          kind: 'code',
          title: 'One function using another',
          body: `People type the same thing in different ways. \`clean\` tidies one piece of text.

Finish \`same(a, b)\` so that it returns \`True\` when both are the same **after cleaning**.`,
          starter: `def clean(text):
    return text.strip().lower()

def same(a, b):
    return a == b

print(same("  Oat Milk", "oat milk"))
`,
          solution: `def clean(text):
    return text.strip().lower()

def same(a, b):
    return clean(a) == clean(b)

print(same("  Oat Milk", "oat milk"))
`,
          check: `assert same("  Oat Milk", "oat milk") is True, "  Oat Milk and oat milk should count as the same.".strip()
assert same("RICE ", "rice") is True, "RICE and rice should count as the same."
assert same("rice", "ice") is False, "rice and ice are different."`,
          hints: ['Clean both sides before you compare them.', '`clean(a) == clean(b)`'],
        },
        {
          kind: 'pitch',
          title: 'The full move',
          body: `\`most_open\` is the play you wrote last chapter, now with a name. Write \`finish(player)\`: run right until they’re in the shaded zone, then shoot.

Then link them up: find someone, pass, finish.`,
          matches: [
            ['.........', '....Jx...', '.M...Kx..', '....B....', '.........'],
            ['.........', '....J....', '.M...Kx..', '....Bx...', '.........'],
            ['...x.....', '....J....', '.M...K...', '....B....', '...x.....'],
          ],
          starter: `def most_open(players):
    best = players[0]
    for player in players:
        if player.space > best.space:
            best = player
    return best

def finish(player):
    player.shoot()

star = most_open(squad)
mochi.pass_to(star)
finish(star)
`,
          solution: `def most_open(players):
    best = players[0]
    for player in players:
        if player.space > best.space:
            best = player
    return best

def finish(player):
    while player.x < 6:
        player.run("right")
    player.shoot()

star = most_open(squad)
mochi.pass_to(star)
finish(star)
`,
          hints: ['You’ve done this before with Mochi. It needs a `while`.', '`while player.x < 6:` then `player.run("right")`, and shoot once the loop is over.'],
          after: 'Read the last three lines out loud: find the most open, pass, finish. When code reads like the plan, you’ve broken it down well.',
        },
      ],
    },
    {
      id: 'borrowed-players',
      title: 'Borrowed players',
      gist: 'Someone has probably already written it.',
      learns: ['library', 'docs'],
      steps: [
        {
          kind: 'talk',
          who: 'juno',
          title: 'You don’t have to build everything',
          body: `Python comes with a huge squad of ready-made functions, sorted into **modules**. \`import\` calls one onto the pitch.

- \`random\` picks and shuffles
- \`datetime\` handles dates
- \`statistics\` finds averages
- \`csv\` and \`json\` read files that other programs write

Beyond those there are hundreds of thousands of free ones that people share. Knowing what’s out there is part of seeing the whole field.`,
          code: `import random
print(random.choice(["heads", "tails"]))`,
        },
        {
          kind: 'code',
          title: 'What’s for dinner?',
          body: 'Print one dinner, chosen at random. Play it a few times.',
          starter: `import random

dinners = ["curry", "pasta", "tacos", "soup"]

print(dinners)
`,
          solution: `import random

dinners = ["curry", "pasta", "tacos", "soup"]

print(random.choice(dinners))
`,
          check: `assert out in dinners, "I was hoping for exactly one dinner from the list."
assert "random." in src, "Let the \`random\` module do the choosing."`,
          hints: ['Look at the coin toss on the last page.', '`random.choice(dinners)`'],
        },
        {
          kind: 'code',
          title: 'Days to go',
          body: `Dates are fiddly: months have different lengths and there are leap years. Borrow somebody else’s hard work.

Taking one date from another gives a gap, and \`.days\` turns that gap into a number. Make \`days_between\` return it.`,
          starter: `from datetime import date

def days_between(first, last):
    return last

print(days_between(date(2028, 2, 1), date(2028, 3, 1)))
`,
          solution: `from datetime import date

def days_between(first, last):
    return (last - first).days

print(days_between(date(2028, 2, 1), date(2028, 3, 1)))
`,
          check: `from datetime import date
got = days_between(date(2028, 2, 1), date(2028, 3, 1))
assert got == 29, f"From 1 February to 1 March 2028 is 29 days, but I got {got}."
got = days_between(date(2027, 12, 25), date(2028, 1, 1))
assert got == 7, f"From 25 December to 1 January is 7 days, but I got {got}."`,
          hints: ['Work out `last - first`, then ask it for `.days`.', '`return (last - first).days`'],
          after: '2028 is a leap year, and you never had to think about it.',
        },
        {
          kind: 'choice',
          title: 'Reading the manual',
          body: `You have a list of every lunch you’ve had this month and want to know **which one you have most**. Which of these would you borrow?`,
          options: [
            { text: 'statistics.mean(data): the average of the data', why: 'You can’t average soup. It needs numbers.' },
            { text: 'statistics.mode(data): the most common value in the data', right: true, why: '“Most common” is exactly the question. Reading the one-line descriptions is a real skill, and you just did it.' },
            { text: 'random.choice(data): one item, chosen at random', why: 'It might be right by luck, now and then.' },
          ],
        },
      ],
    },
  ],
}
