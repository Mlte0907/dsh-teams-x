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
import { useMemo, useState } from 'react'
import type { CSSProperties, ReactElement } from 'react'
import type { TeamActivityMember, TeamActivitySnapshot, TeamActivityTask } from '../snapshot-types.ts'
import type { TeamsXLocaleKey } from './locale-keys.ts'
import type { Translate } from './format.ts'
import { countTasks, formatElapsed, formatTokens } from './format.ts'
import { haltTeam, pauseMember } from './api.ts'
import { DagGraph } from './dag-graph.tsx'
import { PlanReviewBar } from './plan-review.tsx'
import { RichText } from './rich-text.tsx'
import { StagedPlanEditor } from './StagedPlanEditor.tsx'
import { beatActivity, useLiveBeats } from './live-activity.ts'
import { memberInk, memberSigil } from './member-identity.ts'
import { applyStreamFilter, buildStreamEntries, TimelineStream, type StreamFilter } from './timeline-stream.tsx'
import css from './ActivityPanel.module.css'
import { ROLE_ICONS } from './icons.tsx'

/** Open one member's transcript (wired by the plugin shell). */
export type OpenMember = (parentId: TeamActivitySnapshot['captainSessionId'], childId: string) => void

export interface TeamCardProps {
  readonly team: TeamActivitySnapshot
  readonly t: Translate
  readonly openMember: OpenMember
  readonly readOnly?: boolean
  /** Called after a staged-plan edit batch commits, to refresh immediately. */
  readonly onSaved: () => void
}

type PanelTab = 'tasks' | 'roster' | 'timeline'

const TAB_INDEX: Readonly<Record<PanelTab, number>> = {
  tasks: 0,
  roster: 1,
  timeline: 2,
}

function sumTokens(members: readonly TeamActivityMember[]): number | undefined {
  let total: number | undefined
  for (const member of members) {
    if (member.usage === undefined) continue
    total = (total ?? 0) + member.usage.inputTokens + member.usage.outputTokens
  }
  return total
}

function taskTone(task: TeamActivityTask): 'done' | 'running' | 'failed' | 'blocked' | 'pending' {
  if (task.state === 'blocked') return 'blocked'
  if (task.status === 'in_progress' || task.status === 'claimed') return 'running'
  if (task.status === 'completed') return 'done'
  if (task.status === 'failed') return 'failed'
  return 'pending'
}

export function TeamCard({ team, t, openMember, readOnly = false, onSaved }: TeamCardProps): ReactElement {
  const [activeTab, setActiveTab] = useState<PanelTab>('tasks')
  const [selectedTaskId, setSelectedTaskId] = useState<string | undefined>(() => team.tasks[0]?.id)
  const [expandedTaskId, setExpandedTaskId] = useState<string | undefined>(undefined)
  const [editorOpen, setEditorOpen] = useState(false)
  const [stopArmed, setStopArmed] = useState(false)
  const [stopping, setStopping] = useState(false)
  const [stopError, setStopError] = useState<string | undefined>(undefined)
  const [pausingMember, setPausingMember] = useState<string | undefined>(undefined)
  const [filter, setFilter] = useState<StreamFilter>('all')
  const [focusTaskId, setFocusTaskId] = useState<string | undefined>(undefined)

  const liveMemberIds = useMemo(
    () => (readOnly ? [] : team.members.map((m) => m.id).filter((id) => id !== '')),
    [team.members, readOnly],
  )
  const beats = useLiveBeats(liveMemberIds)

  const counts = useMemo(() => countTasks(team.tasks), [team.tasks])
  const pctDone = counts.denom > 0 ? Math.round((counts.completed / counts.denom) * 100) : 0

  const activeMembers = useMemo(
    () => team.members.filter((m) => {
      const act = beatActivity(m.activity, beats[m.id])
      return act === 'working' || m.status === 'working'
    }).length,
    [team.members, beats],
  )
  const totalTokens = useMemo(() => sumTokens(team.members), [team.members])

  const entries = useMemo(() => buildStreamEntries(team.operations, team.captainInbox), [team.operations, team.captainInbox])
  const filteredCount = useMemo(() => applyStreamFilter(entries, filter).length, [entries, filter])

  const isStaged = team.phase === 'staged'
  const isHalted = team.halted === true
  const phaseTone = readOnly ? 'archive' : isHalted ? 'halted' : isStaged ? 'staged' : 'running'
  const phaseLabel = readOnly
    ? t('card.phase.deleted')
    : isHalted
      ? t('team.halted')
      : isStaged
        ? t('team.phase.staged')
        : t('team.phase.running')

  const handleStop = async (): Promise<void> => {
    setStopping(true)
    setStopError(undefined)
    try {
      await haltTeam(team.captainSessionId, team.teamId)
      setStopArmed(false)
      onSaved()
    } catch (cause: unknown) {
      setStopError(cause instanceof Error ? cause.message : String(cause))
    } finally {
      setStopping(false)
    }
  }

  const handlePause = async (memberName: string): Promise<void> => {
    setPausingMember(memberName)
    try {
      await pauseMember(team.captainSessionId, team.teamId, memberName)
      onSaved()
    } catch {
      // Next poll reflects true member status.
    } finally {
      setPausingMember(undefined)
    }
  }

  const focusDagTask = (id: string): void => {
    setActiveTab('tasks')
    setSelectedTaskId(id)
    setExpandedTaskId(id)
  }

  const unfinishedCount = team.tasks.filter((task) => task.status !== 'completed' && task.status !== 'cancelled').length

  return (
    <section className={css.v1Card} data-phase={phaseTone}>
      {/* 1. 顶部身份栏 + 精密仪表头（单一表面，1px 结构分隔） */}
      <div className={css.v1Hero}>
        <div className={css.v1HeroTop}>
          <div className={css.v1HeroMeta}>
            <span className={css.v1PhaseBadge} data-tone={phaseTone}>{phaseLabel}</span>
            <span className={css.v1Workspace}>{team.workspace}</span>
          </div>
          {!readOnly && !isStaged && !isHalted && (
            <div className={css.v1StopWrap}>
              {stopArmed ? (
                <>
                  <button
                    type='button'
                    className={css.stopCancel}
                    disabled={stopping}
                    onClick={() => { setStopArmed(false); setStopError(undefined) }}
                  >
                    {t('team.stopCancel')}
                  </button>
                  <button
                    type='button'
                    className={css.stopConfirm}
                    disabled={stopping}
                    title={t('team.stopDescription', { tasks: unfinishedCount, members: activeMembers })}
                    onClick={() => { void handleStop() }}
                  >
                    {stopping ? t('team.stopping') : t('team.stopConfirm')}
                  </button>
                </>
              ) : (
                <button
                  type='button'
                  className={css.v1StopBtn}
                  onClick={() => { setStopArmed(true); setStopError(undefined) }}
                >
                  {t('team.stop')}
                </button>
              )}
            </div>
          )}
        </div>

        <div className={css.v1HeadingGroup}>
          <h3 className={css.v1Title}>{team.name}</h3>
          {team.description !== undefined && team.description !== '' && (
            <p className={css.v1Desc}>{team.description}</p>
          )}
        </div>

        {stopError !== undefined && (
          <p className={css.planError}>{t('team.stopFailed', { message: stopError })}</p>
        )}

        {/* V3 大字阶精密仪表头：左侧完成率 + 右侧 3 列独立等宽读数 */}
        <div className={css.v1Instrument}>
          <div className={css.v1PctBlock}>
            <span className={css.v1PctVal}>{`${pctDone}%`}</span>
            <span className={css.v1PctSub}>{`${counts.completed} / ${counts.denom}`}</span>
          </div>
          <div className={css.v1ReadoutGrid}>
            <div className={css.v1ReadoutCol}>
              <span className={css.v1ReadoutVal}>{`${activeMembers}/${team.members.length}`}</span>
              <span className={css.v1ReadoutLabel}>{t('v1.kpi.active')}</span>
            </div>
            <div className={css.v1ReadoutCol}>
              <span className={css.v1ReadoutVal}>{totalTokens !== undefined ? formatTokens(totalTokens) : '—'}</span>
              <span className={css.v1ReadoutLabel}>{t('v1.kpi.tokens')}</span>
            </div>
            <div className={css.v1ReadoutCol}>
              <span className={css.v1ReadoutVal}>{String(team.messageCount)}</span>
              <span className={css.v1ReadoutLabel}>{t('v1.kpi.unread')}</span>
            </div>
          </div>
        </div>

        {/* V3 交互式分段任务槽（每段对应一个任务，点击直达） */}
        {team.tasks.length > 0 ? (
          <div className={css.v1SlotBar} role='group' aria-label={t('v1.tab.tasks')}>
            {team.tasks.map((task) => {
              const tone = taskTone(task)
              const selected = selectedTaskId === task.id
              return (
                <button
                  key={task.id}
                  type='button'
                  className={css.v1SlotSeg}
                  data-tone={tone}
                  data-selected={selected || undefined}
                  title={`${task.id.toUpperCase()} ${task.subject}`}
                  aria-label={`${task.id.toUpperCase()} ${task.subject}`}
                  onClick={() => { focusDagTask(task.id) }}
                />
              )
            })}
          </div>
        ) : (
          <div className={css.v1ProgressTrack} aria-hidden />
        )}

        {/* V1 胶囊行：MemoryX 召回 + 成员上下文快捷胶囊（保证 SSR 输出 >fork< 与 memoryHints） */}
        <div className={css.v1PillRow}>
          {team.memoryHintsCount !== undefined && team.memoryHintsCount > 0 && (
            <span className={css.v1MemoryPill} data-testid='memory-hints'>
              <svg width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='1.5' strokeLinecap='round' aria-hidden>
                <circle cx='12' cy='12' r='3' />
                <path d='M12 2v3M12 19v3M4.93 4.93l2.12 2.12M16.95 16.95l2.12 2.12M2 12h3M19 12h3' />
              </svg>
              <span>{`${t('team.memoryHints')} ${team.memoryHintsCount}`}</span>
            </span>
          )}
          {team.members.map((member) => {
            const ink = memberInk(member.name)
            return (
              <button
                key={member.id !== '' ? member.id : member.name}
                type='button'
                className={css.v1MemberPill}
                style={{ '--tx-ink': ink } as CSSProperties}
                onClick={() => { setActiveTab('roster') }}
                title={`${member.name} ${member.role}`}
              >
                <span className={css.v1MemberDot} aria-hidden />
                <span>{member.name}</span>
                {member.context === 'fork' && (
                  <span className={css.v1CtxTag}>fork</span>
                )}
              </button>
            )
          })}
        </div>

        {/* 待审批 bar + 可折叠计划编辑 */}
        {isStaged && !readOnly && (
          <div className={css.v1ActionZone}>
            <PlanReviewBar team={team} t={t} />
            <button
              type='button'
              className={css.v1EditorToggle}
              onClick={() => { setEditorOpen((prev) => !prev) }}
              aria-expanded={editorOpen}
            >
              {editorOpen ? t('v1.plan.closeEdit') : t('v1.plan.edit')}
            </button>
            {editorOpen && <StagedPlanEditor team={team} t={t} onSaved={onSaved} />}
          </div>
        )}

        {isHalted && (
          <div className={css.v1HaltBanner} role='status'>
            {t('team.halted')}
          </div>
        )}
      </div>

      {/* 2. V3 物理滑动 3-Tab 分段栏 */}
      <div className={css.v1TabWrap}>
        <nav
          className={css.v1TabBar}
          role='tablist'
          aria-label={team.name}
          style={{ '--tx-tab-idx': TAB_INDEX[activeTab] } as CSSProperties}
        >
          <span className={css.v1TabThumb} aria-hidden />
          {([
            { id: 'tasks' as const, label: t('v1.tab.tasks'), count: team.tasks.length },
            { id: 'roster' as const, label: t('v1.tab.roster'), count: team.members.length },
            { id: 'timeline' as const, label: t('v1.tab.timeline'), count: entries.length },
          ]).map((tab) => {
            const active = activeTab === tab.id
            return (
              <button
                key={tab.id}
                type='button'
                role='tab'
                aria-selected={active}
                className={css.v1TabBtn}
                onClick={() => { setActiveTab(tab.id) }}
              >
                <span>{tab.label}</span>
                <span className={css.v1TabCount}>{tab.count}</span>
              </button>
            )
          })}
        </nav>
      </div>

      {/* 3. Tab 主体（1px 细线分隔清单，无卡片套卡片） */}
      {activeTab === 'tasks' && (
        <div className={css.v1TabBody} role='tabpanel'>
          {team.tasks.length > 0 && (
            <DagGraph
              tasks={team.tasks}
              selectedTaskId={selectedTaskId}
              onSelectTask={focusDagTask}
              t={t}
            />
          )}
          <div className={css.v1DividerList}>
            {team.tasks.map((task) => {
              const tone = taskTone(task)
              const selected = selectedTaskId === task.id
              const expanded = expandedTaskId === task.id
              const taskTok = task.usage !== undefined
                ? formatTokens(task.usage.inputTokens + task.usage.outputTokens)
                : undefined
              const elapsed = typeof task.elapsedMs === 'number' ? formatElapsed(task.elapsedMs) : undefined
              const statusKey = `task.status.${task.status}` as TeamsXLocaleKey
              return (
                <article
                  key={task.id}
                  className={css.v1TaskRow}
                  data-tone={tone}
                  data-selected={selected || undefined}
                  onClick={() => {
                    setSelectedTaskId(task.id)
                    setExpandedTaskId((prev) => (prev === task.id ? undefined : task.id))
                  }}
                >
                  <div className={css.v1TaskTop}>
                    <div className={css.v1TaskTitleWrap}>
                      <span className={css.v1TaskId}>{task.id.toUpperCase()}</span>
                      <span className={css.v1TaskTitle}>{task.subject}</span>
                    </div>
                    {taskTok !== undefined && <span className={css.v1TaskTok}>{taskTok}</span>}
                  </div>

                  <div className={css.v1TaskMeta}>
                    <span className={css.v1StatusText} data-tone={tone}>{t(statusKey)}</span>
                    <span className={css.v1MetaPlain}>
                      {task.assignee !== '' ? `@${task.assignee}` : t('task.assignee.shared')}
                    </span>
                    {task.repairOf !== undefined && task.repairOf !== '' && (
                      <span className={css.v1RepairTag}>
                        {t('task.roundTitle', { round: task.round ?? 1 })}
                      </span>
                    )}
                    {task.takenOverBy === 'captain' && (
                      <span className={css.v1TakeoverTag}>{t('task.taken')}</span>
                    )}
                    {task.dependencies.length > 0 && (
                      <span className={css.v1DepTag}>{`← ${task.dependencies.join(',')}`}</span>
                    )}
                    {elapsed !== undefined && (
                      <span className={css.v1TaskMetric}>{elapsed}</span>
                    )}
                  </div>

                  {task.progressLatest !== undefined && task.progressLatest !== '' && (
                    <div className={css.v1TaskHeartbeat}>{task.progressLatest}</div>
                  )}

                  {expanded && task.description !== '' && (
                    <div className={css.v1TaskDesc}>
                      <RichText text={task.description} />
                    </div>
                  )}
                </article>
              )
            })}
          </div>
        </div>
      )}

      {activeTab === 'roster' && (
        <div className={css.v1DividerList} role='tabpanel'>
          {team.members.map((member) => {
            const ink = memberInk(member.name)
            const sigil = memberSigil(member.name, member.role)
            const Icon = sigil !== undefined ? ROLE_ICONS[sigil] : undefined
            const liveAct = beatActivity(member.activity, beats[member.id])
            const isWorking = liveAct === 'working' || member.status === 'working'
            const isPaused = member.status === 'removed' || (member.status === 'idle' && isHalted)
            const stateTone = isPaused ? 'warn' : isWorking ? 'ok' : 'idle'
            const stateText = isPaused
              ? t('team.halted')
              : isWorking
                ? t('member.state.working')
                : t('member.state.idle')
            const pct = member.total > 0 ? Math.round((member.done / member.total) * 100) : 0
            const memTokens = member.usage !== undefined
              ? formatTokens(member.usage.inputTokens + member.usage.outputTokens)
              : undefined

            return (
              <article
                key={member.id !== '' ? member.id : member.name}
                className={css.v1RosterRow}
                style={{ '--tx-ink': ink } as CSSProperties}
              >
                <div className={css.v1RosterTop}>
                  <div className={css.v1RosterIdentity}>
                    <div className={css.v1Avatar} aria-hidden>
                      {Icon !== undefined ? <Icon size={16} decorative /> : member.name.slice(0, 1).toUpperCase()}
                    </div>
                    <div className={css.v1RosterNames}>
                      <div className={css.v1RosterNameRow}>
                        <span className={css.v1RosterName}>{member.name}</span>
                        {member.role !== '' && <span className={css.v1RosterRole}>{member.role}</span>}
                        {member.unread > 0 && <span className={css.v1UnreadBadge}>{member.unread}</span>}
                      </div>
                      <div className={css.v1RosterTags}>
                        <span className={css.v1CtxTag}>{member.context ?? 'fresh'}</span>
                        <span className={css.v1StateText} data-tone={stateTone}>{stateText}</span>
                      </div>
                    </div>
                  </div>
                  <div className={css.v1RosterRight}>
                    {memTokens !== undefined && <span className={css.v1RosterTok}>{memTokens}</span>}
                    <span className={css.v1RosterDone}>{t('member.progress', { done: member.done, total: member.total })}</span>
                  </div>
                </div>

                <div className={css.v1RosterProgressRow}>
                  <span className={css.v1RosterTask}>{member.currentTask !== '' ? member.currentTask : member.model}</span>
                  <div className={css.v1MiniTrack} aria-hidden>
                    <div className={css.v1ProgressMember} style={{ width: `${pct}%` }} />
                  </div>
                </div>

                {!readOnly && (
                  <div className={css.v1RosterActions}>
                    <button
                      type='button'
                      className={css.v1ActionBtn}
                      disabled={pausingMember === member.name || member.status === 'removed'}
                      onClick={() => { void handlePause(member.name) }}
                    >
                      <svg width='13' height='13' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='1.5' strokeLinecap='round' aria-hidden>
                        <rect x='6' y='4' width='4' height='16' rx='1' />
                        <rect x='14' y='4' width='4' height='16' rx='1' />
                      </svg>
                      <span>{pausingMember === member.name ? '…' : (t('member.pause').split('（')[0] ?? '').split(' (')[0]}</span>
                    </button>
                    <button
                      type='button'
                      className={css.v1ActionBtn}
                      disabled={member.id === ''}
                      onClick={() => { openMember(team.captainSessionId, member.id) }}
                    >
                      {t('v1.member.openTrace')}
                    </button>
                    {member.model !== '' && <span className={css.v1ModelTag}>{member.model}</span>}
                  </div>
                )}
              </article>
            )
          })}
        </div>
      )}

      {activeTab === 'timeline' && (
        <div className={css.v1TimelineWrap} role='tabpanel'>
          <div className={css.filters} role='group' aria-label={t('ticker.aria')}>
            <button
              type='button'
              className={css.filterChip}
              aria-pressed={filter === 'all'}
              onClick={() => { setFilter('all') }}
            >
              {t('stream.filter.all')}
            </button>
            <button
              type='button'
              className={css.filterChip}
              aria-pressed={filter === 'task'}
              onClick={() => { setFilter('task') }}
            >
              {t('stream.filter.task')}
            </button>
            <button
              type='button'
              className={css.filterChip}
              aria-pressed={filter === 'msg'}
              onClick={() => { setFilter('msg') }}
            >
              {t('stream.filter.msg')}
              {team.messageCount > 0 && <b className={css.filterUnread}>{team.messageCount}</b>}
            </button>
            {typeof filter === 'object' && (
              <button type='button' className={css.filterChip} data-member aria-pressed='true' onClick={() => { setFilter('all') }}>
                {t('stream.filter.member', { name: filter.member })}
                <span aria-hidden> ✕</span>
              </button>
            )}
            <span className={css.filterCount}>
              {t('stream.count', { shown: filteredCount, total: entries.length })}
            </span>
          </div>
          <TimelineStream
            team={team}
            t={t}
            openMember={openMember}
            readOnly={readOnly}
            filter={filter}
            decomposing={!isStaged && team.tasks.length === 0}
            focusTaskId={focusTaskId}
            onFocusHandled={() => { setFocusTaskId(undefined) }}
          />
        </div>
      )}
    </section>
  )
}
