import test from 'node:test'
import assert from 'node:assert/strict'
import http from 'node:http'
import { mkdtemp, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

// Explicitly enable the bridge inside M3 tests (pointing at ephemeral mock HTTP servers).
delete process.env.DSH_TEAMSX_MEMORY_BRIDGE

const root = fileURLToPath(new URL('..', import.meta.url))
const toolsMod = await import(join(root, 'lib', 'tools', 'index.js'))
const stateMod = await import(join(root, 'lib', 'state.js'))
const membersMod = await import(join(root, 'lib', 'members.js'))
const bridgeMod = await import(join(root, 'lib', 'memory-bridge.js'))

const SIGNAL = () => new AbortController().signal

async function startMockMemoryServer(handler) {
  const requests = []
  const server = http.createServer(async (req, res) => {
    const chunks = []
    for await (const c of req) chunks.push(c)
    const raw = Buffer.concat(chunks).toString('utf8')
    let body = undefined
    if (raw.trim() !== '') {
      try {
        body = JSON.parse(raw)
      } catch {
        body = raw
      }
    }
    requests.push({ method: req.method, url: req.url, body })
    const reply = await handler({ method: req.method, url: req.url, body })
    res.writeHead(reply.status ?? 200, { 'Content-Type': 'application/json' })
    res.end(JSON.stringify(reply.body ?? {}))
  })
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
  const addr = server.address()
  return {
    baseUrl: `http://127.0.0.1:${addr.port}`,
    requests,
    close: () => new Promise((resolve) => server.close(resolve)),
  }
}

function makeHarness(cwd, opts = {}) {
  const registeredTools = []
  const agents = new Map()
  const listeners = new Map()
  const restrictedByAgent = new Map()
  let childSeq = 0

  function makeAgent(id, agentCwd, extra = {}) {
    const agentRestricted = []
    restrictedByAgent.set(id, agentRestricted)
    const agentCtx = {
      tools: {
        restrict: (rule) => {
          agentRestricted.push(rule)
        },
      },
      systemPrompt: { section: () => () => {}, getSectionOrder: () => 10 },
      logger: { debug: () => {}, info: () => {}, warn: () => {}, error: () => {} },
      on: () => () => {},
      get: (name) => (name === 'tools' ? agentCtx.tools : name === 'systemPrompt' ? agentCtx.systemPrompt : undefined),
    }
    return {
      id,
      status: 'idle',
      ctx: agentCtx,
      session: {
        id,
        header: { id, cwd: agentCwd, ...(extra.parentSession ? { parentSession: extra.parentSession } : {}) },
        append: () => {},
        ownEvents: () => extra.ownEvents ?? [],
        requestHeader: () => ({ config: { provider: 'prov-a', model: 'model-a' } }),
      },
      options: { provider: 'prov-a', model: 'model-a' },
      model: { select: () => {}, current: () => ({ provider: 'prov-a', model: 'model-a' }) },
      cancel: () => {},
      followup: () => {},
      inject: () => {},
      steer: () => true,
      whenIdle: async () => {},
      ...extra,
    }
  }

  const ctx = {
    tools: {
      register: (def) => {
        registeredTools.push(def)
        return () => {}
      },
    },
    systemPrompt: {
      section: () => () => {},
      getSectionOrder: () => 10,
    },
    logger: { debug: () => {}, info: () => {}, warn: () => {}, error: () => {} },
    agents,
    sessions: { get: () => undefined },
    sessionProjections: { stateOf: () => undefined },
    llm: {
      listModels: async () => [],
      resolveCallConfig: async (req) => ({ provider: req.provider, model: req.model }),
    },
    subagents: {
      getProvider: (name) => (name === 'mock-spawn' ? { name, continuable: true } : undefined),
      startActivation: async (spec) => {
        const childId = `child-${++childSeq}`
        const parentId = opts.captainId ?? 'cap'
        const ownEvents = [{
          seq: 1,
          type: 'subagent/descriptor',
          data: { version: 3, mode: 'continuable', provider: spec.provider, label: spec.label },
        }]
        const childAgent = makeAgent(childId, cwd, { parentSession: parentId, ownEvents })
        agents.set(childId, childAgent)
        for (const fn of listeners.get('agent/created') ?? []) {
          fn({ agent: childAgent, source: 'startup' })
        }
        return { childId, result: Promise.resolve({}), dispose: async () => {} }
      },
      interrupt: () => {},
      sendMessage: async () => ({}),
    },
    on: (name, fn) => {
      const list = listeners.get(name) ?? []
      list.push(fn)
      listeners.set(name, list)
      return () => {}
    },
    effect: (fn) => fn(),
    get: () => undefined,
  }

  return { ctx, registeredTools, agents, restrictedByAgent, makeAgent }
}

const toolByName = (list, name) => list.find((t) => t.name === name)

test('M3-1: pre-plan auto-recall persists memoryHints, appends memory-recalled op, and injects into memberPersona', async () => {
  const ws = await mkdtemp(join(tmpdir(), 'teamsx-m3-recall-'))
  const stateRoot = join(ws, '.teams-x')
  const mock = await startMockMemoryServer(async (req) => {
    if (req.method === 'GET' && req.url === '/health') return { body: { ok: true, pid: 123 } }
    if (req.method === 'POST' && req.url === '/api/recall') {
      return {
        body: {
          ok: true,
          hits: [
            {
              score: 5.2,
              memory: {
                id: 'mem-pitfall-1',
                hall: 'pitfalls',
                title: 'exFAT prohibits symlinks',
                summary: 'Use npm install --no-bin-links on exFAT partitions.',
                prevention: 'Never run pnpm on /run/media/xiaoxin/Data',
              },
            },
            {
              score: 3.1,
              memory: {
                id: 'mem-dec-1',
                hall: 'decisions',
                title: 'Use atomic staging dir during build',
                summary: 'Build into .lib-staging before swapping lib/.',
              },
            },
            {
              score: 0.4,
              memory: {
                id: 'mem-low-noise',
                hall: 'episodes',
                title: 'Irrelevant chit-chat',
                summary: 'Should be filtered out by score threshold.',
              },
            },
          ],
        },
      }
    }
    return { status: 404, body: { ok: false } }
  })

  try {
    const h = makeHarness(ws, { captainId: 'cap-r' })
    toolsMod.registerTeamsXTools(h.ctx, {
      stateDir: '.teams-x',
      memberProvider: 'mock-spawn',
      maxMembers: 6,
      memoryBridge: { enabled: true, baseUrl: mock.baseUrl, timeoutMs: 10_000, probeTimeoutMs: 5_000 },
    })
    const cap = h.makeAgent('cap-r', ws)
    h.agents.set('cap-r', cap)
    const capExec = { agent: cap, signal: SIGNAL() }
    const teamTool = toolByName(h.registeredTools, 'teamsx_team')

    const created = await teamTool.execute({
      action: 'create',
      name: 'recall-team',
      description: 'Refactor build script on exFAT',
      approval: 'required',
    }, capExec)

    assert.equal(created.recalled_memories?.length, 2)
    assert.deepEqual(created.recalled_memories.map((m) => m.id), ['mem-pitfall-1', 'mem-dec-1'])
    const rendered = teamTool.output.render({ action: 'create' }, created)
    assert.match(rendered[0].text, /Recalled MemoryX project context \(2\)/)
    assert.match(rendered[0].text, /exFAT prohibits symlinks/)

    const team = await stateMod.readTeam(stateRoot, 'recall-team')
    assert.equal(team.memoryHints?.length, 2)

    const ops = await stateMod.readTeamOperations(stateRoot, 'recall-team')
    const recallOp = ops.find((o) => o.action === 'memory-recalled')
    assert.ok(recallOp, 'expected memory-recalled in operations.jsonl')
    assert.equal(recallOp.via, 'bridge')

    const persona = membersMod.memberPersona(
      team,
      { id: 'c1', name: 'eng', role: 'engineer', joinedAt: Date.now(), status: 'idle' },
      '.teams-x',
    )
    assert.match(persona, /Relevant project memory hints from MemoryX/)
    assert.match(persona, /exFAT prohibits symlinks/)
    assert.match(persona, /Never run pnpm/)
  } finally {
    await mock.close()
    await rm(ws, { recursive: true, force: true })
  }
})

test('M3-2: worker subagents have memory_write denied by default and configurable via denyMemberWrite=false', async () => {
  assert.deepEqual([...membersMod.memberDeniedTools(true)], ['teamsx_team', 'teamsx_plan', 'memory_write'])
  assert.deepEqual([...membersMod.memberDeniedTools(false)], ['teamsx_team', 'teamsx_plan'])

  const ws = await mkdtemp(join(tmpdir(), 'teamsx-m3-gov-'))
  try {
    const h = makeHarness(ws, { captainId: 'cap-g' })
    toolsMod.registerTeamsXTools(h.ctx, {
      stateDir: '.teams-x',
      memberProvider: 'mock-spawn',
      maxMembers: 6,
      memoryBridge: { enabled: false },
    })
    const cap = h.makeAgent('cap-g', ws)
    h.agents.set('cap-g', cap)
    const capExec = { agent: cap, signal: SIGNAL() }
    const teamTool = toolByName(h.registeredTools, 'teamsx_team')
    const planTool = toolByName(h.registeredTools, 'teamsx_plan')

    await teamTool.execute({ action: 'create', name: 'gov-team', description: 'check tool filter', approval: 'required' }, capExec)
    await planTool.execute({ action: 'add_member', name: 'worker1', role: 'engineer' }, capExec)
    await planTool.execute({ action: 'create_task', subject: 'do task', assignee: 'worker1' }, capExec)
    await teamTool.execute({ action: 'approve', confirmation: 'User approved' }, capExec)

    const restrictions = h.restrictedByAgent.get('child-1')
    assert.ok(restrictions && restrictions.length > 0, 'expected child agent tools.restrict to be called')
    assert.deepEqual(restrictions[0].deny, ['teamsx_team', 'teamsx_plan', 'memory_write'])
  } finally {
    await rm(ws, { recursive: true, force: true })
  }
})

test('M3-3: deleting an executed team promotes decisions summary and pitfall from findings/repair chain', async () => {
  const ws = await mkdtemp(join(tmpdir(), 'teamsx-m3-promote-'))
  const stateRoot = join(ws, '.teams-x')
  const savedPayloads = []
  let seq = 0
  const mock = await startMockMemoryServer(async (req) => {
    if (req.method === 'GET' && req.url === '/health') return { body: { ok: true } }
    if (req.method === 'POST' && req.url === '/api/recall') return { body: { ok: true, hits: [] } }
    if (req.method === 'POST' && req.url === '/api/save') {
      seq += 1
      savedPayloads.push(req.body)
      return {
        body: {
          ok: true,
          card: {
            id: `card-${seq}`,
            hall: req.body.hall,
            title: req.body.title,
          },
        },
      }
    }
    return { status: 404 }
  })

  try {
    const h = makeHarness(ws, { captainId: 'cap-p' })
    toolsMod.registerTeamsXTools(h.ctx, {
      stateDir: '.teams-x',
      memberProvider: 'mock-spawn',
      maxMembers: 6,
      memoryBridge: { enabled: true, baseUrl: mock.baseUrl, timeoutMs: 10_000, probeTimeoutMs: 5_000 },
    })
    const cap = h.makeAgent('cap-p', ws)
    h.agents.set('cap-p', cap)
    const capExec = { agent: cap, signal: SIGNAL() }
    const teamTool = toolByName(h.registeredTools, 'teamsx_team')
    const planTool = toolByName(h.registeredTools, 'teamsx_plan')
    const taskTool = toolByName(h.registeredTools, 'teamsx_task')

    await teamTool.execute({
      action: 'create',
      name: 'promote-team',
      description: 'Harden lock handling in state store',
      approval: 'required',
    }, capExec)
    await planTool.execute({ action: 'add_member', name: 'eng', role: 'engineer' }, capExec)
    await planTool.execute({ action: 'add_member', name: 'rev', role: 'reviewer' }, capExec)
    await planTool.execute({
      action: 'create_task',
      subject: 'Implement lock guard',
      assignee: 'eng',
      kind: 'implementation',
      objective: 'Add lock guard around writeTeam',
      inScope: ['src/state.ts'],
      acceptance: ['Locked mutations'],
      verify: ['npm run verify'],
    }, capExec)
    await planTool.execute({
      action: 'create_task',
      subject: 'Review lock guard',
      description: 'Review t1 lock safety',
      assignee: 'rev',
      dependencies: ['t1'],
      kind: 'review',
      objective: 'Verify lock safety',
      acceptance: ['No unlocked writes'],
    }, capExec)
    await teamTool.execute({ action: 'approve', confirmation: 'User clicked 批准并运行' }, capExec)

    // Execute t1 (eng)
    const eng = h.agents.get('child-1')
    const engExec = { agent: eng, signal: SIGNAL() }
    eng.status = 'running'
    const c1 = await taskTool.execute({ action: 'claim', task_id: 't1' }, engExec)
    await taskTool.execute({ action: 'update', task_id: 't1', attempt_id: c1.attempt_id, status: 'in_progress' }, engExec)
    await taskTool.execute({
      action: 'update',
      task_id: 't1',
      attempt_id: c1.attempt_id,
      status: 'completed',
      output: 'Added withTeamLock wrapper around writeTeam and verified behavior.',
      changedPaths: ['src/state.ts'],
      acceptanceResults: [{ criterion: 'Locked mutations', status: 'passed', evidence: 'verified' }],
      commandsRun: [{ command: 'npm run verify', status: 'passed', exitCode: 0 }],
    }, engExec)
    eng.status = 'idle'

    // Execute t2 (rev) -> fail with structured findings (auto-spawns repair t3)
    const rev = h.agents.get('child-2')
    const revExec = { agent: rev, signal: SIGNAL() }
    rev.status = 'running'
    const c2 = await taskTool.execute({ action: 'claim', task_id: 't2' }, revExec)
    await taskTool.execute({ action: 'update', task_id: 't2', attempt_id: c2.attempt_id, status: 'in_progress' }, revExec)
    await taskTool.execute({
      action: 'update',
      task_id: 't2',
      attempt_id: c2.attempt_id,
      status: 'failed',
      verdict: 'needs_revision',
      output: 'Found missing lock release on error path.',
      findings: [{
        id: 'f-lock-1',
        severity: 'high',
        problem: 'Lock entry leaked on rejected callback',
        requiredFix: 'Use try/finally to release team lock map entry',
        file: 'src/state.ts',
        line: 210,
      }],
    }, revExec)
    rev.status = 'idle'

    const deleted = await teamTool.execute({ action: 'delete' }, capExec)
    assert.equal(deleted.promoted_memories?.length, 2)

    const rendered = teamTool.output.render({ action: 'delete' }, deleted)
    assert.match(rendered[0].text, /Promoted 2 curated card\(s\) to MemoryX/)

    const decisionCard = savedPayloads.find((p) => p.hall === 'decisions')
    const pitfallCard = savedPayloads.find((p) => p.hall === 'pitfalls')
    assert.ok(decisionCard, 'expected decisions summary card')
    assert.match(decisionCard.title, /^TeamsX: promote-team/)
    assert.match(decisionCard.body, /Archive: \.teams-x\/archive\/promote-team/)

    assert.ok(pitfallCard, 'expected pitfalls card from findings')
    assert.match(pitfallCard.cause, /Lock entry leaked/)
    assert.match(pitfallCard.prevention, /try\/finally/)
    assert.equal(pitfallCard.outcome, 'unresolved')

    const archivedTeam = await stateMod.readTeam(join(stateRoot, 'archive'), 'promote-team')
    assert.ok(archivedTeam)
    const withCompletedRepair = {
      ...archivedTeam,
      tasks: archivedTeam.tasks.map((t) => (
        t.kind === 'repair' ? { ...t, status: 'completed' } : t
      )),
    }
    const repairedCards = bridgeMod.extractTeamMemoryCards(withCompletedRepair)
    const repairedPitfall = repairedCards.find((c) => c.hall === 'pitfalls')
    assert.equal(repairedPitfall?.outcome, 'repaired')

    const rawOps = await readFile(join(stateRoot, 'archive', 'promote-team', 'operations.jsonl'), 'utf8')
    const ops = rawOps.trim().split('\n').map((l) => JSON.parse(l))
    const promoIdx = ops.findIndex((o) => o.action === 'memory-promoted')
    const delIdx = ops.findIndex((o) => o.action === 'team-deleted')
    assert.ok(promoIdx >= 0 && delIdx > promoIdx, 'memory-promoted must precede team-deleted')
  } finally {
    await mock.close()
    await rm(ws, { recursive: true, force: true })
  }
})

test('M3-4: staged or trivial teams never promote noise to MemoryX', async () => {
  const ws = await mkdtemp(join(tmpdir(), 'teamsx-m3-skip-'))
  let saveCalls = 0
  const mock = await startMockMemoryServer(async (req) => {
    if (req.method === 'GET' && req.url === '/health') return { body: { ok: true } }
    if (req.method === 'POST' && req.url === '/api/recall') return { body: { ok: true, hits: [] } }
    if (req.method === 'POST' && req.url === '/api/save') {
      saveCalls += 1
      return { body: { ok: true } }
    }
    return { status: 404 }
  })

  try {
    const h = makeHarness(ws, { captainId: 'cap-skip' })
    toolsMod.registerTeamsXTools(h.ctx, {
      stateDir: '.teams-x',
      memberProvider: 'mock-spawn',
      maxMembers: 6,
      memoryBridge: { enabled: true, baseUrl: mock.baseUrl, timeoutMs: 10_000, probeTimeoutMs: 5_000 },
    })
    const cap = h.makeAgent('cap-skip', ws)
    h.agents.set('cap-skip', cap)
    const capExec = { agent: cap, signal: SIGNAL() }
    const teamTool = toolByName(h.registeredTools, 'teamsx_team')
    const planTool = toolByName(h.registeredTools, 'teamsx_plan')

    await teamTool.execute({ action: 'create', name: 'discarded-team', description: 'just staging', approval: 'required' }, capExec)
    await planTool.execute({ action: 'add_member', name: 'w1' }, capExec)
    await planTool.execute({ action: 'create_task', subject: 'never ran', assignee: 'w1' }, capExec)
    const delRes = await teamTool.execute({ action: 'delete' }, capExec)

    assert.equal(delRes.promoted_memories, undefined)
    assert.equal(saveCalls, 0)
  } finally {
    await mock.close()
    await rm(ws, { recursive: true, force: true })
  }
})

test('M3-5: TeamsX degrades cleanly without throwing when MemoryX is unreachable or errors', async () => {
  const ws = await mkdtemp(join(tmpdir(), 'teamsx-m3-down-'))
  const broken = await startMockMemoryServer(async (req) => {
    if (req.method === 'GET' && req.url === '/health') return { body: { ok: true } }
    return { status: 500, body: { ok: false, error: 'internal failure' } }
  })
  // Also get a closed port URL by closing a temporary server.
  const closedServer = http.createServer()
  await new Promise((resolve) => closedServer.listen(0, '127.0.0.1', resolve))
  const closedPort = closedServer.address().port
  await new Promise((resolve) => closedServer.close(resolve))
  const unreachableUrl = `http://127.0.0.1:${closedPort}`

  try {
    for (const url of [unreachableUrl, broken.baseUrl]) {
      const h = makeHarness(ws, { captainId: 'cap-down' })
      toolsMod.registerTeamsXTools(h.ctx, {
        stateDir: '.teams-x',
        memberProvider: 'mock-spawn',
        maxMembers: 6,
        memoryBridge: { enabled: true, baseUrl: url, timeoutMs: 250 },
      })
      const cap = h.makeAgent('cap-down', ws)
      h.agents.set('cap-down', cap)
      const capExec = { agent: cap, signal: SIGNAL() }
      const teamTool = toolByName(h.registeredTools, 'teamsx_team')
      const planTool = toolByName(h.registeredTools, 'teamsx_plan')
      const taskTool = toolByName(h.registeredTools, 'teamsx_task')

      const created = await teamTool.execute({ action: 'create', name: 'resilient-team', description: 'works offline', approval: 'required' }, capExec)
      assert.equal(created.recalled_memories, undefined)
      await planTool.execute({ action: 'add_member', name: 'w1' }, capExec)
      await planTool.execute({ action: 'create_task', subject: 'work offline', assignee: 'w1' }, capExec)
      await teamTool.execute({ action: 'approve', confirmation: 'ok' }, capExec)

      const w1 = h.agents.get('child-1')
      const w1Exec = { agent: w1, signal: SIGNAL() }
      w1.status = 'running'
      const c = await taskTool.execute({ action: 'claim', task_id: 't1' }, w1Exec)
      await taskTool.execute({ action: 'update', task_id: 't1', attempt_id: c.attempt_id, status: 'in_progress' }, w1Exec)
      await taskTool.execute({
        action: 'update',
        task_id: 't1',
        attempt_id: c.attempt_id,
        status: 'completed',
        output: 'Completed work cleanly even when MemoryX daemon returned error.',
      }, w1Exec)
      w1.status = 'idle'

      const deleted = await teamTool.execute({ action: 'delete' }, capExec)
      assert.equal(deleted.deleted, true)
      assert.equal(deleted.promoted_memories, undefined)
    }
  } finally {
    await broken.close()
    await rm(ws, { recursive: true, force: true })
  }
})

test('M3-6: review failure derives executable repair task with full contract, unblocked claim, completion, and MemoryX repaired outcome', async () => {
  const ws = await mkdtemp(join(tmpdir(), 'teamsx-m3-repair-e2e-'))
  const stateRoot = join(ws, '.teams-x')
  const savedPayloads = []
  let seq = 0
  const mock = await startMockMemoryServer(async (req) => {
    if (req.method === 'GET' && req.url === '/health') return { body: { ok: true } }
    if (req.method === 'POST' && req.url === '/api/recall') return { body: { ok: true, hits: [] } }
    if (req.method === 'POST' && req.url === '/api/save') {
      seq += 1
      savedPayloads.push(req.body)
      return {
        body: {
          ok: true,
          card: { id: `card-${seq}`, hall: req.body.hall, title: req.body.title },
        },
      }
    }
    return { status: 404 }
  })

  try {
    const h = makeHarness(ws, { captainId: 'cap-repair' })
    toolsMod.registerTeamsXTools(h.ctx, {
      stateDir: '.teams-x',
      memberProvider: 'mock-spawn',
      maxMembers: 6,
      memoryBridge: { enabled: true, baseUrl: mock.baseUrl, timeoutMs: 10_000, probeTimeoutMs: 5_000 },
    })
    const cap = h.makeAgent('cap-repair', ws)
    h.agents.set('cap-repair', cap)
    const capExec = { agent: cap, signal: SIGNAL() }
    const teamTool = toolByName(h.registeredTools, 'teamsx_team')
    const planTool = toolByName(h.registeredTools, 'teamsx_plan')
    const taskTool = toolByName(h.registeredTools, 'teamsx_task')

    await teamTool.execute({
      action: 'create',
      name: 'repair-e2e-team',
      description: 'Verify D1/D2 repair loop end to end',
      approval: 'required',
    }, capExec)
    await planTool.execute({ action: 'add_member', name: 'eng', role: 'engineer' }, capExec)
    await planTool.execute({ action: 'add_member', name: 'rev', role: 'reviewer' }, capExec)
    await planTool.execute({
      action: 'create_task',
      subject: 'Implement lock guard',
      assignee: 'eng',
      kind: 'implementation',
      objective: 'Add lock guard around writeTeam',
      inScope: ['src/state.ts'],
      acceptance: ['Locked mutations'],
      verify: ['npm run verify'],
    }, capExec)
    await planTool.execute({
      action: 'create_task',
      subject: 'Review lock guard',
      description: 'Review t1 lock guard',
      assignee: 'rev',
      dependencies: ['t1'],
      kind: 'review',
      objective: 'Verify lock safety',
      acceptance: ['No unlocked writes'],
    }, capExec)
    await teamTool.execute({ action: 'approve', confirmation: 'User clicked 批准并运行' }, capExec)

    const eng = h.agents.get('child-1')
    const engExec = { agent: eng, signal: SIGNAL() }
    eng.status = 'running'
    const c1 = await taskTool.execute({ action: 'claim', task_id: 't1' }, engExec)
    await taskTool.execute({ action: 'update', task_id: 't1', attempt_id: c1.attempt_id, status: 'in_progress' }, engExec)
    await taskTool.execute({
      action: 'update',
      task_id: 't1',
      attempt_id: c1.attempt_id,
      status: 'completed',
      output: 'Added withTeamLock wrapper around writeTeam.',
      changedPaths: ['src/state.ts'],
      acceptanceResults: [{ criterion: 'Locked mutations', status: 'passed', evidence: 'verified' }],
      commandsRun: [{ command: 'npm run verify', status: 'passed', exitCode: 0 }],
    }, engExec)
    eng.status = 'idle'

    const rev = h.agents.get('child-2')
    const revExec = { agent: rev, signal: SIGNAL() }
    rev.status = 'running'
    const c2 = await taskTool.execute({ action: 'claim', task_id: 't2' }, revExec)
    await taskTool.execute({ action: 'update', task_id: 't2', attempt_id: c2.attempt_id, status: 'in_progress' }, revExec)
    await taskTool.execute({
      action: 'update',
      task_id: 't2',
      attempt_id: c2.attempt_id,
      status: 'failed',
      verdict: 'needs_revision',
      output: 'Found missing lock release on error path.',
      findings: [{
        id: 'f-lock-1',
        severity: 'high',
        problem: 'Lock entry leaked on error',
        requiredFix: 'Use try/finally to release lock',
        file: 'src/state.ts',
        line: 210,
      }],
    }, revExec)
    rev.status = 'idle'

    const afterFail = await stateMod.readTeam(stateRoot, 'repair-e2e-team')
    const t3 = afterFail.tasks.find((t) => t.id === 't3')
    assert.ok(t3, 'expected scheduler to derive repair task t3')
    assert.equal(t3.kind, 'repair')
    assert.equal(t3.repairOf, 't2')
    assert.deepEqual(t3.dependencies, [])
    assert.equal(t3.assignee, 'eng')
    assert.match(t3.objective ?? '', /t2/)
    assert.ok(t3.inScope?.includes('src/state.ts'))
    assert.deepEqual(t3.acceptance, ['[f-lock-1] Use try/finally to release lock'])
    assert.ok(t3.verify?.includes('npm run verify'))
    assert.equal(t3.status, 'claimed', 'idle implementer eng should be kicked automatically for derived repair t3')

    // Complete t3 end-to-end as eng
    eng.status = 'running'
    const c3 = await taskTool.execute({ action: 'claim', task_id: 't3' }, engExec)
    await taskTool.execute({ action: 'update', task_id: 't3', attempt_id: c3.attempt_id, status: 'in_progress' }, engExec)
    const completedRepair = await taskTool.execute({
      action: 'update',
      task_id: 't3',
      attempt_id: c3.attempt_id,
      status: 'completed',
      output: 'Wrapped lock release in try/finally and passed verify.',
      changedPaths: ['src/state.ts'],
      acceptanceResults: [{ criterion: '[f-lock-1] Use try/finally to release lock', status: 'passed', evidence: 'fixed' }],
      commandsRun: [{ command: 'npm run verify', status: 'passed', exitCode: 0 }],
    }, engExec)
    assert.equal(completedRepair.status, 'completed')
    eng.status = 'idle'

    const deleted = await teamTool.execute({ action: 'delete' }, capExec)
    assert.equal(deleted.promoted_memories?.length, 2)
    const pitfallCard = savedPayloads.find((p) => p.hall === 'pitfalls')
    assert.ok(pitfallCard, 'expected MemoryX pitfalls card')
    assert.equal(pitfallCard.outcome, 'repaired')
  } finally {
    await mock.close()
    await rm(ws, { recursive: true, force: true })
  }
})
