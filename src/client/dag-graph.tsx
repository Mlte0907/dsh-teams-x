/**
 * Interactive publication-grade SVG DAG topology for TeamsX (V1 + V3 hybrid).
 *
 * Groups tasks horizontally by `depth` with `Stage N` column labels, marks
 * node state with a crisp 3px vertical accent bar, draws solid edges for normal
 * dependencies and bottom dashed arcs for `repairOf` loops, and supports
 * pointer + keyboard selection to focus the matching task row below.
 * @module dsh-teams-x/client/dag-graph
 */
import type { ReactElement } from 'react'
import type { TeamActivityTask } from '../snapshot-types.ts'
import type { Translate } from './format.ts'
import css from './ActivityPanel.module.css'

export interface DagGraphProps {
  readonly tasks: readonly TeamActivityTask[]
  readonly selectedTaskId?: string
  readonly onSelectTask: (id: string) => void
  readonly t: Translate
}

type DagTone = 'done' | 'running' | 'failed' | 'blocked' | 'pending'

function toneOf(task: TeamActivityTask): DagTone {
  if (task.state === 'blocked') return 'blocked'
  if (task.status === 'in_progress' || task.status === 'claimed') return 'running'
  if (task.status === 'completed') return 'done'
  if (task.status === 'failed') return 'failed'
  return 'pending'
}

const NODE_W = 128
const NODE_H = 54
const GAP_X = 28
const GAP_Y = 16
const PAD_X = 12
const TOP_AXIS_Y = 20
const NODE_START_Y = 30

const TONE_COLOR: Readonly<Record<DagTone, string>> = {
  done: 'var(--tx-ok)',
  running: 'var(--tx-accent)',
  failed: 'var(--tx-bad)',
  blocked: 'var(--tx-warn)',
  pending: 'var(--tx-text-3)',
}

function truncateLabel(text: string, maxChars = 7): string {
  return text.length > maxChars ? `${text.slice(0, maxChars)}…` : text
}

export function DagGraph({ tasks, selectedTaskId, onSelectTask, t }: DagGraphProps): ReactElement | null {
  if (tasks.length === 0) return null

  const layers = new Map<number, TeamActivityTask[]>()
  for (const task of tasks) {
    const depth = Number.isFinite(task.depth) ? task.depth : 0
    const bucket = layers.get(depth)
    if (bucket === undefined) layers.set(depth, [task])
    else bucket.push(task)
  }

  const depths = [...layers.keys()].sort((a, b) => a - b)
  const maxRows = Math.max(...[...layers.values()].map((rows) => rows.length))
  const hasRepair = tasks.some((task) => task.repairOf !== undefined && task.repairOf !== '')
  const bottomPad = hasRepair ? 28 : 12
  const contentH = maxRows * NODE_H + Math.max(0, maxRows - 1) * GAP_Y
  const totalW = PAD_X * 2 + depths.length * NODE_W + Math.max(0, depths.length - 1) * GAP_X
  const totalH = NODE_START_Y + contentH + bottomPad

  const positions = new Map<string, { x: number; y: number }>()
  depths.forEach((depth, colIdx) => {
    const rows = layers.get(depth) ?? []
    const colH = rows.length * NODE_H + Math.max(0, rows.length - 1) * GAP_Y
    const startY = NODE_START_Y + (contentH - colH) / 2
    rows.forEach((task, rowIdx) => {
      positions.set(task.id, {
        x: PAD_X + colIdx * (NODE_W + GAP_X),
        y: startY + rowIdx * (NODE_H + GAP_Y),
      })
    })
  })

  return (
    <div className={css.v1DagBox}>
      <div className={css.v1DagScroll}>
        <svg
          className={css.v1DagSvg}
          width={totalW}
          height={totalH}
          viewBox={`0 0 ${totalW} ${totalH}`}
          role='img'
          aria-label={t('v1.tab.tasks')}
        >
          <defs>
            <marker id='tx-v3-arrow-dep' markerWidth='7' markerHeight='7' refX='5' refY='3.5' orient='auto'>
              <path d='M0,0.5 L5.5,3.5 L0,6.5 Z' fill='var(--tx-viz-edge)' />
            </marker>
            <marker id='tx-v3-arrow-repair' markerWidth='7' markerHeight='7' refX='5' refY='3.5' orient='auto'>
              <path d='M0,0.5 L5.5,3.5 L0,6.5 Z' fill='var(--tx-bad)' />
            </marker>
          </defs>

          {depths.map((depth, colIdx) => {
            const x = PAD_X + colIdx * (NODE_W + GAP_X)
            return (
              <text
                key={`stage-${depth}`}
                x={x + 2}
                y={TOP_AXIS_Y - 4}
                fontSize={12}
                fill='var(--tx-text-3)'
              >
                {`Stage ${depth}`}
              </text>
            )
          })}

          {tasks.flatMap((task) =>
            task.dependencies.map((depId) => {
              const from = positions.get(depId)
              const to = positions.get(task.id)
              if (from === undefined || to === undefined) return null
              const isRepair = task.repairOf === depId
              if (isRepair) {
                const sx = from.x + NODE_W / 2
                const ex = to.x + NODE_W / 2
                const yBot = Math.max(from.y, to.y) + NODE_H
                const curveY = yBot + 18
                const labelText = `R${task.round ?? 1}`
                return (
                  <g key={`rep-${depId}->${task.id}`}>
                    <path
                      d={`M ${sx} ${from.y + NODE_H} Q ${(sx + ex) / 2} ${curveY + 6} ${ex} ${to.y + NODE_H + 2}`}
                      fill='none'
                      stroke='var(--tx-bad)'
                      strokeWidth={1.5}
                      strokeDasharray='4 3'
                      markerEnd='url(#tx-v3-arrow-repair)'
                    />
                    <text
                      x={(sx + ex) / 2}
                      y={curveY + 6}
                      textAnchor='middle'
                      fontSize={12}
                      fill='var(--tx-bad)'
                    >
                      {labelText}
                    </text>
                  </g>
                )
              }
              const x1 = from.x + NODE_W
              const y1 = from.y + NODE_H / 2
              const x2 = to.x - 2
              const y2 = to.y + NODE_H / 2
              const mx = (x1 + x2) / 2
              return (
                <path
                  key={`${depId}->${task.id}`}
                  d={`M ${x1} ${y1} C ${mx} ${y1}, ${mx} ${y2}, ${x2} ${y2}`}
                  fill='none'
                  stroke='var(--tx-viz-edge)'
                  strokeWidth={1.5}
                  markerEnd='url(#tx-v3-arrow-dep)'
                />
              )
            }),
          )}

          {tasks.map((task) => {
            const pos = positions.get(task.id)
            if (pos === undefined) return null
            const tone = toneOf(task)
            const selected = selectedTaskId === task.id
            const isRepair = task.repairOf !== undefined && task.repairOf !== ''
            const stroke = selected ? 'var(--tx-accent)' : isRepair ? 'var(--tx-bad)' : 'var(--tx-hairline)'
            const title = `${task.id.toUpperCase()}${task.round !== undefined ? ` R${task.round}` : ''}`
            return (
              <g
                key={task.id}
                className={css.v1DagNode}
                role='button'
                tabIndex={0}
                aria-label={`${task.id} ${task.subject}`}
                onClick={() => { onSelectTask(task.id) }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    onSelectTask(task.id)
                  }
                }}
              >
                <rect
                  className={css.v1DagRect}
                  x={pos.x}
                  y={pos.y}
                  width={NODE_W}
                  height={NODE_H}
                  rx={8}
                  fill='var(--tx-surface-hover)'
                  stroke={stroke}
                  strokeWidth={selected ? 1.5 : 1}
                />
                <rect
                  x={pos.x}
                  y={pos.y + 8}
                  width={3}
                  height={NODE_H - 16}
                  rx={1.5}
                  fill={TONE_COLOR[tone]}
                />
                <text
                  x={pos.x + 12}
                  y={pos.y + 21}
                  fontSize={12}
                  fontWeight={600}
                  fill='var(--tx-text-1)'
                >
                  {title}
                </text>
                <text
                  x={pos.x + 12}
                  y={pos.y + 40}
                  fontSize={12}
                  fill='var(--tx-text-2)'
                >
                  {truncateLabel(task.subject)}
                </text>
              </g>
            )
          })}
        </svg>
      </div>
      <div className={css.v1DagLegend}>
        <span className={css.v1DagLegendItem}>
          <span className={css.v1LegendLine} aria-hidden />
          {t('v1.dag.dep')}
        </span>
        {hasRepair && (
          <span className={css.v1DagLegendItem}>
            <span className={css.v1LegendLine} data-repair aria-hidden />
            {t('v1.dag.repair')}
          </span>
        )}
        <span className={css.v1DagHint}>{t('v1.dag.hint')}</span>
      </div>
    </div>
  )
}
