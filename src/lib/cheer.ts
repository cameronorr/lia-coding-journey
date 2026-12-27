/** What the fans say, and when. Warm and a bit cheeky, and never about being clever or slow. */
export type CheerKind = 'read' | 'try' | 'think' | 'call' | 'miss' | 'oops' | 'hint' | 'win' | 'poke'

const LINES: Record<CheerKind, string[]> = {
  read: [
    'Get comfy. Read at your own speed.',
    'No quiz on this bit. Just soak it in.',
    'Ooh, I like this one.',
    'You can always come back to this.',
  ],
  try: [
    'Press Play early. Broken is just step one.',
    'Go on, wreck it. Then fix it.',
    'One small change at a time. That’s the trick.',
    'You can’t break anything here. I’ve tried.',
    'Say the plan out loud first. I won’t tell.',
  ],
  think: ['Trust your gut, then read why.', 'Wrong answers have the best explanations.', 'Take your time. I’ve got snacks.'],
  call: ['Eyes up. Where does it go next?', 'Be the computer. Beep boop.', 'You can see the whole thing from here.'],
  miss: [
    'Ooh, a clue!',
    'That’s not failing. That’s finding out.',
    'Everybody’s code does this. Everybody’s.',
    'Rude of it. Have another go?',
    'Read what it said. It’s trying to help.',
    'Closer than before, though.',
    'Open Eagle Eye and catch it in the act.',
  ],
  oops: ['Tricky, that one.', 'Good guess, though.', 'One less to choose from!', 'Now you know what it isn’t.', 'Sneaky. Look again.'],
  hint: ['Asking for help is a playmaker move.', 'Good call. Nobody does this alone.', 'Hints are free. Take two.'],
  win: [
    'YES! Did you see that?!',
    'Ice cold. Loved it.',
    'I’m telling everyone.',
    'You read that perfectly.',
    'And that was all you.',
    'Maximum mischief. Next!',
    'Put that one on the highlight reel.',
  ],
  poke: [
    'Hey, that tickles!',
    'Have you had some water?',
    'You’ve got this. I’ve got snacks.',
    'Stretch those shoulders.',
    'I believe in you an unreasonable amount.',
    'Boo! Okay, back to work.',
    'A break counts as practice too.',
  ],
}

let turn = 0
const listeners = new Set<(kind: CheerKind) => void>()

export const cheer = (kind: CheerKind) => listeners.forEach((tell) => tell(kind))

export function onCheer(tell: (kind: CheerKind) => void) {
  listeners.add(tell)
  return () => void listeners.delete(tell)
}

/** Works through each list in turn, so the same line never comes twice in a row. */
export const lineFor = (kind: CheerKind) => LINES[kind][turn++ % LINES[kind].length]
