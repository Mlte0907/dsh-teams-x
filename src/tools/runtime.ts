/**
 * Shared runtime and state-mutation operations for the 6 converged TeamsX v2
 * tools and the Web surface.
 * @module dsh-teams-x/tools/runtime
 */

import type { Context } from '@deepseek-ai/cordis'
import type { Agent } from '@deepseek-ai/dsh-agent'
import { createUserMessage } from '@deepseek-ai/dsh-llm'
import type { SessionId } from '@deepseek-ai/dsh-session'
import type { ToolRunContext } from '@deepseek-ai/dsh-tools'
import { randomUUID } from 'node:crypto'
import { join } from 'node:path'
import { readTokenUsage, releaseActivations } from '../compat.ts'
import { teamsXNoticeSource } from '../message-source.ts'
import {
  acknowledgeMailbox,
  appendMailbox,
  appendTaskProgress,
  appendTeamOperation,
  archiveTeamDir,
  beginTaskAttempt,
  buildMemberByNameIndex,
  cancelUnfinishedTask,
  CAPTAIN_KEY,
  createMessage,
  createTeamDir,
  findMemberByName,
  findTeamByParticipant,
  invalidateTaskAttempt,
  listTeamsForParticipant,
  readTaskArtifact,
  readTeam,
  readUnreadMailbox,
  recordRetiredMemberIds,
  reindexTeam,
  releaseMailboxDelivery,
  sanitizeKey,
  stateRootDiagnostics,
  unsatisfiedDependencies,
  withTeamLock,
  writeTaskArtifact,
  writeTeam,
} from '../state.ts'
import { appendTeamEvent, captainSessionOf, messageEventContent } from '../events.ts'
import {
  evaluateQualityCompletion,
  isQualityKind,
  normalizeBlankOptionalTaskFields,
  taskKindOf,
  transitionError,
  validateCreateTask,
} from '../quality.ts'
import {
  cancelSupersededRepairSiblings,
  installTeamScheduler,
  verdictRequiresRepair,
  type RepairLoopConfig,
} from '../scheduler.ts'
import {
  deliverToMember,
  installMemberSelectionRuntime,
  installRetiredMemberGuard,
  interruptMember,
  memberActivity,
  resolveMemberLlmSelection,
  spawnMember,
  steerCaptainReport,
  validateMemberLlmSelections,
  type MemberRuntimeConfig,
} from '../members.ts'
import type { StagedPlanMutation } from '../snapshot-types.ts'
import {
  TERMINAL_TASK_STATUSES,
  type AcceptanceResult,
  type CommandResult,
  type MemberContextMode,
  type ReviewFinding,
  type ReviewVerdict,
  type TaskKind,
  type TaskStatus,
  type TeamMember,
  type TeamMemoryHint,
  type TeamState,
  type TeamTask,
} from '../types.ts'
import {
  TeamsXMemoryBridge,
  type MemoryBridgeConfig,
  type PromotedMemoryRef,
} from '../memory-bridge.ts'
import {
  parseProfileInvocation,
  resolveTeamProfile,
  type NormalizedTeamProfile,
  type TeamProfileConfig,
} from '../profiles.ts'

/** Resolved plugin config consumed by the tools. */
export interface ToolsConfig {
  stateDir: string
  memberProvider: string
  memberModel?: string
  executionPrompt?: string
  fallback?: { provider: string; model: string }
  memberMaxDepth?: number
  maxMembers: number
  profiles?: Record<string, TeamProfileConfig>
  repairLoop?: RepairLoopConfig
  memoryBridge?: MemoryBridgeConfig
}

export type { StagedPlanMutation } from '../snapshot-types.ts'

/** Hard cap on one browser edit batch. */
export const MAX_STAGED_PLAN_MUTATIONS = 64

/** Strict runtime validation for browser-supplied staged-plan mutations. */
export function parseStagedPlanMutations(input: unknown): StagedPlanMutation[] {
  if (!Array.isArray(input) || input.length === 0) {
    throw new Error('at least one staged plan operation is required')
  }
  if (input.length > MAX_STAGED_PLAN_MUTATIONS) {
    throw new Error(`too many staged plan operations in one batch (limit ${MAX_STAGED_PLAN_MUTATIONS})`)
  }
  const nonEmpty = (value: unknown, label: string, index: number): string => {
    if (typeof value !== 'string' || value.trim() === '') {
      throw new Error(`mutation ${index}: "${label}" must be a non-empty string`)
    }
    return value
  }
  const optionalStringOrNull = (value: unknown): string | null | undefined => (
    value === null ? null : typeof value === 'string' && value.trim() !== '' ? value : undefined
  )
  const dependencies = (value: unknown, index: number): string[] => {
    if (!Array.isArray(value) || value.some((item) => typeof item !== 'string')) {
      throw new Error(`mutation ${index}: "dependencies" must be an array of strings`)
    }
    return value as string[]
  }
  return input.map((raw, index) => {
    if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) {
      throw new Error(`mutation ${index} is not an object`)
    }
    const mutation = raw as Record<string, unknown>
    switch (mutation['action']) {
      case 'update_member':
        return {
          action: 'update_member' as const,
          memberName: nonEmpty(mutation['memberName'], 'memberName', index),
          provider: nonEmpty(mutation['provider'], 'provider', index),
          model: nonEmpty(mutation['model'], 'model', index),
          role: optionalStringOrNull(mutation['role']),
          reasoningEffort: optionalStringOrNull(mutation['reasoningEffort']),
          executionPrompt: optionalStringOrNull(mutation['executionPrompt']),
        }
      case 'update_task':
        return {
          action: 'update_task' as const,
          taskId: nonEmpty(mutation['taskId'], 'taskId', index),
          subject: nonEmpty(mutation['subject'], 'subject', index),
          description: optionalStringOrNull(mutation['description']),
          assignee: optionalStringOrNull(mutation['assignee']),
          dependencies: dependencies(mutation['dependencies'], index),
        }
      case 'add_task':
        return {
          action: 'add_task' as const,
          subject: nonEmpty(mutation['subject'], 'subject', index),
          description: optionalStringOrNull(mutation['description']),
          assignee: optionalStringOrNull(mutation['assignee']),
          dependencies: dependencies(mutation['dependencies'], index),
        }
      case 'remove_task':
        return { action: 'remove_task' as const, taskId: nonEmpty(mutation['taskId'], 'taskId', index) }
      case 'remove_member':
        return { action: 'remove_member' as const, memberName: nonEmpty(mutation['memberName'], 'memberName', index) }
      default:
        throw new Error(`mutation ${index} has unknown action ${JSON.stringify(mutation['action'])}`)
    }
  })
}

export interface ApproveOptions {
  readonly via?: 'tool' | 'web'
  readonly confirmation?: string
}

export interface EditPlanOptions {
  readonly via?: 'tool' | 'web'
}

/** Runtime bridge shared by model-facing tools and the Web surface. */
export interface TeamsXRuntime {
  updateStagedPlan(captain: Agent, teamId: string, mutation: StagedPlanMutation, signal?: AbortSignal, opts?: EditPlanOptions): Promise<TeamState>
  updateStagedPlanBatch(captain: Agent, teamId: string, mutations: readonly StagedPlanMutation[], signal?: AbortSignal, opts?: EditPlanOptions): Promise<TeamState>
  approveStagedTeam(captain: Agent, teamId: string, signal?: AbortSignal, opts?: ApproveOptions): Promise<{ teamId: string; members: number; tasks: number }>
  continueStagedPlanning(captain: Agent, teamId: string): Promise<{ teamId: string; alreadyWaiting: boolean }>
  discardStagedTeam(captain: Agent, teamId: string): Promise<{ teamId: string }>
}

export function requireCaptain(exec: ToolRunContext): Agent {
  if (!exec.agent) {
    throw new Error('teamsx tools require a calling agent (exec.agent was undefined)')
  }
  return exec.agent
}

export function workspaceOf(agent: Agent): string {
  return agent.session.header.cwd ?? process.cwd()
}

export function stateRootOf(workspace: string, config: ToolsConfig): string {
  return join(workspace, config.stateDir)
}

export function teamLockKey(stateRoot: string, teamId: string): string {
  return `team:${stateRoot}:${teamId}`
}

export function captainLockKey(stateRoot: string, captainId: string): string {
  return `captain:${stateRoot}:${captainId}`
}

async function authorizationMissHint(stateRoot: string): Promise<string> {
  const diagnostics = await stateRootDiagnostics(stateRoot)
  if (diagnostics.length === 0) return ''
  const lines = diagnostics.map((entry) => entry.valid
    ? entry.id
    : `${entry.id} (unusable: ${entry.error ?? 'unreadable'})`)
  return ` State root ${stateRoot} contains: ${lines.join(', ')}.`
}

export async function requireCaptainTeam(workspace: string, config: ToolsConfig, captain: Agent): Promise<TeamState> {
  const stateRoot = stateRootOf(workspace, config)
  const team = await findTeamByParticipant(stateRoot, captain.id)
  if (team === undefined || team.captainSessionId !== captain.id) {
    throw new Error(`you are not leading any team yet — call teamsx_team(action="create") first.${await authorizationMissHint(stateRoot)}`)
  }
  return team
}

export async function requireParticipantTeam(workspace: string, config: ToolsConfig, caller: Agent): Promise<TeamState> {
  const stateRoot = stateRootOf(workspace, config)
  const team = await findTeamByParticipant(stateRoot, caller.id)
  if (team === undefined) {
    throw new Error(`you do not lead or belong to any active team yet.${await authorizationMissHint(stateRoot)}`)
  }
  return team
}

type ParticipantIdentity =
  | { kind: 'captain'; name: typeof CAPTAIN_KEY }
  | { kind: 'member'; name: string }

function participantIdentityOf(team: TeamState, agentId: string): ParticipantIdentity | undefined {
  if (team.captainSessionId === agentId) return { kind: 'captain', name: CAPTAIN_KEY }
  const member = team.members.find((candidate) => candidate.id === agentId && candidate.status !== 'removed')
  return member === undefined ? undefined : { kind: 'member', name: member.name }
}

async function requireFreshTeam(stateRoot: string, teamId: string): Promise<TeamState> {
  const fresh = await readTeam(stateRoot, teamId)
  if (fresh === undefined) throw new Error(`team "${teamId}" is no longer active`)
  return fresh
}

export async function requireFreshCaptainTeam(
  stateRoot: string,
  teamId: string,
  captainId: string,
): Promise<TeamState> {
  const fresh = await requireFreshTeam(stateRoot, teamId)
  if (fresh.captainSessionId !== captainId) {
    throw new Error(`only the captain of team "${fresh.name}" may perform this operation`)
  }
  return fresh
}

async function requireFreshParticipant(
  stateRoot: string,
  teamId: string,
  callerId: string,
): Promise<{ team: TeamState; identity: ParticipantIdentity }> {
  const fresh = await requireFreshTeam(stateRoot, teamId)
  const identity = participantIdentityOf(fresh, callerId)
  if (identity === undefined) throw new Error(`you are no longer an active participant in team "${fresh.name}"`)
  return { team: fresh, identity }
}

export function requireMember(team: TeamState, name: string): TeamMember {
  const index = buildMemberByNameIndex(team.members)
  const member = findMemberByName(index, name)
  if (member === undefined) {
    throw new Error(`no active member named "${name}" in team "${team.name}"`)
  }
  return member
}

export function requireTask(team: TeamState, taskId: string): TeamTask {
  const task = team.tasks.find((candidate) => candidate.id === taskId)
  if (task === undefined) {
    throw new Error(`no task "${taskId}" in team "${team.name}" — use teamsx_status to list tasks`)
  }
  return task
}

export function requireStagedTeam(team: TeamState): void {
  if (team.phase !== 'staged') {
    throw new Error(`team "${team.name}" is already running; its plan can no longer be edited`)
  }
  if (team.halted === true) throw new Error(`team "${team.name}" is halted, not awaiting plan approval`)
}

function trimmedOptional(value: string | null | undefined): string | undefined {
  const trimmed = value?.trim()
  return trimmed === undefined || trimmed === '' ? undefined : trimmed
}

function validateStagedGraph(team: TeamState, requireRunnable: boolean): void {
  const members = team.members.filter((member) => member.status !== 'removed')
  if (requireRunnable && members.length === 0) throw new Error('add at least one member before approving the plan')
  if (requireRunnable && team.tasks.length === 0) throw new Error('add at least one task before approving the plan')
  const memberNames = new Set(members.map((member) => member.name))
  const taskIds = new Set(team.tasks.map((task) => task.id))
  for (const task of team.tasks) {
    if (task.subject.trim() === '') throw new Error(`task "${task.id}" must have a subject`)
    if (task.assignee !== undefined && task.assignee !== CAPTAIN_KEY && !memberNames.has(task.assignee)) {
      throw new Error(`task "${task.id}" assignee "${task.assignee}" is not an active member`)
    }
    for (const dependency of task.dependencies) {
      if (dependency === task.id) throw new Error(`task "${task.id}" cannot depend on itself`)
      if (!taskIds.has(dependency)) throw new Error(`task "${task.id}" depends on unknown task "${dependency}"`)
    }
  }
  const visiting = new Set<string>()
  const visited = new Set<string>()
  const byId = new Map(team.tasks.map((task) => [task.id, task]))
  const visit = (taskId: string): void => {
    if (visiting.has(taskId)) throw new Error(`task dependency graph contains a cycle at "${taskId}"`)
    if (visited.has(taskId)) return
    visiting.add(taskId)
    for (const dependency of byId.get(taskId)?.dependencies ?? []) visit(dependency)
    visiting.delete(taskId)
    visited.add(taskId)
  }
  for (const task of team.tasks) visit(task.id)
}

function memberOpenTask(team: TeamState, memberName: string, exceptTaskId?: string): TeamTask | undefined {
  return team.tasks.find((task) => task.id !== exceptTaskId
    && task.assignee === memberName
    && (task.status === 'claimed' || task.status === 'in_progress'))
}

function captainOpenTask(team: TeamState, exceptTaskId?: string): TeamTask | undefined {
  return team.tasks.find((task) => task.id !== exceptTaskId
    && (task.assignee === CAPTAIN_KEY || task.takenOverBy === 'captain')
    && !TERMINAL_TASK_STATUSES.includes(task.status))
}

async function waitForMemberIdle(ctx: Context, member: TeamMember, signal: AbortSignal): Promise<void> {
  if (member.id === '') return
  const live = ctx.agents.get(member.id as SessionId)
  if (live === undefined) return
  if (signal.aborted) throw signal.reason
  let onAbort!: () => void
  const aborted = new Promise<never>((_resolve, reject) => {
    onAbort = () => reject(signal.reason ?? new Error('task reassignment was cancelled'))
    signal.addEventListener('abort', onAbort, { once: true })
  })
  try {
    await Promise.race([live.whenIdle(), aborted])
  } finally {
    signal.removeEventListener('abort', onAbort)
  }
}

async function stopTeamMemberActivations(
  ctx: Context,
  captain: Agent,
  members: readonly TeamMember[],
): Promise<void> {
  const activeMembers = members.filter((member) => member.id !== '' && member.status !== 'removed')
  const memberIds = activeMembers.map((member) => member.id as SessionId)
  if (memberIds.length === 0) return

  for (const memberId of memberIds) interruptMember(ctx, captain, memberId)
  try {
    await releaseActivations(ctx, captain, memberIds)
  } catch (error: unknown) {
    ctx.logger.warn(`teams-x: failed to drain halted members: ${String(error)}`)
    throw error
  }
}

export async function haltTeamWork(input: {
  ctx: Context
  stateRoot: string
  teamId: string
  captain: Agent
  via?: 'tool' | 'web'
  signal?: AbortSignal
}): Promise<{ teamName: string; cancelledTasks: number; alreadyHalted: boolean }> {
  const via = input.via ?? 'web'
  const halted = await withTeamLock(teamLockKey(input.stateRoot, input.teamId), async () => {
    const fresh = await requireFreshCaptainTeam(input.stateRoot, input.teamId, input.captain.id)
    if (fresh.halted === true) {
      return {
        teamName: fresh.name,
        cancelledTasks: fresh.tasks.filter((task) => task.status === 'cancelled').length,
        alreadyHalted: true,
        members: fresh.members.filter((member) => member.id !== '' && member.status !== 'removed').map((member) => ({ ...member })),
      }
    }
    const now = Date.now()
    let cancelledTasks = 0
    for (const task of fresh.tasks) {
      if (TERMINAL_TASK_STATUSES.includes(task.status)) continue
      cancelUnfinishedTask(task, 'Stopped from the captain chat.')
      cancelledTasks += 1
    }
    for (const member of fresh.members) {
      if (member.status === 'removed') continue
      member.status = 'idle'
    }
    fresh.halted = true
    fresh.haltedAt = now
    await writeTeam(input.stateRoot, fresh)
    await appendTeamOperation(input.stateRoot, fresh.id, {
      actor: via === 'web' ? 'user' : 'captain',
      action: 'team-halted',
      via,
      detail: `${cancelledTasks} task(s) cancelled`,
    })
    appendTeamEvent(input.ctx, captainSessionOf(input.ctx, fresh.captainSessionId, input.captain.session), 'teamsx/team-halted', {
      teamId: fresh.id,
      cancelledTasks,
    })
    return {
      teamName: fresh.name,
      cancelledTasks,
      alreadyHalted: false,
      members: fresh.members.filter((member) => member.id !== '' && member.status !== 'removed').map((member) => ({ ...member })),
    }
  })
  input.captain.cancel({ kind: 'user' }, { keepInbox: true })
  await stopTeamMemberActivations(input.ctx, input.captain, halted.members)
  input.captain.cancel({ kind: 'user' }, { keepInbox: true })
  return {
    teamName: halted.teamName,
    cancelledTasks: halted.cancelledTasks,
    alreadyHalted: halted.alreadyHalted,
  }
}

export function stagedPlanDiscardContext(teamName: string): string {
  return [
    `The user discarded the staged TeamsX plan "${teamName}" from the pre-run review surface.`,
    'That decision is final for this draft: it has been archived, no members were created, and no tasks may run.',
    'Do not call teamsx_team (action="create" or "approve") or recreate a replacement team merely because the old team is no longer active.',
    'Wait for a later explicit user request. If the next user message is unrelated to TeamsX, answer it normally and do not start a team.',
  ].join('\n')
}

export function stagedPlanFeedbackContext(teamName: string): string {
  return [
    `The user selected "return to chat and revise" for the staged TeamsX plan "${teamName}".`,
    'The existing staged plan is still the only draft. Do not create a replacement team, approve it, spawn members, or start work in this turn.',
    'Ask the user one concise question about what should change, then stop and wait for their answer.',
    'After the user answers, revise this same staged roster and DAG with one atomic teamsx_plan(action="edit_batch") call, summarize the revision, and wait for review again.',
  ].join('\n')
}

export function parseFindings(value: unknown): ReviewFinding[] | undefined {
  if (value === undefined) return undefined
  if (!Array.isArray(value)) throw new Error('findings must be an array')
  return value.map((item, index) => {
    if (typeof item !== 'object' || item === null || Array.isArray(item)) {
      throw new Error(`findings[${index}] must be an object`)
    }
    const raw = item as Record<string, unknown>
    if (typeof raw['id'] !== 'string' || raw['id'].trim() === '') throw new Error(`findings[${index}].id is required`)
    if (raw['severity'] !== 'low' && raw['severity'] !== 'medium' && raw['severity'] !== 'high' && raw['severity'] !== 'blocker') {
      throw new Error(`findings[${index}].severity is invalid`)
    }
    if (typeof raw['problem'] !== 'string' || raw['problem'].trim() === '') throw new Error(`findings[${index}].problem is required`)
    if (typeof raw['requiredFix'] !== 'string' || raw['requiredFix'].trim() === '') throw new Error(`findings[${index}].requiredFix is required`)
    return {
      id: raw['id'].trim(),
      severity: raw['severity'],
      problem: raw['problem'],
      requiredFix: raw['requiredFix'],
      ...typeof raw['file'] === 'string' && raw['file'].trim() !== '' ? { file: raw['file'] } : {},
      ...typeof raw['line'] === 'number' ? { line: raw['line'] } : {},
      ...typeof raw['resolved'] === 'boolean' ? { resolved: raw['resolved'] } : {},
      ...typeof raw['actionable'] === 'boolean' ? { actionable: raw['actionable'] } : {},
    }
  })
}

export function parseAcceptanceResults(value: unknown): AcceptanceResult[] | undefined {
  if (value === undefined) return undefined
  if (!Array.isArray(value)) throw new Error('acceptanceResults must be an array')
  return value.map((item, index) => {
    if (typeof item !== 'object' || item === null || Array.isArray(item)) {
      throw new Error(`acceptanceResults[${index}] must be an object`)
    }
    const raw = item as Record<string, unknown>
    if (typeof raw['criterion'] !== 'string' || raw['criterion'].trim() === '') {
      throw new Error(`acceptanceResults[${index}].criterion is required`)
    }
    if (raw['status'] !== 'passed' && raw['status'] !== 'failed') {
      throw new Error(`acceptanceResults[${index}].status must be "passed" or "failed"`)
    }
    return {
      criterion: raw['criterion'],
      status: raw['status'],
      ...typeof raw['evidence'] === 'string' && raw['evidence'].trim() !== '' ? { evidence: raw['evidence'] } : {},
    }
  })
}

export function parseCommandResults(value: unknown): CommandResult[] | undefined {
  if (value === undefined) return undefined
  if (!Array.isArray(value)) throw new Error('commandsRun must be an array')
  return value.map((item, index) => {
    if (typeof item !== 'object' || item === null || Array.isArray(item)) {
      throw new Error(`commandsRun[${index}] must be an object`)
    }
    const raw = item as Record<string, unknown>
    if (typeof raw['command'] !== 'string' || raw['command'].trim() === '') {
      throw new Error(`commandsRun[${index}].command is required`)
    }
    if (raw['status'] !== 'passed' && raw['status'] !== 'failed') {
      throw new Error(`commandsRun[${index}].status must be "passed" or "failed"`)
    }
    return {
      command: raw['command'],
      status: raw['status'],
      ...typeof raw['exitCode'] === 'number' ? { exitCode: raw['exitCode'] } : {},
      ...typeof raw['evidence'] === 'string' && raw['evidence'].trim() !== '' ? { evidence: raw['evidence'] } : {},
    }
  })
}

export interface CreateTeamArgs {
  name: string
  description?: string
  approval?: 'required' | 'automatic'
  profile?: string
}

export interface AddMemberArgs {
  name: string
  role?: string
  context?: MemberContextMode
  provider?: string
  model?: string
  reasoning_effort?: string
  executionPrompt?: string
}

export interface CreateTaskArgs {
  subject: string
  description?: string
  dependencies?: string[]
  assignee?: string
  kind?: TaskKind
  round?: number
  objective?: string
  inScope?: string[]
  outOfScope?: string[]
  acceptance?: string[]
  verify?: string[]
}

export interface UpdateTaskArgs {
  task_id: string
  status?: Exclude<TaskStatus, 'pending' | 'claimed'>
  output?: string
  progress?: string
  objective?: string
  inScope?: string[]
  outOfScope?: string[]
  acceptance?: string[]
  verify?: string[]
  contractNote?: string
  attempt_id?: string
  verdict?: ReviewVerdict
  findings?: unknown
  changedPaths?: string[]
  acceptanceResults?: unknown
  commandsRun?: unknown
}

export interface EditBatchOperationArg {
  action: 'update_member' | 'update_task' | 'add_task' | 'remove_task' | 'remove_member'
  member_name?: string
  task_id?: string
  subject?: string
  description?: string
  assignee?: string
  dependencies?: string[]
  role?: string
  provider?: string
  model?: string
  reasoning_effort?: string
  execution_prompt?: string
}

export interface TeamsXOperations {
  readonly ctx: Context
  readonly config: ToolsConfig
  readonly runtime: TeamsXRuntime
  createTeam(captain: Agent, args: CreateTeamArgs): Promise<{ team_id: string; team_name: string; state_dir: string; phase: string; recalled_memories?: TeamMemoryHint[] }>
  approveTeam(captain: Agent, confirmation: string, signal?: AbortSignal): Promise<{ status: string; team_id: string; members: number; tasks: number }>
  haltTeam(captain: Agent, signal?: AbortSignal): Promise<{ status: string; team_id: string; team_name: string; cancelled_tasks: number; already_halted: boolean }>
  resumeTeam(captain: Agent, reason: string): Promise<{ status: string; team_id: string; reason: string }>
  deleteTeam(captain: Agent, signal?: AbortSignal): Promise<{ deleted: boolean; team_name: string; promoted_memories?: PromotedMemoryRef[] }>
  addMember(captain: Agent, args: AddMemberArgs, signal?: AbortSignal): Promise<{ member_name: string; member_id: string; provider: string; model: string; reasoning_effort?: string; context?: MemberContextMode; status: string; phase: string }>
  removeMember(captain: Agent, memberName: string, signal?: AbortSignal): Promise<{ member_name: string; status: string; requeued_tasks: string[] }>
  createTask(captain: Agent, args: CreateTaskArgs): Promise<{ task_id: string; subject: string; status: string; assignee?: string }>
  editPlanBatch(captain: Agent, operations: readonly EditBatchOperationArg[], signal?: AbortSignal): Promise<{ status: string; team_id: string; members: number; tasks: number; graph: string[] }>
  claimTask(caller: Agent, args: { task_id: string; assignee?: string }): Promise<{ task_id: string; status: string; assignee: string; attempt: number; attempt_id?: string }>
  updateTask(caller: Agent, args: UpdateTaskArgs): Promise<{ task_id: string; taskKind: TaskKind; taskVerdict?: ReviewVerdict; status: string; output?: string; attempt: number; attempt_id?: string }>
  reassignTask(captain: Agent, args: { task_id: string; assignee: string; reason?: string }, signal?: AbortSignal): Promise<{ task_id: string; previous_assignee: string; assignee: string; status: string; attempt: number; attempt_id?: string }>
  sendMessage(caller: Agent, args: { to: string; content: string; from?: string }, signal?: AbortSignal): Promise<{ message_id: string; from: string; to: string; delivered: string }>
  getStatus(caller: Agent): Promise<Record<string, unknown>>
  readArtifact(caller: Agent, args: { file?: string; task_id?: string; max_chars?: number }): Promise<{ team_id: string; file: string; bytes: number; truncated: boolean; content: string }>
}

export function createTeamsXOperations(ctx: Context, config: ToolsConfig): TeamsXOperations {
  installRetiredMemberGuard(ctx, config.stateDir)
  const scheduler = installTeamScheduler(ctx, {
    stateDir: config.stateDir,
    executionPrompt: config.executionPrompt,
    repairLoop: config.repairLoop,
  })
  const memoryBridge = new TeamsXMemoryBridge(config.memoryBridge, ctx.logger)
  const memberSelections = installMemberSelectionRuntime(
    ctx,
    config.stateDir,
    config.executionPrompt,
    (workspace, teamId, memberName) => scheduler.kickMember(workspace, teamId, memberName),
    { denyMemberWrite: config.memoryBridge?.denyMemberWrite ?? true },
  )

  const memberRuntime = (): MemberRuntimeConfig => ({
    provider: config.memberProvider,
    maxDepth: config.memberMaxDepth,
    executionPrompt: config.executionPrompt,
    fallback: config.fallback,
  })

  const updateStagedPlanBatch: TeamsXRuntime['updateStagedPlanBatch'] = async (
    captain,
    teamId,
    mutations,
    signal,
    opts,
  ) => {
    if (mutations.length === 0) throw new Error('at least one staged plan operation is required')
    const via = opts?.via ?? 'web'
    const workspace = workspaceOf(captain)
    const stateRoot = stateRootOf(workspace, config)
    return withTeamLock(teamLockKey(stateRoot, teamId), async () => {
      const fresh = await requireFreshCaptainTeam(stateRoot, teamId, captain.id)
      requireStagedTeam(fresh)
      for (const mutation of mutations) {
        if (mutation.action === 'update_member') {
          const member = requireMember(fresh, mutation.memberName)
          if (member.id !== '') throw new Error(`staged member "${member.name}" was already spawned`)
          const selection = await resolveMemberLlmSelection(ctx, captain, {
            provider: mutation.provider,
            model: mutation.model,
            reasoningEffort: trimmedOptional(mutation.reasoningEffort),
            fallback: member.fallback,
          }, signal)
          member.role = trimmedOptional(mutation.role)
          member.provider = selection.provider
          member.model = selection.model
          member.reasoningEffort = selection.reasoningEffort
          member.executionPrompt = trimmedOptional(mutation.executionPrompt)
        } else if (mutation.action === 'update_task') {
          const task = requireTask(fresh, mutation.taskId)
          if (task.status !== 'pending' || (task.attempt ?? 0) !== 0) {
            throw new Error(`task "${task.id}" has already started and cannot be edited`)
          }
          const subject = mutation.subject.trim()
          if (subject === '') throw new Error('task subject must not be empty')
          task.subject = subject
          task.description = trimmedOptional(mutation.description)
          task.assignee = trimmedOptional(mutation.assignee)
          task.dependencies = [...new Set(mutation.dependencies.map((item) => item.trim()).filter(Boolean))]
          task.updatedAt = Date.now()
        } else if (mutation.action === 'add_task') {
          const subject = mutation.subject.trim()
          if (subject === '') throw new Error('task subject must not be empty')
          fresh.taskSeq += 1
          const now = Date.now()
          fresh.tasks.push({
            id: `t${fresh.taskSeq}`,
            subject,
            description: trimmedOptional(mutation.description),
            status: 'pending',
            assignee: trimmedOptional(mutation.assignee),
            dependencies: [...new Set(mutation.dependencies.map((item) => item.trim()).filter(Boolean))],
            attempt: 0,
            createdAt: now,
            updatedAt: now,
          })
        } else if (mutation.action === 'remove_task') {
          const task = requireTask(fresh, mutation.taskId)
          const dependent = fresh.tasks.find((candidate) => candidate.dependencies.includes(task.id))
          if (dependent !== undefined) {
            throw new Error(`task "${task.id}" is still required by "${dependent.id}"; update that dependency before removing the task`)
          }
          fresh.tasks = fresh.tasks.filter((candidate) => candidate.id !== task.id)
        } else {
          const member = requireMember(fresh, mutation.memberName)
          if (member.id !== '') throw new Error(`staged member "${member.name}" was already spawned`)
          const owned = fresh.tasks.filter((task) => task.assignee === member.name)
          if (owned.length > 0) {
            throw new Error(`member "${member.name}" still owns planned tasks: ${owned.map((task) => task.id).join(', ')}; update or remove those tasks first`)
          }
          fresh.members = fresh.members.filter((candidate) => candidate !== member)
        }
      }
      validateStagedGraph(fresh, false)
      fresh.planReviewState = 'awaiting_review'
      await writeTeam(stateRoot, fresh)
      await appendTeamOperation(stateRoot, fresh.id, {
        actor: via === 'web' ? 'user' : 'captain',
        action: 'plan-edited',
        via,
        detail: `${mutations.length} edit(s): ${mutations.map((m) => m.action).join(', ')}`,
      })
      return fresh
    })
  }

  const updateStagedPlan: TeamsXRuntime['updateStagedPlan'] = async (captain, teamId, mutation, signal, opts) => (
    updateStagedPlanBatch(captain, teamId, [mutation], signal, opts)
  )

  const approveStagedTeam: TeamsXRuntime['approveStagedTeam'] = async (captain, teamId, signal, opts) => {
    const via = opts?.via ?? 'web'
    const confirmation = trimmedOptional(opts?.confirmation)
    const workspace = workspaceOf(captain)
    const stateRoot = stateRootOf(workspace, config)
    const runSignal = signal ?? new AbortController().signal
    const approved = await withTeamLock(teamLockKey(stateRoot, teamId), async () => {
      const fresh = await requireFreshCaptainTeam(stateRoot, teamId, captain.id)
      requireStagedTeam(fresh)
      fresh.members = fresh.members.filter((member) => member.status !== 'removed')
      validateStagedGraph(fresh, true)
      const spawned: TeamMember[] = []
      try {
        const selections = new Map<TeamMember, Awaited<ReturnType<typeof resolveMemberLlmSelection>>>()
        for (const member of fresh.members) {
          if (member.id !== '') {
            throw new Error(`staged member "${member.name}" was already spawned`)
          }
          const selection = await resolveMemberLlmSelection(ctx, captain, {
            provider: member.provider,
            model: member.model,
            defaultModel: config.memberModel,
            reasoningEffort: member.reasoningEffort,
            fallback: member.fallback ?? config.fallback,
          }, runSignal)
          selections.set(member, selection)
          member.provider = selection.provider
          member.model = selection.model
          member.reasoningEffort = selection.reasoningEffort
        }
        await validateMemberLlmSelections(ctx, [...selections.values()], runSignal)
        for (const [member, selection] of selections) {
          await spawnMember(
            ctx,
            memberRuntime(),
            memberSelections,
            selection,
            captain,
            fresh,
            member,
            config.stateDir,
            runSignal,
          )
          spawned.push(member)
        }
        if (fresh.members.some((member) => member.id === '')) {
          throw new Error('one or more staged members could not be spawned')
        }
        fresh.phase = 'running'
        delete fresh.planReviewState
        const now = Date.now()
        fresh.approvedAt = now
        fresh.approval = {
          at: now,
          via,
          ...(confirmation !== undefined ? { confirmation } : {}),
          snapshot: {
            members: fresh.members.map((m) => m.name),
            tasks: fresh.tasks.map((t) => t.id),
          },
        }
        await writeTeam(stateRoot, fresh)
        await reindexTeam(stateRoot, fresh)
        await appendTeamOperation(stateRoot, fresh.id, {
          actor: via === 'web' ? 'user' : 'captain',
          action: 'team-approved',
          via,
          detail: `${fresh.members.length} members, ${fresh.tasks.length} tasks${confirmation !== undefined ? ` — ${confirmation.slice(0, 120)}` : ''}`,
        })
        appendTeamEvent(ctx, captainSessionOf(ctx, fresh.captainSessionId, captain.session), 'teamsx/team-approved', {
          teamId: fresh.id,
          members: fresh.members.length,
          tasks: fresh.tasks.length,
        })
        return { teamId: fresh.id, members: fresh.members.length, tasks: fresh.tasks.length }
      } catch (error: unknown) {
        await recordRetiredMemberIds(stateRoot, spawned.map((member) => member.id)).catch(() => undefined)
        for (const member of spawned) {
          if (member.id !== '') interruptMember(ctx, captain, member.id)
        }
        throw error
      }
    })
    try {
      await scheduler.kickTeam(workspace, teamId, captain)
    } catch (error: unknown) {
      ctx.logger.warn(`teams-x: post-approval kick failed for "${teamId}": ${String(error)}`)
    }
    return approved
  }

  const continueStagedPlanning: TeamsXRuntime['continueStagedPlanning'] = async (captain, teamId) => {
    const workspace = workspaceOf(captain)
    const stateRoot = stateRootOf(workspace, config)
    const prepared = await withTeamLock(teamLockKey(stateRoot, teamId), async () => {
      const fresh = await requireFreshCaptainTeam(stateRoot, teamId, captain.id)
      requireStagedTeam(fresh)
      if (fresh.planReviewState === 'awaiting_feedback') {
        return { teamName: fresh.name, alreadyWaiting: true }
      }
      fresh.planReviewState = 'awaiting_feedback'
      await writeTeam(stateRoot, fresh)
      await appendTeamOperation(stateRoot, fresh.id, {
        actor: 'user',
        action: 'plan-feedback-requested',
        via: 'web',
      })
      return { teamName: fresh.name, alreadyWaiting: false }
    })
    if (prepared.alreadyWaiting) return { teamId, alreadyWaiting: true }

    captain.cancel({ kind: 'user' }, { keepInbox: true })
    try {
      captain.followup(createUserMessage({
        content: [{ type: 'text', text: stagedPlanFeedbackContext(prepared.teamName) }],
        source: teamsXNoticeSource(`Plan "${prepared.teamName}" returned for revision`),
      }))
    } catch (error: unknown) {
      await withTeamLock(teamLockKey(stateRoot, teamId), async () => {
        const fresh = await requireFreshCaptainTeam(stateRoot, teamId, captain.id)
        requireStagedTeam(fresh)
        if (fresh.planReviewState === 'awaiting_feedback') {
          fresh.planReviewState = 'awaiting_review'
          await writeTeam(stateRoot, fresh)
        }
      })
      throw error
    }
    return { teamId, alreadyWaiting: false }
  }

  const discardStagedTeam: TeamsXRuntime['discardStagedTeam'] = async (captain, teamId) => {
    const workspace = workspaceOf(captain)
    const stateRoot = stateRootOf(workspace, config)
    const discarded = await withTeamLock(teamLockKey(stateRoot, teamId), async () => {
      const fresh = await requireFreshCaptainTeam(stateRoot, teamId, captain.id)
      requireStagedTeam(fresh)
      await appendTeamOperation(stateRoot, fresh.id, {
        actor: 'user',
        action: 'plan-discarded',
        via: 'web',
      })
      appendTeamEvent(ctx, captainSessionOf(ctx, fresh.captainSessionId, captain.session), 'teamsx/plan-discarded', {
        teamId: fresh.id,
      })
      await archiveTeamDir(stateRoot, fresh.id)
      return { teamId: fresh.id, teamName: fresh.name }
    })
    try {
      captain.inject(createUserMessage({
        content: [{ type: 'text', text: stagedPlanDiscardContext(discarded.teamName) }],
        source: teamsXNoticeSource(`Plan "${discarded.teamName}" discarded`),
      }))
    } catch (error: unknown) {
      ctx.logger.warn(`teams-x: failed to inject discard context for "${discarded.teamId}": ${String(error)}`)
    }
    captain.cancel({ kind: 'user' }, { keepInbox: true })
    return { teamId: discarded.teamId }
  }

  const runtime: TeamsXRuntime = {
    updateStagedPlan,
    updateStagedPlanBatch,
    approveStagedTeam,
    continueStagedPlanning,
    discardStagedTeam,
  }

  return {
    ctx,
    config,
    runtime,

    async createTeam(captain, args) {
      const workspace = workspaceOf(captain)
      const stateRoot = stateRootOf(workspace, config)
      const teamName = args.name.trim()
      if (teamName === '') throw new Error('team name must not be empty')
      const teamId = sanitizeKey(teamName)
      const staged = args.approval === 'required'

      const invocation = parseProfileInvocation(args.description ?? '')
      const requestedProfile = trimmedOptional(args.profile) ?? invocation.profile
      let profile: NormalizedTeamProfile | undefined
      if (requestedProfile !== undefined) {
        profile = resolveTeamProfile(config.profiles ?? {}, requestedProfile, config.maxMembers)
      }

      const created = await withTeamLock(captainLockKey(stateRoot, captain.id), async () => {
        const current = await listTeamsForParticipant(stateRoot, captain.id)
        if (current.length > 0) {
          const names = current.map((team) => team.name).join('", "')
          const relationship = current[0]?.captainSessionId === captain.id ? 'lead' : 'belong to'
          throw new Error(`you already ${relationship} team "${names}" — end or leave it before creating another`)
        }
        return withTeamLock(teamLockKey(stateRoot, teamId), async () => {
          const existing = await readTeam(stateRoot, teamId)
          if (existing !== undefined) {
            throw new Error(`team id "${teamId}" is taken by another captain — pick a different team name`)
          }
          const now = Date.now()
          const members: TeamMember[] = profile?.members.map((m) => ({
            id: '',
            name: m.name,
            role: m.role,
            ...(m.context !== undefined ? { context: m.context } : {}),
            provider: m.provider,
            model: m.model,
            reasoningEffort: m.reasoningEffort,
            executionPrompt: m.executionPrompt,
            fallback: m.fallback,
            joinedAt: now,
            status: 'idle' as const,
          })) ?? []
          const taskSeq = profile?.tasks.length ?? 0
          const tasks: TeamTask[] = profile?.tasks.map((t) => ({
            id: t.id,
            subject: t.subject,
            description: t.description,
            status: 'pending' as const,
            assignee: t.assignee,
            dependencies: [...t.dependencies],
            attempt: 0,
            createdAt: now,
            updatedAt: now,
          })) ?? []
          const state: TeamState = {
            name: teamName,
            id: teamId,
            description: invocation.goal || args.description,
            captainSessionId: captain.id,
            createdAt: now,
            members,
            tasks,
            taskSeq,
            ...staged ? { phase: 'staged' as const, planReviewState: 'awaiting_review' as const } : {},
          }
          await createTeamDir(stateRoot, state)
          await appendTeamOperation(stateRoot, state.id, {
            actor: 'captain',
            action: 'team-created',
            via: 'tool',
            detail: `phase=${state.phase ?? 'running'}${profile !== undefined ? ` profile=${profile.name}` : ''}`,
          })
          return state
        })
      })
      const recalledHints = await memoryBridge.recallForTeam({
        query: [created.name, created.description].filter(Boolean).join(' '),
        cwd: workspace,
        sessionId: captain.id,
        limit: 5,
      })
      if (recalledHints.length > 0) {
        await withTeamLock(teamLockKey(stateRoot, created.id), async () => {
          const fresh = await readTeam(stateRoot, created.id)
          if (fresh === undefined) return
          fresh.memoryHints = recalledHints
          await writeTeam(stateRoot, fresh)
          await appendTeamOperation(stateRoot, fresh.id, {
            actor: 'memory-bridge',
            action: 'memory-recalled',
            via: 'bridge',
            detail: `recalled ${recalledHints.length} item(s) from MemoryX`,
          })
        })
      }
      if (staged === false) {
        try {
          await scheduler.kickTeam(workspace, created.id, captain)
        } catch (error: unknown) {
          ctx.logger.warn(`teams-x: post-create kick failed for "${created.id}": ${String(error)}`)
        }
      }
      appendTeamEvent(ctx, captain.session, 'teamsx/team-created', {
        teamId: created.id,
        captainSessionId: captain.id,
        name: created.name,
        phase: staged ? 'staged' : 'running',
        ...created.description !== undefined ? { description: created.description } : {},
      })
      return {
        team_id: created.id,
        team_name: created.name,
        state_dir: join(stateRoot, created.id),
        phase: created.phase ?? 'running',
        ...(recalledHints.length > 0 ? { recalled_memories: recalledHints } : {}),
      }
    },

    async approveTeam(captain, confirmation, signal) {
      if (confirmation.trim() === '') throw new Error('explicit user approval text is required')
      const workspace = workspaceOf(captain)
      const team = await requireCaptainTeam(workspace, config, captain)
      const approved = await approveStagedTeam(captain, team.id, signal, { via: 'tool', confirmation })
      return { status: 'running', team_id: approved.teamId, members: approved.members, tasks: approved.tasks }
    },

    async haltTeam(captain, signal) {
      const workspace = workspaceOf(captain)
      const stateRoot = stateRootOf(workspace, config)
      const team = await requireCaptainTeam(workspace, config, captain)
      const res = await haltTeamWork({ ctx, stateRoot, teamId: team.id, captain, via: 'tool', signal })
      return {
        status: 'halted',
        team_id: team.id,
        team_name: res.teamName,
        cancelled_tasks: res.cancelledTasks,
        already_halted: res.alreadyHalted,
      }
    },

    async resumeTeam(captain, reason) {
      const workspace = workspaceOf(captain)
      const stateRoot = stateRootOf(workspace, config)
      const team = await requireCaptainTeam(workspace, config, captain)
      const result = await withTeamLock(teamLockKey(stateRoot, team.id), async () => {
        const fresh = await requireFreshCaptainTeam(stateRoot, team.id, captain.id)
        if (reason.trim() === '') throw new Error('a non-empty resume reason is required')
        if (fresh.halted !== true) return { status: 'already_running', teamId: fresh.id }
        fresh.halted = false
        fresh.haltedAt = undefined
        await writeTeam(stateRoot, fresh)
        await appendTeamOperation(stateRoot, fresh.id, {
          actor: 'captain',
          action: 'team-resumed',
          via: 'tool',
          detail: reason,
        })
        appendTeamEvent(ctx, captainSessionOf(ctx, fresh.captainSessionId, captain.session), 'teamsx/team-resumed', {
          teamId: fresh.id,
          reason,
        })
        return { status: 'resumed', teamId: fresh.id }
      })
      if (result.status === 'resumed') await scheduler.kickTeam(workspace, team.id, captain)
      return { status: result.status, team_id: result.teamId, reason }
    },

    async deleteTeam(captain, signal) {
      const workspace = workspaceOf(captain)
      const stateRoot = stateRootOf(workspace, config)
      const team = await requireCaptainTeam(workspace, config, captain)
      const runSignal = signal ?? new AbortController().signal
      const members = await withTeamLock(teamLockKey(stateRoot, team.id), async () => {
        const fresh = await requireFreshCaptainTeam(stateRoot, team.id, captain.id)
        const roster = fresh.members.map((member) => ({ ...member }))
        for (const member of fresh.members) {
          if (member.status === 'removed') continue
          member.status = 'removed'
          for (const task of fresh.tasks) {
            if (task.assignee === member.name && !TERMINAL_TASK_STATUSES.includes(task.status)) {
              invalidateTaskAttempt(task)
            }
          }
        }
        await writeTeam(stateRoot, fresh)
        return roster
      })
      await recordRetiredMemberIds(stateRoot, members.map((member) => member.id))
      for (const member of members) {
        if (member.id === '') continue
        interruptMember(ctx, captain, member.id)
      }
      const quiescence = await Promise.allSettled(members.map((member) => waitForMemberIdle(ctx, member, runSignal)))
      for (const result of quiescence) {
        if (result.status === 'rejected') {
          ctx.logger.warn(`teams-x: member did not quiesce cleanly before team archive: ${String(result.reason)}`)
        }
      }
      const preArchiveSnapshot = await readTeam(stateRoot, team.id)
      const promotedMemories = preArchiveSnapshot !== undefined
        ? await memoryBridge.promoteTeamMemories(preArchiveSnapshot, workspace)
        : []
      await withTeamLock(teamLockKey(stateRoot, team.id), async () => {
        const fresh = await requireFreshCaptainTeam(stateRoot, team.id, captain.id)
        if (promotedMemories.length > 0) {
          await appendTeamOperation(stateRoot, fresh.id, {
            actor: 'memory-bridge',
            action: 'memory-promoted',
            via: 'bridge',
            detail: `promoted ${promotedMemories.length} card(s) to MemoryX`,
          })
        }
        await appendTeamOperation(stateRoot, fresh.id, {
          actor: 'captain',
          action: 'team-deleted',
          via: 'tool',
        })
        appendTeamEvent(ctx, captainSessionOf(ctx, fresh.captainSessionId, captain.session), 'teamsx/team-deleted', {
          teamId: fresh.id,
        })
        await archiveTeamDir(stateRoot, fresh.id)
      })
      return {
        deleted: true,
        team_name: team.name,
        ...(promotedMemories.length > 0 ? { promoted_memories: promotedMemories } : {}),
      }
    },

    async addMember(captain, args, signal) {
      const workspace = workspaceOf(captain)
      const stateRoot = stateRootOf(workspace, config)
      const team = await requireCaptainTeam(workspace, config, captain)
      const runSignal = signal ?? new AbortController().signal
      if (args.context !== undefined && args.context !== 'fresh' && args.context !== 'fork') {
        throw new Error(`member context "${String(args.context)}" is invalid (expected "fresh" or "fork")`)
      }
      const created = await withTeamLock(teamLockKey(stateRoot, team.id), async () => {
        const fresh = await requireFreshCaptainTeam(stateRoot, team.id, captain.id)
        const memberName = args.name.trim()
        if (memberName === '') throw new Error('member name must not be empty')
        const memberKey = sanitizeKey(memberName)
        if (memberKey === CAPTAIN_KEY) {
          throw new Error(`member name "${args.name}" is reserved for the captain`)
        }
        if (fresh.members.some((candidate) => sanitizeKey(candidate.name) === memberKey)) {
          throw new Error(`member name "${args.name}" has already been used in team "${fresh.name}"`)
        }
        if (fresh.members.filter((candidate) => candidate.status !== 'removed').length >= config.maxMembers) {
          throw new Error(`team "${fresh.name}" is at its member cap (${config.maxMembers})`)
        }
        const selection = await resolveMemberLlmSelection(ctx, captain, {
          provider: args.provider,
          model: args.model,
          defaultModel: config.memberModel,
          reasoningEffort: args.reasoning_effort,
          fallback: config.fallback,
        }, runSignal)
        const member: TeamMember = {
          id: '',
          name: memberName,
          role: args.role,
          ...(args.context !== undefined ? { context: args.context } : {}),
          provider: selection.provider,
          model: selection.model,
          reasoningEffort: selection.reasoningEffort,
          executionPrompt: trimmedOptional(args.executionPrompt),
          ...selection.fallback !== undefined ? { fallback: selection.fallback } : {},
          joinedAt: Date.now(),
          status: 'idle',
        }
        if (fresh.phase !== 'staged') {
          await spawnMember(
            ctx,
            memberRuntime(),
            memberSelections,
            selection,
            captain,
            fresh,
            member,
            config.stateDir,
            runSignal,
          )
        }
        fresh.members.push(member)
        try {
          await writeTeam(stateRoot, fresh)
          await reindexTeam(stateRoot, fresh)
        } catch (error: unknown) {
          if (member.id !== '') {
            await recordRetiredMemberIds(stateRoot, [member.id]).catch(() => undefined)
            interruptMember(ctx, captain, member.id)
          }
          throw error
        }
        await appendTeamOperation(stateRoot, fresh.id, {
          actor: 'captain',
          action: 'member-added',
          via: 'tool',
          memberName: member.name,
          detail: `role=${member.role ?? 'member'} context=${member.context ?? 'fresh'}`,
        })
        appendTeamEvent(ctx, captainSessionOf(ctx, fresh.captainSessionId, captain.session), 'teamsx/member-added', {
          teamId: fresh.id,
          memberId: member.id,
          name: member.name,
          ...member.role !== undefined ? { role: member.role } : {},
        })
        return {
          member_name: member.name,
          member_id: member.id,
          provider: selection.provider,
          model: selection.model,
          ...selection.reasoningEffort === undefined ? {} : { reasoning_effort: selection.reasoningEffort },
          ...member.context === undefined ? {} : { context: member.context },
          status: member.status,
          phase: fresh.phase ?? 'running',
        }
      })
      await scheduler.kickMember(workspace, team.id, created.member_name, captain)
      return created
    },

    async removeMember(captain, memberName, signal) {
      const workspace = workspaceOf(captain)
      const stateRoot = stateRootOf(workspace, config)
      const team = await requireCaptainTeam(workspace, config, captain)
      const runSignal = signal ?? new AbortController().signal
      const revoked = await withTeamLock(teamLockKey(stateRoot, team.id), async () => {
        const fresh = await requireFreshCaptainTeam(stateRoot, team.id, captain.id)
        const member = requireMember(fresh, memberName)
        const requeued: string[] = []
        for (const task of fresh.tasks) {
          if (task.assignee !== member.name || task.status === 'completed') continue
          invalidateTaskAttempt(task)
          task.reassigning = false
          requeued.push(task.id)
        }
        member.status = 'removed'
        await writeTeam(stateRoot, fresh)
        await reindexTeam(stateRoot, fresh)
        await appendTeamOperation(stateRoot, fresh.id, {
          actor: 'captain',
          action: 'member-removed',
          via: 'tool',
          memberName: member.name,
        })
        appendTeamEvent(ctx, captainSessionOf(ctx, fresh.captainSessionId, captain.session), 'teamsx/member-removed', {
          teamId: fresh.id,
          memberId: member.id,
        })
        return { member: { ...member }, requeued }
      })
      if (revoked.member.id !== '') {
        await recordRetiredMemberIds(stateRoot, [revoked.member.id])
        interruptMember(ctx, captain, revoked.member.id)
        await waitForMemberIdle(ctx, revoked.member, runSignal)
      }
      await scheduler.kickTeam(workspace, team.id, captain)
      return {
        member_name: revoked.member.name,
        status: revoked.member.status,
        requeued_tasks: revoked.requeued,
      }
    },

    async createTask(captain, args) {
      const workspace = workspaceOf(captain)
      const stateRoot = stateRootOf(workspace, config)
      const team = await requireCaptainTeam(workspace, config, captain)
      const input = normalizeBlankOptionalTaskFields(args as unknown as Record<string, unknown>)
      const created = await withTeamLock(teamLockKey(stateRoot, team.id), async () => {
        const fresh = await requireFreshCaptainTeam(stateRoot, team.id, captain.id)
        if (fresh.halted === true) {
          throw new Error('team is halted; call teamsx_team(action="resume") with a reason first')
        }
        const gate = validateCreateTask(fresh.tasks, {
          subject: input['subject'] as string,
          description: input['description'] as string | undefined,
          dependencies: input['dependencies'] as string[] | undefined,
          assignee: input['assignee'] as string | undefined,
          kind: input['kind'] as TaskKind | undefined,
          round: input['round'] as number | undefined,
          objective: input['objective'] as string | undefined,
          inScope: input['inScope'] as string[] | undefined,
          outOfScope: input['outOfScope'] as string[] | undefined,
          acceptance: input['acceptance'] as string[] | undefined,
          verify: input['verify'] as string[] | undefined,
        })
        if (!gate.ok) throw new Error(gate.error ?? 'create_task rejected by quality gates')
        if (args.assignee !== undefined) requireMember(fresh, args.assignee)
        const kind = gate.kind
        const task: TeamTask = {
          id: `t${fresh.taskSeq + 1}`,
          subject: args.subject,
          description: input['description'] as string | undefined,
          status: 'pending',
          assignee: input['assignee'] as string | undefined,
          dependencies: input['dependencies'] as string[] | undefined ?? [],
          attempt: 0,
          createdAt: Date.now(),
          updatedAt: Date.now(),
          kind,
          ...(input['round'] !== undefined ? { round: input['round'] as number } : {}),
          ...(input['objective'] !== undefined ? { objective: input['objective'] as string } : {}),
          ...(input['inScope'] !== undefined ? { inScope: input['inScope'] as string[] } : {}),
          ...(input['outOfScope'] !== undefined ? { outOfScope: input['outOfScope'] as string[] } : {}),
          ...(input['acceptance'] !== undefined ? { acceptance: input['acceptance'] as string[] } : {}),
          ...(input['verify'] !== undefined ? { verify: input['verify'] as string[] } : {}),
        }
        fresh.taskSeq += 1
        fresh.tasks.push(task)
        await writeTeam(stateRoot, fresh)
        await appendTeamOperation(stateRoot, fresh.id, {
          actor: 'captain',
          action: 'task-created',
          via: 'tool',
          taskId: task.id,
          ...(task.assignee !== undefined ? { to: task.assignee } : {}),
          detail: kind,
        })
        appendTeamEvent(ctx, captainSessionOf(ctx, fresh.captainSessionId, captain.session), 'teamsx/task-created', {
          teamId: fresh.id,
          taskId: task.id,
          subject: task.subject,
          dependencies: task.dependencies,
          ...task.assignee !== undefined ? { assignee: task.assignee } : {},
          kind: task.kind,
        })
        return {
          task_id: task.id,
          subject: task.subject,
          status: task.status,
          ...task.assignee !== undefined ? { assignee: task.assignee } : {},
        }
      })
      await scheduler.kickTeam(workspace, team.id, captain)
      return created
    },

    async editPlanBatch(captain, operations, signal) {
      const workspace = workspaceOf(captain)
      const team = await requireCaptainTeam(workspace, config, captain)
      requireStagedTeam(team)
      if (operations.length === 0) throw new Error('at least one staged plan operation is required')

      const mutations: StagedPlanMutation[] = operations.map((operation, index) => {
        const label = `operation ${index + 1} (${operation.action})`
        if (operation.action === 'update_member') {
          const memberName = operation.member_name?.trim() ?? ''
          if (memberName === '') throw new Error(`${label} requires member_name`)
          const member = requireMember(team, memberName)
          return {
            action: 'update_member',
            memberName,
            role: operation.role ?? member.role,
            provider: operation.provider?.trim() || member.provider || '',
            model: operation.model?.trim() || member.model || '',
            reasoningEffort: operation.reasoning_effort ?? member.reasoningEffort,
            executionPrompt: operation.execution_prompt ?? member.executionPrompt,
          }
        }
        if (operation.action === 'update_task') {
          const taskId = operation.task_id?.trim() ?? ''
          if (taskId === '') throw new Error(`${label} requires task_id`)
          const task = requireTask(team, taskId)
          return {
            action: 'update_task',
            taskId,
            subject: operation.subject ?? task.subject,
            description: operation.description ?? task.description,
            assignee: operation.assignee ?? task.assignee,
            dependencies: operation.dependencies ?? task.dependencies,
          }
        }
        if (operation.action === 'add_task') {
          const subject = operation.subject?.trim() ?? ''
          if (subject === '') throw new Error(`${label} requires a non-empty subject`)
          return {
            action: 'add_task',
            subject,
            description: operation.description,
            assignee: operation.assignee,
            dependencies: operation.dependencies ?? [],
          }
        }
        if (operation.action === 'remove_task') {
          const taskId = operation.task_id?.trim() ?? ''
          if (taskId === '') throw new Error(`${label} requires task_id`)
          return { action: 'remove_task', taskId }
        }
        const memberName = operation.member_name?.trim() ?? ''
        if (memberName === '') throw new Error(`${label} requires member_name`)
        return { action: 'remove_member', memberName }
      })
      const updated = await updateStagedPlanBatch(captain, team.id, mutations, signal, { via: 'tool' })
      return {
        status: 'staged',
        team_id: updated.id,
        members: updated.members.length,
        tasks: updated.tasks.length,
        graph: updated.tasks.map((task) => `${task.id}: ${task.subject} -> ${task.assignee || 'shared'}${task.dependencies.length === 0 ? '' : `; depends on ${task.dependencies.join(', ')}`}`),
      }
    },

    async reassignTask(captain, args, signal) {
      const workspace = workspaceOf(captain)
      const stateRoot = stateRootOf(workspace, config)
      const team = await requireCaptainTeam(workspace, config, captain)
      const runSignal = signal ?? new AbortController().signal
      const target = args.assignee.trim()
      if (target === '') throw new Error('reassignment assignee must not be empty')

      const revoked = await withTeamLock(teamLockKey(stateRoot, team.id), async () => {
        const fresh = await requireFreshCaptainTeam(stateRoot, team.id, captain.id)
        const task = requireTask(fresh, args.task_id)
        if (task.status === 'completed') throw new Error(`completed task ${task.id} is immutable and cannot be reassigned`)
        if (task.reassigning === true) throw new Error(`task ${task.id} is already being reassigned`)
        const targetMember = target === CAPTAIN_KEY ? undefined : requireMember(fresh, target)
        if (target === CAPTAIN_KEY) {
          const busy = captainOpenTask(fresh, task.id)
          if (busy !== undefined) {
            throw new Error(`captain is busy with ${busy.id}; complete or reassign it before taking over ${task.id}`)
          }
          const pending = unsatisfiedDependencies(fresh.tasks, task.dependencies)
          if (pending.length > 0) {
            throw new Error(`task ${task.id} is blocked by unfinished dependencies: ${pending.join(', ')} — complete them before captain takeover`)
          }
        } else if (targetMember !== undefined) {
          const busy = memberOpenTask(fresh, targetMember.name, task.id)
          if (busy !== undefined) {
            throw new Error(`member "${targetMember.name}" is busy with ${busy.id}; finish or reassign it first`)
          }
        }
        const previousAssignee = task.assignee ?? ''
        const previousMember = (task.status !== 'claimed' && task.status !== 'in_progress')
          || task.assignee === undefined || task.assignee === CAPTAIN_KEY
          ? undefined
          : fresh.members.find((member) => member.name === task.assignee && member.status !== 'removed')
        const shadowTakeover = target === CAPTAIN_KEY
          && task.assignee !== undefined && task.assignee !== CAPTAIN_KEY
        if (shadowTakeover) {
          task.takenOverBy = 'captain'
          task.handoffId = randomUUID()
          task.reassigning = true
          task.updatedAt = Date.now()
          await writeTeam(stateRoot, fresh)
          return {
            previousAssignee,
            previousMember: previousMember === undefined ? undefined : { ...previousMember },
            handoffId: task.handoffId,
            expectedAssignee: task.assignee,
            shadow: true,
          }
        }
        invalidateTaskAttempt(task, target, true)
        await writeTeam(stateRoot, fresh)
        return {
          previousAssignee,
          previousMember: previousMember === undefined ? undefined : { ...previousMember },
          handoffId: task.handoffId,
          expectedAssignee: target,
          shadow: false,
        }
      })

      let quiescenceError: unknown
      if (revoked.previousMember !== undefined) {
        interruptMember(ctx, captain, revoked.previousMember.id)
        try {
          await waitForMemberIdle(ctx, revoked.previousMember, runSignal)
        } catch (error: unknown) {
          quiescenceError = error
        }
      }

      await withTeamLock(teamLockKey(stateRoot, team.id), async () => {
        const fresh = await requireFreshCaptainTeam(stateRoot, team.id, captain.id)
        const task = requireTask(fresh, args.task_id)
        if (task.handoffId !== revoked.handoffId || task.reassigning !== true
          || task.assignee !== revoked.expectedAssignee) {
          throw new Error(`task ${task.id} changed during reassignment; refusing to overwrite the newer state`)
        }
        task.reassigning = false
        if (quiescenceError === undefined && target === CAPTAIN_KEY) {
          if (revoked.shadow) {
            task.takenOverBy = 'captain'
            if (task.status === 'pending') task.status = 'in_progress'
            task.updatedAt = Date.now()
          } else {
            beginTaskAttempt(task, CAPTAIN_KEY)
            task.status = 'in_progress'
            task.updatedAt = Date.now()
          }
        }
        await writeTeam(stateRoot, fresh)
        await appendTeamOperation(stateRoot, team.id, {
          actor: 'captain',
          action: revoked.shadow ? 'task-shadow-takeover' : 'task-reassigned',
          via: 'tool',
          taskId: task.id,
          from: revoked.previousAssignee,
          to: target,
          ...(args.reason !== undefined ? { detail: args.reason } : {}),
        })
        appendTeamEvent(ctx, captain.session, 'teamsx/task-updated', {
          teamId: fresh.id,
          taskId: task.id,
          status: task.status,
          assignee: task.assignee,
          ...task.takenOverBy !== undefined ? { takenOverBy: task.takenOverBy } : {},
          ...args.reason !== undefined ? { output: `Reassigned: ${args.reason}` } : {},
        })
      })
      if (quiescenceError !== undefined) throw quiescenceError
      if (target !== CAPTAIN_KEY) await scheduler.kickMember(workspace, team.id, target, captain)
      const current = await readTeam(stateRoot, team.id)
      const task = current === undefined ? undefined : current.tasks.find((candidate) => candidate.id === args.task_id)
      if (task === undefined) throw new Error(`team "${team.name}" ended during reassignment`)
      return {
        task_id: task.id,
        previous_assignee: revoked.previousAssignee,
        assignee: task.assignee ?? '',
        status: task.status,
        attempt: task.attempt ?? 0,
        ...task.attemptId === undefined ? {} : { attempt_id: task.attemptId },
      }
    },

    async claimTask(caller, args) {
      const workspace = workspaceOf(caller)
      const stateRoot = stateRootOf(workspace, config)
      const team = await requireParticipantTeam(workspace, config, caller)
      return withTeamLock(teamLockKey(stateRoot, team.id), async () => {
        const { team: fresh, identity } = await requireFreshParticipant(stateRoot, team.id, caller.id)
        const task = requireTask(fresh, args.task_id)
        if (task.reassigning === true) {
          throw new Error(`task ${task.id} is being reassigned; wait for the handoff to finish`)
        }
        let assignee = task.assignee
        if (identity.kind === 'captain') {
          if (args.assignee !== undefined) {
            requireMember(fresh, args.assignee)
            assignee = args.assignee
          }
        } else {
          if (args.assignee !== undefined) {
            throw new Error('members cannot set assignee when claiming a task')
          }
          if (assignee !== undefined && assignee !== identity.name) {
            throw new Error(`task ${task.id} is assigned to "${assignee}", not you`)
          }
          assignee = identity.name
        }
        if (task.status === 'claimed' || task.status === 'in_progress') {
          if (assignee === undefined || task.assignee !== assignee) {
            throw new Error(`task ${task.id} is already claimed by "${task.assignee ?? 'nobody'}"`)
          }
          return {
            task_id: task.id,
            status: task.status,
            assignee,
            attempt: task.attempt ?? 0,
            ...task.attemptId === undefined ? {} : { attempt_id: task.attemptId },
          }
        }
        const pending = unsatisfiedDependencies(fresh.tasks, task.dependencies)
        if (pending.length > 0) {
          throw new Error(`task ${task.id} is blocked by unfinished dependencies: ${pending.join(', ')} — complete them first`)
        }
        const transition = transitionError(task.status, 'claimed')
        if (transition !== undefined) throw new Error(transition)
        if (assignee === undefined) {
          throw new Error('claiming an unassigned task needs an assignee (claim on behalf of a member)')
        }
        const busy = memberOpenTask(fresh, assignee, task.id)
        if (busy !== undefined) {
          throw new Error(`member "${assignee}" is busy with ${busy.id}; finish or reassign it first`)
        }
        const attemptId = beginTaskAttempt(task, assignee)
        await writeTeam(stateRoot, fresh)
        appendTeamEvent(ctx, captainSessionOf(ctx, fresh.captainSessionId, caller.session), 'teamsx/task-updated', {
          teamId: fresh.id,
          taskId: task.id,
          status: task.status,
          assignee: task.assignee,
        })
        await appendTeamOperation(stateRoot, team.id, {
          actor: assignee,
          action: 'task-claimed',
          via: 'tool',
          taskId: task.id,
          detail: `attempt ${task.attempt ?? 1}`,
        })
        return {
          task_id: task.id,
          status: task.status,
          assignee: task.assignee ?? '',
          attempt: task.attempt ?? 0,
          attempt_id: attemptId,
        }
      })
    },

    async updateTask(caller, args) {
      const workspace = workspaceOf(caller)
      const stateRoot = stateRootOf(workspace, config)
      const team = await requireParticipantTeam(workspace, config, caller)
      const input = normalizeBlankOptionalTaskFields(args as unknown as Record<string, unknown>)
      const updated = await withTeamLock(teamLockKey(stateRoot, team.id), async () => {
        const { team: fresh, identity } = await requireFreshParticipant(stateRoot, team.id, caller.id)
        const task = requireTask(fresh, args.task_id)
        const contractRevisionRequested = args.objective !== undefined || args.inScope !== undefined
          || args.outOfScope !== undefined || args.acceptance !== undefined || args.verify !== undefined
        const contractRevisionOnly = contractRevisionRequested
          && args.status === undefined && args.output === undefined && args.progress === undefined
        if (contractRevisionRequested) {
          if (identity.kind !== 'captain') {
            throw new Error('contract revision is a captain action')
          }
          if (TERMINAL_TASK_STATUSES.includes(task.status)) {
            throw new Error(`task ${task.id} is terminal; contract revision applies to open tasks`)
          }
          for (const list of [args.inScope, args.outOfScope, args.acceptance, args.verify]) {
            if (list !== undefined && (!Array.isArray(list) || list.some((item) => typeof item !== 'string' || String(item).trim() === ''))) {
              throw new Error('contract lists must be arrays of non-empty strings')
            }
          }
        }
        if (identity.kind === 'captain'
          && !contractRevisionOnly
          && task.takenOverBy !== 'captain'
          && task.assignee !== undefined
          && task.assignee !== CAPTAIN_KEY) {
          throw new Error(`task ${task.id} is owned by member "${task.assignee}"; call teamsx_task(action="reassign", assignee="captain") first — shadow takeover keeps the member's submit rights, so no reassign-back is needed`)
        }
        if (identity.kind === 'member') {
          if (task.assignee !== identity.name) {
            throw new Error(`task ${task.id} is assigned to "${task.assignee ?? 'nobody'}", not you`)
          }
          if (task.attemptId !== undefined && args.attempt_id !== task.attemptId) {
            throw new Error(`stale attempt for task ${task.id}: expected the current attempt_id; stop work and request fresh assignment`)
          }
        }
        if (args.progress !== undefined) {
          if (TERMINAL_TASK_STATUSES.includes(task.status)) {
            throw new Error(`task ${task.id} is terminal; progress notes apply to open attempts`)
          }
          appendTaskProgress(task, args.progress)
          appendTeamEvent(ctx, captainSessionOf(ctx, fresh.captainSessionId, caller.session), 'teamsx/task-progress', {
            teamId: fresh.id, taskId: task.id, text: args.progress,
          })
          await appendTeamOperation(stateRoot, team.id, {
            actor: identity.kind === 'captain' ? 'captain' : identity.name,
            action: 'task-progress',
            via: 'tool',
            taskId: task.id,
            detail: args.progress.slice(0, 200),
          })
          if (args.status === undefined && args.output === undefined) {
            await writeTeam(stateRoot, fresh)
            return {
              task_id: task.id,
              taskKind: taskKindOf(task),
              ...(task.verdict === undefined ? {} : { taskVerdict: task.verdict }),
              status: task.status,
              attempt: task.attempt ?? 0,
              ...task.attemptId === undefined ? {} : { attempt_id: task.attemptId },
            }
          }
        }
        if (TERMINAL_TASK_STATUSES.includes(task.status)) {
          const sameStatus = args.status === undefined || args.status === task.status
          const sameOutput = args.output === undefined || args.output === task.output
          if (!sameStatus || !sameOutput) {
            throw new Error(`terminal task ${task.id} is immutable; use teamsx_task(action="reassign") to retry failed/cancelled work`)
          }
          return {
            task_id: task.id,
            taskKind: taskKindOf(task),
            ...(task.verdict === undefined ? {} : { taskVerdict: task.verdict }),
            status: task.status,
            attempt: task.attempt ?? 0,
            ...task.attemptId === undefined ? {} : { attempt_id: task.attemptId },
            ...task.output !== undefined ? { output: task.output } : {},
          }
        }
        const findings = parseFindings(input['findings'])
        const acceptanceResults = parseAcceptanceResults(input['acceptanceResults'])
        const commandsRun = parseCommandResults(input['commandsRun'])
        const changedPaths = input['changedPaths'] as string[] | undefined
        const gate = evaluateQualityCompletion(task, {
          status: args.status,
          output: args.output,
          verdict: args.verdict,
          findings,
          changedPaths,
          acceptanceResults,
          commandsRun,
        })
        if (!gate.ok) throw new Error(gate.error ?? 'update_task rejected by quality gates')
        const previousStatus = task.status
        if (args.status !== undefined) {
          const transition = transitionError(task.status, args.status)
          if (transition !== undefined) throw new Error(transition)
          task.status = args.status
        }
        if (TERMINAL_TASK_STATUSES.includes(task.status)) task.takenOverBy = undefined
        if (args.output !== undefined) {
          const spilled = await writeTaskArtifact(stateRoot, team.id, task, args.output)
          task.output = spilled.output
          if (spilled.artifact !== undefined) task.artifact = spilled.artifact
        }
        if (contractRevisionRequested) {
          const previous = {
            ...(task.objective === undefined ? {} : { objective: task.objective }),
            ...(task.inScope === undefined ? {} : { inScope: task.inScope }),
            ...(task.outOfScope === undefined ? {} : { outOfScope: task.outOfScope }),
            ...(task.acceptance === undefined ? {} : { acceptance: task.acceptance }),
            ...(task.verify === undefined ? {} : { verify: task.verify }),
          }
          const history = [
            ...(task.contractHistory ?? []),
            { at: Date.now(), actor: 'captain', previous, ...(args.contractNote !== undefined && args.contractNote !== '' ? { note: args.contractNote } : {}) },
          ]
          task.contractHistory = history.length > 5 ? history.slice(history.length - 5) : history
          if (args.objective !== undefined) task.objective = args.objective
          if (args.inScope !== undefined) task.inScope = args.inScope
          if (args.outOfScope !== undefined) task.outOfScope = args.outOfScope
          if (args.acceptance !== undefined) task.acceptance = args.acceptance
          if (args.verify !== undefined) task.verify = args.verify
        }
        if (TERMINAL_TASK_STATUSES.includes(task.status)) {
          const usage = readTokenUsage(ctx, caller.id)
          if (usage !== undefined) {
            task.usage = usage
            const member = fresh.members.find((entry) => entry.id === caller.id)
            if (member !== undefined) member.usage = { inputTokens: usage.inputTokens, outputTokens: usage.outputTokens }
          }
        }
        if (args.verdict !== undefined) task.verdict = args.verdict
        if (findings !== undefined) task.findings = findings
        if (changedPaths !== undefined) task.changedPaths = changedPaths
        if (acceptanceResults !== undefined) task.acceptanceResults = acceptanceResults
        if (commandsRun !== undefined) task.commandsRun = commandsRun
        task.updatedAt = Date.now()
        if (task.status === 'completed') {
          for (const sibling of cancelSupersededRepairSiblings(fresh.tasks, task.id)) {
            appendTeamEvent(ctx, captainSessionOf(ctx, fresh.captainSessionId, caller.session), 'teamsx/task-updated', {
              teamId: fresh.id, taskId: sibling.id, status: sibling.status, output: sibling.output,
            })
            await appendTeamOperation(stateRoot, team.id, {
              actor: 'scheduler',
              action: 'repair-cancelled',
              via: 'scheduler',
              taskId: sibling.id,
              detail: `superseded by completion of ${task.id}`,
            })
          }
        }
        await appendTeamOperation(stateRoot, team.id, {
          actor: identity.kind === 'captain' ? 'captain' : identity.name,
          action: 'task-updated',
          via: 'tool',
          taskId: task.id,
          from: previousStatus,
          to: task.status,
          ...(contractRevisionRequested ? { detail: 'contract revised' } : {}),
          ...(task.verdict !== undefined ? { detail: `verdict=${task.verdict}` } : {}),
        })
        await writeTeam(stateRoot, fresh)
        appendTeamEvent(ctx, captainSessionOf(ctx, fresh.captainSessionId, caller.session), 'teamsx/task-updated', {
          teamId: fresh.id,
          taskId: task.id,
          status: task.status,
          ...task.assignee !== undefined ? { assignee: task.assignee } : {},
          ...task.output !== undefined ? { output: task.output } : {},
          ...task.verdict !== undefined ? { verdict: task.verdict } : {},
          ...task.round !== undefined ? { round: task.round } : {},
          ...task.takenOverBy !== undefined ? { takenOverBy: task.takenOverBy } : {},
        })
        return {
          task_id: task.id,
          taskKind: taskKindOf(task),
          ...(task.verdict === undefined ? {} : { taskVerdict: task.verdict }),
          status: task.status,
          attempt: task.attempt ?? 0,
          ...task.attemptId === undefined ? {} : { attempt_id: task.attemptId },
          ...task.output !== undefined ? { output: task.output } : {},
        }
      })
      await scheduler.kickTeam(workspace, team.id, team.captainSessionId === caller.id ? caller : undefined)
      if (isQualityKind(updated.taskKind) && verdictRequiresRepair(updated.taskVerdict)) {
        await scheduler.triggerRepairLoop(workspace, team.id, updated.task_id)
      }
      if (updated.taskKind === 'repair' && updated.status === 'completed') {
        await scheduler.triggerReReviewLoop(workspace, team.id, updated.task_id)
      }
      return updated
    },

    async sendMessage(caller, args, signal) {
      const workspace = workspaceOf(caller)
      const stateRoot = stateRootOf(workspace, config)
      const team = await requireParticipantTeam(workspace, config, caller)
      const runSignal = signal ?? new AbortController().signal
      const to = args.to.trim()
      const prepared = await withTeamLock(teamLockKey(stateRoot, team.id), async () => {
        const { team: fresh, identity } = await requireFreshParticipant(stateRoot, team.id, caller.id)
        const from = identity.name
        if (args.from !== undefined && args.from !== from) {
          throw new Error(`teamsx_message: "from" must be your own identity ("${from}"), not "${args.from}"`)
        }
        if (to === CAPTAIN_KEY) {
          const message = { ...createMessage(from, CAPTAIN_KEY, args.content), deliveryClaimedAt: Date.now() }
          await appendMailbox(stateRoot, fresh.id, CAPTAIN_KEY, message)
          await appendTeamOperation(stateRoot, fresh.id, {
            actor: from,
            action: 'message-sent',
            via: 'tool',
            to: CAPTAIN_KEY,
            detail: args.content.slice(0, 120),
          })
          appendTeamEvent(ctx, captainSessionOf(ctx, fresh.captainSessionId, caller.session), 'teamsx/message-sent', {
            teamId: fresh.id,
            messageId: message.id,
            from,
            to: CAPTAIN_KEY,
            content: messageEventContent(args.content),
            ts: message.ts,
          })
          return { kind: 'captain' as const, fresh, identity, message, from }
        }
        if (fresh.halted === true) {
          throw new Error(`team "${fresh.name}" is halted; call teamsx_team(action="resume") before waking a member`)
        }
        const recipient = requireMember(fresh, to)
        const message = { ...createMessage(from, recipient.name, args.content), deliveryClaimedAt: Date.now() }
        await appendMailbox(stateRoot, fresh.id, recipient.name, message)
        await appendTeamOperation(stateRoot, fresh.id, {
          actor: from,
          action: 'message-sent',
          via: 'tool',
          to: recipient.name,
          detail: args.content.slice(0, 120),
        })
        appendTeamEvent(ctx, captainSessionOf(ctx, fresh.captainSessionId, caller.session), 'teamsx/message-sent', {
          teamId: fresh.id,
          messageId: message.id,
          from,
          to: recipient.name,
          content: messageEventContent(args.content),
          ts: message.ts,
        })
        return { kind: 'member' as const, fresh, identity, message, from, recipient }
      })

      const captain = ctx.agents.get(prepared.fresh.captainSessionId as SessionId)
      if (prepared.kind === 'captain') {
        let delivered: 'live' | 'mailbox' = 'mailbox'
        if (captain !== undefined && prepared.identity.kind === 'member') {
          delivered = steerCaptainReport(captain, prepared.from, args.content) ? 'live' : 'mailbox'
        }
        await withTeamLock(teamLockKey(stateRoot, prepared.fresh.id), () => delivered === 'live'
          ? acknowledgeMailbox(stateRoot, prepared.fresh.id, CAPTAIN_KEY, [prepared.message.id])
          : releaseMailboxDelivery(stateRoot, prepared.fresh.id, CAPTAIN_KEY, [prepared.message.id]))
        return { message_id: prepared.message.id, from: prepared.from, to: CAPTAIN_KEY, delivered }
      }
      let delivered: 'wake' | 'mailbox' = 'mailbox'
      if (captain !== undefined && prepared.recipient.id !== '') {
        const senderText = prepared.from === CAPTAIN_KEY
          ? args.content
          : `Message from team member ${prepared.from}:\n\n${args.content}`
        const text = `TeamsX state policy: inspect ${config.stateDir}/${prepared.fresh.id}/ read-only; never edit team.json or inbox files directly. Use teamsx_* tools for team state.\n\n${senderText}`
        const accepted = await deliverToMember(ctx, captain, prepared.recipient.id, text, runSignal)
        delivered = accepted ? 'wake' : 'mailbox'
        if (accepted) {
          await withTeamLock(teamLockKey(stateRoot, prepared.fresh.id), () => (
            acknowledgeMailbox(stateRoot, prepared.fresh.id, prepared.recipient.name, [prepared.message.id])
          ))
        }
      }
      if (delivered === 'mailbox') {
        await withTeamLock(teamLockKey(stateRoot, prepared.fresh.id), () => (
          releaseMailboxDelivery(stateRoot, prepared.fresh.id, prepared.recipient.name, [prepared.message.id])
        ))
      }
      return {
        message_id: prepared.message.id,
        from: prepared.from,
        to: prepared.recipient.name,
        delivered,
      }
    },

    async getStatus(caller) {
      const workspace = workspaceOf(caller)
      const stateRoot = stateRootOf(workspace, config)
      const located = await requireParticipantTeam(workspace, config, caller)
      if (located.captainSessionId === caller.id) {
        await scheduler.kickTeam(workspace, located.id, caller)
      }
      const { team, identity } = await withTeamLock(
        teamLockKey(stateRoot, located.id),
        () => requireFreshParticipant(stateRoot, located.id, caller.id),
      )
      const activity = memberActivity(ctx, team.members.map((member) => member.id))
      const members = team.members
        .filter((member) => member.status !== 'removed')
        .map((member) => ({
          name: member.name,
          role: member.role ?? '',
          context: member.context ?? 'fresh',
          provider: member.provider ?? '',
          model: member.model ?? '',
          status: member.status,
          activity: member.id !== '' ? (activity.get(member.id) ?? 'unknown') : 'unspawned',
        }))
      const tasks = team.tasks.map((task) => ({
        id: task.id,
        subject: task.subject,
        status: task.status,
        assignee: task.assignee ?? '',
        dependencies: task.dependencies,
        attempt: task.attempt ?? 0,
        attempt_id: task.attemptId ?? '',
        reassigning: task.reassigning === true,
        kind: taskKindOf(task),
        findings_open: (task.findings ?? []).filter((finding) => finding.resolved !== true).length,
        ...task.artifact !== undefined ? { artifact: task.artifact } : {},
        ...task.output !== undefined ? { output: task.output } : {},
      }))
      const mailboxWarnings: string[] = []
      let mailboxWarningCount = 0
      const reportMalformed = (agentKey: string) => (lineNumber: number): void => {
        mailboxWarningCount += 1
        if (mailboxWarnings.length < 10) {
          mailboxWarnings.push(`${agentKey} mailbox line ${lineNumber}`)
        }
      }
      const captainInbox = identity.kind === 'captain'
        ? await readUnreadMailbox(stateRoot, team.id, CAPTAIN_KEY, reportMalformed(CAPTAIN_KEY))
        : []
      const memberInboxes: Record<string, { count: number; latest: string }> = {}
      const memberInboxIds = new Map<string, string[]>()
      const visibleMembers = identity.kind === 'captain'
        ? members
        : members.filter((member) => member.name === identity.name)
      for (const member of visibleMembers) {
        const messages = await readUnreadMailbox(stateRoot, team.id, member.name, reportMalformed(member.name))
        if (messages.length > 0) {
          memberInboxes[member.name] = {
            count: messages.length,
            latest: messages[messages.length - 1]?.content.slice(0, 200) ?? '',
          }
          memberInboxIds.set(member.name, messages.map((m) => m.id))
        }
      }
      const result = {
        team_id: team.id,
        team_name: team.name,
        description: team.description ?? '',
        phase: team.phase ?? 'running',
        halted: team.halted === true,
        viewer: identity.name,
        members,
        tasks,
        captain_inbox: captainInbox.slice(-10).map((message) => ({
          from: message.from,
          content: message.content,
          ts: message.ts,
        })),
        member_inboxes: memberInboxes,
        mailbox_warnings: mailboxWarnings,
        mailbox_warning_count: mailboxWarningCount,
      }
      const acknowledged = identity.kind === 'captain'
        ? captainInbox.map((message) => message.id)
        : memberInboxIds.get(identity.name) ?? []
      if (acknowledged.length > 0) {
        await withTeamLock(teamLockKey(stateRoot, team.id), () => (
          acknowledgeMailbox(stateRoot, team.id, identity.kind === 'captain' ? CAPTAIN_KEY : identity.name, acknowledged)
        ))
      }
      return result
    },

    async readArtifact(caller, args) {
      const workspace = workspaceOf(caller)
      const stateRoot = stateRootOf(workspace, config)
      const team = await requireParticipantTeam(workspace, config, caller)
      const { team: fresh } = await withTeamLock(
        teamLockKey(stateRoot, team.id),
        () => requireFreshParticipant(stateRoot, team.id, caller.id),
      )
      let fileName = trimmedOptional(args.file)
      if (fileName === undefined) {
        const taskId = trimmedOptional(args.task_id)
        if (taskId === undefined) {
          throw new Error('teamsx_artifact requires either file or task_id')
        }
        const task = requireTask(fresh, taskId)
        if (task.artifact?.file === undefined) {
          throw new Error(`task "${taskId}" has no spilled artifact`)
        }
        fileName = task.artifact.file
      }
      const data = await readTaskArtifact(stateRoot, fresh.id, fileName, args.max_chars)
      return { team_id: fresh.id, ...data }
    },
  }
}
