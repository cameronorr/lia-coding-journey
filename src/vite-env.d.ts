/// <reference types="vite/client" />
declare module "*.py?raw" { const text: string; export default text }

/** The commit this was built from. See vite.config.ts. */
declare const __VERSION__: string
