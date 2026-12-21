/**
 * Durable TeamsX state types.
 *
 * A team is one directory under the state root holding `team.json`, an
 * `inbox/` of per-agent JSONL mailboxes, and a captain reverse index at the
 * state root. Members are continuable subagents whose durable child session
 * ids are recorded in the team file, so a team survives harness restarts.
 * @module dsh-teams-x/types
 */
/** Task lifecycle statuses in progression order. */
export type TaskStatus = 'pending' | 'claimed' | 'in_progress' | 'completed' | 'failed' | 'cancelled';
/** Statuses after which a task can no longer be claimed or worked on. */
export declare const TERMINAL_TASK_STATUSES: readonly TaskStatus[];
/** Structured task kind. Absent / unknown values are treated as `work`. */
export type TaskKind = 'requirements' | 'implementation' | 'verification' | 'review' | 'repair' | 'integration' | 'work';
export declare const TASK_KINDS: readonly TaskKind[];
/** Review / requirements conclusion. Only `pass` may complete those kinds. */
export type ReviewVerdict = 'pass' | 'needs_revision' | 'reject';
export declare const REVIEW_VERDICTS: readonly ReviewVerdict[];
/** Finding severity used by review / requirements output. */
export type FindingSeverity = 'low' | 'medium' | 'high' | 'blocker';
/** One structured review finding. */
export interface ReviewFinding {
    id: string;
    severity: FindingSeverity;
    file?: string;
    line?: number;
    problem: string;
    requiredFix: string;
    resolved?: boolean;
    /** When false, finding is observational only and must not expand repair `inScope` or required acceptance. */
    actionable?: boolean;
}
/** One acceptance criterion result recorded at completion. */
export interface AcceptanceResult {
    criterion: string;
    status: 'passed' | 'failed';
    evidence?: string;
}
/** One verification command result recorded at completion. */
export interface CommandResult {
    command: string;
    status: 'passed' | 'failed';
    exitCode?: number;
    evidence?: string;
}
/** One task of a team's task list. */
/** One progress note on an open task attempt. */
export interface TaskProgressEntry {
    readonly at: number;
    readonly text: string;
}
/** One archived contract revision from the captain re-contract flow. */
export interface ContractRevision {
    readonly at: number;
    readonly actor: string;
    readonly previous: {
        readonly objective?: string;
        readonly inScope?: readonly string[];
        readonly outOfScope?: readonly string[];
        readonly acceptance?: readonly string[];
        readonly verify?: readonly string[];
    };
    readonly note?: string;
}
export interface TeamTask {
    id: string;
    subject: string;
    description?: string;
    status: TaskStatus;
    /** Member name (or `captain`) the task is assigned to; unassigned tasks await a claim. */
    assignee?: string;
    /**
     * Shadow takeover marker (v0.3): when the captain takes over a member-owned
     * task, the assignee stays the member and this flag records the captain's
     * active drive. The member keeps submit rights and its attempt stays valid;
     * the flag is released on the captain's idle edge or explicit reassign.
     */
    takenOverBy?: 'captain';
    /** One progress note appended by the worker during an open attempt. */
    progressLog?: readonly TaskProgressEntry[];
    /**
     * Large terminal outputs spill to `<teamDir>/artifacts/<file>`; `output`
     * keeps a preview and this reference points at the full text.
     */
    artifact?: {
        readonly file: string;
        readonly bytes: number;
    };
    /** Wall-clock start of the current attempt; cleared when the attempt is invalidated. */
    attemptStartedAt?: number;
    /** Cumulative token usage of the owner session recorded at task terminal. */
    usage?: {
        readonly inputTokens: number;
        readonly outputTokens: number;
        readonly cacheReadTokens?: number;
        readonly cacheWriteTokens?: number;
    };
    /** Previous contract revisions (captain re-contract flow, newest first, cap 5). */
    contractHistory?: readonly ContractRevision[];
    /** Task ids that must reach `completed` before this task can be claimed. */
    dependencies: string[];
    /** The worker's written result, set when the task completes or fails. */
    output?: string;
    /** Monotonic execution generation; reassignment/retry invalidates older attempts. */
    attempt?: number;
    /** Capability for the current claimed/in-progress attempt; stale ids are rejected. */
    attemptId?: string;
    /** Opaque generation for a revocation/handoff that has not started its next attempt yet. */
    handoffId?: string;
    /** A handoff is quiescing the old owner; the scheduler must not dispatch it yet. */
    reassigning?: boolean;
    kind?: TaskKind;
    /** Source task id this repair task was derived from (does not block execution via dependencies). */
    repairOf?: string;
    round?: number;
    verdict?: ReviewVerdict;
    findings?: ReviewFinding[];
    objective?: string;
    inScope?: string[];
    outOfScope?: string[];
    acceptance?: string[];
    verify?: string[];
    /** Completion evidence recorded by the quality gates. */
    changedPaths?: string[];
    acceptanceResults?: AcceptanceResult[];
    commandsRun?: CommandResult[];
    createdAt: number;
    updatedAt: number;
}
/** Member context initialization mode. */
export type MemberContextMode = 'fresh' | 'fork';
/** Member lifecycle status. */
export type MemberStatus = 'idle' | 'working' | 'removed';
/** One team member: a continuable subagent plus its team-side record. */
export interface TeamMember {
    /** Durable continuable subagent session id (empty until spawned). */
    id: string;
    /** Unique display name inside the team. */
    name: string;
    /** Role description, e.g. `researcher`, `engineer`, `reviewer`. */
    role?: string;
    /** Context initialization mode when spawned (`fresh` default, or `fork` from captain). */
    context?: MemberContextMode;
    /** Optional DSH Agent Preset id mounted for fresh members (e.g. `agentx-worker`, `agentx-research`). */
    preset?: string;
    /** Resolved LLM provider/model/effort route captured when this member was created. */
    provider?: string;
    model?: string;
    reasoningEffort?: string;
    /** Prompt specific to this member's execution turns. */
    executionPrompt?: string;
    /** Configured second-choice route. */
    fallback?: TeamModelFallback;
    /** Active route after fallback, without changing the primary descriptor route. */
    activeProvider?: string;
    activeModel?: string;
    /** Whether the fallback route is currently active. */
    fallbackActive?: boolean;
    joinedAt: number;
    status: MemberStatus;
    /** Last-known cumulative token usage, captured when this member completes a task. */
    usage?: {
        inputTokens: number;
        outputTokens: number;
    };
}
/** Configured second-choice route. */
export interface TeamModelFallback {
    provider: string;
    model: string;
}
/** One mailbox message. */
export interface TeamMessage {
    id: string;
    /** `captain` or a member name. */
    from: string;
    to: string;
    content: string;
    ts: number;
    /** Process-local delivery lease; prevents fallback and direct delivery racing. */
    deliveryClaimedAt?: number;
    /** Set after the durable message was accepted by the recipient's live inbox. */
    deliveredAt?: number;
    /** Set once the recipient has consumed the durable fallback. */
    readAt?: number;
}
/** Durable approval audit record stored on TeamState. */
export interface TeamApprovalMeta {
    readonly at: number;
    readonly via: 'tool' | 'web';
    readonly confirmation?: string;
    readonly snapshot: {
        readonly members: readonly string[];
        readonly tasks: readonly string[];
    };
}
/** Compact project memory hint recalled from MemoryX when creating a team. */
export interface TeamMemoryHint {
    readonly id: string;
    readonly hall: string;
    readonly title: string;
    readonly summary: string;
    readonly prevention?: string;
}
/** One structured operation record in `<teamId>/operations.jsonl`. */
export interface TeamOperationEntry {
    readonly ts: number;
    readonly actor: string;
    readonly action: string;
    readonly via?: 'tool' | 'web' | 'scheduler' | 'bridge';
    readonly taskId?: string;
    readonly memberName?: string;
    readonly from?: string;
    readonly to?: string;
    readonly detail?: string;
}
/** The full durable team record. */
export interface TeamState {
    /** Original team name. */
    name: string;
    /** Sanitized directory id; the team's stable identity. */
    id: string;
    /** Team purpose/goal. */
    description?: string;
    /** Session id of the captain agent that owns this team. */
    captainSessionId: string;
    createdAt: number;
    /** Teammates only; the captain is implicit (the owning session). */
    members: TeamMember[];
    tasks: TeamTask[];
    /** Monotonic task id counter. */
    taskSeq: number;
    /**
     * Two-phase execution lifecycle. Missing means `running` for durable
     * compatibility with teams created before staging existed.
     */
    phase?: 'staged' | 'running';
    /** Human-facing review sub-state while `phase` is `staged`. */
    planReviewState?: 'awaiting_review' | 'awaiting_feedback';
    /** Timestamp written only after a staged plan is explicitly approved. */
    approvedAt?: number;
    /** Full approval provenance & plan snapshot recorded at approval time. */
    approval?: TeamApprovalMeta;
    /** Relevant MemoryX project hints recalled at team creation (optional). */
    memoryHints?: TeamMemoryHint[];
    /** Human halt from the captain chat; unfinished work is cancelled until resume. */
    halted?: boolean;
    haltedAt?: number;
}
