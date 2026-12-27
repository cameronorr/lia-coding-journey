/** Short programs for Call the play, roughly from gentle to tricky. */
export const drills: { title: string; code: string }[] = [
  {
    title: 'Umbrella',
    code: `raining = True
if raining:
    print("Umbrella")
print("Go out")`,
  },
  {
    title: 'Three biscuits',
    code: `for n in range(3):
    print("Crunch")
print("All gone")`,
  },
  {
    title: 'Ticket price',
    code: `age = 9
if age < 5:
    price = 0
elif age < 16:
    price = 4
else:
    price = 8
print(price)`,
  },
  {
    title: 'Only the big ones',
    code: `total = 0
for coin in [1, 50, 20]:
    if coin >= 20:
        total = total + coin
print(total)`,
  },
  {
    title: 'Countdown',
    code: `n = 3
while n > 0:
    print(n)
    n = n - 1
print("Go!")`,
  },
  {
    title: 'There and back',
    code: `def double(n):
    return n * 2

small = double(2)
big = double(small)
print(big)`,
  },
  {
    title: 'Leaving early',
    code: `for door in ["red", "blue", "green"]:
    if door == "blue":
        print("Found it")
        break
    print("Not this one")
print("Done")`,
  },
  {
    title: 'Two exits',
    code: `def size(n):
    if n > 10:
        return "big"
    return "small"

print(size(4))
print(size(40))`,
  },
  {
    title: 'Skipping',
    code: `for word in ["hi", "", "there"]:
    if word == "":
        continue
    print(word)
print("End")`,
  },
  {
    title: 'A loop in a loop',
    code: `for shirt in ["blue", "white"]:
    for sock in ["long", "short"]:
        print(shirt, sock)
print("Dressed")`,
  },
  {
    title: 'One calls another',
    code: `def clean(text):
    return text.strip()

def greet(name):
    name = clean(name)
    return "Hi " + name

print(greet(" Juno "))`,
  },
  {
    title: 'Best so far',
    code: `scores = [4, 9, 6]
best = scores[0]
for score in scores:
    if score > best:
        best = score
print(best)`,
  },
]
