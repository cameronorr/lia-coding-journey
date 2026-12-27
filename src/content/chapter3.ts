import type { Chapter } from './types'

export const chapter3: Chapter = {
  id: 'formation',
  title: 'Formation',
  promise: 'Arrange information so that the question you care about becomes easy to answer.',
  who: 'bao',
  lessons: [
    {
      id: 'line-up',
      title: 'A line-up',
      gist: 'Lists keep many things in order.',
      learns: ['list', 'index'],
      steps: [
        {
          kind: 'talk',
          who: 'bao',
          title: 'One name, many things',
          body: `A list keeps things in order, inside square brackets.

- \`team[0]\` is the first one. Counting starts from 0.
- \`team[-1]\` is the last one.
- \`len(team)\` says how many there are.
- \`team.append("Pip")\` adds one to the end.`,
          code: `team = ["Mochi", "Juno", "Bao"]
team.append("Kiwi")
print(len(team))`,
        },
        {
          kind: 'choice',
          title: 'What gets printed?',
          code: `line = ["Ana", "Ben", "Cleo"]
print(line[1])`,
          printed: true,
          options: [
            { text: 'Ana', why: 'Ana is `line[0]`. Think of the number as how many to step past.' },
            { text: 'Ben', right: true, why: 'Step past one, and you’re at Ben.' },
            { text: 'Cleo', why: 'Cleo is `line[2]`, or `line[-1]` counting from the end.' },
          ],
        },
        {
          kind: 'code',
          title: 'How did you sleep?',
          body: `Print the average hours of sleep, rounded to one decimal place.

\`sum(sleep)\` adds up a list. You already know how to ask how long it is.`,
          starter: `sleep = [7, 6.5, 8, 5, 7.5, 9, 8]

print(sum(sleep))
`,
          solution: `sleep = [7, 6.5, 8, 5, 7.5, 9, 8]

print(round(sum(sleep) / len(sleep), 1))
`,
          cases: [
            { set: { sleep: [7, 6.5, 8, 5, 7.5, 9, 8] }, out: '7.3' },
            { set: { sleep: [8, 6] }, out: '7.0' },
          ],
          hints: ['An average is the total divided by how many there are.', '`round(sum(sleep) / len(sleep), 1)`'],
          after: 'You used `len(sleep)` rather than 7, so it’s still right for a month, or for two nights.',
        },
        {
          kind: 'call',
          title: 'Call the play',
          body: 'Watch the new list grow while you call it.',
          code: `prices = [4, 12, 7]
cheap = []
for price in prices:
    if price < 10:
        cheap.append(price)
print(cheap)`,
        },
      ],
    },
    {
      id: 'player-card',
      title: 'A player card',
      gist: 'Dictionaries give every detail a label.',
      learns: ['dictionary'],
      steps: [
        {
          kind: 'talk',
          who: 'kiwi',
          title: 'Labels beat counting',
          body: `In a list you find things by **position**. In a dictionary you find them by **label**. Think of a card about one thing, with several details written on it.

Curly brackets hold the card, and each detail is \`label: value\`. To read or change one, put its label in square brackets.`,
          code: `card = {"name": "Kiwi", "legs": 4, "goals": 9}
card["goals"] = card["goals"] + 1
print(card["goals"])`,
        },
        {
          kind: 'sort',
          title: 'List or dictionary?',
          body: 'Many of the same sort of thing suits a list. Many details about one thing suits a dictionary.',
          buckets: ['List', 'Dictionary'],
          items: [
            { text: 'The songs in a playlist', bucket: 0, why: 'Lots of the same sort of thing, and the order matters.' },
            { text: 'One song’s title, artist and length', bucket: 1, why: 'Different details about one thing. Labels tell you which is which.' },
            { text: 'Your weight of recycling each week', bucket: 0, why: 'A string of similar numbers, one after another.' },
            { text: 'A plant’s name, its room and how often it needs water', bucket: 1, why: 'One plant, three labelled details.' },
            { text: 'Everyone who’s replied yes', bucket: 0, why: 'A group that grows as people reply.' },
          ],
        },
        {
          kind: 'code',
          title: 'Does the fern need water?',
          body: `Print \`Water Fern\` when \`last_watered\` (days ago) has reached \`every\`. Otherwise print \`Fern is fine\`.

Use the name on the card, because it won’t always be a fern.`,
          starter: `plant = {"name": "Fern", "last_watered": 6, "every": 5}

print(plant["name"])
`,
          solution: `plant = {"name": "Fern", "last_watered": 6, "every": 5}

if plant["last_watered"] >= plant["every"]:
    print(f"Water {plant['name']}")
else:
    print(f"{plant['name']} is fine")
`,
          cases: [
            { set: { plant: { name: 'Fern', last_watered: 6, every: 5 } }, out: 'Water Fern' },
            { set: { plant: { name: 'Cactus', last_watered: 6, every: 21 } }, out: 'Cactus is fine' },
            { set: { plant: { name: 'Basil', last_watered: 2, every: 2 } }, out: 'Water Basil' },
          ],
          hints: [
            'Compare `plant["last_watered"]` with `plant["every"]`. “Reached” means `>=`.',
            'Inside an f-string in double quotes, single quotes keep it tidy: `{plant[\'name\']}`.',
          ],
        },
        {
          kind: 'choice',
          title: 'What happens?',
          code: `card = {"name": "Kiwi", "goals": 9}
print(card["Goals"])`,
          options: [
            { text: 'It prints 9.', why: 'Close, but to Python `"Goals"` and `"goals"` are two different labels.' },
            { text: 'It stops with a KeyError.', right: true, why: 'There’s no label `"Goals"` with a capital G. `KeyError` is Python’s way of saying “no such label”.' },
            { text: 'It prints nothing.', why: 'Python won’t skip quietly over a missing label. It stops and tells you.' },
          ],
        },
      ],
    },
    {
      id: 'table',
      title: 'A stack of cards',
      gist: 'Most of the world’s data is a list of dictionaries.',
      learns: ['table'],
      steps: [
        {
          kind: 'talk',
          who: 'pip',
          title: 'Now zoom out',
          body: `Put the two together: a **list** where each item is a **card**. That’s a table. Each card is a row, and each label is a column.

Once you see it, you’ll see it everywhere: your inbox, your bank statement, a playlist, search results, a group chat. Under the paint, it’s a stack of cards.

So to understand an app, ask what one card looks like.`,
          code: `messages = [
    {"from": "Juno", "text": "Training at 6?", "read": True},
    {"from": "Bao", "text": "I made soup", "read": False},
]
for message in messages:
    if not message["read"]:
        print(message["from"])`,
        },
        {
          kind: 'call',
          title: 'Call the play',
          code: `bags = [
    {"what": "tent", "kg": 4},
    {"what": "socks", "kg": 1},
]
for bag in bags:
    if bag["kg"] > 3:
        print("Share the " + bag["what"])
print("Ready")`,
        },
        {
          kind: 'code',
          title: 'Eat me first',
          body: 'Print the `name` of everything in the fridge with 2 days left or fewer.',
          starter: `fridge = [
    {"name": "spinach", "days_left": 1},
    {"name": "cheese", "days_left": 12},
    {"name": "yogurt", "days_left": 2},
]

for food in fridge:
    print(food["name"])
`,
          solution: `fridge = [
    {"name": "spinach", "days_left": 1},
    {"name": "cheese", "days_left": 12},
    {"name": "yogurt", "days_left": 2},
]

for food in fridge:
    if food["days_left"] <= 2:
        print(food["name"])
`,
          cases: [
            {
              set: {
                fridge: [
                  { name: 'spinach', days_left: 1 },
                  { name: 'cheese', days_left: 12 },
                  { name: 'yogurt', days_left: 2 },
                ],
              },
              out: 'spinach\nyogurt',
            },
            { set: { fridge: [{ name: 'soup', days_left: 0 }, { name: 'jam', days_left: 90 }] }, out: 'soup' },
          ],
          hints: ['The loop is already right. It just isn’t choosy yet.', 'Inside the loop, ask `if food["days_left"] <= 2:` and push the `print` in under it.'],
          after: 'A loop, a question and a stack of cards. That’s a real, useful program, and it could help cut food waste.',
        },
        {
          kind: 'choice',
          title: 'Design the card',
          body: 'You want to know which clothes you never wear. What should one card hold?',
          options: [
            { text: 'The item, and the date it was last worn', right: true, why: 'With that you can answer the question. Start from what you want to know, then keep only what gets you there.' },
            { text: 'The item, its color, size, brand and price', why: 'All true, and none of it says whether you wear it.' },
            { text: 'A photo of the closet', why: 'Nice to have, but there’s nothing in it a simple rule can check.' },
          ],
        },
      ],
    },
    {
      id: 'three-patterns',
      title: 'Count, keep, find the best',
      gist: 'Three patterns that answer most questions.',
      learns: ['count', 'keep', 'best'],
      steps: [
        {
          kind: 'talk',
          who: 'juno',
          title: 'Three plays you’ll use forever',
          body: `Nearly every question you ask of a list is one of these:

- **Count.** Start at 0 and add as you go.
- **Keep.** Start with an empty list and add the ones you want.
- **Find the best.** Start with the first one, and swap when you see a better one.

All three have the same shape: something ready before the loop, and a small change inside it.`,
          code: `best = scores[0]
for score in scores:
    if score > best:
        best = score`,
        },
        {
          kind: 'sort',
          title: 'Which play is it?',
          buckets: ['Count', 'Keep', 'Find the best'],
          items: [
            { text: 'How many days did I cook this month?', bucket: 0, why: '“How many” is nearly always a count.' },
            { text: 'Which friends haven’t replied yet?', bucket: 1, why: 'You want the ones that match, and only those.' },
            { text: 'What’s the cheapest train on Friday?', bucket: 2, why: '“Best” can mean lowest. You only swap when you see a cheaper one.' },
            { text: 'Show me vegetarian recipes', bucket: 1, why: 'Every filter in every app is a keep.' },
            { text: 'How much did I spend on coffee?', bucket: 0, why: 'A count where you add the price instead of 1.' },
            { text: 'Which plant has waited longest for water?', bucket: 2, why: '“Longest”, “newest” and “closest” all find a best.' },
          ],
        },
        {
          kind: 'code',
          title: 'What do you reach for?',
          body: `Count how many times each drink appears. \`counts\` is a dictionary where each drink is a label.

\`counts.get(drink, 0)\` means “the number so far, or 0 if I haven’t seen this one”.`,
          starter: `drinks = ["tea", "coffee", "tea", "water", "tea"]

counts = {}
for drink in drinks:
    counts[drink] = 1

print(counts)
`,
          solution: `drinks = ["tea", "coffee", "tea", "water", "tea"]

counts = {}
for drink in drinks:
    counts[drink] = counts.get(drink, 0) + 1

print(counts)
`,
          cases: [
            { set: { drinks: ['tea', 'coffee', 'tea', 'water', 'tea'] }, out: "{'tea': 3, 'coffee': 1, 'water': 1}" },
            { set: { drinks: ['milk', 'milk'] }, out: "{'milk': 2}" },
          ],
          hints: ['Right now each drink is reset to 1 every time.', 'The new number is the number so far, plus 1.'],
        },
        {
          kind: 'pitch',
          title: 'Find the most open teammate',
          body: `This is the eagle-eye move. \`squad\` is a list of your teammates, and \`player.space\` is how far away the nearest rival is.

Find the player with the most space, pass, and let them shoot.`,
          matches: [
            ['.........', '......Jx.', '..M.....K', '......B..', '.........'],
            ['.........', '......J..', '..M.....K', '......Bx.', '.........'],
            ['.....x...', '......J..', '..M.....K', '......B..', '.....x...'],
          ],
          starter: `best = squad[0]
for player in squad:
    print(player, player.space)

mochi.pass_to(best)
best.shoot()
`,
          solution: `best = squad[0]
for player in squad:
    if player.space > best.space:
        best = player

mochi.pass_to(best)
best.shoot()
`,
          uses: { for: 'Look at everyone with a `for` loop.', if: 'You need an `if` to decide when someone is better.' },
          hints: [
            'At the moment `best` never changes. When should it?',
            'Inside the loop: `if player.space > best.space:` and then `best = player`.',
          ],
          after: 'You looked at the whole field, compared everyone and chose the easiest goal, and it works in matches you’ve never seen.',
        },
      ],
    },
  ],
}
