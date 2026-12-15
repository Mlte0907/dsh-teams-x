import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

process.env.DSH_TEAMSX_MEMORY_BRIDGE = '0'

const root = fileURLToPath(new URL('..', import.meta.url))
const apiMod = await import(join(root, 'lib', 'client', 'api.js'))
const formatMod = await import(join(root, 'lib', 'client', 'format.js'))
const compareMod = await import(join(root, 'lib', 'client', 'snapshot-compare.js'))
const snapshotMod = await import(join(root, 'lib', 'snapshot.js'))
const stateMod = await import(join(root, 'lib', 'state.js'))

test('M4-1: subscribeLiveTeams coalesces multiple subscribers onto one fetch and cleans up timers', async () => {
  const origWindow = globalThis.window
  const origFetch = globalThis.fetch
  let timerSeq = 0
  const activeTimers = new Map()
  let fetchCalls = 0
  const sampleTeam = {
    workspace: 'ws',
    teamId: 't-live',
    name: 't-live',
    captainSessionId: 'cap-1',
    phase: 'running',
    members: [],
    tasks: [],
    messageCount: 0,
    captainInbox: [],
    operations: [],
  }

  globalThis.window = {
    setInterval: (fn, ms) => {
      const id = ++timerSeq
      activeTimers.set(id, { fn, ms })
      return id
    },
    clearInterval: (id) => {
      activeTimers.delete(id)
    },
  }
  globalThis.fetch = async () => {
    fetchCalls += 1
    return {
      ok: true,
      json: async () => ({ teams: [sampleTeam] }),
    }
  }

  apiMod.__resetLiveTeamsStoreForTest()
  try {
    const receivedA = []
    const receivedB = []
    const unsubA = apiMod.subscribeLiveTeams((st) => receivedA.push(st), { fast: false })
    const unsubB = apiMod.subscribeLiveTeams((st) => receivedB.push(st), { fast: true })

    // Let the single deduplicated initial fetch settle.
    await new Promise((r) => setTimeout(r, 20))

    assert.equal(fetchCalls, 1, 'multiple concurrent subscribers must share 1 initial fetch')
    assert.ok(receivedA.length >= 1 && receivedB.length >= 1)
    assert.equal(receivedA.at(-1).teams.length, 1)
    assert.equal(receivedB.at(-1).teams[0].teamId, 't-live')
    assert.equal(activeTimers.size, 1, 'only one polling interval timer should exist')

    await apiMod.refreshLiveTeams()
    assert.equal(fetchCalls, 2)

    unsubA()
    assert.equal(activeTimers.size, 1, 'timer stays active while one subscriber remains')
    unsubB()
    assert.equal(activeTimers.size, 0, 'timer must be cleared once last subscriber unsubscribes')
  } finally {
    apiMod.__resetLiveTeamsStoreForTest()
    globalThis.window = origWindow
    globalThis.fetch = origFetch
  }
})

test('M4-2: countTasks lives in client/format and dead progress-ring module is gone', () => {
  assert.equal(existsSync(join(root, 'lib', 'client', 'progress-ring.js')), false)
  const counts = formatMod.countTasks([
    { status: 'completed' },
    { status: 'in_progress' },
    { status: 'claimed' },
    { status: 'failed' },
    { status: 'pending' },
    { status: 'cancelled' },
  ])
  assert.deepEqual(counts, {
    completed: 1,
    running: 2,
    failed: 1,
    open: 1,
    cancelled: 1,
    denom: 5,
  })
})

test('M4-3: assembleTeamSnapshot projects fork context + memoryHintsCount and sameTeamsSnapshots detects drift', async () => {
  const ws = await mkdtemp(join(tmpdir(), 'teamsx-m4-snap-'))
  const stateRoot = join(ws, '.teams-x')
  try {
    const now = Date.now()
    const team = {
      id: 'snap-team',
      name: 'snap-team',
      captainSessionId: 'cap-snap',
      createdAt: now,
      phase: 'running',
      memoryHints: [
        { id: 'm1', hall: 'pitfalls', title: 'Watch out', summary: 'Check locks' },
        { id: 'm2', hall: 'decisions', title: 'Use atomic swaps', summary: 'Stage first' },
      ],
      members: [
        { id: 'child-1', name: 'forked', role: 'researcher', context: 'fork', joinedAt: now, status: 'idle' },
      ],
      tasks: [
        { id: 't1', subject: 'Inspect', status: 'pending', assignee: 'forked', dependencies: [], createdAt: now, updatedAt: now },
      ],
      taskSeq: 1,
    }
    await stateMod.createTeamDir(stateRoot, team)
    const mockCtx = {
      agents: { get: () => undefined, list: () => [] },
      sessions: { get: () => undefined },
      sessionProjections: { stateOf: () => undefined },
      logger: { warn: () => {}, info: () => {}, debug: () => {}, error: () => {} },
    }
    const snap = await snapshotMod.assembleTeamSnapshot(mockCtx, stateRoot, 'ws', team)
    assert.equal(snap.members[0]?.context, 'fork')
    assert.equal(snap.memoryHintsCount, 2)

    const changedContext = structuredClone(snap)
    changedContext.members[0].context = 'fresh'
    assert.equal(compareMod.sameTeamsSnapshots([snap], [changedContext]), false)

    const changedHints = structuredClone(snap)
    changedHints.memoryHintsCount = 3
    assert.equal(compareMod.sameTeamsSnapshots([snap], [changedHints]), false)
  } finally {
    await rm(ws, { recursive: true, force: true })
  }
})
