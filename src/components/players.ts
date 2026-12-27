/**
 * The characters someone can choose to be. Drawn like the squad: a left half 12 pixels wide that gets mirrored,
 * on the squad's head and body, with their own ears, face and colours.
 */
export interface PlayerArt {
  name: string
  /** What they're like, to help someone see themselves in one. */
  line: string
  /** m: fur, s: its shadow, t: shirt, u: shirt hem. */
  coat: Record<'m' | 's', string> & Partial<Record<'t' | 'u', string>>
  /** The 7 rows above the head. */
  ears: string[]
  /** Painted under the face, on both sides: rows, left, top. */
  under?: [string[], number, number][]
  /** Painted last, on both sides. */
  over?: [string[], number, number][]
  /** Painted last, once. */
  extras?: [string[], number, number][]
  /** The eye's colour and its pupil. Left out, they're plain dark eyes. */
  eyes?: [string, string]
  nose?: [string[], number, number]
  mouth?: 'smile' | 'wide' | 'none'
  cheeks?: [number, number]
  heart?: string
}

const GAP = '............'
const MUZZLE: [string[], number, number] = [['.www', 'wwww', '.www'], 8, 13]
const DARK = { t: '#3a2150', u: '#1d0f26' }

export const PLAYERS = {
  nori: {
    name: 'Nori',
    line: 'Quiet. Notices everything.',
    coat: { m: '#5a5072', s: '#443b59' },
    ears: [GAP, GAP, '.kk.........', '.kmkk.......', '.kmmmkk.....', '.kmppmmk....', '.kmpppmmk...'],
    under: [MUZZLE],
    eyes: ['y', 'k'],
    nose: [['hh'], 11, 13],
  },
  momo: {
    name: 'Momo',
    line: 'Kind to everyone. Still wants to win.',
    coat: { m: '#fff1e2', s: '#f0d5c2' },
    ears: [GAP, GAP, GAP, GAP, GAP, GAP, GAP],
    nose: [['hh'], 11, 13],
    cheeks: [5, 15],
    over: [[['..kkk', '.kmmk', 'kmmmk', 'kmpmk', 'kmpmk', 'kmpmk', 'kmpmk', 'kmpmk', 'kmmmk', '.kkk.'], 0, 7]],
    extras: [[['.hh.', 'hyyh', 'hyyh', '.hh.'], 15, 6]],
  },
  taro: {
    name: 'Taro',
    line: 'Small, with very big plans.',
    coat: { m: '#8fb4ff', s: '#6c8fe6' },
    ears: [GAP, '..k.........', '..kk.......k', '..kyk.....kh', '..kyyk....kh', '...kyyk..khh', '...kkyykkkhh'],
    nose: [['k..k'], 10, 13],
    extras: [[['w'], 11, 15]],
  },
  suki: {
    name: 'Suki',
    line: 'Naps first. Then gets it all done.',
    coat: { m: '#fffafd', s: '#dccbe8' },
    ears: [GAP, GAP, GAP, '..kkkk......', '.kkkkkk.....', '.kkkkkkk....', '.kkkkkkk....'],
    under: [[['.kkkk', 'kkkkk', 'kkkkk', 'kkkkk', 'kkkk.'], 4, 10]],
    eyes: ['k', 'w'],
    cheeks: [3, 15],
  },
  beni: {
    name: 'Beni',
    line: 'Up to something. Usually something good.',
    coat: { m: '#ff6480', s: '#dd4166', ...DARK },
    ears: [GAP, '.kk.........', '.kgk........', '.kgk........', '.kggk.......', '..kggkk.....', '...kgggk....'],
    eyes: ['w', 'k'],
    nose: [[], 0, 0],
    over: [[['kk...', '.kkk.'], 4, 9]],
    extras: [[['w'], 10, 16]],
    mouth: 'wide',
    heart: 'h',
  },
  lulu: {
    name: 'Lulu',
    line: 'Soft outside, stubborn inside.',
    coat: { m: '#ffd9cc', s: '#f2b8ae' },
    ears: [GAP, GAP, GAP, '......kkk.kk', '....kkwwwkww', '...kwwwwwwww', '..kwwwwwwwww'],
    under: [
      [['.kwwbbwwwwbb', '.kwwwwbwwwww', 'kwwwwwwwwwww', 'kwwwbbwwwbbw', '.kww..www..w'], 0, 7],
    ],
    over: [[['kkkk', 'kmmm', 'kppm', '.kkk'], 0, 11]],
    cheeks: [4, 14],
  },
  rio: {
    name: 'Rio',
    line: 'Goes first and works it out on the way.',
    coat: { m: '#ffb45e', s: '#ea8f3a' },
    ears: [GAP, GAP, '..kkk.......', '.kmmmk......', '.kmppmk.....', '.kmppmmk....', '.kmmmmmk....'],
    under: [
      [['.k.k', '.k.k', '...k'], 8, 8],
      [['kkk', '...', '...', '...', 'kk.'], 1, 11],
      MUZZLE,
    ],
    nose: [['hh'], 11, 13],
    cheeks: [4, 14],
  },
  luna: {
    name: 'Luna',
    line: 'Up late, following one interesting thing.',
    heart: 't',
    coat: { m: '#fdf0c8', s: '#e8d09a' },
    ears: ['..kk........', '.kllk.......', '.klglk......', '..klgk......', '...kkk......', '.....kk.....', '......kk....'],
    over: [
      [['.kkk', 'kllk', 'klgl', 'klll', 'kllk', '.kk.'], 0, 18],
      [['wwwwwwww', 'wwwwwwww', '.ww.www.'], 4, 19],
    ],
  },
  koko: {
    name: 'Koko',
    line: 'Calm. Has a list.',
    coat: { m: '#47508a', s: '#353d6e' },
    ears: [GAP, GAP, GAP, GAP, '........kk..', '.........kk.', '.........kkk'],
    under: [[['.wwww...', 'wwwwwww.', 'wwwwwwww', 'wwwwwwww', 'wwwwwwww', 'wwwwwwww', '.wwwwwww', '..wwwwww'], 4, 9]],
    nose: [['.yy.', 'yyyy', '.oo.'], 10, 13],
    mouth: 'none',
    cheeks: [4, 15],
  },
  uni: {
    name: 'Uni',
    line: 'Believes in magic. Checks anyway.',
    coat: { m: '#fffafd', s: '#e0cdf3' },
    ears: ['...........k', '..........ky', '..........ky', '.kk......kyo', '.kmkk....kyy', '.kmpmk..kyoy', '.kmppmk.kyyy'],
    extras: [
      [['..ppll', '.pppllg', 'ppplllg', '.ppll.g', '..pl...'], 13, 7],
      [['pl', 'pl', 'll', 'lg', 'lg', '.g'], 20, 10],
    ],
  },
  ume: {
    name: 'Ume',
    line: 'Bounces back from anything.',
    coat: { m: '#ffc9e0', s: '#f59cc6', ...DARK },
    ears: [GAP, GAP, '.kk...kk....', 'khhk.khhk...', 'kkhhkkhhk...', '.kkhhkkhhk..', '...khhkkhhkk'],
    over: [[['kkkk.', 'khhhk', 'kkkk.'], 0, 9]],
    nose: [[], 0, 0],
    mouth: 'wide',
    heart: 'h',
  },
  hexie: {
    name: 'Hexie',
    line: 'Has to know how the trick works.',
    coat: { m: '#f4e8ff', s: '#d6bdf0' },
    ears: ['.........kk.', '.........kgk', '.........kgg', '........kggg', '.......kgggg', '......khhhhh', '.kkkkkgggggg'],
    under: [[['kggggggggggg', 'kkkkkkkkkkkk', '.kpppppppppp', '.kppppp.pp.p', '.kppp.......', '.kpp........', '.kpp........', '.kpp........', '.kp.........'], 0, 7]],
    extras: [[['.yy.', 'yyyy', '.yy.'], 10, 4]],
  },
} satisfies Record<string, PlayerArt>

export type Player = keyof typeof PLAYERS
export const players = Object.keys(PLAYERS) as Player[]
export const isPlayer = (id: string): id is Player => Object.hasOwn(PLAYERS, id)
