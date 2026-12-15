/**
 * Shared runtime and state-mutation operations for the 6 converged TeamsX v2
 * tools and the Web surface.
 * @module dsh-teams-x/tools/runtime
 */
import type { Context } from '@deepseek-ai/cordis';
import type { Agent } from '@deepseek-ai/dsh-agent';
import type { ToolRunContext } from '@deepseek-ai/dsh-tools';
import { type RepairLoopConfig } from '../scheduler.ts';
import type { StagedPlanMutation } from '../snapshot-types.ts';
import { type AcceptanceResult, type CommandResult, type MemberContextMode, type ReviewFinding, type ReviewVerdict, type TaskKind, type TaskStatus, type TeamMember, type TeamMemoryHint, type TeamState, type TeamTask } from '../types.ts';
import { type MemoryBridgeConfig, type PromotedMemoryRef } from '../memory-bridge.ts';
import { type TeamProfileConfig } from '../profiles.ts';
/** Resolved plugin config consumed by the tools. */
export interface ToolsConfig {
    stateDir: string;
    memberProvider: string;
    memberModel?: string;
    executionPrompt?: string;
    fallback?: {
        provider: string;
        model: string;
    };
    memberMaxDepth?: number;
    maxMembers: number;
    profiles?: Record<string, TeamProfileConfig>;
    repairLoop?: RepairLoopConfig;
    memoryBridge?: MemoryBridgeConfig;
}
export type { StagedPlanMutation } from '../snapshot-types.ts';
/** Hard cap on one browser edit batch. */
export declare const MAX_STAGED_PLAN_MUTATIONS = 64;
/** Strict runtime validation for browser-supplied staged-plan mutations. */
export declare function parseStagedPlanMutations(input: unknown): StagedPlanMutation[];
export interface ApproveOptions {
    readonly via?: 'tool' | 'web';
    readonly confirmation?: string;
}
export interface EditPlanOptions {
    readonly via?: 'tool' | 'web';
}
/** Runtime bridge shared by model-facing tools and the Web surface. */
export interface TeamsXRuntime {
    updateStagedPlan(captain: Agent, teamId: string, mutation: StagedPlanMutation, signal?: AbortSignal, opts?: EditPlanOptions): Promise<TeamState>;
    updateStagedPlanBatch(captain: Agent, teamId: string, mutations: readonly StagedPlanMutation[], signal?: AbortSignal, opts?: EditPlanOptions): Promise<TeamState>;
    approveStagedTeam(captain: Agent, teamId: string, signal?: AbortSignal, opts?: ApproveOptions): Promise<{
        teamId: string;
        members: number;
        tasks: number;
    }>;
    continueStagedPlanning(captain: Agent, teamId: string): Promise<{
        teamId: string;
        alreadyWaiting: boolean;
    }>;
    discardStagedTeam(captain: Agent, teamId: string): Promise<{
        teamId: string;
    }>;
}
export declare function requireCaptain(exec: ToolRunContext): Agent;
export declare function workspaceOf(agent: Agent): string;
export declare function stateRootOf(workspace: string, config: ToolsConfig): string;
export declare function teamLockKey(stateRoot: string, teamId: string): string;
export declare function captainLockKey(stateRoot: string, captainId: string): string;
export declare function requireCaptainTeam(workspace: string, config: ToolsConfig, captain: Agent): Promise<TeamState>;
export declare function requireParticipantTeam(workspace: string, config: ToolsConfig, caller: Agent): Promise<TeamState>;
export declare function requireFreshCaptainTeam(stateRoot: string, teamId: string, captainId: string): Promise<TeamState>;
export declare function requireMember(team: TeamState, name: string): TeamMember;
export declare function requireTask(team: TeamState, taskId: string): TeamTask;
export declare function requireStagedTeam(team: TeamState): void;
export declare function haltTeamWork(input: {
    ctx: Context;
    stateRoot: string;
    teamId: string;
    captain: Agent;
    via?: 'tool' | 'web';
    signal?: AbortSignal;
}): Promise<{
    teamName: string;
    cancelledTasks: number;
    alreadyHalted: boolean;
}>;
export declare function stagedPlanDiscardContext(teamName: string): string;
export declare function stagedPlanFeedbackContext(teamName: string): string;
export declare function parseFindings(value: unknown): ReviewFinding[] | undefined;
export declare function parseAcceptanceResults(value: unknown): AcceptanceResult[] | undefined;
export declare function parseCommandResults(value: unknown): CommandResult[] | undefined;
export interface CreateTeamArgs {
    name: string;
    description?: string;
    approval?: 'required' | 'automatic';
    profile?: string;
}
export interface AddMemberArgs {
    name: string;
    role?: string;
    context?: MemberContextMode;
    provider?: string;
    model?: string;
    reasoning_effort?: string;
    executionPrompt?: string;
}
export interface CreateTaskArgs {
    subject: string;
    description?: string;
    dependencies?: string[];
    assignee?: string;
    kind?: TaskKind;
    round?: number;
    objective?: string;
    inScope?: string[];
    outOfScope?: string[];
    acceptance?: string[];
    verify?: string[];
}
export interface UpdateTaskArgs {
    task_id: string;
    status?: Exclude<TaskStatus, 'pending' | 'claimed'>;
    output?: string;
    progress?: string;
    objective?: string;
    inScope?: string[];
    outOfScope?: string[];
    acceptance?: string[];
    verify?: string[];
    contractNote?: string;
    attempt_id?: string;
    verdict?: ReviewVerdict;
    findings?: unknown;
    changedPaths?: string[];
    acceptanceResults?: unknown;
    commandsRun?: unknown;
}
export interface EditBatchOperationArg {
    action: 'update_member' | 'update_task' | 'add_task' | 'remove_task' | 'remove_member';
    member_name?: string;
    task_id?: string;
    subject?: string;
    description?: string;
    assignee?: string;
    dependencies?: string[];
    role?: string;
    provider?: string;
    model?: string;
    reasoning_effort?: string;
    execution_prompt?: string;
}
export interface TeamsXOperations {
    readonly ctx: Context;
    readonly config: ToolsConfig;
    readonly runtime: TeamsXRuntime;
    createTeam(captain: Agent, args: CreateTeamArgs): Promise<{
        team_id: string;
        team_name: string;
        state_dir: string;
        phase: string;
        recalled_memories?: TeamMemoryHint[];
    }>;
    approveTeam(captain: Agent, confirmation: string, signal?: AbortSignal): Promise<{
        status: string;
        team_id: string;
        members: number;
        tasks: number;
    }>;
    haltTeam(captain: Agent, signal?: AbortSignal): Promise<{
        status: string;
        team_id: string;
        team_name: string;
        cancelled_tasks: number;
        already_halted: boolean;
    }>;
    resumeTeam(captain: Agent, reason: string): Promise<{
        status: string;
        team_id: string;
        reason: string;
    }>;
    deleteTeam(captain: Agent, signal?: AbortSignal): Promise<{
        deleted: boolean;
        team_name: string;
        promoted_memories?: PromotedMemoryRef[];
    }>;
    addMember(captain: Agent, args: AddMemberArgs, signal?: AbortSignal): Promise<{
        member_name: string;
        member_id: string;
        provider: string;
        model: string;
        reasoning_effort?: string;
        context?: MemberContextMode;
        status: string;
        phase: string;
    }>;
    removeMember(captain: Agent, memberName: string, signal?: AbortSignal): Promise<{
        member_name: string;
        status: string;
        requeued_tasks: string[];
    }>;
    createTask(captain: Agent, args: CreateTaskArgs): Promise<{
        task_id: string;
        subject: string;
        status: string;
        assignee?: string;
    }>;
    editPlanBatch(captain: Agent, operations: readonly EditBatchOperationArg[], signal?: AbortSignal): Promise<{
        status: string;
        team_id: string;
        members: number;
        tasks: number;
        graph: string[];
    }>;
    claimTask(caller: Agent, args: {
        task_id: string;
        assignee?: string;
    }): Promise<{
        task_id: string;
        status: string;
        assignee: string;
        attempt: number;
        attempt_id?: string;
    }>;
    updateTask(caller: Agent, args: UpdateTaskArgs): Promise<{
        task_id: string;
        taskKind: TaskKind;
        taskVerdict?: ReviewVerdict;
        status: string;
        output?: string;
        attempt: number;
        attempt_id?: string;
    }>;
    reassignTask(captain: Agent, args: {
        task_id: string;
        assignee: string;
        reason?: string;
    }, signal?: AbortSignal): Promise<{
        task_id: string;
        previous_assignee: string;
        assignee: string;
        status: string;
        attempt: number;
        attempt_id?: string;
    }>;
    sendMessage(caller: Agent, args: {
        to: string;
        content: string;
        from?: string;
    }, signal?: AbortSignal): Promise<{
        message_id: string;
        from: string;
        to: string;
        delivered: string;
    }>;
    getStatus(caller: Agent): Promise<Record<string, unknown>>;
    readArtifact(caller: Agent, args: {
        file?: string;
        task_id?: string;
        max_chars?: number;
    }): Promise<{
        team_id: string;
        file: string;
        bytes: number;
        truncated: boolean;
        content: string;
    }>;
}
export declare function createTeamsXOperations(ctx: Context, config: ToolsConfig): TeamsXOperations;
