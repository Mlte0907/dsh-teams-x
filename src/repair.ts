/**
 * Automatic repair & optional re-review task derivation logic.
 *
 * Extracted from `scheduler.ts` so repair-loop policy stays pure, easy to
 * reason about, and independently testable.
 * @module dsh-teams-x/repair
 */

import { classifyChangedPath, normalizeWorkspacePath, pathMatchesScope } from './quality.ts'
import { CAPTAIN_KEY, cancelUnfinishedTask } from './state.ts'
import { TERMINAL_TASK_STATUSES, type ReviewFinding, type TeamTask } from './types.ts'

/** Automatic repair loop configuration. */
export interface RepairLoopConfig {
  /** Maximum rounds of repair per failed task (default 3). */
  readonly maxRounds?: number
  /** Whether to auto-derive repair tasks after a failed review (default true). */
  readonly autoDerive?: boolean
  /** Whether to auto-derive a dependent re-review task when a derived repair completes (default false). */
  readonly autoReReview?: boolean
}

/** Default max rounds for repair loop. */
export const DEFAULT_REPAIR_MAX_ROUNDS = 3

/**
 * Check if a completed task verdict requires repair.
 */
export function verdictRequiresRepair(verdict?: string): boolean {
  return verdict === 'needs_revision' || verdict === 'reject'
}

function countPriorRepairRounds(task: TeamTask, allTasks?: readonly TeamTask[]): number {
  if (allTasks === undefined || allTasks.length === 0) return 0
  const byId = new Map(allTasks.map((item) => [item.id, item]))
  const visited = new Set<string>([task.id])
  const queue: string[] = [
    ...(task.repairOf !== undefined ? [task.repairOf] : []),
    ...task.dependencies,
  ]
  let repairs = 0
  while (queue.length > 0) {
    const id = queue.shift()
    if (id === undefined || visited.has(id)) continue
    visited.add(id)
    const ancestor = byId.get(id)
    if (ancestor === undefined) continue
    if (ancestor.kind === 'repair') repairs += 1
    if (ancestor.repairOf !== undefined) queue.push(ancestor.repairOf)
    for (const dep of ancestor.dependencies) queue.push(dep)
  }
  return repairs
}

function completedRepairRounds(task: TeamTask, allTasks?: readonly TeamTask[]): number {
  const priorRepairs = countPriorRepairRounds(task, allTasks)
  const explicitCompleted = task.round === undefined
    ? 0
    : (task.kind === 'repair' ? Math.max(0, task.round) : Math.max(0, task.round - 1))
  return Math.max(priorRepairs, explicitCompleted)
}

/**
 * Check if a task has reached the repair round limit.
 * Uses 1-based review/repair round semantics: a round-1 review has 0 prior
 * completed repairs, so `maxRounds = 3` allows up to 3 repair rounds.
 */
export function hasReachedRoundLimit(
  task: TeamTask,
  maxRounds: number,
  allTasks?: readonly TeamTask[],
): boolean {
  return completedRepairRounds(task, allTasks) >= maxRounds
}

function isRepairDerivedFrom(task: TeamTask, sourceTaskId: string): boolean {
  return task.id !== sourceTaskId
    && task.kind === 'repair'
    && (task.repairOf === sourceTaskId || task.dependencies.includes(sourceTaskId))
}

function resolveRepairAssignee(failedTask: TeamTask, allTasks: readonly TeamTask[] | undefined): string | undefined {
  let assignee = failedTask.assignee
  if (failedTask.kind === 'review' && allTasks !== undefined) {
    const byId = new Map(allTasks.map((task) => [task.id, task]))
    for (let i = failedTask.dependencies.length - 1; i >= 0; i -= 1) {
      const depId = failedTask.dependencies[i]
      if (depId === undefined) continue
      const upstream = byId.get(depId)
      const owner = upstream?.assignee?.trim()
      if (owner !== undefined && owner !== '' && owner !== CAPTAIN_KEY && owner !== failedTask.assignee) {
        assignee = owner
        break
      }
    }
  }
  return assignee
}

function collectRepairOutOfScope(
  failedTask: TeamTask,
  upstreamTasks: readonly TeamTask[],
): string[] {
  const merged: string[] = []
  const seen = new Set<string>()
  for (const source of [failedTask, ...upstreamTasks]) {
    for (const raw of source.outOfScope ?? []) {
      const trimmed = raw.trim().replaceAll('\\', '/')
      if (trimmed === '' || seen.has(trimmed)) continue
      seen.add(trimmed)
      merged.push(trimmed)
    }
  }
  return merged
}

function isPathBlockedByOutOfScope(candidate: string, outOfScope: readonly string[]): boolean {
  if (candidate === './' || candidate === '.') return false
  const normalized = normalizeWorkspacePath(candidate)
  if (normalized === undefined || normalized === '') return false
  const probe = candidate.endsWith('/') ? `${normalized}/__scope_probe__` : normalized
  if (classifyChangedPath(probe, [candidate], outOfScope) !== 'in_scope') return true
  return outOfScope.some((pattern) => pathMatchesScope(normalized, pattern))
}

function buildRepairInScope(
  failedTask: TeamTask,
  actionableFindings: readonly { readonly file?: string }[],
  upstreamTasks: readonly TeamTask[],
  outOfScope: readonly string[],
): string[] {
  const scopes: string[] = []
  const seen = new Set<string>()
  const pushScope = (raw: string | undefined): void => {
    if (raw === undefined || raw.trim() === '') return
    const trimmed = raw.trim().replaceAll('\\', '/')
    const normalized = normalizeWorkspacePath(trimmed)
    if (normalized !== undefined && normalized !== '') {
      const value = trimmed.endsWith('/') ? `${normalized}/` : normalized
      if (isPathBlockedByOutOfScope(value, outOfScope)) return
      if (!seen.has(value)) {
        seen.add(value)
        scopes.push(value)
      }
    } else if (trimmed === './' || trimmed === '.') {
      if (!seen.has('./')) {
        seen.add('./')
        scopes.push('./')
      }
    }
  }
  for (const finding of actionableFindings) pushScope(finding.file)
  for (const item of failedTask.inScope ?? []) pushScope(item)
  for (const upstream of upstreamTasks) {
    for (const item of upstream.inScope ?? []) pushScope(item)
  }
  return scopes.length > 0 ? scopes : ['./']
}

/**
 * Derive a repair task from a failed quality task.
 * Links via `repairOf` rather than `dependencies` so the terminal failed source
 * task never blocks dispatch/claim, and populates a complete quality contract.
 */
export function deriveRepairTask(
  failedTask: TeamTask,
  findings: readonly ReviewFinding[],
  taskSeq: number,
  allTasks?: readonly TeamTask[],
): TeamTask {
  const now = Date.now()
  const byId = allTasks !== undefined ? new Map(allTasks.map((task) => [task.id, task])) : undefined
  const upstreamTasks = byId === undefined
    ? []
    : failedTask.dependencies.map((id) => byId.get(id)).filter((t): t is TeamTask => t !== undefined)

  const actionableFindings = findings.filter((f) => f.actionable !== false)
  const acceptanceSource = actionableFindings.length > 0 ? actionableFindings : findings
  const summary = findings.length > 0
    ? `Review findings (${findings.length}): ${findings.map((f) => `[${f.severity}] ${f.problem}`).join('; ')}`
    : 'Review feedback requires revision.'
  const acceptance = acceptanceSource.length > 0
    ? acceptanceSource.map((f) => `[${f.id}] ${f.requiredFix.trim()}`)
    : (failedTask.acceptance !== undefined && failedTask.acceptance.length > 0
      ? [...failedTask.acceptance]
      : ['Resolve all issues reported on the failed source task'])
  const upstreamVerify = upstreamTasks.flatMap((t) => t.verify ?? [])
  const verifyList = failedTask.verify !== undefined && failedTask.verify.length > 0
    ? [...failedTask.verify]
    : (upstreamVerify.length > 0
      ? [...new Set(upstreamVerify)]
      : ['Verify review findings are resolved'])
  const outOfScope = collectRepairOutOfScope(failedTask, upstreamTasks)
  const inScope = buildRepairInScope(failedTask, actionableFindings, upstreamTasks, outOfScope)

  return {
    id: `t${taskSeq + 1}`,
    subject: `Repair: ${failedTask.subject}`,
    description: summary,
    status: 'pending',
    assignee: resolveRepairAssignee(failedTask, allTasks),
    dependencies: [],
    repairOf: failedTask.id,
    attempt: 0,
    round: completedRepairRounds(failedTask, allTasks) + 1,
    kind: 'repair',
    objective: `Resolve review findings from ${failedTask.id} ("${failedTask.subject}")`,
    inScope,
    ...(outOfScope.length > 0 ? { outOfScope } : {}),
    acceptance,
    verify: verifyList,
    createdAt: now,
    updatedAt: now,
  }
}

/**
 * Derive a dependent re-review task once a repair task finishes, preserving the
 * original review assignee and contract so the verification loop closes in-DAG.
 */
export function deriveReReviewTask(
  completedRepair: TeamTask,
  sourceReview: TeamTask,
  taskSeq: number,
): TeamTask {
  const now = Date.now()
  const nextRound = (completedRepair.round ?? 1) + 1
  const baseSubject = sourceReview.subject.replace(/^Re-review(?:\s*\(round\s+\d+\))?:\s*/i, '')
  return {
    id: `t${taskSeq + 1}`,
    subject: `Re-review (round ${nextRound}): ${baseSubject}`,
    description: `Re-review repair ${completedRepair.id} for ${sourceReview.id}: ${sourceReview.description ?? sourceReview.subject}`,
    status: 'pending',
    assignee: sourceReview.assignee,
    dependencies: [completedRepair.id],
    attempt: 0,
    round: nextRound,
    kind: sourceReview.kind === 'requirements' ? 'requirements' : 'review',
    ...(sourceReview.objective !== undefined ? { objective: sourceReview.objective } : {}),
    ...(sourceReview.inScope !== undefined && sourceReview.inScope.length > 0 ? { inScope: [...sourceReview.inScope] } : {}),
    ...(sourceReview.outOfScope !== undefined && sourceReview.outOfScope.length > 0 ? { outOfScope: [...sourceReview.outOfScope] } : {}),
    ...(sourceReview.acceptance !== undefined && sourceReview.acceptance.length > 0 ? { acceptance: [...sourceReview.acceptance] } : {}),
    ...(sourceReview.verify !== undefined && sourceReview.verify.length > 0 ? { verify: [...sourceReview.verify] } : {}),
    createdAt: now,
    updatedAt: now,
  }
}

/**
 * Find an open (non-terminal) repair sibling derived from `sourceTaskId`.
 * Used to avoid deriving duplicate repair tasks for the same failed source
 * (2026-09-13 real run: two pending "Repair:" siblings piled up on one task).
 */
export function openRepairSiblingFor(tasks: readonly TeamTask[], sourceTaskId: string): TeamTask | undefined {
  return tasks.find((task) => isRepairDerivedFrom(task, sourceTaskId)
    && !TERMINAL_TASK_STATUSES.includes(task.status))
}

/**
 * Cancel every open repair sibling of `sourceTaskId` (in place). Called when
 * the source task completes successfully — pending repair siblings would
 * otherwise become ready duplicated work.
 * @returns the cancelled siblings, for logging/events.
 */
export function cancelSupersededRepairSiblings(tasks: readonly TeamTask[], sourceTaskId: string): TeamTask[] {
  const cancelled: TeamTask[] = []
  for (const task of tasks) {
    if (!isRepairDerivedFrom(task, sourceTaskId)) continue
    if (TERMINAL_TASK_STATUSES.includes(task.status)) continue
    cancelUnfinishedTask(task, `Superseded: source task ${sourceTaskId} completed successfully; this repair task is no longer needed.`)
    cancelled.push(task)
  }
  return cancelled
}
