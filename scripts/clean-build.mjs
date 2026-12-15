#!/usr/bin/env node
/**
 * Guarded clean helper. Refuses to delete `lib/` unless build tools exist
 * AND `--force` is passed (the primary `npm run build` uses atomic staging in
 * `scripts/build.mjs` and never needs destructive pre-cleaning).
 */
import { existsSync } from 'node:fs'
import { rm } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { join } from 'node:path'

const root = fileURLToPath(new URL('..', import.meta.url))
if (!process.argv.includes('--force')) {
  console.error('[dsh-teams-x] clean-build refused without --force (use `npm run build` for safe atomic builds)')
  process.exit(1)
}
if (!existsSync(join(root, 'node_modules', 'typescript', 'bin', 'tsc')) || !existsSync(join(root, 'node_modules', 'esbuild'))) {
  console.error('[dsh-teams-x] clean-build refused: build dependencies missing in node_modules/')
  process.exit(1)
}
await rm(join(root, 'lib'), { recursive: true, force: true })
console.log('[dsh-teams-x] cleaned lib/')
