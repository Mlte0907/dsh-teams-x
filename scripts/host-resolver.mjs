/**
 * Module resolve hook for running functional tests without deepseek-harness
 * link dependencies: tries local node_modules first, and falls back to the
 * unpacked DSH host runtime (`DSH_HOST_NODE_MODULES` or `/opt/DeepSeek Harness/...`).
 */
import { readFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'

const HOST = process.env.DSH_HOST_NODE_MODULES || '/opt/DeepSeek Harness/resources/app/dsh/node_modules'

export async function resolve(specifier, context, nextResolve) {
  try {
    return await nextResolve(specifier, context)
  } catch (err) {
    if (!specifier.startsWith('@deepseek-ai/')) throw err
  }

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
