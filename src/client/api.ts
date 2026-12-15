/**
 * Fetch/POST helpers for the plugin's host-plane routes. Leaf module: no
 * React, no component imports.
 * @module dsh-teams-x/client/api
 */
import type { TeamActivitySnapshot } from '../snapshot-types.ts'
import { TEAMSX_HALT_URL, TEAMSX_PAUSE_URL, TEAMSX_PLAN_URL, TEAMSX_STATE_URL } from './endpoints.ts'
import { sameTeamsSnapshots } from './snapshot-compare.ts'

/** Poll cadence for active/expanded live feeds. */
export const POLL_INTERVAL_MS = 4_000
/** Collapsed discovery cadence before any session team appears. */
export const DISCOVERY_INTERVAL_MS = 10_000

/** Shared state pushed to every active live-panel subscriber. */
export interface LiveTeamsState {
  readonly teams: TeamActivitySnapshot[]
  readonly error?: string
  readonly stale: boolean
  readonly read: boolean
}

interface LiveSubscriber {
  readonly listener: (state: LiveTeamsState) => void
  readonly fast: boolean
}

const INITIAL_LIVE_STATE: LiveTeamsState = { teams: [], error: undefined, stale: false, read: false }
const subscribers = new Set<LiveSubscriber>()
let liveState: LiveTeamsState = INITIAL_LIVE_STATE
let inflight: Promise<void> | undefined
let pollTimer: number | undefined
let activeIntervalMs: number | undefined

function desiredIntervalMs(): number {
  for (const sub of subscribers) {
    if (sub.fast) return POLL_INTERVAL_MS
  }
  return liveState.teams.length > 0 ? POLL_INTERVAL_MS : DISCOVERY_INTERVAL_MS
}

function clearPollTimer(): void {
  if (pollTimer !== undefined && typeof window !== 'undefined' && typeof window.clearInterval === 'function') {
    window.clearInterval(pollTimer)
  }
  pollTimer = undefined
  activeIntervalMs = undefined
}

function syncPollTimer(): void {
  if (subscribers.size === 0) {
    clearPollTimer()
    return
  }
  if (typeof window === 'undefined' || typeof window.setInterval !== 'function') return
  const nextMs = desiredIntervalMs()
  if (pollTimer !== undefined && activeIntervalMs === nextMs) return
  clearPollTimer()
  activeIntervalMs = nextMs
  pollTimer = window.setInterval(() => { void pollLiveTeams() }, nextMs)
}

function notifySubscribers(): void {
  for (const sub of [...subscribers]) {
    sub.listener(liveState)
  }
}

async function pollLiveTeams(): Promise<void> {
  if (inflight !== undefined) return inflight
  inflight = (async () => {
    const prev = liveState
    try {
      const data = await fetchTeams('live')
      const nextTeams = sameTeamsSnapshots(prev.teams, data) ? prev.teams : data
      const next: LiveTeamsState = {
        teams: nextTeams,
        error: undefined,
        stale: false,
        read: true,
      }
      const changed = next.teams !== prev.teams || next.error !== prev.error || next.stale !== prev.stale || next.read !== prev.read
      liveState = next
      if (subscribers.size > 0) {
        syncPollTimer()
        if (changed) notifySubscribers()
      }
    } catch (cause: unknown) {
      const message = cause instanceof Error ? cause.message : String(cause)
      const next: LiveTeamsState = {
        teams: prev.teams,
        error: message,
        stale: true,
        read: prev.read,
      }
      const changed = next.error !== prev.error || next.stale !== prev.stale
      liveState = next
      if (subscribers.size > 0 && changed) notifySubscribers()
    } finally {
      inflight = undefined
    }
  })()
  return inflight
}

/**
 * Subscribe to the shared live teams feed so header badges and sidebar tabs
 * coalesce onto a single polling timer and single in-flight fetch.
 */
export function subscribeLiveTeams(
  listener: (state: LiveTeamsState) => void,
  options?: { readonly fast?: boolean },
): () => void {
  const entry: LiveSubscriber = { listener, fast: options?.fast === true }
  const first = subscribers.size === 0
  subscribers.add(entry)
  if (liveState.read) listener(liveState)
  syncPollTimer()
  if (first || entry.fast) {
    void pollLiveTeams()
  }
  return () => {
    subscribers.delete(entry)
    syncPollTimer()
  }
}

/** Force an immediate deduplicated refresh of the live teams feed. */
export async function refreshLiveTeams(): Promise<void> {
  await pollLiveTeams()
}

/** Reset module-scoped live polling state between unit tests. */
export function __resetLiveTeamsStoreForTest(): void {
  subscribers.clear()
  clearPollTimer()
  inflight = undefined
  liveState = INITIAL_LIVE_STATE
}

interface StateResponse {
  teams: TeamActivitySnapshot[]
}

/** Fetch the state endpoint (live or archived). */
export async function fetchTeams(viewMode: 'live' | 'archive'): Promise<TeamActivitySnapshot[]> {
  const url = viewMode === 'archive'
    ? `${TEAMSX_STATE_URL}?archived=1`
    : TEAMSX_STATE_URL
  const response = await fetch(url, { headers: { accept: 'application/json' } })
  if (!response.ok) throw new Error(`HTTP ${response.status}`)
  const body = await response.json() as StateResponse
  return body.teams
}

/** POST the halt route for one team. */
export async function haltTeam(captainSessionId: string, teamId: string): Promise<void> {
  const response = await fetch(TEAMSX_HALT_URL, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ sessionId: captainSessionId, teamId }),
  })
  if (!response.ok) {
    const body = await response.json().catch(() => ({ error: `HTTP ${response.status}` })) as { error?: string }
    throw new Error(body.error ?? `HTTP ${response.status}`)
  }
}

/** POST the pause route for one member (interrupt; attempt stays parked). */
export async function pauseMember(captainSessionId: string, teamId: string, memberName: string): Promise<void> {
  const response = await fetch(TEAMSX_PAUSE_URL, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ sessionId: captainSessionId, teamId, memberName }),
  })
  if (!response.ok) {
    const body = await response.json().catch(() => ({ error: `HTTP ${response.status}` })) as { error?: string }
    throw new Error(body.error ?? `HTTP ${response.status}`)
  }
}

/** POST one staged-plan review action. */
export async function planAction(
  captainSessionId: string,
  teamId: string,
  action: 'approve' | 'discard' | 'continue',
): Promise<void> {
  const response = await fetch(TEAMSX_PLAN_URL, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ sessionId: captainSessionId, teamId, action }),
  })
  if (!response.ok) {
    const body = await response.json().catch(() => ({ error: `HTTP ${response.status}` })) as { error?: string }
    throw new Error(body.error ?? `HTTP ${response.status}`)
  }
}
