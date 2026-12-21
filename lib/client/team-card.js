import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
/**
 * One team card — V1 + V3 hybrid (Swiss precision command surface).
 *
 * Combines:
 * - V1 structure: phase header, MemoryX pill, member context pills (keeps
 *   `>fork<` and `team.memoryHints` visible on initial SSR), 3-tab view
 *   (Tasks DAG / Roster / Timeline), full staged review/edit & timeline support.
 * - V3 craft (Hallmark + better-ui + better-motion + diagram-design):
 *   single unified surface with 1px structural hairlines (no card-in-card),
 *   large-type completion instrument with 3 aligned readout columns, interactive
 *   segmented task slot bar, physical sliding tab thumb, `scale(0.96)` press
 *   feedback, concentric radii, layered transparent elevation, and Stage SVG DAG.
 * @module dsh-teams-x/client/team-card
 */
import { useMemo, useState } from 'react';
import { countTasks, formatElapsed, formatTokens } from "./format.js";
import { haltTeam, pauseMember } from "./api.js";
import { DagGraph } from "./dag-graph.js";
import { PlanReviewBar } from "./plan-review.js";
import { RichText } from "./rich-text.js";
import { StagedPlanEditor } from "./StagedPlanEditor.js";
import { beatActivity, useLiveBeats } from "./live-activity.js";
import { memberInk, memberSigil } from "./member-identity.js";
import { applyStreamFilter, buildStreamEntries, TimelineStream } from "./timeline-stream.js";
import css from './ActivityPanel.module.css';
import { ROLE_ICONS } from "./icons.js";
const TAB_INDEX = {
    tasks: 0,
    roster: 1,
    timeline: 2,
};
function sumTokens(members) {
    let total;
    for (const member of members) {
        if (member.usage === undefined)
            continue;
        total = (total ?? 0) + member.usage.inputTokens + member.usage.outputTokens;
    }
    return total;
}
function taskTone(task) {
    if (task.state === 'blocked')
        return 'blocked';
    if (task.status === 'in_progress' || task.status === 'claimed')
        return 'running';
    if (task.status === 'completed')
        return 'done';
    if (task.status === 'failed')
        return 'failed';
    return 'pending';
}
export function TeamCard({ team, t, openMember, readOnly = false, onSaved }) {
    const [activeTab, setActiveTab] = useState('tasks');
    const [selectedTaskId, setSelectedTaskId] = useState(() => team.tasks[0]?.id);
    const [expandedTaskId, setExpandedTaskId] = useState(undefined);
    const [editorOpen, setEditorOpen] = useState(false);
    const [stopArmed, setStopArmed] = useState(false);
    const [stopping, setStopping] = useState(false);
    const [stopError, setStopError] = useState(undefined);
    const [pausingMember, setPausingMember] = useState(undefined);
    const [filter, setFilter] = useState('all');
    const [focusTaskId, setFocusTaskId] = useState(undefined);
    const liveMemberIds = useMemo(() => (readOnly ? [] : team.members.map((m) => m.id).filter((id) => id !== '')), [team.members, readOnly]);
    const beats = useLiveBeats(liveMemberIds);
    const counts = useMemo(() => countTasks(team.tasks), [team.tasks]);
    const pctDone = counts.denom > 0 ? Math.round((counts.completed / counts.denom) * 100) : 0;
    const activeMembers = useMemo(() => team.members.filter((m) => {
        const act = beatActivity(m.activity, beats[m.id]);
        return act === 'working' || m.status === 'working';
    }).length, [team.members, beats]);
    const totalTokens = useMemo(() => sumTokens(team.members), [team.members]);
    const entries = useMemo(() => buildStreamEntries(team.operations, team.captainInbox), [team.operations, team.captainInbox]);
    const filteredCount = useMemo(() => applyStreamFilter(entries, filter).length, [entries, filter]);
    const isStaged = team.phase === 'staged';
    const isHalted = team.halted === true;
    const phaseTone = readOnly ? 'archive' : isHalted ? 'halted' : isStaged ? 'staged' : 'running';
    const phaseLabel = readOnly
        ? t('card.phase.deleted')
        : isHalted
            ? t('team.halted')
            : isStaged
                ? t('team.phase.staged')
                : t('team.phase.running');
    const handleStop = async () => {
        setStopping(true);
        setStopError(undefined);
        try {
            await haltTeam(team.captainSessionId, team.teamId);
            setStopArmed(false);
            onSaved();
        }
        catch (cause) {
            setStopError(cause instanceof Error ? cause.message : String(cause));
        }
        finally {
            setStopping(false);
        }
    };
    const handlePause = async (memberName) => {
        setPausingMember(memberName);
        try {
            await pauseMember(team.captainSessionId, team.teamId, memberName);
            onSaved();
        }
        catch {
            // Next poll reflects true member status.
        }
        finally {
            setPausingMember(undefined);
        }
    };
    const focusDagTask = (id) => {
        setActiveTab('tasks');
        setSelectedTaskId(id);
        setExpandedTaskId(id);
    };
    const unfinishedCount = team.tasks.filter((task) => task.status !== 'completed' && task.status !== 'cancelled').length;
    return (_jsxs("section", { className: css.v1Card, "data-phase": phaseTone, children: [_jsxs("div", { className: css.v1Hero, children: [_jsxs("div", { className: css.v1HeroTop, children: [_jsxs("div", { className: css.v1HeroMeta, children: [_jsx("span", { className: css.v1PhaseBadge, "data-tone": phaseTone, children: phaseLabel }), _jsx("span", { className: css.v1Workspace, children: team.workspace })] }), !readOnly && !isStaged && !isHalted && (_jsx("div", { className: css.v1StopWrap, children: stopArmed ? (_jsxs(_Fragment, { children: [_jsx("button", { type: 'button', className: css.stopCancel, disabled: stopping, onClick: () => { setStopArmed(false); setStopError(undefined); }, children: t('team.stopCancel') }), _jsx("button", { type: 'button', className: css.stopConfirm, disabled: stopping, title: t('team.stopDescription', { tasks: unfinishedCount, members: activeMembers }), onClick: () => { void handleStop(); }, children: stopping ? t('team.stopping') : t('team.stopConfirm') })] })) : (_jsx("button", { type: 'button', className: css.v1StopBtn, onClick: () => { setStopArmed(true); setStopError(undefined); }, children: t('team.stop') })) }))] }), _jsxs("div", { className: css.v1HeadingGroup, children: [_jsx("h3", { className: css.v1Title, children: team.name }), team.description !== undefined && team.description !== '' && (_jsx("p", { className: css.v1Desc, children: team.description }))] }), stopError !== undefined && (_jsx("p", { className: css.planError, children: t('team.stopFailed', { message: stopError }) })), _jsxs("div", { className: css.v1Instrument, children: [_jsxs("div", { className: css.v1PctBlock, children: [_jsx("span", { className: css.v1PctVal, children: `${pctDone}%` }), _jsx("span", { className: css.v1PctSub, children: `${counts.completed} / ${counts.denom}` })] }), _jsxs("div", { className: css.v1ReadoutGrid, children: [_jsxs("div", { className: css.v1ReadoutCol, children: [_jsx("span", { className: css.v1ReadoutVal, children: `${activeMembers}/${team.members.length}` }), _jsx("span", { className: css.v1ReadoutLabel, children: t('v1.kpi.active') })] }), _jsxs("div", { className: css.v1ReadoutCol, children: [_jsx("span", { className: css.v1ReadoutVal, children: totalTokens !== undefined ? formatTokens(totalTokens) : '—' }), _jsx("span", { className: css.v1ReadoutLabel, children: t('v1.kpi.tokens') })] }), _jsxs("div", { className: css.v1ReadoutCol, children: [_jsx("span", { className: css.v1ReadoutVal, children: String(team.messageCount) }), _jsx("span", { className: css.v1ReadoutLabel, children: t('v1.kpi.unread') })] })] })] }), team.tasks.length > 0 ? (_jsx("div", { className: css.v1SlotBar, role: 'group', "aria-label": t('v1.tab.tasks'), children: team.tasks.map((task) => {
                            const tone = taskTone(task);
                            const selected = selectedTaskId === task.id;
                            return (_jsx("button", { type: 'button', className: css.v1SlotSeg, "data-tone": tone, "data-selected": selected || undefined, title: `${task.id.toUpperCase()} ${task.subject}`, "aria-label": `${task.id.toUpperCase()} ${task.subject}`, onClick: () => { focusDagTask(task.id); } }, task.id));
                        }) })) : (_jsx("div", { className: css.v1ProgressTrack, "aria-hidden": true })), _jsxs("div", { className: css.v1PillRow, children: [team.memoryHintsCount !== undefined && team.memoryHintsCount > 0 && (_jsxs("span", { className: css.v1MemoryPill, "data-testid": 'memory-hints', children: [_jsxs("svg", { width: '12', height: '12', viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: '1.5', strokeLinecap: 'round', "aria-hidden": true, children: [_jsx("circle", { cx: '12', cy: '12', r: '3' }), _jsx("path", { d: 'M12 2v3M12 19v3M4.93 4.93l2.12 2.12M16.95 16.95l2.12 2.12M2 12h3M19 12h3' })] }), _jsx("span", { children: `${t('team.memoryHints')} ${team.memoryHintsCount}` })] })), team.members.map((member) => {
                                const ink = memberInk(member.name);
                                return (_jsxs("button", { type: 'button', className: css.v1MemberPill, style: { '--tx-ink': ink }, onClick: () => { setActiveTab('roster'); }, title: `${member.name} ${member.role}`, children: [_jsx("span", { className: css.v1MemberDot, "aria-hidden": true }), _jsx("span", { children: member.name }), member.context === 'fork' && (_jsx("span", { className: css.v1CtxTag, children: "fork" }))] }, member.id !== '' ? member.id : member.name));
                            })] }), isStaged && !readOnly && (_jsxs("div", { className: css.v1ActionZone, children: [_jsx(PlanReviewBar, { team: team, t: t }), _jsx("button", { type: 'button', className: css.v1EditorToggle, onClick: () => { setEditorOpen((prev) => !prev); }, "aria-expanded": editorOpen, children: editorOpen ? t('v1.plan.closeEdit') : t('v1.plan.edit') }), editorOpen && _jsx(StagedPlanEditor, { team: team, t: t, onSaved: onSaved })] })), isHalted && (_jsx("div", { className: css.v1HaltBanner, role: 'status', children: t('team.halted') }))] }), _jsx("div", { className: css.v1TabWrap, children: _jsxs("nav", { className: css.v1TabBar, role: 'tablist', "aria-label": team.name, style: { '--tx-tab-idx': TAB_INDEX[activeTab] }, children: [_jsx("span", { className: css.v1TabThumb, "aria-hidden": true }), ([
                            { id: 'tasks', label: t('v1.tab.tasks'), count: team.tasks.length },
                            { id: 'roster', label: t('v1.tab.roster'), count: team.members.length },
                            { id: 'timeline', label: t('v1.tab.timeline'), count: entries.length },
                        ]).map((tab) => {
                            const active = activeTab === tab.id;
                            return (_jsxs("button", { type: 'button', role: 'tab', "aria-selected": active, className: css.v1TabBtn, onClick: () => { setActiveTab(tab.id); }, children: [_jsx("span", { children: tab.label }), _jsx("span", { className: css.v1TabCount, children: tab.count })] }, tab.id));
                        })] }) }), activeTab === 'tasks' && (_jsxs("div", { className: css.v1TabBody, role: 'tabpanel', children: [team.tasks.length > 0 && (_jsx(DagGraph, { tasks: team.tasks, selectedTaskId: selectedTaskId, onSelectTask: focusDagTask, t: t })), _jsx("div", { className: css.v1DividerList, children: team.tasks.map((task) => {
                            const tone = taskTone(task);
                            const selected = selectedTaskId === task.id;
                            const expanded = expandedTaskId === task.id;
                            const taskTok = task.usage !== undefined
                                ? formatTokens(task.usage.inputTokens + task.usage.outputTokens)
                                : undefined;
                            const elapsed = typeof task.elapsedMs === 'number' ? formatElapsed(task.elapsedMs) : undefined;
                            const statusKey = `task.status.${task.status}`;
                            return (_jsxs("article", { className: css.v1TaskRow, "data-tone": tone, "data-selected": selected || undefined, onClick: () => {
                                    setSelectedTaskId(task.id);
                                    setExpandedTaskId((prev) => (prev === task.id ? undefined : task.id));
                                }, children: [_jsxs("div", { className: css.v1TaskTop, children: [_jsxs("div", { className: css.v1TaskTitleWrap, children: [_jsx("span", { className: css.v1TaskId, children: task.id.toUpperCase() }), _jsx("span", { className: css.v1TaskTitle, children: task.subject })] }), taskTok !== undefined && _jsx("span", { className: css.v1TaskTok, children: taskTok })] }), _jsxs("div", { className: css.v1TaskMeta, children: [_jsx("span", { className: css.v1StatusText, "data-tone": tone, children: t(statusKey) }), _jsx("span", { className: css.v1MetaPlain, children: task.assignee !== '' ? `@${task.assignee}` : t('task.assignee.shared') }), task.repairOf !== undefined && task.repairOf !== '' && (_jsx("span", { className: css.v1RepairTag, children: t('task.roundTitle', { round: task.round ?? 1 }) })), task.takenOverBy === 'captain' && (_jsx("span", { className: css.v1TakeoverTag, children: t('task.taken') })), task.dependencies.length > 0 && (_jsx("span", { className: css.v1DepTag, children: `← ${task.dependencies.join(',')}` })), elapsed !== undefined && (_jsx("span", { className: css.v1TaskMetric, children: elapsed }))] }), task.progressLatest !== undefined && task.progressLatest !== '' && (_jsx("div", { className: css.v1TaskHeartbeat, children: task.progressLatest })), expanded && task.description !== '' && (_jsx("div", { className: css.v1TaskDesc, children: _jsx(RichText, { text: task.description }) }))] }, task.id));
                        }) })] })), activeTab === 'roster' && (_jsx("div", { className: css.v1DividerList, role: 'tabpanel', children: team.members.map((member) => {
                    const ink = memberInk(member.name);
                    const sigil = memberSigil(member.name, member.role);
                    const Icon = sigil !== undefined ? ROLE_ICONS[sigil] : undefined;
                    const liveAct = beatActivity(member.activity, beats[member.id]);
                    const isWorking = liveAct === 'working' || member.status === 'working';
                    const isPaused = member.status === 'removed' || (member.status === 'idle' && isHalted);
                    const stateTone = isPaused ? 'warn' : isWorking ? 'ok' : 'idle';
                    const stateText = isPaused
                        ? t('team.halted')
                        : isWorking
                            ? t('member.state.working')
                            : t('member.state.idle');
                    const pct = member.total > 0 ? Math.round((member.done / member.total) * 100) : 0;
                    const memTokens = member.usage !== undefined
                        ? formatTokens(member.usage.inputTokens + member.usage.outputTokens)
                        : undefined;
                    return (_jsxs("article", { className: css.v1RosterRow, style: { '--tx-ink': ink }, children: [_jsxs("div", { className: css.v1RosterTop, children: [_jsxs("div", { className: css.v1RosterIdentity, children: [_jsx("div", { className: css.v1Avatar, "aria-hidden": true, children: Icon !== undefined ? _jsx(Icon, { size: 16, decorative: true }) : member.name.slice(0, 1).toUpperCase() }), _jsxs("div", { className: css.v1RosterNames, children: [_jsxs("div", { className: css.v1RosterNameRow, children: [_jsx("span", { className: css.v1RosterName, children: member.name }), member.role !== '' && _jsx("span", { className: css.v1RosterRole, children: member.role }), member.unread > 0 && _jsx("span", { className: css.v1UnreadBadge, children: member.unread })] }), _jsxs("div", { className: css.v1RosterTags, children: [_jsx("span", { className: css.v1CtxTag, children: member.context ?? 'fresh' }), _jsx("span", { className: css.v1StateText, "data-tone": stateTone, children: stateText })] })] })] }), _jsxs("div", { className: css.v1RosterRight, children: [memTokens !== undefined && _jsx("span", { className: css.v1RosterTok, children: memTokens }), _jsx("span", { className: css.v1RosterDone, children: t('member.progress', { done: member.done, total: member.total }) })] })] }), _jsxs("div", { className: css.v1RosterProgressRow, children: [_jsx("span", { className: css.v1RosterTask, children: member.currentTask !== '' ? member.currentTask : member.model }), _jsx("div", { className: css.v1MiniTrack, "aria-hidden": true, children: _jsx("div", { className: css.v1ProgressMember, style: { width: `${pct}%` } }) })] }), !readOnly && (_jsxs("div", { className: css.v1RosterActions, children: [_jsxs("button", { type: 'button', className: css.v1ActionBtn, disabled: pausingMember === member.name || member.status === 'removed', onClick: () => { void handlePause(member.name); }, children: [_jsxs("svg", { width: '13', height: '13', viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: '1.5', strokeLinecap: 'round', "aria-hidden": true, children: [_jsx("rect", { x: '6', y: '4', width: '4', height: '16', rx: '1' }), _jsx("rect", { x: '14', y: '4', width: '4', height: '16', rx: '1' })] }), _jsx("span", { children: pausingMember === member.name ? '…' : (t('member.pause').split('（')[0] ?? '').split(' (')[0] })] }), _jsx("button", { type: 'button', className: css.v1ActionBtn, disabled: member.id === '', onClick: () => { openMember(team.captainSessionId, member.id); }, children: t('v1.member.openTrace') }), member.model !== '' && _jsx("span", { className: css.v1ModelTag, children: member.model })] }))] }, member.id !== '' ? member.id : member.name));
                }) })), activeTab === 'timeline' && (_jsxs("div", { className: css.v1TimelineWrap, role: 'tabpanel', children: [_jsxs("div", { className: css.filters, role: 'group', "aria-label": t('ticker.aria'), children: [_jsx("button", { type: 'button', className: css.filterChip, "aria-pressed": filter === 'all', onClick: () => { setFilter('all'); }, children: t('stream.filter.all') }), _jsx("button", { type: 'button', className: css.filterChip, "aria-pressed": filter === 'task', onClick: () => { setFilter('task'); }, children: t('stream.filter.task') }), _jsxs("button", { type: 'button', className: css.filterChip, "aria-pressed": filter === 'msg', onClick: () => { setFilter('msg'); }, children: [t('stream.filter.msg'), team.messageCount > 0 && _jsx("b", { className: css.filterUnread, children: team.messageCount })] }), typeof filter === 'object' && (_jsxs("button", { type: 'button', className: css.filterChip, "data-member": true, "aria-pressed": 'true', onClick: () => { setFilter('all'); }, children: [t('stream.filter.member', { name: filter.member }), _jsx("span", { "aria-hidden": true, children: " \u2715" })] })), _jsx("span", { className: css.filterCount, children: t('stream.count', { shown: filteredCount, total: entries.length }) })] }), _jsx(TimelineStream, { team: team, t: t, openMember: openMember, readOnly: readOnly, filter: filter, decomposing: !isStaged && team.tasks.length === 0, focusTaskId: focusTaskId, onFocusHandled: () => { setFocusTaskId(undefined); } })] }))] }));
}
