import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdir, mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('..', import.meta.url))
const membersMod = await import(join(root, 'lib', 'members.js'))
const stateMod = await import(join(root, 'lib', 'state.js'))

async function setupChildRuntime(fallback) {
  const cwd = await mkdtemp(join(tmpdir(), 'teamsx-req-finish-'))
  const stateDir = '.teams-x'
  const stateRoot = join(cwd, stateDir)
  const team = {
    id: 'team-rf',
    name: 'team-rf',
    description: 'request-finish fallback test',
    captainSessionId: 'captain-rf',
    createdAt: Date.now(),
    phase: 'running',
    taskSeq: 0,
    tasks: [],
    members: [
      {
        id: 'child-rf',
        name: 'worker',
        role: 'engineer',
        provider: 'primary',
        model: 'model-a',
        fallback,
        joinedAt: Date.now(),
        status: 'idle',
      },
    ],
  }
  await mkdir(join(stateRoot, team.id), { recursive: true })
  await stateMod.writeTeam(stateRoot, team)

  const ctxListeners = new Map()
  const childListeners = new Map()
  const selected = []

  const ctx = {
    logger: { debug: () => {}, info: () => {}, warn: () => {}, error: () => {} },
    on: (event, fn) => {
      const list = ctxListeners.get(event) ?? []
      list.push(fn)
      ctxListeners.set(event, list)
      return () => {
        const idx = list.indexOf(fn)
        if (idx >= 0) list.splice(idx, 1)
      }
    },
  }

  let current = { provider: 'primary', model: 'model-a' }
  const childCtx = {
    tools: { restrict: () => {} },
    systemPrompt: { section: () => {}, getSectionOrder: () => 10 },
    logger: { debug: () => {}, info: () => {}, warn: () => {}, error: () => {} },
    on: (event, fn) => {
      const list = childListeners.get(event) ?? []
      list.push(fn)
      childListeners.set(event, list)
      return () => {
        const idx = list.indexOf(fn)
        if (idx >= 0) list.splice(idx, 1)
      }
    },
    get: (name) => (name === 'tools' ? childCtx.tools : name === 'systemPrompt' ? childCtx.systemPrompt : undefined),
  }
  const childAgent = {
    id: 'child-rf',
    status: 'idle',
    ctx: childCtx,
    session: {
      id: 'child-rf',
      header: { id: 'child-rf', cwd, parentSession: 'captain-rf' },
      ownEvents: () => [
        {
          type: 'subagent/descriptor',
          data: {
            version: 3,
            mode: 'continuable',
            provider: 'spawn',
            label: 'teamsx:team-rf:worker',
          },
        },
      ],
    },
    model: {
      select: (sel) => {
        selected.push(sel)
        current = { provider: sel.provider, model: sel.model }
      },
      current: () => current,
    },
    whenIdle: async () => {},
  }

  const runtime = membersMod.installMemberSelectionRuntime(ctx, stateDir)
  await runtime.withPending(
    'captain-rf',
    'teamsx:team-rf:worker',
    { provider: 'primary', model: 'model-a', fallback },
    async () => {
      for (const fn of ctxListeners.get('agent/created') ?? []) {
        fn({ agent: childAgent })
      }
    },
  )

  return {
    cwd,
    stateRoot,
    teamId: team.id,
    childAgent,
    childListeners,
    selected,
    cleanup: async () => {
      runtime.dispose()
      await rm(cwd, { recursive: true, force: true })
    },
  }
}

test('agent/request-finish with error reason switches member to fallback and returns retry', async () => {
  const h = await setupChildRuntime({ provider: 'backup', model: 'model-b' })
  try {
    const handlers = h.childListeners.get('agent/request-finish') ?? []
    assert.equal(handlers.length, 1, 'expected agent/request-finish listener to be registered')

    let nextCalled = false
    const result = await handlers[0](
      {
        agent: h.childAgent,
        turn: 1,
        step: 1,
        signal: new AbortController().signal,
        reason: { kind: 'error', failure: { code: 'RATE_LIMIT', message: 'rate limited' } },
      },
      () => {
        nextCalled = true
        return { kind: 'next' }
      },
    )

    assert.deepEqual(result, { kind: 'retry' })
    assert.equal(nextCalled, false)
    assert.deepEqual(h.childAgent.model.current(), { provider: 'backup', model: 'model-b' })
    assert.ok(h.selected.some((s) => s.provider === 'backup' && s.model === 'model-b'))
  } finally {
    await h.cleanup()
  }
})

test('agent/request-finish with non-error reason passes through to next without switching', async () => {
  const h = await setupChildRuntime({ provider: 'backup', model: 'model-b' })
  try {
    const handlers = h.childListeners.get('agent/request-finish') ?? []
    assert.equal(handlers.length, 1, 'expected agent/request-finish listener to be registered')

    let nextCalled = false
    const result = await handlers[0](
      {
        agent: h.childAgent,
        turn: 1,
        step: 1,
        signal: new AbortController().signal,
        reason: { kind: 'stop' },
      },
      () => {
        nextCalled = true
        return { kind: 'next' }
      },
    )

    assert.deepEqual(result, { kind: 'next' })
    assert.equal(nextCalled, true)
    assert.deepEqual(h.childAgent.model.current(), { provider: 'primary', model: 'model-a' })
  } finally {
    await h.cleanup()
  }
})
