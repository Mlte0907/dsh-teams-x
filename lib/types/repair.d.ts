/**
 * Automatic repair & optional re-review task derivation logic.
 *
 * Extracted from `scheduler.ts` so repair-loop policy stays pure, easy to
 * reason about, and independently testable.
 * @module dsh-teams-x/repair
 */
import { type ReviewFinding, type TeamTask } from './types.ts';
/** Automatic repair loop configuration. */
export interface RepairLoopConfig {
    /** Maximum rounds of repair per failed task (default 3). */
    readonly maxRounds?: number;
    /** Whether to auto-derive repair tasks after a failed review (default true). */
    readonly autoDerive?: boolean;
    /** Whether to auto-derive a dependent re-review task when a derived repair completes (default false). */
    readonly autoReReview?: boolean;
}
/** Default max rounds for repair loop. */
export declare const DEFAULT_REPAIR_MAX_ROUNDS = 3;
/**
 * Check if a completed task verdict requires repair.
 */
export declare function verdictRequiresRepair(verdict?: string): boolean;
/**
 * Check if a task has reached the repair round limit.
 * Uses 1-based review/repair round semantics: a round-1 review has 0 prior
 * completed repairs, so `maxRounds = 3` allows up to 3 repair rounds.
 */
export declare function hasReachedRoundLimit(task: TeamTask, maxRounds: number, allTasks?: readonly TeamTask[]): boolean;
/**
 * Derive a repair task from a failed quality task.
 * Links via `repairOf` rather than `dependencies` so the terminal failed source
 * task never blocks dispatch/claim, and populates a complete quality contract.
 */
export declare function deriveRepairTask(failedTask: TeamTask, findings: readonly ReviewFinding[], taskSeq: number, allTasks?: readonly TeamTask[]): TeamTask;
/**
 * Derive a dependent re-review task once a repair task finishes, preserving the
 * original review assignee and contract so the verification loop closes in-DAG.
 */
export declare function deriveReReviewTask(completedRepair: TeamTask, sourceReview: TeamTask, taskSeq: number): TeamTask;
/**
 * Find an open (non-terminal) repair sibling derived from `sourceTaskId`.
 * Used to avoid deriving duplicate repair tasks for the same failed source
 * (2026-09-13 real run: two pending "Repair:" siblings piled up on one task).
 */
export declare function openRepairSiblingFor(tasks: readonly TeamTask[], sourceTaskId: string): TeamTask | undefined;
/**
 * Cancel every open repair sibling of `sourceTaskId` (in place). Called when
 * the source task completes successfully — pending repair siblings would
 * otherwise become ready duplicated work.
 * @returns the cancelled siblings, for logging/events.
 */
export declare function cancelSupersededRepairSiblings(tasks: readonly TeamTask[], sourceTaskId: string): TeamTask[];
