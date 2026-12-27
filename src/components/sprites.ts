import { isPlayer, PLAYERS, type Player, type PlayerArt } from './players'

/**
 * Every character, drawn as pixels. One letter is one pixel and "." is see-through.
 * Most are drawn as a left half and mirrored; `extras` are painted on afterwards
 * for the bits that shouldn't be symmetrical, like bows, plasters and eye shine.
 */
export type Mood = 'calm' | 'happy' | 'focus'
export type Teammate = 'pip' | 'mochi' | 'juno' | 'bao' | 'kiwi' | 'rival'
export type Fan = 'ghost' | 'skull' | 'bat' | 'cat' | 'heart' | 'star' | 'mushroom' | 'cupcake'

const INK = '#1d0f26'
const HOT = '#ff3d9a'
const PINK = '#ff8cc6'
const BLUSH = '#ffc4e1'
const WHITE = '#fffafd'
const LILAC = '#c3a6ff'
const GRAPE = '#8a63e0'

type Colours = Record<string, string>
const shared: Colours = { k: INK, w: WHITE, h: HOT, p: PINK, b: BLUSH, l: LILAC, g: GRAPE, y: '#ffd15c', o: '#f29a2e' }

export interface Sprite {
  width: number
  height: number
  /** One filled path per colour. */
  layers: [colour: string, path: string][]
}

type Pixels = string[][]
const mirror = (half: string[]): Pixels => half.map((row) => [...row, ...[...row].reverse()])

/** Paints rows of letters over a picture. Dots leave what's underneath alone. */
function paint(pixels: Pixels, rows: string[], left: number, top: number) {
  rows.forEach((row, y) =>
    [...row].forEach((letter, x) => {
      if (letter !== '.' && pixels[top + y]) pixels[top + y][left + x] = letter
    }),
  )
}

function compile(pixels: Pixels, colours: Colours): Sprite {
  const paths = new Map<string, string>()
  pixels.forEach((row, y) => {
    for (let x = 0; x < row.length; ) {
      const letter = row[x]
      let run = 1
      while (row[x + run] === letter) run++
      const colour = letter === '.' ? undefined : (colours[letter] ?? shared[letter])
      if (colour) paths.set(colour, (paths.get(colour) ?? '') + `M${x} ${y}h${run}v1h-${run}z`)
      x += run
    }
  })
  return { width: pixels[0].length, height: pixels.length, layers: [...paths] }
}

// ---------------------------------------------------------------- The squad

const HEAD = [
  '.....kkkkkkk',
  '...kkmmmmmmm',
  '..kmmmmmmmmm',
  '.kmmmmmmmmmm',
  '.kmmmmmmmmmm',
  '.kmmmmmmmmmm',
  '.kmmmmmmmmmm',
  '.kmmmmmmmmmm',
  '.ksmmmmmmmmm',
  '..ksmmmmmmmm',
  '...kksssmmmm',
  '.....kkkkkkk',
]
const BODY = [
  '....kttttttt',
  '..kkkttttttt',
  '.kmmkttttttt',
  '..kkkttttttt',
  '....kuuuuuuu',
  '....kmmmkkkk',
  '....kkkkk...',
]
const BLANK = '............'
const SHIRT_HEART = ['hh.hh', 'hhhhh', '.hhh.', '..h..']

const EARS: Record<Teammate, string[]> = {
  mochi: ['...kkk......', '..kmmmk.....', '..kmppk.....', '..kmppk.....', '..kmppk.....', '..kmppmk....', '..kmmpmk....'],
  juno: [BLANK, '.kk.........', '.kkkk.......', '.kkkkk......', '.kmpkmk.....', '.kmppmmk....', '.kmpppmmk...'],
  bao: [BLANK, BLANK, BLANK, '..kkkk......', '.kmmmmk.....', '.kmppmmk....', '.kmppmmk....'],
  kiwi: [BLANK, BLANK, '...kkkkk....', '..kmmmmmk...', '..kmwwwmk...', '..kmwwwmk...', '..kmwwwmmkkk'],
  pip: ['..........kk', '......kk..kh', '......khkkhh', '...kk.khhkhh', '...khkkhhhhh', '...khhkhhhhh', '...kkhhhhhhh'],
  rival: [BLANK, '....k....kk.', '...kkk..kkkk', '.k.kkkkkkkkk', '.kkkkkkkkkkk', '..kkkkkkkkkk', 'kkkkkkkkkkkk'],
}

/** m: fur, s: its shadow, t: shirt, u: shirt hem. */
const COATS: Record<Teammate, Colours> = {
  mochi: { m: '#5b3b78', s: '#452a5f', t: WHITE, u: HOT },
  juno: { m: '#ff6fb5', s: '#e84a97', t: WHITE, u: GRAPE },
  bao: { m: '#c3a6ff', s: '#a583f0', t: WHITE, u: HOT },
  kiwi: { m: '#9be8c0', s: '#6fcf9f', t: WHITE, u: HOT },
  pip: { m: WHITE, s: '#e3d3f5', t: '#5b3b78', u: '#452a5f' },
  rival: { m: '#e9dff0', s: '#c9b8d6', t: INK, u: '#6b5a78' },
}

function drawTeammate(who: Teammate, mood: Mood): Sprite {
  const pixels = mirror([...EARS[who], ...HEAD, ...BODY])
  const put = (rows: string[], left: number, top: number) => paint(pixels, rows, left, top)
  const both = (rows: string[], left: number, top: number) => {
    put(rows, left, top)
    put(rows.map((row) => [...row].reverse().join('')), 24 - left - rows[0].length, top)
  }

  if (who === 'rival') both(['k.', 'kk', '.k', 'k.', 'kk', '.k'], 0, 8)
  if (who === 'juno') both(['....www', '..wwwww', '.wwwwww', 'wwwwwww'], 5, 13)
  if (who === 'bao') both(['..www', '.wwww', '.wwww'], 7, 14)

  // Eyes. Kiwi's sit up on top.
  const [ex, ey] = who === 'kiwi' ? [4, 4] : [5, 11]
  const dark = who === 'mochi' ? 'w' : 'k'
  if (mood === 'happy') {
    both(['.' + dark + '.', dark + '.' + dark], ex, ey + 1)
  } else if (who === 'mochi') {
    both(['www', 'www', 'www'], ex, ey)
    const pupil = mood === 'focus' ? 'h' : 'k'
    put([pupil + pupil, pupil + pupil], ex + 1, ey + 1)
    put([pupil + pupil, pupil + pupil], 16, ey + 1)
  } else {
    both(['kkk', 'kkk', 'kkk'], ex, ey)
    if (mood === 'focus' || who === 'pip') both(['h', 'h'], ex + 1, ey + 1)
    put(['w'], ex, ey)
    put(['w'], 24 - ex - 3, ey)
  }
  if (who === 'rival') both(['kk..', '..kk'], 4, 9)

  // Nose, mouth and cheeks.
  if (who === 'pip') {
    both(['kk...', '.kkkk'], 3, 9)
    put(['..yy..', '.yyyy.', 'yyyyyy', '.yooy.', '..oo..'], 9, 12)
  } else if (who === 'rival') {
    put(['.kk.', 'k..k'], 10, 15)
  } else {
    const line = who === 'mochi' ? 'b' : 'k'
    if (who === 'kiwi') put(mood === 'happy' ? ['kkkkkk', '.khhk.', '..kk..'] : ['k....k', '.kkkk.'], 9, 12)
    else {
      put([who === 'mochi' ? 'pp' : 'kk'], 11, 13)
      put(mood === 'happy' ? [line.repeat(4), '.hh.'] : [line + '..' + line, '.' + line + line + '.'], 10, 14)
    }
    both(['hh'], 3, 14)
  }

  // The bits that make each one themselves.
  if (who === 'mochi') {
    put(['.bbb', 'bpbb', 'bbb.'], 17, 8) // a plaster
    put(['.h.', 'hhh', '.h.'], 4, 7) // a star clip
  }
  if (who === 'juno') put(['gg.gg', 'ggggg', 'gg.gg'], 10, 18) // a bow tie
  if (who === 'bao') put(SHIRT_HEART, 9, 19)
  if (who === 'kiwi') put(['kk..kk', 'kkhhkk', 'kk..kk'], 9, 6) // a bow
  if (who === 'pip') both(['mk', 'tk', 'tk', 'kk'], 2, 19)
  if (who === 'mochi' || who === 'kiwi') put(SHIRT_HEART, 9, 19)

  return compile(pixels, COATS[who])
}

// ---------------------------------------------------------------- The players

function drawPlayer(who: Player, mood: Mood): Sprite {
  const art: PlayerArt = PLAYERS[who]
  const pixels = mirror([...art.ears, ...HEAD, ...BODY])
  const put = (rows: string[], left: number, top: number) => paint(pixels, rows, left, top)
  const both = (rows: string[], left: number, top: number) => {
    put(rows, left, top)
    for (const [y, row] of rows.entries()) put([[...row].reverse().join('')], 24 - left - row.length, top + y)
  }
  art.under?.forEach((part) => both(...part))

  if (mood === 'happy') {
    // Pale lines where the eyes sit on something dark.
    const line = who === 'suki' ? 'w' : who === 'nori' ? 'y' : 'k'
    both(['.' + line + '.', line + '.' + line], 5, 12)
  } else if (art.eyes) {
    const [white, pupil] = art.eyes
    both([white.repeat(3), white.repeat(3), white.repeat(3)], 5, 11)
    const seen = mood === 'focus' ? 'h' : pupil
    put([seen + seen, seen + seen], 6, 12)
    put([seen + seen, seen + seen], 16, 12)
  } else {
    both(['kkk', 'kkk', 'kkk'], 5, 11)
    if (mood === 'focus') both(['h', 'h'], 6, 12)
    put(['w'], 5, 11)
    put(['w'], 16, 11)
  }

  put(...(art.nose ?? [['kk'], 11, 12]))
  if (art.mouth === 'wide') put(mood === 'happy' ? ['kkkkkk', '.khhk.', '..kk..'] : ['k....k', '.kkkk.'], 9, 14)
  else if (art.mouth !== 'none') put(mood === 'happy' ? ['kkkk', '.hh.'] : ['k..k', '.kk.'], 10, 14)
  both(['hh'], ...(art.cheeks ?? [3, 14]))
  const heart = art.heart ?? 'w'
  put(['##..##', '######', '.####.', '..##..'].map((row) => row.replaceAll('#', heart)), 9, 20)
  art.over?.forEach((part) => both(...part))
  art.extras?.forEach((part) => put(...part))
  return compile(pixels, { t: HOT, u: '#c21f70', ...art.coat })
}

// ---------------------------------------------------------------- The fans

const FANS: Record<Fan, { half: string[]; extras?: [string[], number, number][] }> = {
  ghost: {
    half: [
      '....kkkk',
      '..kkwwww',
      '.kwwwwww',
      '.kwwwwww',
      'kwwwwwww',
      'kwwkkwww',
      'kwwkkwww',
      'kwwkkwww',
      'kwppwwwk',
      'kwwwwwww',
      'kwwwwwww',
      'kwwwwwww',
      'kwwbwwww',
      'kbwkbwwb',
      '.kk.kbbk',
      '.....kk.',
    ],
    extras: [
      [['w'], 3, 5],
      [['w'], 11, 5],
      [['hh.hh', '.hhh.', 'hh.hh'], 9, 0],
    ],
  },
  skull: {
    half: [
      '....kkkk',
      '..kkwwww',
      '.kwwwwww',
      'kwwwwwww',
      'kwwwwwww',
      'kwkkkwww',
      'kwkhkwww',
      'kwkkkwwk',
      'kwppwwww',
      '.kwwwwww',
      '..kkwwww',
      '...kwkwk',
      '...kbkbk',
      '....kkkk',
    ],
    extras: [[['kkk.kkk', 'khhkhhk', 'khhkhhk', 'kkk.kkk'], 8, 0]],
  },
  bat: {
    half: [
      '......kk...',
      'kk....kgk..',
      'kgkk..kggkk',
      'kgggkkkgggg',
      'kgggggkgggg',
      'kggggkgwwgg',
      'kgggggkwkgg',
      'kgkggkgwwgg',
      'k.kgk.kppgg',
      '..kk..kgggk',
      '...k..kkggg',
      '.......kkgg',
      '.........kk',
    ],
    extras: [[['w..w'], 9, 10]],
  },
  cat: {
    half: [
      '.kk.....',
      'kkpk....',
      'kkppkkkk',
      'kkkkkkkk',
      'kkkkkkkk',
      'kkyyykkk',
      'kkykykkk',
      'kkyyykkk',
      'kkppkkkp',
      'kkkkkkbk',
      '.kkkkkkb',
      '..kkkkkk',
      '..khhhhh',
      '..kkkkky',
      '..kkkkkk',
      '..kkk.kk',
    ],
  },
  heart: {
    half: [
      '..kkkk..',
      '.khhhhk.',
      'khwwhhhk',
      'khwhhhhh',
      'khhhhhhh',
      'khhkkhhh',
      'khhkkhhh',
      'khbbhhhk',
      '.khhhhhh',
      '..khhhhh',
      '...khhhh',
      '....khhh',
      '.....khh',
      '......kh',
      '.......k',
    ],
    extras: [[['h'], 12, 2]],
  },
  star: {
    half: [
      '.......k',
      '......ky',
      '......ky',
      '.....kyy',
      'kkkkkkyy',
      'kyyyyyyy',
      '.kyykkyy',
      '..kykkyy',
      '..kbbyyk',
      '..kyyyyy',
      '.kyyyyyy',
      '.kyyykky',
      '.kykk..k',
      '.kk.....',
    ],
  },
  mushroom: {
    half: [
      '....kkkk',
      '..kkhhww',
      '.khhhhww',
      'khwwhhhh',
      'khwwhhhh',
      'khhhhhww',
      'khhhhhww',
      '.kkkkkkk',
      '..kbbbbb',
      '..kbkbbb',
      '..kbkbbk',
      '..kpbbbb',
      '...kbbbb',
      '....kkkk',
    ],
  },
  cupcake: {
    half: [
      '......kk',
      '.....khh',
      '....kkhh',
      '..kkbbkk',
      '.kbbbbbb',
      '.kbwbbbb',
      'kbbbbblb',
      'kblbbbbb',
      'kkkkkkkk',
      '.klkllkl',
      '.klkllkl',
      '.klkllkl',
      '..kkllkl',
      '..klllkl',
      '...kkkkk',
    ],
  },
}

export const BALL = compile(
  mirror(['...kkk', '.kkwww', '.kkwww', 'kkwwwk', 'kwwwkk', 'kwwwkk', 'kwwwwk', 'kkwwww', '.kkwww', '.kwwkk', '...kkk']),
  {},
)

export const fans = Object.keys(FANS) as Fan[]
const drawn = new Map<string, Sprite>()

export function spriteOf(who: Teammate | Fan | Player, mood: Mood = 'calm'): Sprite {
  const key = `${who}-${mood}`
  let sprite = drawn.get(key)
  if (!sprite) {
    if (who in FANS) {
      const { half, extras = [] } = FANS[who as Fan]
      const pixels = mirror(half)
      for (const [rows, left, top] of extras) paint(pixels, rows, left, top)
      sprite = compile(pixels, {})
    } else if (isPlayer(who)) sprite = drawPlayer(who, mood)
    else sprite = drawTeammate(who as Teammate, mood)
    drawn.set(key, sprite)
  }
  return sprite
}
