import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
/**
 * TeamsX activity panel, mounted as a session-scoped header action.
 *
 * The badge registers into `conversation.session.header.actions` (next to the
 * autonomous-mode and Session-log controls), so it only ever exists inside an
 * open session's title bar. The framework resolves `sessionId` for
 * session-scoped slots, and the badge renders nothing unless a team belongs
 * to THIS session (captain or member id match) — switching to a session that
 * never used TeamsX shows no badge at all.
 *
 * The expanded panel portals to document.body as a fixed-position card
 * anchored under the badge; placement probes elementFromPoint so third-party
 * higher-layer docks (better-sidebar) cannot cover it.
 *
 * v0.10 split: the shared body lives in panel-body.tsx, the team card in
 * team-card.tsx, the unified timeline in timeline-stream.tsx, the review bar
 * in plan-review.tsx, endpoints in endpoints.ts, API helpers in api.ts, and
 * formatting in format.ts. This file keeps the session-scoped shell plus the
 * historical export surface (TeamsXPanelBody, PanelTranslate, URL constants).
 * @module dsh-teams-x/client/ActivityPanel
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import css from './ActivityPanel.module.css';
import { TeamsXLogo } from "./icons.js";
import { makeT } from "./format.js";
import { fetchTeams } from "./api.js";
import { TEAMSX_HALT_URL, TEAMSX_PAUSE_URL, TEAMSX_PLAN_URL, TEAMSX_STATE_URL } from "./endpoints.js";
import { DISCOVERY_INTERVAL_MS, POLL_INTERVAL_MS, TeamsXPanelBody, useTeamData } from "./panel-body.js";
import { setSheetOpen } from "./sheet-visibility.js";
import { onTeamsXPanelRequest } from "./open-request.js";
import { versionedTitle } from "./version.js";
// Historical export surface: constants moved to endpoints.ts / panel-body.tsx
// in the v0.9 P0 split; re-exported so existing importers keep working.
export { TEAMSX_STATE_URL, TEAMSX_HALT_URL, TEAMSX_PAUSE_URL, TEAMSX_PLAN_URL };
export { POLL_INTERVAL_MS, DISCOVERY_INTERVAL_MS };
export { TeamsXPanelBody };
/**
 * Detect narrow viewports (mobile web / remote): the expanded panel renders
 * as a full-width bottom sheet instead of a badge-anchored dropdown.
 */
function useIsNarrow() {
    const [isNarrow, setIsNarrow] = useState(() => window.matchMedia('(max-width: 768px)').matches);
    useEffect(() => {
        const mq = window.matchMedia('(max-width: 768px)');
        const onChange = (e) => { setIsNarrow(e.matches); };
        mq.addEventListener('change', onChange);
        return () => { mq.removeEventListener('change', onChange); };
    }, []);
    return isNarrow;
}
/**
 * Fallback placement for the portal dropdown when the host has no right Sidebar
 * (or on narrow viewports where it opens as a sheet). Anchors below the header
 * badge and clamps strictly inside the viewport.
 */
function usePanelPlacement(badgeRef, panelRef, expanded) {
    const [pos, setPos] = useState({ top: 96, left: 96 });
    useEffect(() => {
        if (!expanded)
            return;
        const place = () => {
            const badge = badgeRef.current;
            if (badge === null)
                return;
            const rect = badge.getBoundingClientRect();
            const maxH = Math.min(window.innerHeight * 0.72, 640);
            const top = Math.max(8, Math.min(rect.bottom + 8, window.innerHeight - maxH - 8));
            const width = panelRef.current?.getBoundingClientRect().width || 420;
            const left = Math.max(8, Math.min(rect.right - width, window.innerWidth - width - 8));
            setPos((prev) => (prev.top === top && prev.left === left ? prev : { top, left }));
        };
        place();
        window.addEventListener('resize', place);
        return () => { window.removeEventListener('resize', place); };
    }, [badgeRef, panelRef, expanded]);
    return pos;
}
/**
 * The session-scoped shell: a header chip that exists only when THIS session
 * owns or participates in a live team; the expanded panel portals to body.
 */
export function ActivityPanel({ sessionId, t, openMember, openSidebar }) {
    const translate = useMemo(() => makeT(t), [t]);
    const [expanded, setExpanded] = useState(false);
    const [hasArchived, setHasArchived] = useState(false);
    const badgeRef = useRef(null);
    const panelRef = useRef(null);
    // Team-start trigger bookkeeping: armed by the first completed read of this
    // session's team list, then watched for a 0 → N transition.
    const teamsArmedRef = useRef(false);
    const knownTeamsRef = useRef(0);
    const isNarrow = useIsNarrow();
    // The /teamsx slash command opens the native right Sidebar on desktop, falling
    // back to the floating portal sheet when sidebarRight is unavailable.
    useEffect(() => (onTeamsXPanelRequest((target) => {
        if (target === sessionId) {
            if (isNarrow || openSidebar?.() !== true) {
                setExpanded(true);
            }
            return true;
        }
        return false;
    })), [sessionId, isNarrow, openSidebar]);
    // The badge carries the count only: once expanded, the body polls on its own
    // fast cadence, so this subscription stays on the collapsed schedule.
    const { teams, error, read } = useTeamData(false, 'live');
    // One-shot: if archived teams exist for this session, show the badge
    // even when no live teams exist — the user can browse archive history.
    useEffect(() => {
        if (hasArchived)
            return;
        void fetchTeams('archive').then((data) => {
            const matches = data.some((team) => (team.captainSessionId === sessionId
                || team.members.some((member) => member.id === sessionId)));
            if (matches)
                setHasArchived(true);
        }).catch(() => { });
    }, [sessionId, hasArchived]);
    // Session scoping: only teams led (or joined as a member) by the session
    // whose header hosts this badge are visible here. Other sessions' teams,
    // and sessions that never used TeamsX, render nothing.
    const sessionTeams = useMemo(() => teams.filter((team) => (team.captainSessionId === sessionId
        || team.members.some((member) => member.id === sessionId))), [teams, sessionId]);
    // A team STARTING pops the right Sidebar onto the TeamsX tab (the opener is
    // wired by the plugin shell; a host without that column no-ops).
    //
    // The trigger is the 0 → N transition, and it is armed by the first COMPLETED
    // read rather than by the initial empty state: a reload, a session switch,
    // and a session that already hosts a team must never pop the column, or a
    // deliberate layout gets fought on every page load. It fires on the moment
    // the team APPEARS rather than the moment its members spawn, which is what
    // makes the column this plugin's tab by the time dsh-better-sidebar's own
    // subagent trigger fires — that trigger leaves a column already expanded on
    // another page alone, so its 任务管理 page is never the one that shows.
    useEffect(() => {
        if (!read)
            return;
        const known = knownTeamsRef.current;
        if (!teamsArmedRef.current) {
            // First authoritative read: adopt it as the baseline, never a start.
            teamsArmedRef.current = true;
            knownTeamsRef.current = sessionTeams.length;
            return;
        }
        knownTeamsRef.current = sessionTeams.length;
        if (known > 0 || sessionTeams.length === 0)
            return;
        openSidebar?.();
    }, [read, sessionTeams, openSidebar]);
    const workingCount = sessionTeams.reduce((count, team) => (count + team.members.filter((member) => member.activity === 'working').length), 0);
    // 徽标呼吸的触发器：任务在跑（claimed/in_progress），而非成员活动位——
    // "团队创建后任务在跑"是这个信号的准确语义，也覆盖任务已派、成员尚未
    // 上报活动的窗口。
    const runningTasks = sessionTeams.reduce((count, team) => (count + team.tasks.filter((task) => task.status === 'claimed' || task.status === 'in_progress').length), 0);
    const placement = usePanelPlacement(badgeRef, panelRef, expanded && !isNarrow);
    // Drop the panel on any pointer outside badge + panel, matching the
    // subagent-count dropdown's dismiss behavior.
    useEffect(() => {
        if (!expanded)
            return;
        const onPointerDown = (event) => {
            const target = event.target;
            if (target === null)
                return;
            if (panelRef.current?.contains(target) === true)
                return;
            if (badgeRef.current?.contains(target) === true)
                return;
            setExpanded(false);
        };
        document.addEventListener('pointerdown', onPointerDown);
        return () => { document.removeEventListener('pointerdown', onPointerDown); };
    }, [expanded]);
    // Escape key closes the panel.
    useEffect(() => {
        if (!expanded)
            return;
        const onKeyDown = (event) => {
            if (event.key === 'Escape') {
                event.stopPropagation();
                setExpanded(false);
            }
        };
        document.addEventListener('keydown', onKeyDown, true);
        return () => { document.removeEventListener('keydown', onKeyDown, true); };
    }, [expanded]);
    // On a phone the right-Sidebar pane can sit behind the bottom sheet; tell
    // the tab body to step aside while the sheet is open (no duplicate card).
    useEffect(() => {
        if (!isNarrow)
            return;
        setSheetOpen(expanded);
        return () => { setSheetOpen(false); };
    }, [expanded, isNarrow]);
    // No teams in this session and no archived history: render nothing — the
    // header shows no TeamsX control at all. If archived teams exist, show the
    // badge so the user can browse history.
    if (sessionTeams.length === 0 && !hasArchived && error === undefined && !expanded)
        return null;
    // The badge STAYS mounted while expanded (it is the anchor the panel
    // positions under, and the outside-click toggle target); the expanded
    // panel portals to document.body as a dropdown beneath it.
    const badgeLabel = workingCount > 0
        ? `${translate('panel.aria')} (${workingCount})`
        : translate('panel.aria');
    // The panel's own title (versioned by this build, plain when it knows none).
    const title = versionedTitle(translate, 'panel.title');
    const badgeDetail = runningTasks > 0
        ? `${title} · ${translate('task.status.in_progress')} ${runningTasks}`
        : workingCount > 0
            ? `${title} · ${t('member.state.working')} ${workingCount}`
            : title;
    const badge = (_jsxs("button", { type: 'button', ref: badgeRef, className: css.badgeFab, "data-expanded": expanded === true || undefined, "data-busy": runningTasks > 0 || undefined, onClick: () => {
            if (expanded) {
                setExpanded(false);
                return;
            }
            if (!isNarrow && openSidebar?.() === true)
                return;
            setExpanded(true);
        }, "aria-label": badgeLabel, "aria-expanded": expanded === true || undefined, title: badgeDetail, children: [_jsx(TeamsXLogo, { size: 16, decorative: true }), workingCount > 0 && _jsx("span", { className: css.badgeFabBusy, "aria-hidden": true })] }));
    if (!expanded)
        return badge;
    return (_jsxs(_Fragment, { children: [badge, createPortal(_jsx("div", { className: isNarrow ? css.panelSheet : css.panelWindow, ref: panelRef, style: isNarrow ? undefined : {
                    top: `${placement.top}px`,
                    left: `${placement.left}px`,
                }, role: 'region', "aria-label": translate('panel.aria'), children: _jsx(TeamsXPanelBody, { sessionId: sessionId, t: t, openMember: openMember, onClose: () => { setExpanded(false); } }) }), document.body)] }));
}
