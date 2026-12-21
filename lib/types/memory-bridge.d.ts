/**
 * Optional HTTP bridge between TeamsX and a local MemoryX daemon (`dsh-memory-x`).
 *
 * Pure TS + Node stdlib (`node:fs`, `node:os`, `node:path`) only — never imported
 * by client bundles. Every operation degrades gracefully to no-ops when the
 * daemon is absent, disabled, or returns errors.
 *
 * @module dsh-teams-x/memory-bridge
 */
import type { TeamMemoryHint, TeamState } from './types.js';
/** Configuration knobs for TeamsX ↔ MemoryX collaboration bridge. */
export interface MemoryBridgeConfig {
    /** Master switch (default `true`; also disabled by `DSH_TEAMSX_MEMORY_BRIDGE=0`). */
    enabled?: boolean;
    /** Explicit daemon base URL (overrides `daemon.json` and `port`). */
    baseUrl?: string;
    /** Fallback loopback port when `daemon.json` is absent (default `37890`). */
    port?: number;
    /** Override `~/.memoryx` used to read `daemon.json`. */
    memoryxHome?: string;
    /** Per-request timeout in ms (default `1500`). */
    timeoutMs?: number;
    /** Health-probe timeout in ms, capped by timeoutMs (default `300`). */
    probeTimeoutMs?: number;
    /** Auto-recall project context on `teamsx_team(action="create")` (default `true`). */
    autoRecallOnCreate?: boolean;
    /** Auto-promote curated summary & pitfalls on `teamsx_team(action="delete")` (default `true`). */
    autoPromoteOnArchive?: boolean;
    /** Deny `memory_write` to worker subagents so only curated conclusions persist (default `true`). */
    denyMemberWrite?: boolean;
}
/** Curated card payload compatible with MemoryX `/api/save`. */
export interface MemoryWriteCard {
    hall: 'decisions' | 'pitfalls' | 'golden_cases' | 'atlas';
    title: string;
    summary: string;
    body?: string;
    room_slug?: string;
    keywords?: string[];
    cause?: string;
    outcome?: string;
    prevention?: string;
}
/** Reference to a card successfully persisted in MemoryX. */
export interface PromotedMemoryRef {
    id: string;
    hall: string;
    title: string;
}
export interface MemoryBridgeLogger {
    debug?(msg: string, ...args: unknown[]): void;
    warn?(msg: string, ...args: unknown[]): void;
}
/**
 * Pure curation function converting a completed/reviewed team snapshot into
 * concise high-signal MemoryX cards (at most 1 team `decisions` card and up to
 * 3 `pitfalls` cards). Returns `[]` for staged or trivial teams.
 */
export declare function extractTeamMemoryCards(team: TeamState): MemoryWriteCard[];
/**
 * Format persisted team memory hints into a compact fenced snippet for worker
 * personas. Truncates gracefully to keep member system prompts small.
 */
export declare function formatMemoryHintsForPersona(hints?: readonly TeamMemoryHint[]): string | undefined;
/**
 * Non-blocking HTTP bridge to a local MemoryX daemon. Safe to call unconditionally:
 * disables immediately via config/env and short-circuits failed health probes.
 */
export declare class TeamsXMemoryBridge {
    private readonly config;
    private readonly logger?;
    private readonly explicitBaseUrl;
    private readonly memoryxHome;
    private readonly timeoutMs;
    private readonly probeTimeoutMs;
    private unreachableUntil;
    constructor(config?: MemoryBridgeConfig, logger?: MemoryBridgeLogger);
    private isEnabled;
    private candidateUrls;
    private resolveHealthyBaseUrl;
    /** Recall top relevant project memories for a team before planning/execution. */
    recallForTeam(input: {
        query: string;
        cwd?: string;
        sessionId?: string;
        limit?: number;
    }): Promise<TeamMemoryHint[]>;
    /** Extract and persist curated summary/pitfall cards when archiving a team. */
    promoteTeamMemories(team: TeamState, cwd?: string): Promise<PromotedMemoryRef[]>;
}
