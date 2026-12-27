// Draws every sprite on one page, for checking the art: node scripts/sheet.mjs out.html
import { writeFileSync } from 'node:fs'
import { createServer } from 'vite'
const server = await createServer({ server: { middlewareMode: true }, logLevel: 'error' })
const { spriteOf, fans, BALL } = await server.ssrLoadModule('/src/components/sprites.ts')
const draw = (s, k = 8) =>
  `<svg viewBox="0 0 ${s.width} ${s.height}" width="${s.width * k}" shape-rendering="crispEdges">${s.layers.map(([c, d]) => `<path fill="${c}" d="${d}"/>`).join('')}</svg>`
const team = ['pip', 'mochi', 'juno', 'bao', 'kiwi', 'rival']
const rows = ['calm', 'focus', 'happy'].map((m) => team.map((w) => draw(spriteOf(w, m), 7)).join(''))
writeFileSync(process.argv[2], `<body style="background:#ff8cc6;margin:20px;width:1200px">${rows.map((r) => `<p>${r}</p>`).join('')}<p>${fans.map((f) => draw(spriteOf(f), 7)).join(' ')}${draw(BALL)}</p>`)
await server.close()
