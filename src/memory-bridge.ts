/**
 * Optional HTTP bridge between TeamsX and a local MemoryX daemon (`dsh-memory-x`).
 *
 * Pure TS + Node stdlib (`node:fs`, `node:os`, `node:path`) only — never imported
 * by client bundles. Every operation degrades gracefully to no-ops when the
 * daemon is absent, disabled, or returns errors.
 *
 * @module dsh-teams-x/memory-bridge
 */

import { existsSync, readFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'
import type { TeamMemoryHint, TeamState, TeamTask } from './types.js'

/** Configuration knobs for TeamsX ↔ MemoryX collaboration bridge. */
export interface MemoryBridgeConfig {
  /** Master switch (default `true`; also disabled by `DSH_TEAMSX_MEMORY_BRIDGE=0`). */
  enabled?: boolean
  /** Explicit daemon base URL (overrides `daemon.json` and `port`). */
  baseUrl?: string
  /** Fallback loopback port when `daemon.json` is absent (default `37890`). */
  port?: number
  /** Override `~/.memoryx` used to read `daemon.json`. */
  memoryxHome?: string
  /** Per-request timeout in ms (default `1500`). */
  timeoutMs?: number
  /** Health-probe timeout in ms, capped by timeoutMs (default `300`). */
  probeTimeoutMs?: number
  /** Auto-recall project context on `teamsx_team(action="create")` (default `true`). */
  autoRecallOnCreate?: boolean
  /** Auto-promote curated summary & pitfalls on `teamsx_team(action="delete")` (default `true`). */
  autoPromoteOnArchive?: boolean
  /** Deny `memory_write` to worker subagents so only curated conclusions persist (default `true`). */
  denyMemberWrite?: boolean
}

/** Curated card payload compatible with MemoryX `/api/save`. */
export interface MemoryWriteCard {
  hall: 'decisions' | 'pitfalls' | 'golden_cases' | 'atlas'
  title: string
  summary: string
  body?: string
  room_slug?: string
  keywords?: string[]
  cause?: string
  outcome?: string
  prevention?: string
}

/** Reference to a card successfully persisted in MemoryX. */
export interface PromotedMemoryRef {
  id: string
  hall: string
  title: string
}

export interface MemoryBridgeLogger {
  debug?(msg: string, ...args: unknown[]): void
  warn?(msg: string, ...args: unknown[]): void
}

const DEFAULT_PORT = 37890
const DEFAULT_TIMEOUT_MS = 1500
const UNREACHABLE_TTL_EXPLICIT_MS = 5_000
const UNREACHABLE_TTL_DISCOVERY_MS = 15_000
const RECALL_MIN_SCORE = 1.5
const MAX_HINTS = 5
const MAX_CARDS = 4
const MAX_PITFALL_CARDS = 3
const MAX_TITLE_CHARS = 80
const MAX_SUMMARY_CHARS = 320
const MAX_BODY_CHARS = 2000
const MAX_PERSONA_HINTS_CHARS = 800

function truncateText(text: string, maxChars: number): string {
  const clean = text.trim()
  if (clean.length <= maxChars) return clean
  return `${clean.slice(0, Math.max(0, maxChars - 1))}…`
}

function normalizeBaseUrl(raw?: string): string | undefined {
  const trimmed = raw?.trim().replace(/\/+$/, '')
  return trimmed !== undefined && trimmed !== '' ? trimmed : undefined
}

function discoveryBaseUrl(memoryxHome: string): string | undefined {
  try {
    const infoPath = join(memoryxHome, 'daemon.json')
    if (!existsSync(infoPath)) return undefined
    const parsed = JSON.parse(readFileSync(infoPath, 'utf8')) as { base_url?: unknown }
    if (typeof parsed.base_url === 'string' && parsed.base_url.startsWith('http://')) {
      return normalizeBaseUrl(parsed.base_url)
    }
  } catch {
    // Ignore stale or unreadable daemon discovery metadata.
  }
  return undefined
}

function isSubstantiveCompletedTask(task: TeamTask): boolean {
  if (task.status !== 'completed') return false
  if (task.verdict === 'pass') return true
  return (task.output?.trim().length ?? 0) >= 20
}

function isRepairResolvedForTask(tasks: readonly TeamTask[], sourceTask: TeamTask): boolean {
  return tasks.some((candidate) => (
    candidate.id !== sourceTask.id
    && candidate.kind === 'repair'
    && candidate.status === 'completed'
    && (candidate.repairOf === sourceTask.id || candidate.dependencies.includes(sourceTask.id))
  ))
}

/**
 * Pure curation function converting a completed/reviewed team snapshot into
 * concise high-signal MemoryX cards (at most 1 team `decisions` card and up to
 * 3 `pitfalls` cards). Returns `[]` for staged or trivial teams.
 */
export function extractTeamMemoryCards(team: TeamState): MemoryWriteCard[] {
  if (team.phase === 'staged') return []

  const pitfallCards: MemoryWriteCard[] = []
  for (const task of team.tasks) {
    if (pitfallCards.length >= MAX_PITFALL_CARDS) break
    const findings = Array.isArray(task.findings) ? task.findings : []
    const rejectedFailure = task.status === 'failed'
      && (task.verdict === 'needs_revision' || task.verdict === 'reject')
    if (findings.length === 0 && !rejectedFailure) continue

    const primaryFinding = findings[0]
    const causeParts = findings.slice(0, 3).map((f) => `[${f.severity}] ${f.problem.trim()}`)
    const preventionParts = findings.slice(0, 3).map((f) => f.requiredFix.trim()).filter(Boolean)
    const fallbackReason = task.output?.trim() ?? ''
    const cause = causeParts.length > 0
      ? truncateText(causeParts.join('; '), MAX_SUMMARY_CHARS)
      : fallbackReason !== '' ? truncateText(fallbackReason, MAX_SUMMARY_CHARS) : undefined
    const prevention = preventionParts.length > 0
      ? truncateText(preventionParts.join('; '), MAX_SUMMARY_CHARS)
      : undefined
    const outcome = isRepairResolvedForTask(team.tasks, task) ? 'repaired' : 'unresolved'

    const summaryRaw = primaryFinding !== undefined
      ? `${primaryFinding.problem.trim()} -> Fix: ${primaryFinding.requiredFix.trim()}`
      : fallbackReason !== ''
        ? `${task.subject}: ${fallbackReason}`
        : `${task.subject} failed (${task.verdict ?? task.status})`

    const bodyLines = [
      `Team: ${team.name} (${team.id})`,
      `Task: ${task.id} — ${task.subject}`,
      `Outcome: ${outcome}`,
      ...findings.slice(0, 5).map((f) => (
        `- [${f.severity}] ${f.problem} | fix: ${f.requiredFix}${f.file ? ` (${f.file}${f.line !== undefined ? `:${f.line}` : ''})` : ''}`
      )),
    ]

    pitfallCards.push({
      hall: 'pitfalls',
      room_slug: 'teamsx',
      title: truncateText(`TeamsX pitfall [${team.name}]: ${task.subject}`, MAX_TITLE_CHARS),
      summary: truncateText(summaryRaw, MAX_SUMMARY_CHARS),
      body: truncateText(bodyLines.join('\n'), MAX_BODY_CHARS),
      keywords: [...new Set(['teamsx', team.id, ...(task.kind ? [task.kind] : [])])],
      ...(cause !== undefined ? { cause } : {}),
      outcome,
      ...(prevention !== undefined ? { prevention } : {}),
    })
  }

  const completed = team.tasks.filter((t) => t.status === 'completed')
  const hasSubstantiveWork = completed.some(isSubstantiveCompletedTask)

  let summaryCard: MemoryWriteCard | undefined
  if (hasSubstantiveWork) {
    const goal = team.description?.trim()
    const subjects = completed.slice(0, 4).map((t) => t.subject).join('; ')
    const changedPaths = [...new Set(completed.flatMap((t) => t.changedPaths ?? []))].slice(0, 8)
    const summaryParts = [
      ...(goal !== undefined && goal !== '' ? [goal] : []),
      `Completed ${completed.length}/${team.tasks.length} task(s): ${subjects}`,
      ...(changedPaths.length > 0 ? [`Files: ${changedPaths.join(', ')}`] : []),
    ]

    const taskLines = completed.slice(0, 12).map((t) => {
      const verdictTag = t.verdict !== undefined ? ` [${t.verdict}]` : ''
      const ownerTag = t.assignee !== undefined ? ` (${t.assignee})` : ''
      const excerpt = t.output !== undefined && t.output.trim() !== ''
        ? `: ${truncateText(t.output.replace(/\s+/g, ' '), 180)}`
        : ''
      return `- ${t.id}${ownerTag}${verdictTag} ${t.subject}${excerpt}`
    })

    const bodyParts = [
      ...(goal !== undefined && goal !== '' ? [`Goal: ${goal}`, ''] : []),
      `Archive: .teams-x/archive/${team.id}`,
      `Tasks completed: ${completed.length}/${team.tasks.length}`,
      ...(changedPaths.length > 0 ? [`Changed paths: ${changedPaths.join(', ')}`] : []),
      '',
      ...taskLines,
    ]

    summaryCard = {
      hall: 'decisions',
      room_slug: 'teamsx',
      title: truncateText(`TeamsX: ${team.name}`, MAX_TITLE_CHARS),
      summary: truncateText(summaryParts.join(' | '), MAX_SUMMARY_CHARS),
      body: truncateText(bodyParts.join('\n'), MAX_BODY_CHARS),
      keywords: ['teamsx', team.id],
    }
  }

  return [...(summaryCard !== undefined ? [summaryCard] : []), ...pitfallCards].slice(0, MAX_CARDS)
}

/**
 * Format persisted team memory hints into a compact fenced snippet for worker
 * personas. Truncates gracefully to keep member system prompts small.
 */
export function formatMemoryHintsForPersona(hints?: readonly TeamMemoryHint[]): string | undefined {
  if (hints === undefined || hints.length === 0) return undefined
  const lines: string[] = []
  let total = 0
  for (const hint of hints.slice(0, MAX_HINTS)) {
    const prevention = hint.prevention !== undefined && hint.prevention.trim() !== ''
      ? ` (prevention: ${truncateText(hint.prevention, 120)})`
      : ''
    const line = `- [${hint.hall}] ${truncateText(hint.title, 70)}: ${truncateText(hint.summary, 140)}${prevention}`
    const nextTotal = total + line.length + (lines.length > 0 ? 1 : 0)
    if (nextTotal > MAX_PERSONA_HINTS_CHARS) {
      if (lines.length === 0) {
        lines.push(truncateText(line, MAX_PERSONA_HINTS_CHARS))
      }
      break
    }
    lines.push(line)
    total = nextTotal
  }
  return lines.length > 0 ? lines.join('\n') : undefined
}

interface RawRecallResponse {
  hits?: Array<{
    score?: unknown
    memory?: {
      id?: unknown
      hall?: unknown
      title?: unknown
      summary?: unknown
      prevention?: unknown
    }
  }>
}

interface RawSaveResponse {
  id?: unknown
  hall?: unknown
  title?: unknown
  card?: {
    id?: unknown
    hall?: unknown
    title?: unknown
  }
}

/**
 * Non-blocking HTTP bridge to a local MemoryX daemon. Safe to call unconditionally:
 * disables immediately via config/env and short-circuits failed health probes.
 */
export class TeamsXMemoryBridge {
  private readonly config: MemoryBridgeConfig
  private readonly logger?: MemoryBridgeLogger
  private readonly explicitBaseUrl: string | undefined
  private readonly memoryxHome: string
  private readonly timeoutMs: number
  private readonly probeTimeoutMs: number
  private unreachableUntil = 0

  constructor(config: MemoryBridgeConfig = {}, logger?: MemoryBridgeLogger) {
    this.config = config
    this.logger = logger
    this.explicitBaseUrl = normalizeBaseUrl(config.baseUrl)
    this.memoryxHome = config.memoryxHome?.trim()
      || process.env['MEMORYX_HOME']?.trim()
      || join(homedir(), '.memoryx')
    this.timeoutMs = typeof config.timeoutMs === 'number' && config.timeoutMs > 0
      ? config.timeoutMs
      : DEFAULT_TIMEOUT_MS
    this.probeTimeoutMs = typeof config.probeTimeoutMs === 'number' && config.probeTimeoutMs > 0 ? config.probeTimeoutMs : 300
  }

  private isEnabled(): boolean {
    if (this.config.enabled === false) return false
    if (process.env['DSH_TEAMSX_MEMORY_BRIDGE'] === '0') return false
    return true
  }

  private candidateUrls(): string[] {
    if (this.explicitBaseUrl !== undefined) {
      return [this.explicitBaseUrl]
    }
    const urls: string[] = []
    const discovered = discoveryBaseUrl(this.memoryxHome)
    if (discovered !== undefined) urls.push(discovered)
    const fallback = `http://127.0.0.1:${this.config.port ?? DEFAULT_PORT}`
    if (!urls.includes(fallback)) urls.push(fallback)
    return urls
  }

  private async resolveHealthyBaseUrl(): Promise<string | undefined> {
    if (!this.isEnabled()) return undefined
    const now = Date.now()
    if (now < this.unreachableUntil) return undefined

    const probeTimeout = Math.min(this.timeoutMs, this.probeTimeoutMs)
    for (const url of this.candidateUrls()) {
      try {
        const res = await fetch(`${url}/health`, {
          method: 'GET',
          signal: AbortSignal.timeout(probeTimeout),
        })
        if (res.ok) {
          this.unreachableUntil = 0
          return url
        }
      } catch {
        // Try next candidate URL.
      }
    }

    this.unreachableUntil = Date.now() + (
      this.explicitBaseUrl !== undefined ? UNREACHABLE_TTL_EXPLICIT_MS : UNREACHABLE_TTL_DISCOVERY_MS
    )
    return undefined
  }

  /** Recall top relevant project memories for a team before planning/execution. */
  async recallForTeam(input: {
    query: string
    cwd?: string
    sessionId?: string
    limit?: number
  }): Promise<TeamMemoryHint[]> {
    if (!this.isEnabled() || this.config.autoRecallOnCreate === false) return []
    const cleanQuery = input.query.trim()
    if (cleanQuery === '') return []

    const baseUrl = await this.resolveHealthyBaseUrl()
    if (baseUrl === undefined) return []

    try {
      const res = await fetch(`${baseUrl}/api/recall`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: cleanQuery.slice(0, 240),
          ...(input.cwd !== undefined && input.cwd !== '' ? { cwd: input.cwd } : {}),
          limit: input.limit ?? MAX_HINTS,
          ...(input.sessionId !== undefined && input.sessionId !== '' ? { session_id: input.sessionId } : {}),
        }),
        signal: AbortSignal.timeout(this.timeoutMs),
      })
      if (!res.ok) {
        this.logger?.debug?.(`teams-x memory bridge recall HTTP ${res.status}`)
        return []
      }
      const data = await res.json() as RawRecallResponse
      const seen = new Set<string>()
      const hints: TeamMemoryHint[] = []
      for (const hit of data.hits ?? []) {
        if (hints.length >= MAX_HINTS) break
        if (typeof hit.score === 'number' && hit.score < RECALL_MIN_SCORE) continue
        const mem = hit.memory
        if (mem === undefined) continue
        const id = typeof mem.id === 'string' ? mem.id.trim() : ''
        const hall = typeof mem.hall === 'string' && mem.hall.trim() !== '' ? mem.hall.trim() : 'decisions'
        const title = typeof mem.title === 'string' ? mem.title.trim() : ''
        const summary = typeof mem.summary === 'string' ? mem.summary.trim() : ''
        if (id === '' || title === '' || summary === '' || seen.has(id)) continue
        seen.add(id)
        const prevention = typeof mem.prevention === 'string' && mem.prevention.trim() !== ''
          ? mem.prevention.trim()
          : undefined
        hints.push({
          id,
          hall,
          title,
          summary,
          ...(prevention !== undefined ? { prevention } : {}),
        })
      }
      return hints
    } catch (error: unknown) {
      this.logger?.debug?.(`teams-x memory bridge recall skipped: ${String(error)}`)
      return []
    }
  }

  /** Extract and persist curated summary/pitfall cards when archiving a team. */
  async promoteTeamMemories(team: TeamState, cwd?: string): Promise<PromotedMemoryRef[]> {
    if (!this.isEnabled() || this.config.autoPromoteOnArchive === false) return []
    const cards = extractTeamMemoryCards(team)
    if (cards.length === 0) return []

    const baseUrl = await this.resolveHealthyBaseUrl()
    if (baseUrl === undefined) return []

    const promoted: PromotedMemoryRef[] = []
    for (const card of cards) {
      try {
        const res = await fetch(`${baseUrl}/api/save`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            ...(cwd !== undefined && cwd !== '' ? { cwd } : {}),
            room_slug: card.room_slug ?? 'teamsx',
            hall: card.hall,
            title: card.title,
            summary: card.summary,
            ...(card.body !== undefined ? { body: card.body } : {}),
            ...(card.keywords !== undefined ? { keywords: card.keywords } : {}),
            ...(card.cause !== undefined ? { cause: card.cause } : {}),
            ...(card.outcome !== undefined ? { outcome: card.outcome } : {}),
            ...(card.prevention !== undefined ? { prevention: card.prevention } : {}),
            session_id: team.captainSessionId,
            source_host: 'dsh',
          }),
          signal: AbortSignal.timeout(this.timeoutMs),
        })
        if (!res.ok) {
          this.logger?.debug?.(`teams-x memory bridge save HTTP ${res.status}`)
          continue
        }
        const saved = await res.json() as RawSaveResponse
        const cardObj = saved.card ?? saved
        const id = typeof cardObj.id === 'string' ? cardObj.id : `${card.hall}:${promoted.length + 1}`
        const hall = typeof cardObj.hall === 'string' ? cardObj.hall : card.hall
        const title = typeof cardObj.title === 'string' ? cardObj.title : card.title
        promoted.push({ id, hall, title })
      } catch (error: unknown) {
        this.logger?.debug?.(`teams-x memory bridge save skipped: ${String(error)}`)
      }
    }
    return promoted
  }
}
