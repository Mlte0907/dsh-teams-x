import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('..', import.meta.url))
const membersMod = await import(join(root, 'lib', 'members.js'))
const stateMod = await import(join(root, 'lib', 'state.js'))

const SAMPLE_YAML = `
- insert:
    - id: preset-agentx-orchestrator
      config:
        plugins:
          - id: delegation
            config:
              - id: tool-delegate-executor
                name: '@deepseek-ai/dsh-tool-subagent'
                config:
                  provider: spawn
                  toolName: delegate_executor
                  agentPreset: agentx-worker
                  agentOptions:
                    provider: workbuddy
                    model: hy4free
                  maxDepth: 1
              - id: tool-delegate-researcher
                name: '@deepseek-ai/dsh-tool-subagent'
                config:
                  provider: spawn
                  toolName: delegate_researcher
                  agentPreset: agentx-research
                  agentOptions:
                    provider: "tokenrouter"
                    model: 'deepseek/deepseek-v4.1-flash-1214-free' # comment
                  maxDepth: 1
              - id: tool-no-options
                config:
                  agentPreset: no-options-preset
                  maxDepth: 1
`

test('parseAgentXPresetRoute extracts worker and researcher routes and ignores unknown presets', () => {
  assert.deepEqual(
    membersMod.parseAgentXPresetRoute(SAMPLE_YAML, 'agentx-worker'),
    { provider: 'workbuddy', model: 'hy4free' },
  )
  assert.deepEqual(
    membersMod.parseAgentXPresetRoute(SAMPLE_YAML, 'agentx-research'),
    { provider: 'tokenrouter', model: 'deepseek/deepseek-v4.1-flash-1214-free' },
  )
  assert.equal(membersMod.parseAgentXPresetRoute(SAMPLE_YAML, 'no-options-preset'), undefined)
  assert.equal(membersMod.parseAgentXPresetRoute(SAMPLE_YAML, 'unknown-preset'), undefined)
  assert.equal(membersMod.parseAgentXPresetRoute(SAMPLE_YAML, ''), undefined)
})

test('resolveAgentXPresetRoute reads explicit patchPath', async () => {
  const tmp = await mkdtemp(join(tmpdir(), 'teamsx-agentx-'))
  try {
    const patchPath = join(tmp, 'agentx-orchestrator.patch.yml')
    await writeFile(patchPath, SAMPLE_YAML, 'utf8')
    assert.deepEqual(
      membersMod.resolveAgentXPresetRoute('agentx-worker', { patchPath }),
      { provider: 'workbuddy', model: 'hy4free' },
    )
    assert.deepEqual(
      membersMod.resolveAgentXPresetRoute('agentx-research', { patchPath }),
      { provider: 'tokenrouter', model: 'deepseek/deepseek-v4.1-flash-1214-free' },
    )
    assert.equal(membersMod.resolveAgentXPresetRoute('non-existent', { patchPath }), undefined)
  } finally {
    await rm(tmp, { recursive: true, force: true })
  }
})

test('resolveMemberLlmSelection uses AgentX preset route when omitted, allows explicit override, and falls back to captain', async () => {
  const calls = []
  const ctx = {
    llm: {
      async resolveCallConfig(cfg) {
        calls.push(cfg)
        return {
          provider: cfg.provider,
          model: cfg.model,
          ...(cfg.reasoningEffort ? { reasoningEffort: cfg.reasoningEffort } : {}),
        }
      },
    },
  }
  const captain = {
    options: { provider: 'workbuddy', model: 'glm-5.3-flash' },
    session: {
      requestHeader: () => ({
        config: { provider: 'workbuddy', model: 'glm-5.3-flash', reasoningEffort: 'medium' },
      }),
    },
  }

  // Note: resolveAgentXPresetRoute resolves sibling dsh-agent-x via Node resolution.
  // Verify either resolved AgentX route or fallback if running without dsh-agent-x installed.
  const workerResolved = membersMod.resolveAgentXPresetRoute('agentx-worker')
  const researchResolved = membersMod.resolveAgentXPresetRoute('agentx-research')

  const selWorker = await membersMod.resolveMemberLlmSelection(ctx, captain, { preset: 'agentx-worker' })
  if (workerResolved) {
    assert.deepEqual(selWorker, { provider: workerResolved.provider, model: workerResolved.model })
    assert.equal(selWorker.reasoningEffort, undefined)
  } else {
    assert.deepEqual(selWorker, { provider: 'workbuddy', model: 'glm-5.3-flash', reasoningEffort: 'medium' })
  }

  const selResearch = await membersMod.resolveMemberLlmSelection(ctx, captain, { preset: 'agentx-research' })
  if (researchResolved) {
    assert.deepEqual(selResearch, { provider: researchResolved.provider, model: researchResolved.model })
    assert.equal(selResearch.reasoningEffort, undefined)
  } else {
    assert.deepEqual(selResearch, { provider: 'workbuddy', model: 'glm-5.3-flash', reasoningEffort: 'medium' })
  }

  // Explicit provider/model overrides preset route
  const selExplicit = await membersMod.resolveMemberLlmSelection(ctx, captain, {
    preset: 'agentx-research',
    provider: 'custom-prov',
    model: 'custom-model',
  })
  assert.deepEqual(selExplicit, { provider: 'custom-prov', model: 'custom-model' })

  // Unknown preset falls back to captain route and keeps reasoningEffort
  const selUnknown = await membersMod.resolveMemberLlmSelection(ctx, captain, { preset: 'unknown-preset-xyz' })
  assert.deepEqual(selUnknown, { provider: 'workbuddy', model: 'glm-5.3-flash', reasoningEffort: 'medium' })
  assert.ok(calls.length >= 4)
})

test('cold-resume with undefined descriptor agentProvider/agentModel still applies member tool restrictions', async () => {
  const cwd = await mkdtemp(join(tmpdir(), 'teamsx-cold-resume-'))
  try {
    const stateDir = '.teams-x'
    const stateRoot = join(cwd, stateDir)
    const team = {
      id: 'team-cold',
      name: 'team-cold',
      description: 'cold resume test',
      captainSessionId: 'captain-1',
      createdAt: Date.now(),
      phase: 'running',
      taskSeq: 0,
      tasks: [],
      members: [
        {
          id: 'child-1',
          name: 'scout',
          role: 'researcher',
          preset: 'agentx-research',
          provider: 'tokenrouter',
          model: 'deepseek/deepseek-v4.1-flash-1214-free',
          joinedAt: Date.now(),
          status: 'idle',
        },
      ],
    }
    await mkdir(join(stateRoot, team.id), { recursive: true })
    await stateMod.writeTeam(stateRoot, team)

    const listeners = new Map()
    const ctx = {
      logger: { debug: () => {}, info: () => {}, warn: () => {}, error: () => {} },
      on: (event, fn) => {
        const list = listeners.get(event) ?? []
        list.push(fn)
        listeners.set(event, list)
        return () => {}
      },
    }
    const runtime = membersMod.installMemberSelectionRuntime(ctx, stateDir, undefined, undefined, { denyMemberWrite: true })

    const restricted = []
    const sections = []
    const childCtx = {
      tools: { restrict: (rule) => restricted.push(rule) },
      systemPrompt: { section: (s) => sections.push(s), getSectionOrder: () => 10 },
      logger: { debug: () => {}, info: () => {}, warn: () => {}, error: () => {} },
      on: () => () => {},
      get: (name) => (name === 'tools' ? childCtx.tools : name === 'systemPrompt' ? childCtx.systemPrompt : undefined),
    }
    const childAgent = {
      id: 'child-1',
      status: 'idle',
      ctx: childCtx,
      session: {
        id: 'child-1',
        header: { id: 'child-1', cwd, parentSession: 'captain-1' },
        ownEvents: () => [
          {
            type: 'subagent/descriptor',
            data: {
              version: 3,
              mode: 'continuable',
              provider: 'spawn',
              label: 'teamsx:team-cold:scout',
              // agentProvider & agentModel intentionally omitted (matches DSH 0.3.0-rc.4 runtime)
            },
          },
        ],
      },
      model: { select: () => {}, current: () => ({ provider: 'tokenrouter', model: 'deepseek/deepseek-v4.1-flash-1214-free' }) },
      whenIdle: async () => {},
    }

    for (const fn of listeners.get('agent/created') ?? []) {
      fn({ agent: childAgent })
    }

    assert.equal(restricted.length, 1, 'expected tools.restrict to run on cold-resume')
    assert.deepEqual(restricted[0].deny, ['teamsx_team', 'teamsx_plan', 'memory_write'])
    assert.equal(sections.length, 1, 'expected member persona section to be installed on cold-resume')
    runtime.dispose()
  } finally {
    await rm(cwd, { recursive: true, force: true })
  }
})

test('memberWelcome forbids calling tools or preparing work during join turn', () => {
  const msg = membersMod.memberWelcome(
    { name: 'demo', tasks: [{ id: 't1', assignee: 'worker', status: 'pending' }] },
    'worker',
  )
  assert.match(msg, /Do not call any tools/i)
  assert.match(msg, /do not start any preparation work/i)
  assert.match(msg, /1 pending task\(s\) assigned to you/i)
})
