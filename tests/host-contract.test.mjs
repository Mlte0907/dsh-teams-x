/**
 * Host runtime contract tests against the resolved DSH runtime (no mock-only illusion).
 * Run via: npm run test:v2
 */
import test from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { satisfiesDshRange } from '../scripts/sync-host-runtime.mjs'

const repoRoot = dirname(dirname(fileURLToPath(import.meta.url)))
const manifest = JSON.parse(readFileSync(join(repoRoot, 'package.json'), 'utf8'))

function resolvedPkgManifest(pkgName) {
  const entryPath = fileURLToPath(import.meta.resolve(pkgName))
  let dir = dirname(entryPath)
  while (dir !== dirname(dir)) {
    const candidate = join(dir, 'package.json')
    if (existsSync(candidate)) {
      const parsed = JSON.parse(readFileSync(candidate, 'utf8'))
      if (parsed.name === pkgName) return parsed
    }
    dir = dirname(dir)
  }
  throw new Error(`Could not locate package.json for ${pkgName} from ${entryPath}`)
}

test('resolved host packages satisfy package.json engines.dsh and peerDependencies', () => {
  const enginesDsh = manifest.engines?.dsh ?? ''
  assert.ok(enginesDsh.length > 0, 'engines.dsh must be declared')

  for (const pkg of [
    '@deepseek-ai/dsh-agent',
    '@deepseek-ai/dsh-subagent',
    '@deepseek-ai/dsh-tools',
    '@deepseek-ai/dsh-llm',
    '@deepseek-ai/dsh-session',
    '@deepseek-ai/dsh-system-prompt',
  ]) {
    const pkgJson = resolvedPkgManifest(pkg)
    assert.ok(
      satisfiesDshRange(pkgJson.version, enginesDsh),
      `${pkg}@${pkgJson.version} must satisfy engines.dsh (${enginesDsh})`,
    )
    const peerRange = manifest.peerDependencies?.[pkg]
    if (peerRange) {
      assert.ok(
        satisfiesDshRange(pkgJson.version, peerRange),
        `${pkg}@${pkgJson.version} must satisfy peerDependency (${peerRange})`,
      )
    }
  }

  const cordis = resolvedPkgManifest('@deepseek-ai/cordis')
  assert.ok(satisfiesDshRange(cordis.version, manifest.peerDependencies['@deepseek-ai/cordis']))
  const schemastery = resolvedPkgManifest('@deepseek-ai/schemastery')
  assert.ok(satisfiesDshRange(schemastery.version, manifest.peerDependencies['@deepseek-ai/schemastery']))
})

test('host subagent-spawn-in-process exposes continuable=true contract (0.3.0-rc.2)', async () => {
  const spawnMod = await import('@deepseek-ai/dsh-subagent-spawn-in-process')
  assert.equal(typeof spawnMod.apply, 'function')
  let registeredProvider
  spawnMod.apply(
    {
      subagents: {
        registerProvider(provider) {
          registeredProvider = provider
        },
      },
    },
    { providerName: 'spawn' },
  )
  assert.ok(registeredProvider, 'registerProvider must be called')
  assert.equal(registeredProvider.continuable, true, '0.3.0-rc.2 provider must set continuable=true')
  assert.equal(registeredProvider.prepareContinuable, undefined, 'retired 0.2.x prepareContinuable() must not be used')
})

test('core host runtime exports required by lib/ are present with expected types', async () => {
  const [agentMod, subagentMod, llmMod, promptMod, toolsMod, sessionMod] = await Promise.all([
    import('@deepseek-ai/dsh-agent'),
    import('@deepseek-ai/dsh-subagent'),
    import('@deepseek-ai/dsh-llm'),
    import('@deepseek-ai/dsh-system-prompt'),
    import('@deepseek-ai/dsh-tools'),
    import('@deepseek-ai/dsh-session'),
  ])

  assert.equal(typeof agentMod.installModelSelection, 'function')
  assert.equal(typeof subagentMod.foldSubagentDescriptor, 'function')
  assert.equal(typeof subagentMod.SubagentError, 'function')
  assert.equal(typeof llmMod.createUserMessage, 'function')
  assert.equal(typeof llmMod.LlmError, 'function')
  assert.equal(typeof llmMod.ReasoningEffortId, 'function')
  assert.ok(typeof promptMod.PERSONA_PREFIX_SECTION === 'string' && promptMod.PERSONA_PREFIX_SECTION.length > 0)
  assert.equal(typeof toolsMod.defineTool, 'function')
  assert.ok(sessionMod.KNOWN_SESSION_EVENT_TYPES !== undefined)
})

test('host-resolver rejects mismatched legacy host by default and allows explicit override', () => {
  const legacyDir = '/opt/DeepSeek Harness/resources/app/dsh/node_modules'
  const legacyAgentPkg = join(legacyDir, '@deepseek-ai', 'dsh-agent', 'package.json')
  if (!existsSync(legacyAgentPkg)) return
  const legacyVersion = JSON.parse(readFileSync(legacyAgentPkg, 'utf8')).version
  if (satisfiesDshRange(legacyVersion, manifest.engines?.dsh ?? '')) return

  const rejected = spawnSync(
    process.execPath,
    ['--import', './scripts/register-host-resolver.mjs', '-e', "await import('@deepseek-ai/dsh-agent')"],
    {
      cwd: repoRoot,
      env: { ...process.env, DSH_HOST_NODE_MODULES: legacyDir, DSH_HOST_ALLOW_MISMATCH: '' },
      encoding: 'utf8',
    },
  )
  assert.notEqual(rejected.status, 0, 'mismatched host must fail fast by default')
  assert.match(rejected.stderr, /host runtime mismatch/)

  const allowed = spawnSync(
    process.execPath,
    ['--import', './scripts/register-host-resolver.mjs', '-e', "await import('@deepseek-ai/dsh-agent')"],
    {
      cwd: repoRoot,
      env: { ...process.env, DSH_HOST_NODE_MODULES: legacyDir, DSH_HOST_ALLOW_MISMATCH: '1' },
      encoding: 'utf8',
    },
  )
  assert.equal(allowed.status, 0, `expected override to succeed, stderr: ${allowed.stderr}`)
  assert.match(allowed.stderr, /host runtime mismatch/)
})
