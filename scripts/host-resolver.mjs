/**
 * Module resolve hook for running functional tests without deepseek-harness
 * link dependencies: tries local node_modules first, then falls back to:
 *   1. `DSH_HOST_NODE_MODULES` (explicit override),
 *   2. cached runtime extracted from `app.asar` via `sync-host-runtime.mjs`,
 *   3. legacy `/opt/DeepSeek Harness/resources/app/dsh/node_modules`.
 * Validates that the fallback host satisfies `package.json`'s `engines.dsh`
 * unless `DSH_HOST_ALLOW_MISMATCH=1`.
 */
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { resolveHostNodeModules, satisfiesDshRange } from './sync-host-runtime.mjs'

const HOST = resolveHostNodeModules()
const repoRoot = fileURLToPath(new URL('..', import.meta.url))
const enginesDsh = JSON.parse(readFileSync(join(repoRoot, 'package.json'), 'utf8')).engines?.dsh ?? ''

let hostValidated = false
function assertHostCompatible() {
  if (hostValidated) return
  hostValidated = true
  if (typeof enginesDsh !== 'string' || enginesDsh.trim() === '') return
  let actualVersion
  try {
    actualVersion = JSON.parse(readFileSync(join(HOST, '@deepseek-ai', 'dsh-agent', 'package.json'), 'utf8')).version
  } catch {
    return
  }
  if (typeof actualVersion !== 'string' || satisfiesDshRange(actualVersion, enginesDsh)) return
  const message =
    `[dsh-teams-x] host runtime mismatch: resolved "${HOST}" has @deepseek-ai/dsh-agent@${actualVersion}, ` +
    `which does not satisfy engines.dsh "${enginesDsh}". ` +
    `Set DSH_HOST_NODE_MODULES to a compatible runtime or DSH_HOST_ALLOW_MISMATCH=1 to override.`
  if (process.env.DSH_HOST_ALLOW_MISMATCH === '1') {
    process.stderr.write(`${message}\n`)
    return
  }
  throw new Error(message)
}

export async function resolve(specifier, context, nextResolve) {
  try {
    return await nextResolve(specifier, context)
  } catch (err) {
    if (!specifier.startsWith('@deepseek-ai/')) throw err
  }

  assertHostCompatible()

  const parts = specifier.split('/')
  const pkg = parts[1]
  const sub = parts.slice(2).join('/')
  const base = `${HOST}/@deepseek-ai/${pkg}`

  if (pkg === 'schemastery' && sub === '') {
    return { url: pathToFileURL(`${HOST}/@deepseek-ai/schemastery/lib/index.mjs`).href, shortCircuit: true }
  }

  let manifest
  try {
    manifest = JSON.parse(readFileSync(`${base}/package.json`, 'utf8'))
  } catch {
    return nextResolve(specifier, context)
  }

  let target
  if (sub === '') {
    const root = manifest.exports?.['.']
    target = typeof root === 'string' ? root : (root?.default ?? root?.import ?? manifest.main)
  } else {
    const entry = manifest.exports?.[`./${sub}`]
    target = typeof entry === 'string' ? entry : (entry?.default ?? entry?.import)
  }
  if (!target) return nextResolve(specifier, context)
  return { url: pathToFileURL(`${base}/${String(target).replace(/^\.\//, '')}`).href, shortCircuit: true }
}
