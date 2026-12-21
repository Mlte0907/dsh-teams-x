/**
 * Pure validation, parsing, and staged-plan feedback helpers.
 *
 * Extracted from `tools/runtime.ts` so input validation and DAG checks stay
 * decoupled from runtime state mutation and host orchestration.
 * @module dsh-teams-x/tools/validation
 */
import type { StagedPlanMutation } from '../snapshot-types.ts';
import type { AcceptanceResult, CommandResult, ReviewFinding, TeamState } from '../types.ts';
/** Hard cap on one browser edit batch. */
export declare const MAX_STAGED_PLAN_MUTATIONS = 64;
/** Strict runtime validation for browser-supplied staged-plan mutations. */
export declare function parseStagedPlanMutations(input: unknown): StagedPlanMutation[];
export declare function validateStagedGraph(team: TeamState, requireRunnable: boolean): void;
export declare function stagedPlanDiscardContext(teamName: string): string;
export declare function stagedPlanFeedbackContext(teamName: string): string;
export declare function parseFindings(value: unknown): ReviewFinding[] | undefined;
export declare function parseAcceptanceResults(value: unknown): AcceptanceResult[] | undefined;
export declare function parseCommandResults(value: unknown): CommandResult[] | undefined;
