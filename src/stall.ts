/**
 * Member and captain stall classification helpers (pure).
 *
 * Extracted from `scheduler.ts` so the reconciler's stall thresholds and
 * classification rules are self-contained and easy to inspect.
 * @module dsh-teams-x/stall
 */

import { CAPTAIN_KEY } from './state.ts'
import { TERMINAL_TASK_STATUSES, type TeamTask } from './types.ts'

/** Owner session gone entirely → the open attempt is orphaned; requeue it. */
export const STALL_ORPHAN_MS = 5 * 60_000
/** Owner idle with a parked attempt → remind the captain once per attempt. */
export const STALL_PARKED_NOTIFY_MS = 30 * 60_000
/** Owner running but no progress/updates for this long → advise the captain. */
export const STALL_RUNNING_NOTIFY_MS = 60 * 60_000

export type StallKind = 'orphan' | 'parked-stall' | 'running-stall'

/**
 * Classify one open member-owned attempt against its owner's live status.
 * Pure — the reconciler turns the result into requeues / captain mail.
 * `lastActivity` is the task's updatedAt; `ownerLive` is the owning member's
 * live agent status, or undefined when the session is gone.
 */
export function classifyStall(
  task: Pick<TeamTask, 'status' | 'attemptStartedAt' | 'updatedAt'>,
  ownerLive: 'running' | 'idle' | undefined,
  now: number,
): StallKind | null {
  if (task.status !== 'claimed' && task.status !== 'in_progress') return null
  const lastActivity = Math.max(task.updatedAt, task.attemptStartedAt ?? 0)
  if (ownerLive === undefined) {
    return now - lastActivity >= STALL_ORPHAN_MS ? 'orphan' : null
  }
  if (ownerLive === 'idle') {
    return now - lastActivity >= STALL_PARKED_NOTIFY_MS ? 'parked-stall' : null
  }
  return now - lastActivity >= STALL_RUNNING_NOTIFY_MS ? 'running-stall' : null
}

/**
 * A captain-owned task is stranded when the captain session can no longer
 * drive it: the session is gone, or it is not actively running a turn.
 * Such tasks have no event edge left to recover them (the scheduler is purely
 * event-driven), so the reconciler returns them to the shared pool.
 */
export function isStrandedCaptainTask(task: TeamTask, captainRunning: boolean): boolean {
  return task.assignee === CAPTAIN_KEY
    && !TERMINAL_TASK_STATUSES.includes(task.status)
    && !captainRunning
}
