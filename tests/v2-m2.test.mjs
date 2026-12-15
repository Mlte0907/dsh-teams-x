import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, readFile, rm } from 'node:fs/promises'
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
      warn: () => {},
      error: () => {},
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
        spawnProviders.push({ provider: spec.provider, label: spec.label })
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
    get: (name) => (name === 'tools' ? extra.tools : name === 'systemPrompt' ? extra.systemPrompt : undefined),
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
        header: { id, cwd: agentCwd },
        append: () => {},
        ownEvents: () => [],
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
  return { ctx, registeredTools, promptSections, agents, spawnProviders, makeAgent }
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
