import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

process.env.DSH_TEAMSX_MEMORY_BRIDGE = '0'

const root = fileURLToPath(new URL('..', import.meta.url))
const toolsMod = await import(join(root, 'lib', 'tools', 'index.js'))
const schedulerMod = await import(join(root, 'lib', 'scheduler.js'))
const stateMod = await import(join(root, 'lib', 'state.js'))

const SIGNAL = () => new AbortController().signal
const toolByName = (list, name) => list.find((t) => t.name === name)

function makeHarness(cwd) {
  const registeredTools = []
  const agents = new Map()
  let childSeq = 0

  function makeAgent(id, agentCwd) {
    const agentCtx = {
      tools: { restrict: () => {} },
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
    }
  }

  const ctx = {
    tools: { register: (def) => { registeredTools.push(def); return () => {} } },
    systemPrompt: { section: () => () => {}, getSectionOrder: () => 10 },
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
      startActivation: async () => {
        const childId = `child-${++childSeq}`
        agents.set(childId, makeAgent(childId, cwd))
        return { childId, result: Promise.resolve({}), dispose: async () => {} }
      },
      interrupt: () => {},
      sendMessage: async () => ({}),
    },
    on: () => () => {},
    effect: (fn) => fn(),
    get: () => undefined,
  }

  return { ctx, registeredTools, agents, makeAgent }
}

test('P-3: teamsx_plan create_task works while team is running and autoReReview closes the loop when enabled', async () => {
  const ws = await mkdtemp(join(tmpdir(), 'teamsx-p3-'))
  try {
    // 1) Default autoReReview=false: running-phase create_task still works and schedules.
    const h1 = makeHarness(ws)
    toolsMod.registerTeamsXTools(h1.ctx, { stateDir: '.teams-x-1', memberProvider: 'mock-spawn', maxMembers: 4 })
    const cap1 = h1.makeAgent('cap-1', ws)
    h1.agents.set('cap-1', cap1)
    const capExec1 = { agent: cap1, signal: SIGNAL() }
    const teamTool1 = toolByName(h1.registeredTools, 'teamsx_team')
    const planTool1 = toolByName(h1.registeredTools, 'teamsx_plan')
    const taskTool1 = toolByName(h1.registeredTools, 'teamsx_task')

    assert.match(planTool1.description, /staged and running/i)
    await teamTool1.execute({ action: 'create', name: 'p3-default', approval: 'required' }, capExec1)
    await planTool1.execute({ action: 'add_member', name: 'eng', role: 'engineer' }, capExec1)
    await planTool1.execute({ action: 'add_member', name: 'rev', role: 'reviewer' }, capExec1)
    await planTool1.execute({
      action: 'create_task', subject: 'Initial work', assignee: 'eng',
      kind: 'implementation', objective: 'obj', inScope: ['docs/selftest-v3/'], acceptance: ['a1'], verify: ['echo ok'],
    }, capExec1)
    await teamTool1.execute({ action: 'approve', confirmation: 'User clicked 批准并运行' }, capExec1)

    // Mid-run create_task must succeed (requireStagedTeam must NOT block create_task)
    const addedMidRun = await planTool1.execute({
      action: 'create_task',
      subject: 'Mid-run review',
      description: 'Review t1 while team is running',
      assignee: 'rev',
      dependencies: ['t1'],
      kind: 'review',
      objective: 'Verify t1',
      acceptance: ['t1 verified'],
    }, capExec1)
    assert.equal(addedMidRun.task_id, 't2')
    assert.equal(addedMidRun.status, 'pending')

    // Verify edit_batch is still staged-only
    await assert.rejects(
      () => planTool1.execute({ action: 'edit_batch', operations: [{ action: 'add_task', subject: 'x' }] }, capExec1),
      /already running/,
    )

    // Complete t1 -> t2 (review) fails -> repair t3 completes; default autoReReview=false must NOT auto-create t4
    const eng1 = h1.agents.get('child-1')
    const rev1 = h1.agents.get('child-2')
    eng1.status = 'running'
    const c1 = await taskTool1.execute({ action: 'claim', task_id: 't1' }, { agent: eng1, signal: SIGNAL() })
    await taskTool1.execute({ action: 'update', task_id: 't1', attempt_id: c1.attempt_id, status: 'in_progress' }, { agent: eng1, signal: SIGNAL() })
    await taskTool1.execute({
      action: 'update', task_id: 't1', attempt_id: c1.attempt_id, status: 'completed',
      changedPaths: ['docs/selftest-v3/a.md'],
      acceptanceResults: [{ criterion: 'a1', status: 'passed' }],
      commandsRun: [{ command: 'echo ok', status: 'passed', exitCode: 0 }],
    }, { agent: eng1, signal: SIGNAL() })
    eng1.status = 'idle'

    rev1.status = 'running'
    const c2 = await taskTool1.execute({ action: 'claim', task_id: 't2' }, { agent: rev1, signal: SIGNAL() })
    await taskTool1.execute({ action: 'update', task_id: 't2', attempt_id: c2.attempt_id, status: 'in_progress' }, { agent: rev1, signal: SIGNAL() })
    await taskTool1.execute({
      action: 'update', task_id: 't2', attempt_id: c2.attempt_id, status: 'failed', verdict: 'needs_revision',
      findings: [{ id: 'F-1', severity: 'medium', file: 'docs/selftest-v3/a.md', problem: 'p', requiredFix: 'fix a.md' }],
    }, { agent: rev1, signal: SIGNAL() })
    rev1.status = 'idle'

    eng1.status = 'running'
    const c3 = await taskTool1.execute({ action: 'claim', task_id: 't3' }, { agent: eng1, signal: SIGNAL() })
    await taskTool1.execute({ action: 'update', task_id: 't3', attempt_id: c3.attempt_id, status: 'in_progress' }, { agent: eng1, signal: SIGNAL() })
    await taskTool1.execute({
      action: 'update', task_id: 't3', attempt_id: c3.attempt_id, status: 'completed',
      changedPaths: ['docs/selftest-v3/a.md'],
      acceptanceResults: [{ criterion: '[F-1] fix a.md', status: 'passed' }],
      commandsRun: [{ command: 'echo ok', status: 'passed', exitCode: 0 }],
    }, { agent: eng1, signal: SIGNAL() })
    eng1.status = 'idle'

    const snap1 = await stateMod.readTeam(join(ws, '.teams-x-1'), 'p3-default')
    assert.equal(snap1.tasks.length, 3, 'default autoReReview=false must not auto-derive a re-review task')

    // 2) With autoReReview=true: completing repair t3 derives dependent re-review t4 and kicks rev.
    const h2 = makeHarness(ws)
    toolsMod.registerTeamsXTools(h2.ctx, {
      stateDir: '.teams-x-2',
      memberProvider: 'mock-spawn',
      maxMembers: 4,
      repairLoop: { autoReReview: true },
    })
    const cap2 = h2.makeAgent('cap-2', ws)
    h2.agents.set('cap-2', cap2)
    const capExec2 = { agent: cap2, signal: SIGNAL() }
    const teamTool2 = toolByName(h2.registeredTools, 'teamsx_team')
    const planTool2 = toolByName(h2.registeredTools, 'teamsx_plan')
    const taskTool2 = toolByName(h2.registeredTools, 'teamsx_task')

    await teamTool2.execute({ action: 'create', name: 'p3-autoreview', approval: 'automatic' }, capExec2)
    await planTool2.execute({ action: 'add_member', name: 'eng', role: 'engineer' }, capExec2)
    await planTool2.execute({ action: 'add_member', name: 'rev', role: 'reviewer' }, capExec2)
    await planTool2.execute({
      action: 'create_task', subject: 'Work', assignee: 'eng',
      kind: 'implementation', objective: 'obj', inScope: ['docs/selftest-v3/'], acceptance: ['a1'], verify: ['echo ok'],
    }, capExec2)
    await planTool2.execute({
      action: 'create_task', subject: 'Audit work', description: 'Review t1', assignee: 'rev', dependencies: ['t1'],
      kind: 'review', round: 1, objective: 'Verify', acceptance: ['ok'],
    }, capExec2)

    const eng2 = h2.agents.get('child-1')
    const rev2 = h2.agents.get('child-2')
    eng2.status = 'running'
    const a1 = await taskTool2.execute({ action: 'claim', task_id: 't1' }, { agent: eng2, signal: SIGNAL() })
    await taskTool2.execute({ action: 'update', task_id: 't1', attempt_id: a1.attempt_id, status: 'in_progress' }, { agent: eng2, signal: SIGNAL() })
    await taskTool2.execute({
      action: 'update', task_id: 't1', attempt_id: a1.attempt_id, status: 'completed',
      changedPaths: ['docs/selftest-v3/a.md'],
      acceptanceResults: [{ criterion: 'a1', status: 'passed' }],
      commandsRun: [{ command: 'echo ok', status: 'passed', exitCode: 0 }],
    }, { agent: eng2, signal: SIGNAL() })
    eng2.status = 'idle'

    rev2.status = 'running'
    const a2 = await taskTool2.execute({ action: 'claim', task_id: 't2' }, { agent: rev2, signal: SIGNAL() })
    await taskTool2.execute({ action: 'update', task_id: 't2', attempt_id: a2.attempt_id, status: 'in_progress' }, { agent: rev2, signal: SIGNAL() })
    await taskTool2.execute({
      action: 'update', task_id: 't2', attempt_id: a2.attempt_id, status: 'failed', verdict: 'needs_revision',
      findings: [{ id: 'F-1', severity: 'medium', file: 'docs/selftest-v3/a.md', problem: 'p', requiredFix: 'fix a.md' }],
    }, { agent: rev2, signal: SIGNAL() })
    rev2.status = 'idle'

    eng2.status = 'running'
    const a3 = await taskTool2.execute({ action: 'claim', task_id: 't3' }, { agent: eng2, signal: SIGNAL() })
    await taskTool2.execute({ action: 'update', task_id: 't3', attempt_id: a3.attempt_id, status: 'in_progress' }, { agent: eng2, signal: SIGNAL() })
    await taskTool2.execute({
      action: 'update', task_id: 't3', attempt_id: a3.attempt_id, status: 'completed',
      changedPaths: ['docs/selftest-v3/a.md'],
      acceptanceResults: [{ criterion: '[F-1] fix a.md', status: 'passed' }],
      commandsRun: [{ command: 'echo ok', status: 'passed', exitCode: 0 }],
    }, { agent: eng2, signal: SIGNAL() })
    eng2.status = 'idle'

    const snap2 = await stateMod.readTeam(join(ws, '.teams-x-2'), 'p3-autoreview')
    const t4 = snap2.tasks.find((t) => t.id === 't4')
    assert.ok(t4, 'autoReReview=true must derive t4 on repair completion')
    assert.equal(t4.kind, 'review')
    assert.deepEqual(t4.dependencies, ['t3'])
    assert.equal(t4.assignee, 'rev')
    assert.equal(t4.round, 2)
    assert.equal(t4.status, 'claimed', 'idle reviewer should be kicked immediately for derived re-review')
  } finally {
    await rm(ws, { recursive: true, force: true })
  }
})

test('P-4: deriveRepairTask narrows inScope, inherits outOfScope, skips actionable=false, and avoids parent-dir expansion', () => {
  const now = Date.now()
  const upstream = {
    id: 't2',
    subject: 'Run checks',
    status: 'completed',
    assignee: 'runner',
    dependencies: [],
    kind: 'verification',
    inScope: ['docs/selftest-v3/01-verify.md'],
    outOfScope: ['package.json', 'src/'],
    verify: ['npm run test:v2'],
    createdAt: now,
    updatedAt: now,
  }
  const failedReview = {
    id: 't3',
    subject: 'Audit checks',
    description: 'Review t2',
    status: 'failed',
    assignee: 'auditor',
    dependencies: ['t2'],
    kind: 'review',
    round: 1,
    outOfScope: ['README.md'],
    createdAt: now,
    updatedAt: now,
  }
  const findings = [
    {
      id: 'F-01',
      severity: 'medium',
      file: 'docs/selftest-v3/01-verify.md',
      problem: 'Missing section 0',
      requiredFix: 'Add section 0 to 01-verify.md',
    },
    {
      id: 'F-02',
      severity: 'medium',
      file: 'package.json',
      problem: 'Version mismatch noted for product follow-up',
      requiredFix: 'Record only in 03-review.md; do not edit package.json',
      actionable: false,
    },
    {
      id: 'F-03',
      severity: 'medium',
      file: 'src/scheduler.ts',
      problem: 'Blocked by upstream outOfScope',
      requiredFix: 'Should be excluded because src/ is outOfScope',
    },
  ]

  const repair = schedulerMod.deriveRepairTask(failedReview, findings, 3, [upstream, failedReview])
  assert.deepEqual(repair.outOfScope, ['README.md', 'package.json', 'src/'])
  assert.deepEqual(repair.inScope, ['docs/selftest-v3/01-verify.md'])
  assert.ok(!repair.inScope.includes('docs/selftest-v3/'), 'must not auto-expand finding.file to parent directory')
  assert.ok(!repair.inScope.includes('package.json'), 'must exclude outOfScope and actionable=false files')
  assert.ok(!repair.inScope.includes('src/scheduler.ts'), 'must exclude files inside upstream outOfScope')
  assert.deepEqual(repair.acceptance, [
    '[F-01] Add section 0 to 01-verify.md',
    '[F-03] Should be excluded because src/ is outOfScope',
  ])
})

test('P-5: repair loop allows full 3 rounds from round=1 review and stops at 4th failure', async () => {
  const now = Date.now()
  // 1) Explicit 1-based round progression: review round 1 -> repair 1 -> review 2 -> repair 2 -> review 3 -> repair 3 -> review 4 stops.
  const r1 = { id: 't2', subject: 'Review', description: 'r1', status: 'failed', dependencies: [], kind: 'review', round: 1, createdAt: now, updatedAt: now }
  assert.equal(schedulerMod.hasReachedRoundLimit(r1, 3, [r1]), false)
  const rep1 = schedulerMod.deriveRepairTask(r1, [{ id: 'f1', severity: 'medium', problem: 'p', requiredFix: 'q' }], 2, [r1])
  assert.equal(rep1.round, 1)

  const r2 = { id: 't4', subject: 'Review', description: 'r2', status: 'failed', dependencies: [rep1.id], kind: 'review', round: 2, createdAt: now, updatedAt: now }
  assert.equal(schedulerMod.hasReachedRoundLimit(r2, 3, [r1, rep1, r2]), false)
  const rep2 = schedulerMod.deriveRepairTask(r2, [{ id: 'f2', severity: 'medium', problem: 'p', requiredFix: 'q' }], 4, [r1, rep1, r2])
  assert.equal(rep2.round, 2)

  const r3 = { id: 't6', subject: 'Review', description: 'r3', status: 'failed', dependencies: [rep2.id], kind: 'review', round: 3, createdAt: now, updatedAt: now }
  assert.equal(schedulerMod.hasReachedRoundLimit(r3, 3, [r1, rep1, r2, rep2, r3]), false)
  const rep3 = schedulerMod.deriveRepairTask(r3, [{ id: 'f3', severity: 'medium', problem: 'p', requiredFix: 'q' }], 6, [r1, rep1, r2, rep2, r3])
  assert.equal(rep3.round, 3)

  // 2) Even when review omits `round`, 3 prior repair ancestors hit maxRounds=3.
  const r4NoRound = { id: 't8', subject: 'Review', description: 'r4', status: 'failed', dependencies: [rep3.id], kind: 'review', createdAt: now, updatedAt: now }
  assert.equal(schedulerMod.hasReachedRoundLimit(r4NoRound, 3, [r1, rep1, r2, rep2, r3, rep3, r4NoRound]), true)

  // 3) Runtime triggerRepairLoop logs repair-round-limit at 4th failure and does not derive a 4th repair.
  const ws = await mkdtemp(join(tmpdir(), 'teamsx-p5-'))
  try {
    const h = makeHarness(ws)
    toolsMod.registerTeamsXTools(h.ctx, { stateDir: '.teams-x', memberProvider: 'mock-spawn', maxMembers: 4 })
    const cap = h.makeAgent('cap-p5', ws)
    h.agents.set('cap-p5', cap)
    const rootDir = join(ws, '.teams-x')
    await stateMod.createTeamDir(rootDir, {
      name: 'p5-limit',
      id: 'p5-limit',
      captainSessionId: 'cap-p5',
      createdAt: now,
      phase: 'running',
      taskSeq: 8,
      members: [],
      tasks: [
        r1,
        { ...rep1, status: 'completed' },
        r2,
        { ...rep2, status: 'completed' },
        r3,
        { ...rep3, status: 'completed' },
        { ...r4NoRound, status: 'in_progress' },
      ],
    })
    const taskTool = toolByName(h.registeredTools, 'teamsx_task')
    await taskTool.execute({
      action: 'update',
      task_id: 't8',
      status: 'failed',
      verdict: 'needs_revision',
      findings: [{ id: 'f4', severity: 'high', problem: 'still broken', requiredFix: 'manual fix' }],
    }, { agent: cap, signal: SIGNAL() })

    const after = await stateMod.readTeam(rootDir, 'p5-limit')
    assert.equal(after.tasks.length, 7, 'must not derive a 4th repair beyond maxRounds=3')
  } finally {
    await rm(ws, { recursive: true, force: true })
  }
})
