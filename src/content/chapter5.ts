import type { Chapter } from './types'

export const chapter5: Chapter = {
  id: 'whole-field',
  title: 'The whole field',
  promise: 'Take a big fuzzy problem apart, find out why something’s broken, and see how a real app fits together.',
  who: 'pip',
  lessons: [
    {
      id: 'break-it-down',
      title: 'Break it down',
      gist: 'Work back from the goal until each piece is easy.',
      learns: ['decomposition'],
      steps: [
        {
          kind: 'talk',
          who: 'pip',
          title: 'Start from the goal and walk backwards',
          body: `“Help me waste less food” is too big to code. It isn’t even clear what the first line would be.

So stand at the goal and ask: **what would I need just before this?**

- I want a message telling me what to eat first.
- For that, I need the food that’s about to go bad.
- For that, I need to know what’s in the fridge and when each thing expires.

Now there are three small problems. Keep asking until every piece is something you already know how to do.`,
        },
        {
          kind: 'arrange',
          title: 'Plan it before you code it',
          body: 'A friend wants a program that suggests which library book to return first. Put the plan in the order it would run.',
          plain: true,
          lines: [
            'Get the list of books and their due dates',
            'Work out how many days each book has left',
            'Find the book with the fewest days left',
            'Print that book’s title and its due date',
          ],
          after: 'A list of cards, a loop, “find the best” and a print. Nothing in that plan is new to you.',
        },
        {
          kind: 'choice',
          title: 'Which piece first?',
          body: 'You have the plan. You’re not sure how to connect to the library’s website. What’s a good place to start?',
          options: [
            { text: 'The website, because everything depends on it', why: 'If it takes a week you’ll have nothing to show, and you won’t know if the rest is a good idea.' },
            { text: 'Three made-up books typed into a list, then the “fewest days” part', right: true, why: 'Pretend data lets you build and check the heart of it today. Real data can take its place later without changing the rest.' },
            { text: 'The design', why: 'Fun, but you’d be decorating something that doesn’t do anything yet.' },
          ],
        },
        {
          kind: 'code',
          title: 'Fill in the missing piece',
          body: `The plan is already there as three small functions. Two are done. Write \`soon(items)\`: return a **new list** of the items with 2 days left or fewer.`,
          starter: `fridge = [
    {"name": "spinach", "days_left": 1},
    {"name": "cheese", "days_left": 12},
    {"name": "yogurt", "days_left": 2},
]

def soon(items):
    return items

def names(items):
    return [item["name"] for item in items]

def message(words):
    return "Eat first: " + ", ".join(words)

print(message(names(soon(fridge))))
`,
          solution: `fridge = [
    {"name": "spinach", "days_left": 1},
    {"name": "cheese", "days_left": 12},
    {"name": "yogurt", "days_left": 2},
]

def soon(items):
    keep = []
    for item in items:
        if item["days_left"] <= 2:
            keep.append(item)
    return keep

def names(items):
    return [item["name"] for item in items]

def message(words):
    return "Eat first: " + ", ".join(words)

print(message(names(soon(fridge))))
`,
          out: 'Eat first: spinach, yogurt',
          check: `items = [{"name": "a", "days_left": 0}, {"name": "b", "days_left": 3}, {"name": "c", "days_left": 2}]
got = soon(items)
assert got == [items[0], items[2]], "I tried items with 0, 3 and 2 days left, and expected to get back the 0 and the 2."
assert soon([]) == [], "With an empty fridge, it should return an empty list."`,
          hints: [
            'This is the “keep” play: empty list, loop, question, append, return.',
            'Watch where `return` goes. It should line up with `for`, so it only happens once the loop is over.',
          ],
          after: '`names` uses a shorthand: `[item["name"] for item in items]` is a loop that builds a list, squeezed onto one line. You’ll see it a lot.',
        },
      ],
    },
    {
      id: 'when-it-breaks',
      title: 'When it breaks',
      gist: 'A calm way to find out what went wrong.',
      learns: ['bug', 'error'],
      steps: [
        {
          kind: 'talk',
          who: 'juno',
          title: 'Don’t guess. Look.',
          body: `Everyone’s code breaks. The people who are good at this just have a routine:

- **Read** the last line of the error. It says what went wrong, and which line noticed.
- **Say** what you expected to be true at that point.
- **Look** at what’s actually true. That’s what Eagle Eye is for. Anywhere else, use \`print\`.
- **Change one thing**, then play again.

The place where what you expected and what you see part ways is where the bug lives.`,
        },
        {
          kind: 'code',
          title: 'Two things wrong',
          body: 'It should print `Total: 21`. Fix the first error, play again, and see what it says next.',
          starter: `prices = [4, 12, 5]

total = 0
for price in prices:
    total = totl + price

print("Total: " + total)
`,
          solution: `prices = [4, 12, 5]

total = 0
for price in prices:
    total = total + price

print("Total: " + str(total))
`,
          cases: [
            { set: { prices: [4, 12, 5] }, out: 'Total: 21' },
            { set: { prices: [1] }, out: 'Total: 1' },
          ],
          hints: ['The first is a spelling mistake.', 'The second sticks text to a number. Use `str(total)` or an f-string.'],
          after: 'A **different** error after a fix is progress. You got further.',
        },
        {
          kind: 'code',
          title: 'No error, wrong answer',
          body: `These are the sneaky ones. It should print \`30\`, the total steps in thousands, but it prints \`9\`.

Play it, open Eagle Eye and watch \`total\`. When does it do something you didn’t expect?`,
          starter: `steps = [6, 8, 7, 9]

for day in steps:
    total = 0
    total = total + day

print(total)
`,
          solution: `steps = [6, 8, 7, 9]

total = 0
for day in steps:
    total = total + day

print(total)
`,
          cases: [
            { set: { steps: [6, 8, 7, 9] }, out: '30' },
            { set: { steps: [2, 2] }, out: '4' },
          ],
          hints: ['How many times does `total = 0` happen?', 'Setting up belongs before the loop, not inside it.'],
          after: 'You found it by watching, not guessing. That works on code of any size.',
        },
        {
          kind: 'choice',
          title: 'Where would you look?',
          body: 'A reminder app sends reminders an hour late, but only since last weekend. What’s the best first question?',
          options: [
            { text: 'What changed last weekend?', right: true, why: 'It used to work, so something changed. If the clocks went forward or back, “an hour” makes a lot of sense.' },
            { text: 'Should I rewrite the app?', why: 'You’d probably bring the same bug along, because you don’t know what it is yet.' },
            { text: 'Is the phone broken?', why: 'Possible, but “exactly an hour, since the weekend” is too neat for a broken phone.' },
          ],
        },
      ],
    },
    {
      id: 'weird-days',
      title: 'Weird days',
      gist: 'Think of what could go wrong before it does.',
      learns: ['edge-case', 'test'],
      steps: [
        {
          kind: 'talk',
          who: 'bao',
          title: 'Goalkeepers think about this a lot',
          body: `Code usually works on the day you imagined. Ask about the others:

- What if there’s **nothing**? An empty list, a blank name.
- What if it’s **zero**, or just **one**?
- What if it’s **right on the line**?
- What if someone **types it differently**?

\`assert\` lets you write down what should be true. If it’s true, nothing happens. If it isn’t, the program stops and tells you.`,
          code: `def is_late(minutes):
    return minutes > 5

assert is_late(10) == True
assert is_late(5) == False`,
        },
        {
          kind: 'sort',
          title: 'Ordinary or weird?',
          body: 'You’re making something that splits a dinner bill between friends.',
          buckets: ['Ordinary day', 'Weird day'],
          items: [
            { text: '3 people, $48', bucket: 0, why: 'This is the one you’d picture first.' },
            { text: '0 people', bucket: 1, why: 'You can’t divide by zero. The program would stop.' },
            { text: '3 people, $10', bucket: 1, why: '$3.33 each leaves a penny over. Who pays it?' },
            { text: '4 people, $60', bucket: 0, why: 'Nice and even.' },
            { text: '“three” people', bucket: 1, why: 'Someone typed a word where you expected a number.' },
          ],
        },
        {
          kind: 'code',
          title: 'Brand new, never worn',
          body: `Remember \`cost_per_wear\`? Something you’ve just bought has been worn **0** times, and the function falls over.

What it should do is up to you. That’s a human decision, not a coding one. Let’s say: if it’s never been worn, return the full price.`,
          starter: `def cost_per_wear(price, wears):
    return price / wears

print(cost_per_wear(60, 120))
print(cost_per_wear(25, 0))
`,
          solution: `def cost_per_wear(price, wears):
    if wears == 0:
        return price
    return price / wears

print(cost_per_wear(60, 120))
print(cost_per_wear(25, 0))
`,
          check: `assert cost_per_wear(25, 0) == 25, f"For something never worn, I expected the full price, 25, but got {cost_per_wear(25, 0)}."
assert cost_per_wear(60, 120) == 0.5, "The ordinary case should still work: 60 worn 120 times is 0.5."
assert cost_per_wear(9, 1) == 9, "Worn once should be the full price too."`,
          hints: ['Check for the weird day first, before the division.', '`if wears == 0:` then `return price`, pushed in.'],
        },
        {
          kind: 'code',
          title: 'Catch it out',
          body: `You get to ride free if you’re **under 5**. Someone wrote \`rides_free\`, and there’s a mistake in it.

Don’t fix it. Add an \`assert\` that **fails**, to prove it’s wrong. Think about ages right on the line.`,
          starter: `def rides_free(age):
    return age <= 5

assert rides_free(2) == True
assert rides_free(30) == False
`,
          solution: `def rides_free(age):
    return age <= 5

assert rides_free(2) == True
assert rides_free(30) == False
assert rides_free(5) == False
`,
          uses: { assert: 'Use `assert` to say what should be true.' },
          shouldCatch: true,
          check: `tests = "\\n".join(line for line in src.splitlines() if line.startswith("assert"))

def survives(rule):
    try:
        exec(rule + "\\n" + tests, {})
        return True
    except AssertionError:
        return False

assert not survives("def rides_free(age): return age <= 5"), "All your asserts pass, so the mistake is still hiding."
assert survives("def rides_free(age): return age < 5"), "That assert would fail even if the function were right. Which age gets the wrong answer?"`,
          hints: ['At 2 and at 30 it gets the right answer. Which age would it get wrong?', 'Someone who’s 5 isn’t under 5, so `rides_free(5)` should be `False`. Say so with an `assert`.'],
          after: 'Mistakes love to hide right on the line. You found one without anyone telling you where to look.',
        },
      ],
    },
    {
      id: 'inside-an-app',
      title: 'Inside a real app',
      gist: 'Four positions that nearly every app plays.',
      learns: ['app-parts', 'api', 'json'],
      steps: [
        {
          kind: 'talk',
          who: 'pip',
          title: 'Same shape, bigger pitch',
          body: `Zoom out from one program to a whole app and you’ll find four positions:

- **What you see.** Screens, buttons, words.
- **The rules.** The code that decides things.
- **The memory.** Where information stays when the app is closed, usually called a database.
- **Borrowed help.** Other people’s services, like maps, weather or payments. The agreed way to ask one for something is called an **API**.

Tap a button and a pass goes from the screen, to the rules, to the memory or a service, and back again.`,
        },
        {
          kind: 'sort',
          title: 'Take apart a recipe app',
          buckets: ['What you see', 'The rules', 'The memory', 'Borrowed help'],
          items: [
            { text: 'The “Save recipe” button', bucket: 0, why: 'You can point at it, so it’s what you see.' },
            { text: 'Hide recipes with nuts if you’re allergic', bucket: 1, why: 'A decision made on your behalf.' },
            { text: 'Your saved recipes, still there tomorrow', bucket: 2, why: 'If it survives closing the app, something remembered it.' },
            { text: 'Signing in with your Google account', bucket: 3, why: 'Google checks who you are, and tells the app the answer.' },
            { text: 'Double everything when cooking for eight', bucket: 1, why: 'In: amounts and people. Rule: multiply. Out: new amounts.' },
            { text: 'A map of shops nearby', bucket: 3, why: 'Hardly anyone draws their own map of the world.' },
          ],
        },
        {
          kind: 'code',
          title: 'Read a reply',
          body: `When one program asks another for something, the reply often comes as **JSON**: text that looks a lot like lists and dictionaries. \`json.loads\` turns it into real ones.

Print the \`hour\` of each forecast where \`rain\` is under 30.`,
          starter: `import json

reply = '{"city": "Lisbon", "hours": [{"hour": 9, "rain": 80}, {"hour": 12, "rain": 20}, {"hour": 15, "rain": 10}]}'

data = json.loads(reply)
print(data["hours"])
`,
          solution: `import json

reply = '{"city": "Lisbon", "hours": [{"hour": 9, "rain": 80}, {"hour": 12, "rain": 20}, {"hour": 15, "rain": 10}]}'

data = json.loads(reply)
for forecast in data["hours"]:
    if forecast["rain"] < 30:
        print(forecast["hour"])
`,
          cases: [
            {
              set: { reply: '{"city": "Lisbon", "hours": [{"hour": 9, "rain": 80}, {"hour": 12, "rain": 20}, {"hour": 15, "rain": 10}]}' },
              out: '12\n15',
            },
            { set: { reply: '{"city": "Oslo", "hours": [{"hour": 7, "rain": 5}, {"hour": 8, "rain": 30}]}' }, out: '7' },
          ],
          hints: ['`data["hours"]` is a stack of cards. You know how to go through one.', 'Loop, ask about `forecast["rain"]`, print `forecast["hour"]`.'],
          after: 'That’s how a weather app gets its weather. It’s a stack of cards again.',
        },
        {
          kind: 'choice',
          title: 'Which position dropped the ball?',
          body: 'You tap Save. It says “Saved!” You close the app, open it again, and your recipe is gone.',
          options: [
            { text: 'What you see', why: 'The screen did its part: it had a button and showed a message.' },
            { text: 'The memory, or the pass to it', right: true, why: 'It was there until the app closed, so it was never properly stored. You don’t need the code to know where to look.' },
            { text: 'Borrowed help', why: 'Nothing here needed an outside service.' },
          ],
        },
      ],
    },
  ],
}
