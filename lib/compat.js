/**
 * Host-API compatibility layer — the single file that absorbs DeepSeek
 * Harness version drift.
 *
 * Strategy (mirrors the user-maintained `dsh-compat-shim` philosophy, in the
 * opposite direction): the plugin natively targets the running host
 * (0.3.0-rc.2), and every API touchpoint that has moved between releases is
 * resolved here by capability detection — prefer the newest surface, degrade
 * gracefully on older hosts. A future host upgrade only ever edits this file.
 *
 * Known drift points (verified against the 0.3.0-rc.2 package sources):
 * - `ctx.subagents.followup(parent, childId, content, opts)` (0.2.0-alpha.2)
 *   was replaced by `ctx.subagents.sendMessage(sender, targetId, content, opts)`,
 *   which is the only face the shipping manager exposes. The retired name is
 *   still probed so a cold-resumed 0.2.x host keeps working.
 * - `session.events` accessor became `session.ownEvents()` /
 *   `session.snapshotEvents()`. Both readers are still present on
 *   0.3.0-rc.2, so the structural fallback stays as a safety net.
 * - Per-child activation release moved out of the service: 0.2.1-alpha.2
 *   exposed `drainChildren(parent, childIds)` (itself a rename of 0.2.0's
 *   `drainContinuableChildren`); 0.3.0-rc.2 removed both and replaced them with
 *   the `dispose()` handle on the `SubagentActivation` returned by
 *   `startActivation`. TeamsX therefore tracks those handles here
 *   ({@link trackActivation}) and releases them itself
 *   ({@link releaseActivations}); the retired service methods remain a
 *   fallback for hosts that still have them.
 * - The web server and workspace registry service keys have historical
 *   aliases (`webServer`/`httpServer`, `workspaceRegistry`/`workspace`).
 * - Connection's `requestRejection(request)` gate was retired in 0.3.0-rc.2;
 *   `admit(request)` now answers a Peer admission or a rejection status. The
 *   route gate lives in `web-routes.ts` because it is a client-plane type.
 * - Member creation does NOT degrade: it calls `subagents.startActivation`
 *   directly from `members.ts`. 0.3.0-rc.2 flattened the activation spec
 *   (the 0.2.x `request` envelope is gone) and dropped the start-time
 *   `persona` / `toolFilter` capabilities, so spawn is version-matched while
 *   the composition they provided moved to `agent/created` in `members.ts`.
 * @module dsh-teams-x/compat
 */
import { join } from 'node:path';
/** Web-server service key candidates, newest first. */
export const WEB_SERVER_KEYS = ['webServer', 'httpServer'];
/** Workspace registry service key candidates, newest first. */
export const WORKSPACE_KEYS = ['workspaceRegistry', 'workspace'];
/**
 * Resolve every workspace's TeamsX state root across host generations.
 * dsh 0.3.x workspaces carried their directory as `workspace.path`; 0.4.0 moved
 * directories into the default environment resources (`registry.environments`).
 * A workspace whose directory cannot be resolved is skipped with a warning
 * instead of failing the whole surface.
 */
export function workspaceStateRoots(registry, stateDir, onWorkspaceError) {
    const roots = [];
    for (const workspace of registry.list()) {
        let directories = [];
        try {
            const legacyPath = workspace.path;
            if (typeof legacyPath === 'string' && legacyPath !== '') {
                directories = [legacyPath];
            }
            else {
                const environments = registry.environments;
                if (environments === undefined) {
                    throw new Error('workspace registry exposes neither workspace.path nor environments');
                }
                directories = environments.require(workspace.defaultEnvironmentId ?? '')
                    .resources
                    .filter((resource) => resource.kind === 'dir')
                    .map((resource) => resource.path);
            }
        }
        catch (error) {
            onWorkspaceError?.(workspace.title, error);
            continue;
        }
        for (const directory of directories) {
            roots.push({ workspace: workspace.title, stateRoot: join(directory, stateDir) });
        }
    }
    return roots;
}
/**
 * Deliver a host-authored message to a direct continuable child through the
 * live parent. Prefers alpha.3's `sendMessage` (sender attribution derived
 * from the exact live agent); falls back to alpha.2's `followup`.
 * @returns `true` when the child's inbox accepted the message.
 */
export async function deliverToChild(ctx, captain, childId, content, options) {
    const runtime = ctx.subagents;
    try {
        if (typeof runtime.sendMessage === 'function') {
            await runtime.sendMessage(captain, childId, content, { signal: options.signal });
            return true;
        }
        if (typeof runtime.followup === 'function') {
            await runtime.followup(captain, childId, content, {
                signal: options.signal,
                // The fallback exists only for released V3 hosts, whose followup API
                // requires the retired plugin attribution wrapper.
                source: { kind: 'plugin', plugin: 'dsh-teams-x' },
            });
            return true;
        }
        return false;
    }
    catch {
        return false;
    }
}
/**
 * Read a child's own (non-inherited) session events across accessors:
 * `ownEvents()` (0.2.1-alpha.3 and later) or `events.slice(seedLength)`.
 */
export function sessionOwnEvents(session) {
    const own = session;
    if (typeof own.ownEvents === 'function')
        return own.ownEvents();
    // alpha.2 headers carried `seedLength`; the property is absent from the
    // alpha.3 header type, so the legacy path probes it structurally.
    const legacyHeader = session.header;
    const seedLength = legacyHeader.seedLength ?? 0;
    return own.events?.slice(seedLength) ?? [];
}
/**
 * `dispose()` handles of the continuable children this process started, keyed
 * by durable child id. 0.3.0-rc.2 removed the service-level per-child drain
 * (`drainChildren`) and made the activation handle the only way to stop one
 * child without tearing down its siblings, so TeamsX owns that handle itself.
 */
const activationHandles = new Map();
/**
 * Remember one freshly started child's activation handle.
 * @param childId - durable child session id.
 * @param dispose - the activation's own stop-and-release operation.
 */
export function trackActivation(childId, dispose) {
    activationHandles.set(childId, dispose);
}
/**
 * Drop a tracked handle without releasing it (the child settled on its own).
 * @param childId - durable child session id.
 */
export function forgetActivation(childId) {
    activationHandles.delete(childId);
}
/**
 * Release every selected child activation after an interrupt.
 *
 * Prefers the tracked `SubagentActivation.dispose()` handles (0.3.0-rc.2).
 * Children this process does not hold a handle for — a member started before a
 * hot reload — fall back to the retired service drain methods, newest first.
 * @returns `'drained'` when every selected child was released, `'unavailable'`
 *   when a child had neither a handle nor a service drain behind it.
 */
export async function releaseActivations(ctx, captain, childIds) {
    const unhandled = [];
    let firstError = undefined;
    let hasError = false;
    for (const childId of childIds) {
        const dispose = activationHandles.get(childId);
        if (dispose === undefined) {
            unhandled.push(childId);
            continue;
        }
        activationHandles.delete(childId);
        try {
            await dispose();
        }
        catch (error) {
            if (!hasError) {
                firstError = error;
                hasError = true;
            }
        }
    }
    if (unhandled.length === 0) {
        if (hasError)
            throw firstError;
        return 'drained';
    }
    const runtime = ctx.subagents;
    try {
        if (typeof runtime.drainChildren === 'function') {
            await runtime.drainChildren(captain, unhandled);
            if (hasError)
                throw firstError;
            return 'drained';
        }
        if (typeof runtime.drainContinuableChildren !== 'function') {
            if (hasError)
                throw firstError;
            return 'unavailable';
        }
        await runtime.drainContinuableChildren(captain, unhandled);
        if (hasError)
            throw firstError;
        return 'drained';
    }
    catch (error) {
        if (hasError)
            throw firstError;
        throw error;
    }
}
/**
 * Read one session's cumulative token-usage projection. Returns undefined
 * when the token-meter service is not mounted or the session is not attached
 * — cost display is best-effort by design.
 *
 * Session access: the host's `sessions` registry is the canonical attached
 * Session source (`sessions.get(id)`, the same face every host-side projection
 * consumer uses). The public `Agent` face carries only `id` — it has no
 * `.session` to reach, so the agents registry cannot answer here; an older
 * host that exposed it is tolerated as a fallback.
 *
 * Shape note: `stateOf` hands back the meter's internal fold state
 * (`{ totals, last }`); the flat buckets live under `totals` — that is what
 * the definition's wire view projects. A flat top-level shape is tolerated
 * so a host that exposes the wire view directly keeps working.
 */
export function readTokenUsage(ctx, sessionId) {
    try {
        const projections = ctx.sessionProjections;
        const sessions = ctx.sessions;
        const agents = ctx.agents;
        const session = sessions?.get?.(sessionId) ?? agents?.get?.(sessionId)?.session;
        if (projections?.stateOf === undefined || session === undefined)
            return undefined;
        const state = projections.stateOf(session, 'tokenUsage');
        const buckets = state?.totals ?? state;
        if (buckets === undefined || typeof buckets.outputTokens !== 'number')
            return undefined;
        return {
            inputTokens: buckets.uncachedInputTokens ?? 0,
            outputTokens: buckets.outputTokens,
            ...(typeof buckets.cacheReadTokens === 'number' && buckets.cacheReadTokens > 0 ? { cacheReadTokens: buckets.cacheReadTokens } : {}),
            ...(typeof buckets.cacheWriteTokens === 'number' && buckets.cacheWriteTokens > 0 ? { cacheWriteTokens: buckets.cacheWriteTokens } : {}),
        };
    }
    catch {
        return undefined;
    }
}
