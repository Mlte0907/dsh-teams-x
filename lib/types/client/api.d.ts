/**
 * Fetch/POST helpers for the plugin's host-plane routes. Leaf module: no
 * React, no component imports.
 * @module dsh-teams-x/client/api
 */
import type { TeamActivitySnapshot } from '../snapshot-types.ts';
/** Poll cadence for active/expanded live feeds. */
export declare const POLL_INTERVAL_MS = 4000;
/** Collapsed discovery cadence before any session team appears. */
export declare const DISCOVERY_INTERVAL_MS = 10000;
/** Shared state pushed to every active live-panel subscriber. */
export interface LiveTeamsState {
    readonly teams: TeamActivitySnapshot[];
    readonly error?: string;
    readonly stale: boolean;
    readonly read: boolean;
}
/**
 * Subscribe to the shared live teams feed so header badges and sidebar tabs
 * coalesce onto a single polling timer and single in-flight fetch.
 */
export declare function subscribeLiveTeams(listener: (state: LiveTeamsState) => void, options?: {
    readonly fast?: boolean;
}): () => void;
/** Force an immediate deduplicated refresh of the live teams feed. */
export declare function refreshLiveTeams(): Promise<void>;
/** Reset module-scoped live polling state between unit tests. */
export declare function __resetLiveTeamsStoreForTest(): void;
/** Fetch the state endpoint (live or archived). */
export declare function fetchTeams(viewMode: 'live' | 'archive'): Promise<TeamActivitySnapshot[]>;
/** POST the halt route for one team. */
export declare function haltTeam(captainSessionId: string, teamId: string): Promise<void>;
/** POST the pause route for one member (interrupt; attempt stays parked). */
export declare function pauseMember(captainSessionId: string, teamId: string, memberName: string): Promise<void>;
/** POST one staged-plan review action. */
export declare function planAction(captainSessionId: string, teamId: string, action: 'approve' | 'discard' | 'continue'): Promise<void>;
