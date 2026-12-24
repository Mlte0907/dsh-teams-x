import test from 'node:test'
import assert from 'node:assert/strict'
import { EventEmitter } from 'node:events'
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

// Isolate M2 tests from any locally running MemoryX daemon.
process.env.DSH_TEAMSX_MEMORY_BRIDGE = '0'

const root = fileURLToPath(new URL('..', import.meta.url))
const indexMod = await import(join(root, 'lib', 'index.js'))
const toolsMod = await import(join(root, 'lib', 'tools', 'index.js'))
const stateMod = await import(join(root, 'lib', 'state.js'))
const membersMod = await import(join(root, 'lib', 'members.js'))

const SIGNAL = () => new AbortController().signal

function makeHarness(cwd, opts = {}) {
  const registeredTools = []
  const promptSections = []
  const agents = new Map()
  const listeners = new Map()
  const spawnProviders = []
  // Web-surface capture: `apply()` registers its raw routes through
  // ctx.get('webServer').register(...); keep them so handlers can be driven
  // with fake req/res. The connection gate admits every request by default.
  const routes = []
  const logs = { warn: [], error: [] }
  const webServer = opts.webServer ?? { register: (route) => { routes.push(route); return () => {} } }
  const workspaceRegistry = opts.workspaceRegistry ?? { list: () => [{ title: 'ws', path: cwd }] }
  const connection = opts.connection ?? { admit: () => ({ peer: { kind: 'test' } }) }
  let childSeq = 0

  const makeCtx = (extra = {}) => ({
    tools: {
      register: (def) => {
        registeredTools.push(def)
        return () => {}
      },
      restrict: (rule) => {
        extra.restricted?.push(rule)
      },
    },
    systemPrompt: {
      section: (def) => {
        promptSections.push(def)
        return () => {}
      },
      getSectionOrder: () => 10,
    },
    logger: {
      debug: () => {},
      info: () => {},
      warn: (message) => { logs.warn.push(String(message)) },
      error: (message) => { logs.error.push(String(message)) },
    },
    agents,
    sessions: { get: () => undefined },
    sessionProjections: { stateOf: () => undefined },
    llm: {
      listModels: async () => [],
      resolveCallConfig: async (req) => ({ provider: req.provider, model: req.model }),
    },
    subagents: {
      getProvider: (name) => {
        if (name === 'mock-spawn' || (opts.enableFork === true && name === 'fork')) {
          return { name, continuable: true }
        }
        return undefined
      },
      startActivation: async (spec) => {
        spawnProviders.push({ provider: spec.provider, label: spec.label, agentPreset: spec.agentPreset })
        const childId = `child-${++childSeq}`
        const childRestricted = []
        const childAgent = makeAgent(childId, cwd, { restricted: childRestricted })
        agents.set(childId, childAgent)
        return {
          childId,
          result: Promise.resolve({}),
          dispose: async () => {},
        }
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
    get: (name) => (name === 'tools' ? extra.tools
      : name === 'systemPrompt' ? extra.systemPrompt
        : name === 'webServer' ? webServer
          : name === 'workspaceRegistry' ? workspaceRegistry
            : name === 'connection' ? connection
              : undefined),
  })

  function makeAgent(id, agentCwd, extra = {}) {
    const agentCtx = {
      tools: { restrict: (rule) => { extra.restricted?.push(rule) } },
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

  const ctx = makeCtx()
  return { ctx, registeredTools, promptSections, agents, spawnProviders, makeAgent, listeners, logs, routes, workspaceRegistry }
}

const toolByName = (list, name) => list.find((t) => t.name === name)

test('v2 registers strictly 6 converged tools and denies captain tools to members', async () => {
  const ws = await mkdtemp(join(tmpdir(), 'teamsx-v2-tools-'))
  try {
    const h = makeHarness(ws)
    toolsMod.registerTeamsXTools(h.ctx, {
      stateDir: '.teams-x',
      memberProvider: 'mock-spawn',
      maxMembers: 6,
    })
    const names = h.registeredTools.map((t) => t.name).sort()
    assert.deepEqual(names, [
      'teamsx_artifact',
      'teamsx_message',
      'teamsx_plan',
      'teamsx_status',
      'teamsx_task',
      'teamsx_team',
    ])

    // Verify member persona references the converged 6-tool surface
    const persona = membersMod.memberPersona(
      { id: 't1', name: 't1', captainSessionId: 'cap', createdAt: 1, members: [], tasks: [], taskSeq: 0 },
      { id: 'c1', name: 'eng', role: 'engineer', joinedAt: 1, status: 'idle' },
      '.teams-x',
    )
    assert.match(persona, /teamsx_task/)
    assert.match(persona, /teamsx_message/)
    assert.match(persona, /teamsx_artifact/)
    assert.doesNotMatch(persona, /teamsx_claim_task/)

    // Member cannot execute teamsx_plan(action="add_member") or teamsx_task(action="reassign")
    const cap = h.makeAgent('cap-1', ws)
    h.agents.set('cap-1', cap)
    const capExec = { agent: cap, signal: SIGNAL() }
    await toolByName(h.registeredTools, 'teamsx_team').execute({ action: 'create', name: 't-perm', approval: 'automatic' }, capExec)
    await toolByName(h.registeredTools, 'teamsx_plan').execute({ action: 'add_member', name: 'w1', role: 'engineer' }, capExec)
    const mAgent = h.agents.get('child-1')
    const mExec = { agent: mAgent, signal: SIGNAL() }
    await assert.rejects(
      () => toolByName(h.registeredTools, 'teamsx_plan').execute({ action: 'add_member', name: 'w2' }, mExec),
      /not leading any team/,
    )
    await assert.rejects(
      () => toolByName(h.registeredTools, 'teamsx_task').execute({ action: 'reassign', task_id: 't1', assignee: 'captain' }, mExec),
      /not leading any team/,
    )
  } finally {
    await rm(ws, { recursive: true, force: true })
  }
})

test('full lifecycle operations.jsonl audit (staged -> edit -> approve -> task -> halt -> resume -> delete archive)', async () => {
  const ws = await mkdtemp(join(tmpdir(), 'teamsx-v2-audit-'))
  const stateRoot = join(ws, '.teams-x')
  try {
    const h = makeHarness(ws)
    const runtime = toolsMod.registerTeamsXTools(h.ctx, {
      stateDir: '.teams-x',
      memberProvider: 'mock-spawn',
      maxMembers: 6,
    })
    const cap = h.makeAgent('cap-audit', ws)
    h.agents.set('cap-audit', cap)
    const capExec = { agent: cap, signal: SIGNAL() }

    const teamTool = toolByName(h.registeredTools, 'teamsx_team')
    const planTool = toolByName(h.registeredTools, 'teamsx_plan')
    const taskTool = toolByName(h.registeredTools, 'teamsx_task')
    const msgTool = toolByName(h.registeredTools, 'teamsx_message')

    await teamTool.execute({ action: 'create', name: 'audit-team', description: 'check ledger', approval: 'required' }, capExec)
    await planTool.execute({ action: 'add_member', name: 'dev', role: 'engineer' }, capExec)
    await planTool.execute({ action: 'create_task', subject: 'initial work', assignee: 'dev' }, capExec)
    await planTool.execute({
      action: 'edit_batch',
      operations: [{ action: 'update_task', task_id: 't1', subject: 'refined work', assignee: 'dev', dependencies: [] }],
    }, capExec)

    // Web feedback & web batch edit, then tool approval
    await runtime.continueStagedPlanning(cap, 'audit-team')
    await runtime.updateStagedPlanBatch(cap, 'audit-team', [
      { action: 'add_task', subject: 'extra check', assignee: 'dev', dependencies: ['t1'] },
    ], SIGNAL(), { via: 'web' })
    await teamTool.execute({ action: 'approve', confirmation: 'User clicked 批准并运行' }, capExec)

    const teamAfterApprove = await stateMod.readTeam(stateRoot, 'audit-team')
    assert.equal(teamAfterApprove.phase, 'running')
    assert.equal(teamAfterApprove.approval?.via, 'tool')
    assert.equal(teamAfterApprove.approval?.confirmation, 'User clicked 批准并运行')
    assert.deepEqual(teamAfterApprove.approval?.snapshot, { members: ['dev'], tasks: ['t1', 't2'] })

    const dev = h.agents.get('child-1')
    const devExec = { agent: dev, signal: SIGNAL() }
    dev.status = 'running'
    const claimed = await taskTool.execute({ action: 'claim', task_id: 't1' }, devExec)
    await taskTool.execute({ action: 'progress', task_id: 't1', attempt_id: claimed.attempt_id, progress: 'halfway' }, devExec)
    await taskTool.execute({ action: 'update', task_id: 't1', attempt_id: claimed.attempt_id, status: 'in_progress' }, devExec)
    await taskTool.execute({ action: 'update', task_id: 't1', attempt_id: claimed.attempt_id, status: 'completed', output: 'ok' }, devExec)
    await taskTool.execute({ action: 'claim', task_id: 't2' }, devExec)
    await msgTool.execute({ to: 'captain', content: 't1 finished' }, devExec)
    dev.status = 'idle'

    await teamTool.execute({ action: 'halt' }, capExec)
    await teamTool.execute({ action: 'resume', reason: 'finish t2' }, capExec)
    await teamTool.execute({ action: 'delete' }, capExec)

    // Verify archived operations.jsonl contains the complete chronological story!
    const rawOps = await readFile(join(stateRoot, 'archive', 'audit-team', 'operations.jsonl'), 'utf8')
    const ops = rawOps.trim().split('\n').map((l) => JSON.parse(l))
    const actions = ops.map((o) => o.action)
    for (const expected of [
      'team-created',
      'member-added',
      'task-created',
      'plan-edited',
      'plan-feedback-requested',
      'team-approved',
      'task-dispatched',
      'task-claimed',
      'task-progress',
      'task-updated',
      'message-sent',
      'team-halted',
      'team-resumed',
      'team-deleted',
    ]) {
      assert.ok(actions.includes(expected), `expected action "${expected}" in operations.jsonl, got: ${actions.join(', ')}`)
    }
    const approvedOp = ops.find((o) => o.action === 'team-approved')
    assert.equal(approvedOp?.via, 'tool')
    assert.match(approvedOp?.detail ?? '', /User clicked/)
    assert.equal(ops.at(-1)?.action, 'team-deleted')
  } finally {
    await rm(ws, { recursive: true, force: true })
  }
})

test('plan-discarded is written into archived operations.jsonl and web approve records via="web"', async () => {
  const ws = await mkdtemp(join(tmpdir(), 'teamsx-v2-discard-'))
  const stateRoot = join(ws, '.teams-x')
  try {
    const h = makeHarness(ws)
    const runtime = toolsMod.registerTeamsXTools(h.ctx, {
      stateDir: '.teams-x',
      memberProvider: 'mock-spawn',
      maxMembers: 6,
    })
    const cap = h.makeAgent('cap-d', ws)
    h.agents.set('cap-d', cap)
    const capExec = { agent: cap, signal: SIGNAL() }
    const teamTool = toolByName(h.registeredTools, 'teamsx_team')
    const planTool = toolByName(h.registeredTools, 'teamsx_plan')

    // Discard path
    await teamTool.execute({ action: 'create', name: 'drop-me', approval: 'required' }, capExec)
    await planTool.execute({ action: 'add_member', name: 'r1' }, capExec)
    await runtime.discardStagedTeam(cap, 'drop-me')
    const rawDropOps = await readFile(join(stateRoot, 'archive', 'drop-me', 'operations.jsonl'), 'utf8')
    const dropActions = rawDropOps.trim().split('\n').map((l) => JSON.parse(l).action)
    assert.deepEqual(dropActions, ['team-created', 'member-added', 'plan-discarded'])

    // Web approve path
    await teamTool.execute({ action: 'create', name: 'web-ok', approval: 'required' }, capExec)
    await planTool.execute({ action: 'add_member', name: 'r1' }, capExec)
    await planTool.execute({ action: 'create_task', subject: 's1', assignee: 'r1' }, capExec)
    await runtime.approveStagedTeam(cap, 'web-ok', SIGNAL(), { via: 'web' })
    const approvedTeam = await stateMod.readTeam(stateRoot, 'web-ok')
    assert.equal(approvedTeam.approval?.via, 'web')
    assert.equal(approvedTeam.approval?.actor, undefined)
  } finally {
    await rm(ws, { recursive: true, force: true })
  }
})

test('member context="fork" routes to fork provider while fresh/default uses memberProvider', async () => {
  const ws = await mkdtemp(join(tmpdir(), 'teamsx-v2-fork-'))
  try {
    const h = makeHarness(ws, { enableFork: true })
    toolsMod.registerTeamsXTools(h.ctx, {
      stateDir: '.teams-x',
      memberProvider: 'mock-spawn',
      maxMembers: 6,
    })
    const cap = h.makeAgent('cap-fork', ws)
    h.agents.set('cap-fork', cap)
    const capExec = { agent: cap, signal: SIGNAL() }
    const teamTool = toolByName(h.registeredTools, 'teamsx_team')
    const planTool = toolByName(h.registeredTools, 'teamsx_plan')

    await teamTool.execute({ action: 'create', name: 'fork-team', approval: 'automatic' }, capExec)
    await planTool.execute({ action: 'add_member', name: 'm-fresh', role: 'researcher' }, capExec)
    await planTool.execute({ action: 'add_member', name: 'm-fork', role: 'engineer', context: 'fork' }, capExec)

    assert.deepEqual(
      h.spawnProviders.map((s) => s.provider),
      ['mock-spawn', 'fork'],
    )
    const team = await stateMod.readTeam(join(ws, '.teams-x'), 'fork-team')
    assert.equal(team.members.find((m) => m.name === 'm-fork')?.context, 'fork')
  } finally {
    await rm(ws, { recursive: true, force: true })
  }
})

test('teamsx_artifact reads spilled output safely and rejects traversal', async () => {
  const ws = await mkdtemp(join(tmpdir(), 'teamsx-v2-art-'))
  try {
    const h = makeHarness(ws)
    toolsMod.registerTeamsXTools(h.ctx, {
      stateDir: '.teams-x',
      memberProvider: 'mock-spawn',
      maxMembers: 6,
    })
    const cap = h.makeAgent('cap-art', ws)
    h.agents.set('cap-art', cap)
    const capExec = { agent: cap, signal: SIGNAL() }
    const teamTool = toolByName(h.registeredTools, 'teamsx_team')
    const planTool = toolByName(h.registeredTools, 'teamsx_plan')
    const taskTool = toolByName(h.registeredTools, 'teamsx_task')
    const artifactTool = toolByName(h.registeredTools, 'teamsx_artifact')

    await teamTool.execute({ action: 'create', name: 'art-team', approval: 'automatic' }, capExec)
    await planTool.execute({ action: 'add_member', name: 'w1' }, capExec)
    await planTool.execute({ action: 'create_task', subject: 'big output', assignee: 'w1' }, capExec)
    const w1 = h.agents.get('child-1')
    const w1Exec = { agent: w1, signal: SIGNAL() }
    w1.status = 'running'
    const claim = await taskTool.execute({ action: 'claim', task_id: 't1' }, w1Exec)
    await taskTool.execute({ action: 'update', task_id: 't1', attempt_id: claim.attempt_id, status: 'in_progress' }, w1Exec)
    const huge = 'Z'.repeat(9_000)
    await taskTool.execute({ action: 'update', task_id: 't1', attempt_id: claim.attempt_id, status: 'completed', output: huge }, w1Exec)
    w1.status = 'idle'

    const byTask = await artifactTool.execute({ task_id: 't1', max_chars: 100 }, capExec)
    assert.equal(byTask.bytes, 9_000)
    assert.equal(byTask.truncated, true)
    assert.equal(byTask.content.length, 100)

    const byFile = await artifactTool.execute({ file: 't1-a1.txt' }, capExec)
    assert.equal(byFile.truncated, false)
    assert.equal(byFile.content, huge)

    await assert.rejects(
      () => artifactTool.execute({ file: '../team.json' }, capExec),
      /invalid artifact file name/,
    )
  } finally {
    await rm(ws, { recursive: true, force: true })
  }
})

test('on-demand system prompt renders compact trigger when idle and full protocol when team is active, and loads legacy v1 team.json', async () => {
  const ws = await mkdtemp(join(tmpdir(), 'teamsx-v2-prompt-'))
  const stateRoot = join(ws, '.teams-x')
  try {
    const h = makeHarness(ws)
    indexMod.apply(h.ctx, { stateDir: '.teams-x', memberProvider: 'mock-spawn' })
    const section = h.promptSections.find((s) => s.name === 'teams-x:usage')
    assert.ok(section, 'teams-x:usage section registered')

    const cap = h.makeAgent('cap-prompt', ws)
    const idleText = section.text({ agent: cap, session: cap.session })
    assert.ok(indexMod.triggerSectionText().length < 500, `expected compact base trigger prompt, got ${indexMod.triggerSectionText().length} chars`)
    assert.ok(idleText.length < 1000, `expected compact trigger prompt with profiles, got ${idleText.length} chars`)
    assert.match(idleText, /teamsx_team/)

    // Create a legacy v1 team.json (no approval, no member.context) on disk
    await stateMod.createTeamDir(stateRoot, {
      id: 'legacy-v1',
      name: 'legacy-v1',
      captainSessionId: 'cap-prompt',
      createdAt: Date.now(),
      phase: 'running',
      approvedAt: Date.now(),
      members: [{ id: 'm1', name: 'old-worker', joinedAt: Date.now(), status: 'idle' }],
      tasks: [{ id: 't1', subject: 'old task', status: 'pending', dependencies: [], createdAt: Date.now(), updatedAt: Date.now() }],
      taskSeq: 1,
    })

    const loaded = await stateMod.readTeam(stateRoot, 'legacy-v1')
    assert.equal(loaded?.id, 'legacy-v1')
    assert.equal(loaded?.approval, undefined)

    const activeText = section.text({ agent: cap, session: cap.session })
    assert.ok(activeText.length > idleText.length * 2, `expected full protocol (${activeText.length}) > 2x idle (${idleText.length})`)
    assert.match(activeText, /teamsx_artifact/)
  } finally {
    await rm(ws, { recursive: true, force: true })
  }
})

test('W2: agent/created listener tolerates corrupted team.json without throwing', async () => {
  const ws = await mkdtemp(join(tmpdir(), 'teamsx-v2-corrupt-'))
  const stateDir = '.teams-x'
  const teamId = 'corrupt-team'
  try {
    const h = makeHarness(ws)
    toolsMod.registerTeamsXTools(h.ctx, { stateDir, memberProvider: 'mock-spawn', maxMembers: 6 })
    const createdListeners = h.listeners.get('agent/created') ?? []
    assert.ok(createdListeners.length > 0, 'expected the agent/created member listener to be registered')

    // A team directory whose team.json is not valid JSON: the listener must
    // log and return instead of throwing into the host event chain.
    const teamDir = join(ws, stateDir, teamId)
    await mkdir(teamDir, { recursive: true })
    await writeFile(join(teamDir, 'team.json'), '{ bad')

    const child = h.makeAgent('child-corrupt', ws, {
      parentSession: 'cap-corrupt',
      ownEvents: [{
        seq: 1,
        type: 'subagent/descriptor',
        data: { version: 3, mode: 'continuable', provider: 'mock-spawn', label: `teamsx:${teamId}:eng` },
      }],
    })
    h.logs.warn.length = 0
    for (const listener of createdListeners) {
      assert.doesNotThrow(() => listener({ agent: child, source: 'startup' }))
    }
    assert.ok(
      h.logs.warn.some((message) => message.includes('skipping member runtime')),
      `expected a "skipping member runtime" warn, got: ${JSON.stringify(h.logs.warn)}`,
    )
  } finally {
    await rm(ws, { recursive: true, force: true })
  }
})

test('W5: /halt rejects oversized body with 413 and /state returns 500 on collector error', async () => {
  const ws = await mkdtemp(join(tmpdir(), 'teamsx-v2-routes-'))
  try {
    const h = makeHarness(ws)
    indexMod.apply(h.ctx, { stateDir: '.teams-x', memberProvider: 'mock-spawn' })
    const route = (path) => {
      const found = h.routes.find((candidate) => candidate.path === path)
      assert.ok(found, `expected route ${path} to be registered, got: ${h.routes.map((r) => r.path).join(', ')}`)
      return found
    }
    const makeReq = (method, url) => {
      const req = new EventEmitter()
      req.method = method
      req.url = url
      req.headers = {}
      req.socket = { destroyed: false }
      // A real IncomingMessage exposes pause() / destroy(); the size guard
      // pauses the stream and replies 413 with connection: close instead of
      // tearing down the socket immediately.
      req.paused = false
      req.pause = () => { req.paused = true; return req }
      req.destroyed = false
      req.destroy = () => { req.destroyed = true; return req }
      return req
    }
    const makeRes = () => {
      const res = { statusCode: undefined, headers: undefined, body: '' }
      res.writeHead = (status, headers) => { res.statusCode = status; res.headers = headers; return res }
      res.end = (body = '') => { res.body = String(body) }
      return res
    }

    // Oversized /halt body (> 1 MB) must be refused with 413 before parsing.
    const halt = route('/plugins/dsh-teams-x/halt')
    const reqHalt = makeReq('POST', '/plugins/dsh-teams-x/halt')
    const resHalt = makeRes()
    const haltDone = halt.handler(reqHalt, resHalt)
    const chunk = Buffer.alloc(64 * 1024, 0x61)
    for (let i = 0; i < 17; i += 1) reqHalt.emit('data', chunk) // 17 × 64 KiB = 1,114,112 bytes
    if (!reqHalt.paused && reqHalt.destroyed !== true) reqHalt.emit('end')
    await haltDone
    // Trailing data after pause must be ignored cleanly without throwing.
    reqHalt.emit('data', chunk)
    assert.equal(resHalt.statusCode, 413)
    assert.equal(resHalt.headers?.connection, 'close')
    assert.equal(reqHalt.paused, true)
    assert.equal(reqHalt.destroyed, false)
    assert.match(resHalt.body, /too large/)

    // A failing activity collector must surface as 500 from /state, not as an
    // unhandled rejection inside the route handler: a state root that is a
    // regular file makes readdir() fail with ENOTDIR (collectTeamsActivity only
    // skips ENOENT), so the error propagates out of the collector.
    const blockedWorkspace = join(ws, 'ws-blocked')
    await mkdir(blockedWorkspace, { recursive: true })
    await writeFile(join(blockedWorkspace, '.teams-x'), '')
    h.workspaceRegistry.list = () => [{ title: 'blocked', path: blockedWorkspace }]
    const stateRoute = route('/plugins/dsh-teams-x/state')
    const resState = makeRes()
    await stateRoute.handler(makeReq('GET', '/plugins/dsh-teams-x/state'), resState)
    assert.equal(resState.statusCode, 500)
    assert.match(resState.body, /failed to collect team activity/)
  } finally {
    await rm(ws, { recursive: true, force: true })
  }
})

test('W5: /state resolves 0.4.0 environment roots and degrades on environment lookup errors', async () => {
  const ws = await mkdtemp(join(tmpdir(), 'teamsx-v2-routes-env-'))
  try {
    const makeReq = (method, url) => {
      const req = new EventEmitter()
      req.method = method
      req.url = url
      req.headers = {}
      req.socket = { destroyed: false }
      return req
    }
    const makeRes = () => {
      const res = { statusCode: undefined, headers: undefined, body: '' }
      res.writeHead = (status, headers) => { res.statusCode = status; res.headers = headers; return res }
      res.end = (body = '') => { res.body = String(body) }
      return res
    }
    const stateRoute = (h) => {
      const found = h.routes.find((candidate) => candidate.path === '/plugins/dsh-teams-x/state')
      assert.ok(found, 'expected /plugins/dsh-teams-x/state route to be registered')
      return found
    }

    // 0.4.0 shape: workspace has no `path`; directories live in its default
    // environment resources.
    const h0 = makeHarness(ws)
    h0.workspaceRegistry.list = () => [{ title: 'ws', defaultEnvironmentId: 'env-1' }]
    h0.workspaceRegistry.environments = {
      require: (id) => ({ id, resources: [{ kind: 'dir', path: ws }] }),
    }
    indexMod.apply(h0.ctx, { stateDir: '.teams-x', memberProvider: 'mock-spawn' })
    const res0 = makeRes()
    await stateRoute(h0).handler(makeReq('GET', '/plugins/dsh-teams-x/state'), res0)
    assert.equal(res0.statusCode, 200)
    assert.match(res0.body, /"teams":/)

    // If the environment lookup fails, the workspace is skipped with a warning
    // instead of turning the poll into HTTP 500.
    const h1 = makeHarness(ws)
    h1.workspaceRegistry.list = () => [{ title: 'ws', defaultEnvironmentId: 'env-1' }]
    h1.workspaceRegistry.environments = {
      require: () => { throw new Error('missing environment') },
    }
    indexMod.apply(h1.ctx, { stateDir: '.teams-x', memberProvider: 'mock-spawn' })
    const res1 = makeRes()
    await stateRoute(h1).handler(makeReq('GET', '/plugins/dsh-teams-x/state'), res1)
    assert.equal(res1.statusCode, 200)
    assert.equal(res1.body, '{"teams":[]}')
    assert.ok(
      h1.logs.warn.some((message) => message.includes('workspace roots failed')),
      `expected a "workspace roots failed" warn, got: ${JSON.stringify(h1.logs.warn)}`,
    )
  } finally {
    await rm(ws, { recursive: true, force: true })
  }
})

test('preset linkage: add_member and profile forward agentPreset on spawn and reject fork+preset', async () => {
  const ws = await mkdtemp(join(tmpdir(), 'teamsx-v2-preset-'))
  const stateRoot = join(ws, '.teams-x')
  try {
    const h = makeHarness(ws)
    toolsMod.registerTeamsXTools(h.ctx, {
      stateDir: '.teams-x',
      memberProvider: 'mock-spawn',
      maxMembers: 6,
      profiles: {
        'agentx-pair': {
          description: 'Use AgentX worker preset',
          members: [{ name: 'worker', role: 'engineer', preset: 'agentx-worker' }],
          tasks: [{ id: 't1', subject: 'Implement change', assignee: 'worker' }],
        },
      },
    })
    const cap = h.makeAgent('cap-preset', ws)
    h.agents.set('cap-preset', cap)
    const capExec = { agent: cap, signal: SIGNAL() }
    const teamTool = toolByName(h.registeredTools, 'teamsx_team')
    const planTool = toolByName(h.registeredTools, 'teamsx_plan')

    await teamTool.execute({
      action: 'create',
      name: 'preset-team',
      profile: 'agentx-pair',
      approval: 'required',
    }, capExec)

    const added = await planTool.execute({
      action: 'add_member',
      name: 'scout',
      role: 'researcher',
      preset: 'agentx-research',
    }, capExec)
    assert.equal(added.preset, 'agentx-research')

    await assert.rejects(
      () => planTool.execute({
        action: 'add_member',
        name: 'bad-fork',
        context: 'fork',
        preset: 'agentx-worker',
      }, capExec),
      /cannot be combined with context="fork"/,
    )

    const persisted = await stateMod.readTeam(stateRoot, 'preset-team')
    assert.equal(persisted.members.find((m) => m.name === 'worker')?.preset, 'agentx-worker')
    assert.equal(persisted.members.find((m) => m.name === 'scout')?.preset, 'agentx-research')

    await teamTool.execute({ action: 'approve', confirmation: 'go' }, capExec)
    const byLabel = new Map(h.spawnProviders.map((s) => [s.label, s.agentPreset]))
    assert.equal(byLabel.get('teamsx:preset-team:worker'), 'agentx-worker')
    assert.equal(byLabel.get('teamsx:preset-team:scout'), 'agentx-research')
  } finally {
    await rm(ws, { recursive: true, force: true })
  }
})

test('authenticatedWebRoutes: reuses host peer, maps admit throws to 503, and maps handler throws to 500', async () => {
  const { authenticatedWebRoutes } = await import('../lib/web-routes.js')

  const makeRes = () => ({
    statusCode: 200,
    headers: undefined,
    headersSent: false,
    body: '',
    writeHead(status, headers) {
      this.statusCode = status
      this.headers = headers
      this.headersSent = true
    },
    end(body = '') {
      this.body = String(body)
    },
  })

  const registered = new Map()
  const server = {
    register(route) {
      registered.set(route.path, route)
      return () => { registered.delete(route.path) }
    },
  }
  const errors = []

  // 1. Host already supplied an admitted peer (0.3.0-rc.4+): must skip gate.admit even if connection is absent.
  let admitCalled = 0
  const withMissingConn = authenticatedWebRoutes(
    server,
    () => undefined,
    (err) => errors.push(err),
  )
  withMissingConn.register({
    kind: 'exact',
    path: '/ok-with-peer',
    handler(_req, res, peer) {
      res.writeHead(200, { 'content-type': 'application/json' })
      res.end(JSON.stringify({ peerId: peer?.id }))
    },
  })
  const resPeer = makeRes()
  await registered.get('/ok-with-peer').handler(
    { method: 'GET', url: '/ok-with-peer', headers: {} },
    resPeer,
    { id: 'peer-1', principal: { kind: 'owner' } },
  )
  assert.equal(resPeer.statusCode, 200)
  assert.equal(JSON.parse(resPeer.body).peerId, 'peer-1')
  assert.equal(admitCalled, 0)

  // 2. No peer and gate.admit throws: must return 503 JSON instead of propagating (which host turns into 400).
  const withThrowingGate = authenticatedWebRoutes(
    server,
    () => ({
      admit() {
        admitCalled += 1
        throw new Error('admit boom')
      },
    }),
    (err) => errors.push(err),
  )
  withThrowingGate.register({
    kind: 'exact',
    path: '/admit-throws',
    handler(_req, res) {
      res.writeHead(200)
      res.end('should not run')
    },
  })
  const resAdmit = makeRes()
  await registered.get('/admit-throws').handler(
    { method: 'GET', url: '/admit-throws', headers: {} },
    resAdmit,
  )
  assert.equal(admitCalled, 1)
  assert.equal(resAdmit.statusCode, 503)
  assert.match(resAdmit.body, /authentication unavailable/)

  // 3. Inner handler throws unexpectedly: must return 500 JSON instead of propagating.
  withMissingConn.register({
    kind: 'exact',
    path: '/handler-throws',
    handler() {
      throw new Error('handler boom')
    },
  })
  const resThrow = makeRes()
  await registered.get('/handler-throws').handler(
    { method: 'GET', url: '/handler-throws', headers: {} },
    resThrow,
    { id: 'peer-1', principal: { kind: 'owner' } },
  )
  assert.equal(resThrow.statusCode, 500)
  assert.match(resThrow.body, /internal route error/)
  assert.equal(errors.length, 2)
})
