import type { ReactElement } from 'react';
import type { TeamActivitySnapshot } from '../snapshot-types.ts';
import type { PanelTranslate } from './format.ts';
import { DISCOVERY_INTERVAL_MS, POLL_INTERVAL_MS } from './api.ts';
import { type OpenMember } from './team-card.tsx';
export { POLL_INTERVAL_MS, DISCOVERY_INTERVAL_MS };
/** Props the shared activity body needs from whichever host renders it. */
export interface TeamsXPanelBodyProps {
    /** Session whose teams this body lists. */
    readonly sessionId: string;
    /** Locale formatter supplied by the hosting seat. */
    readonly t: PanelTranslate;
    /** Open one member's transcript (wired by the plugin shell). */
    readonly openMember: OpenMember;
    /**
     * Close the hosting panel. Omitted by a host that owns its own close control
     * (the right Sidebar's tab strip), which is also what hides the body's ✕.
     */
    readonly onClose?: () => void;
}
/**
 * Fetch team snapshots. `live` mode shares a single polling subscription across
 * all mounted badges/tabs; `archive` mode fetches once on mount and on
 * explicit reload only (static historical data, no auto-refresh).
 */
export declare function useTeamData(expanded: boolean, viewMode: 'live' | 'archive'): {
    teams: TeamActivitySnapshot[];
    error?: string;
    stale: boolean;
    busy: boolean;
    read: boolean;
    reload: () => void;
};
export declare function TeamsXPanelBody({ sessionId, t, openMember, onClose }: TeamsXPanelBodyProps): ReactElement;
