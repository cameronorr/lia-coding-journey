// Writes the browser-tab icon from the Pip sprite: node scripts/icon.mjs
import { writeFileSync } from 'node:fs'
import { createServer } from 'vite'
const server = await createServer({ server: { middlewareMode: true }, logLevel: 'error' })
const { spriteOf } = await server.ssrLoadModule('/src/components/sprites.ts')
const { layers } = spriteOf('pip', 'focus')
writeFileSync(
  'public/icon.svg',
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-1 -3 26 26" shape-rendering="crispEdges"><path fill="#ff8cc6" d="M-1-3h26v26h-26z"/>${layers.map(([c, d]) => `<path fill="${c}" d="${d}"/>`).join('')}</svg>\n`,
)
await server.close()
