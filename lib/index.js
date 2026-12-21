/**
 * TeamsX for DeepSeek Harness.
 *
 * A host-plane plugin that registers the `teamsx_*` tools and one usage
 * section into the global system prompt. After installation any session can
 * run multi-agent teamwork through natural language (e.g. "用 TeamsX 调研 X"):
 * the model creates a team (it becomes the captain), spawns members as
 * durable continuable subagents, breaks the goal into tasks with
 * dependencies, wakes members with messages, relays reports, and collects
 * results.
 *
 * The state dir is `.teams-x` and the tool namespace is `teamsx_*`, so this
 * * state stays isolated from any other team-mode plugins that may be mounted.
 *
 * @module dsh-teams-x
 */
import z from '@deepseek-ai/schemastery';
import { KNOWN_SESSION_EVENT_TYPES } from '@deepseek-ai/dsh-session';
import { haltTeamWork, parseStagedPlanMutations, registerTeamsXTools, } from "./tools/index.js";
import { interruptMember } from "./members.js";
import { WEB_SERVER_KEYS, WORKSPACE_KEYS } from "./compat.js";
import { installKnownEventTypes } from "./events.js";
import { join } from 'node:path';
import { collectArchivedTeamsActivity, collectTeamsActivity } from "./snapshot.js";
import { findTeamByCaptain, hasActiveTeamForSessionSync } from "./state.js";
import { authenticatedWebRoutes } from "./web-routes.js";
import { formatProfilesForPrompt } from "./profiles.js";
export const name = 'teams-x';
// 'sessions' + 'sessionProjections' power the best-effort token-usage read
// (compat.readTokenUsage). In cordis the array only grants accessor
// permission — a host without them fails the read at access time, which the
// reader's try/catch degrades to "no usage" instead of failing the load.
export const inject = ['tools', 'llm', 'subagents', 'systemPrompt', 'agents', 'sessions', 'sessionProjections'];
const fallbackRouteConfig = z.union([
    z.object({ provider: z.string().required(), model: z.string().required() }),
    z.const(undefined),
]);
export const Config = z.object({
    stateDir: z.string().default('.teams-x'),
    memberProvider: z.string().default('spawn'),
    memberModel: z.string(),
    executionPrompt: z.string(),
    fallback: fallbackRouteConfig,
    memberMaxDepth: z.natural().default(1),
    maxMembers: z.natural().min(1).default(8),
    promptSectionOrder: z.natural().default(118),
    profiles: z.any(),
    repairLoop: z.any(),
    memoryBridge: z.any(),
});
/** Compact trigger prompt shown before a session has an active team. */
export function triggerSectionText(profilesText) {
    const base = `TeamsX multi-agent orchestration is available.
When the user asks to run work with TeamsX (e.g. "use TeamsX to do X"), call teamsx_team(action="create", name=..., description=..., approval="required") to become the team captain and stage a plan, then use teamsx_plan to add members/tasks.
Use teamsx_team(action="create", approval="automatic") only when the user explicitly asks to skip plan approval.`;
    if (profilesText) {
        return `${base}

${profilesText}`;
    }
    return base;
}
/** The model-facing usage policy shown once a team is active for the session. */
export function usageSectionText(toolNames, profilesText) {
    const base = `When the user asks to run something with TeamsX (e.g. "use TeamsX to do X"), you are the captain of a multi-agent team. Follow this protocol:
1. Call teamsx_team(action="create") with a team name, goal description, and approval="required". This creates a staged plan and must not spawn members or schedule work. Use approval="automatic" only when the user explicitly asks to skip review and run immediately. You can pass profile=template-name or include profile=template-name in description.
2. Call teamsx_plan(action="add_member") once per role the goal needs (researcher, engineer, reviewer, ...). Set context="fork" when a member benefits from inheriting your current context, or omit/"fresh" for a clean session (fresh members may optionally set preset, e.g. agentx-research or agentx-worker when AgentX is installed). By default a member snapshots your current provider/model/reasoning route.
3. Call teamsx_plan(action="create_task") to build the smallest useful task DAG while staged. Every task needs a non-empty subject. Independent work should be parallel; dependencies are only genuine prerequisites. When staged roster & DAG are ready, ask the user to decide with ask_user_question — one question, header "TeamsX 计划审批", options exactly ["批准并运行", "回聊天修改", "放弃计划"], question text summarizing the plan in one or two sentences. Map the answer: 批准并运行 → teamsx_team(action="approve", confirmation=...); 回聊天修改 → ask what to change, then teamsx_plan(action="edit_batch"), re-ask after revising; 放弃计划 → teamsx_team(action="delete"). Never call approve without that selection, and never call it during the planning turn.
4. After approval, members spawn atomically and the scheduler starts ready work. Lead by delegation: monitor with teamsx_status, read spilled outputs with teamsx_artifact, send guidance with teamsx_message, and let idle teammates execute ready work. While running, you can still call teamsx_plan(action="create_task") or add_member to append follow-up tasks (such as re-review after a repair). Never wait for an unassigned member to produce work it was never given.
5. If the user asks to pause a running member, its open attempt stays parked; resume it with teamsx_message so it continues the same attempt_id. To change owner or take over, call teamsx_task(action="reassign"). Use assignee="captain" only for one ready task that you will finish in this same turn (shadow takeover returns the task automatically at turn end).
6. Tasks carry attempt_id capabilities. Members use teamsx_task(action="claim"|"progress"|"update") with attempt_id. Check teamsx_status after notifications until every task is terminal and every member is idle.
7. Quality kinds (requirements, implementation, verification, review, repair, integration) require a contract: non-empty objective and acceptance; implementation/repair also require inScope and verify. Review/requirements complete only with verdict=pass; needs_revision/reject must fail with findings. Do not approve your own implementation.
8. Present the team's results to the user, then call teamsx_team(action="delete") unless the user wants to keep working with it. Halting aborts the Captain's turn as well as member work; only a later explicit user turn may resume via teamsx_team(action="resume"). When MemoryX is available, relevant project hints are recalled on team creation and curated conclusions/pitfalls are promoted automatically when archiving via teamsx_team(action="delete").

Tools: ${toolNames}`;
    if (profilesText) {
        return `${base}

${profilesText}`;
    }
    return base;
}
/** Raised by {@link readJsonBody} when the request body exceeds `maxBytes`. */
class BodyTooLargeError extends Error {
    code = 'BODY_TOO_LARGE';
    constructor() { super('request body is too large'); }
}
/**
 * Read a request body as UTF-8 text, rejecting with {@link BodyTooLargeError}
 * (and destroying the socket) once more than `maxBytes` have arrived, so an
 * oversized or endless upload cannot buffer unbounded memory.
 */
async function readJsonBody(req, maxBytes) {
    const chunks = [];
    let size = 0;
    let settled = false;
    return new Promise((resolve, reject) => {
        const cleanup = () => {
            req.off('data', onData);
            req.off('end', onEnd);
            req.off('error', onError);
        };
        const onData = (chunk) => {
            if (settled)
                return;
            const part = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
            size += part.length;
            if (size > maxBytes) {
                settled = true;
                cleanup();
                // Pause instead of destroying the socket so the handler can flush 413
                // cleanly before closing the connection.
                req.pause();
                reject(new BodyTooLargeError());
                return;
            }
            chunks.push(part);
        };
        const onEnd = () => {
            if (settled)
                return;
            settled = true;
            cleanup();
            resolve(Buffer.concat(chunks).toString('utf8'));
        };
        const onError = (error) => {
            if (settled)
                return;
            settled = true;
            cleanup();
            reject(error);
        };
        req.on('data', onData);
        req.on('end', onEnd);
        req.on('error', onError);
    });
}
/** Whether a thrown value is the size guard's rejection (duck-typed by code). */
function isBodyTooLarge(error) {
    return error instanceof Error && 'code' in error && error.code === 'BODY_TOO_LARGE';
}
export function apply(ctx, config) {
    installKnownEventTypes(KNOWN_SESSION_EVENT_TYPES);
    const resolved = {
        stateDir: config.stateDir ?? '.teams-x',
        memberProvider: config.memberProvider ?? 'spawn',
        memberModel: config.memberModel,
        executionPrompt: config.executionPrompt,
        fallback: config.fallback,
        memberMaxDepth: config.memberMaxDepth ?? 1,
        maxMembers: config.maxMembers ?? 8,
        profiles: config.profiles,
        repairLoop: config.repairLoop,
        memoryBridge: config.memoryBridge,
    };
    const toolNames = [
        'teamsx_team',
        'teamsx_plan',
        'teamsx_task',
        'teamsx_message',
        'teamsx_status',
        'teamsx_artifact',
    ].join(', ');
    ctx.systemPrompt.section({
        name: 'teams-x:usage',
        order: config.promptSectionOrder ?? 118,
        text: (assembleCtx) => {
            const profilesText = formatProfilesForPrompt(config.profiles);
            const session = assembleCtx?.agent?.session ?? assembleCtx?.session;
            const sessionId = assembleCtx?.agent?.id ?? session?.id ?? '';
            const workspace = session?.header?.cwd;
            if (sessionId !== '' && workspace !== undefined && hasActiveTeamForSessionSync(join(workspace, resolved.stateDir), sessionId)) {
                return usageSectionText(toolNames, profilesText);
            }
            return triggerSectionText(profilesText);
        },
    });
    const teamsXRuntime = registerTeamsXTools(ctx, resolved);
    // The activity panel data/halt routes need the Web server and the workspace
    // registry, which headless profiles do not mount; under concurrent
    // activation they may also bind after this plugin. Register the routes
    // lazily: try now, then on each service binding event. In a webless profile
    // the plugin stays tool-only and never blocks boot.
    let webRegistered = false;
    const registerWebSurface = () => {
        if (webRegistered)
            return;
        const rawWebServer = (ctx.get(WEB_SERVER_KEYS[0]) ?? ctx.get(WEB_SERVER_KEYS[1]));
        const workspaceRegistry = (ctx.get(WORKSPACE_KEYS[0]) ?? ctx.get(WORKSPACE_KEYS[1]));
        if (rawWebServer === undefined || workspaceRegistry === undefined)
            return;
        const webServer = authenticatedWebRoutes(rawWebServer, () => ctx.get('connection'), (error) => ctx.logger?.warn?.(`teams-x: web route error: ${String(error)}`));
        webRegistered = true;
        // Activity panel data route: the browser panel polls this for team
        // snapshots (disk truth + live subagent activity).
        ctx.effect(() => webServer.register({
            kind: 'exact',
            path: '/plugins/dsh-teams-x/state',
            handler: async (req, res) => {
                const url = new URL(req.url ?? '/', 'http://x');
                try {
                    const roots = workspaceRegistry.list().map((workspace) => ({
                        workspace: workspace.title,
                        stateRoot: join(workspace.path, resolved.stateDir),
                    }));
                    // ?archived=1 serves teams moved to archive/ (post-delete review).
                    const snapshots = url.searchParams.get('archived') === '1'
                        ? await collectArchivedTeamsActivity(ctx, roots)
                        : await collectTeamsActivity(ctx, roots);
                    const body = JSON.stringify({ teams: snapshots });
                    res.writeHead(200, {
                        'content-type': 'application/json; charset=utf-8',
                        'cache-control': 'no-store',
                    });
                    res.end(body);
                }
                catch (error) {
                    // A poll must never surface as an unhandled rejection from a route
                    // handler; answer 500 so the panel can show a recoverable error.
                    ctx.logger?.warn?.(`teams-x: activity route failed: ${String(error)}`);
                    res.writeHead(500, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' });
                    res.end(JSON.stringify({ error: 'failed to collect team activity' }));
                }
            },
        }), 'teams-x: activity route');
        ctx.effect(() => webServer.register({
            kind: 'exact',
            path: '/plugins/dsh-teams-x/halt',
            handler: async (req, res) => {
                if (req.method !== 'POST') {
                    res.writeHead(405, { allow: 'POST', 'cache-control': 'no-store' });
                    res.end();
                    return;
                }
                let payload;
                try {
                    const raw = await readJsonBody(req, 1_000_000);
                    payload = raw.trim() === '' ? {} : JSON.parse(raw);
                }
                catch (error) {
                    const tooLarge = isBodyTooLarge(error);
                    res.writeHead(tooLarge ? 413 : 400, {
                        'content-type': 'application/json; charset=utf-8',
                        'cache-control': 'no-store',
                        ...(tooLarge ? { connection: 'close' } : {}),
                    });
                    res.end(JSON.stringify({ error: tooLarge ? 'request body is too large' : 'invalid request body' }));
                    return;
                }
                const sessionId = typeof payload.sessionId === 'string' ? payload.sessionId.trim() : '';
                const teamId = typeof payload.teamId === 'string' ? payload.teamId.trim() : '';
                if (sessionId === '' || teamId === '') {
                    res.writeHead(400, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' });
                    res.end(JSON.stringify({ error: 'sessionId and teamId are required' }));
                    return;
                }
                const captain = ctx.agents.get(sessionId);
                if (captain === undefined) {
                    res.writeHead(409, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' });
                    res.end(JSON.stringify({ error: 'captain session is not attached' }));
                    return;
                }
                const workspace = captain.session.header.cwd ?? process.cwd();
                const stateRoot = join(workspace, resolved.stateDir);
                const team = await findTeamByCaptain(stateRoot, captain.id);
                if (team === undefined || team.id !== teamId) {
                    res.writeHead(404, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' });
                    res.end(JSON.stringify({ error: 'team not found for this captain' }));
                    return;
                }
                try {
                    const result = await haltTeamWork({ ctx, stateRoot, teamId, captain, via: 'web' });
                    res.writeHead(200, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' });
                    res.end(JSON.stringify(result));
                }
                catch (error) {
                    ctx.logger?.warn?.(`teams-x: halt failed for ${teamId}: ${String(error)}`);
                    res.writeHead(500, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' });
                    res.end(JSON.stringify({ error: 'failed to stop the team' }));
                }
            },
        }), 'teams-x: halt route');
        // Per-member pause: interrupt one working member's current turn. The
        // member's open attempt stays parked (the scheduler parks it on the idle
        // edge), so the captain can resume it with guidance later — the same
        // semantic as asking the captain to pause a member in chat.
        ctx.effect(() => webServer.register({
            kind: 'exact',
            path: '/plugins/dsh-teams-x/member/pause',
            handler: async (req, res) => {
                if (req.method !== 'POST') {
                    res.writeHead(405, { allow: 'POST', 'cache-control': 'no-store' });
                    res.end();
                    return;
                }
                let payload;
                try {
                    const raw = await readJsonBody(req, 1_000_000);
                    payload = raw.trim() === '' ? {} : JSON.parse(raw);
                }
                catch (error) {
                    const tooLarge = isBodyTooLarge(error);
                    res.writeHead(tooLarge ? 413 : 400, {
                        'content-type': 'application/json; charset=utf-8',
                        'cache-control': 'no-store',
                        ...(tooLarge ? { connection: 'close' } : {}),
                    });
                    res.end(JSON.stringify({ error: tooLarge ? 'request body is too large' : 'invalid request body' }));
                    return;
                }
                const sessionId = typeof payload.sessionId === 'string' ? payload.sessionId.trim() : '';
                const teamId = typeof payload.teamId === 'string' ? payload.teamId.trim() : '';
                const memberName = typeof payload.memberName === 'string' ? payload.memberName.trim() : '';
                if (sessionId === '' || teamId === '' || memberName === '') {
                    res.writeHead(400, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' });
                    res.end(JSON.stringify({ error: 'sessionId, teamId, and memberName are required' }));
                    return;
                }
                const captain = ctx.agents.get(sessionId);
                if (captain === undefined) {
                    res.writeHead(409, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' });
                    res.end(JSON.stringify({ error: 'captain session is not attached' }));
                    return;
                }
                const stateRoot = join(captain.session.header.cwd ?? process.cwd(), resolved.stateDir);
                const team = await findTeamByCaptain(stateRoot, captain.id);
                if (team === undefined || team.id !== teamId) {
                    res.writeHead(404, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' });
                    res.end(JSON.stringify({ error: 'team not found for this captain' }));
                    return;
                }
                const member = team.members.find((candidate) => candidate.name === memberName && candidate.status !== 'removed');
                if (member === undefined || member.id === '') {
                    res.writeHead(404, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' });
                    res.end(JSON.stringify({ error: `no active member "${memberName}"` }));
                    return;
                }
                try {
                    interruptMember(ctx, captain, member.id);
                    res.writeHead(200, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' });
                    res.end(JSON.stringify({ ok: true, memberName, note: 'interrupt requested; the open attempt stays parked' }));
                }
                catch (error) {
                    ctx.logger?.warn?.(`teams-x: pause failed for ${memberName}: ${String(error)}`);
                    res.writeHead(500, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' });
                    res.end(JSON.stringify({ error: 'failed to pause the member' }));
                }
            },
        }), 'teams-x: member pause route');
        // Staged-plan review surface: approve / discard / return-to-chat. Approve
        // spawns every member and can take a while; the panel keeps a busy state
        // until the next snapshot flips the team to running.
        ctx.effect(() => webServer.register({
            kind: 'exact',
            path: '/plugins/dsh-teams-x/plan',
            handler: async (req, res) => {
                if (req.method !== 'POST') {
                    res.writeHead(405, { allow: 'POST', 'cache-control': 'no-store' });
                    res.end();
                    return;
                }
                let payload;
                try {
                    const raw = await readJsonBody(req, 1_000_000);
                    const parsed = raw.trim() === '' ? {} : JSON.parse(raw);
                    if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed))
                        throw new Error('body must be an object');
                    payload = parsed;
                }
                catch (error) {
                    const tooLarge = isBodyTooLarge(error);
                    res.writeHead(tooLarge ? 413 : 400, {
                        'content-type': 'application/json; charset=utf-8',
                        'cache-control': 'no-store',
                        ...(tooLarge ? { connection: 'close' } : {}),
                    });
                    res.end(JSON.stringify({ error: tooLarge ? 'request body is too large' : error instanceof Error ? error.message : 'invalid request body' }));
                    return;
                }
                const sessionId = typeof payload['sessionId'] === 'string' ? payload['sessionId'].trim() : '';
                const teamId = typeof payload['teamId'] === 'string' ? payload['teamId'].trim() : '';
                const action = typeof payload['action'] === 'string' ? payload['action'] : '';
                if (sessionId === '' || teamId === '' || action === '') {
                    res.writeHead(400, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' });
                    res.end(JSON.stringify({ error: 'sessionId, teamId, and action are required' }));
                    return;
                }
                const captain = ctx.agents.get(sessionId);
                if (captain === undefined) {
                    res.writeHead(409, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' });
                    res.end(JSON.stringify({ error: 'captain session is not attached' }));
                    return;
                }
                const stateRoot = join(captain.session.header.cwd ?? process.cwd(), resolved.stateDir);
                const team = await findTeamByCaptain(stateRoot, captain.id);
                if (team === undefined || team.id !== teamId) {
                    res.writeHead(404, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' });
                    res.end(JSON.stringify({ error: 'team not found for this captain' }));
                    return;
                }
                try {
                    if (action === 'edit') {
                        let mutations;
                        try {
                            mutations = parseStagedPlanMutations(payload['mutations']);
                        }
                        catch (error) {
                            res.writeHead(400, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' });
                            res.end(JSON.stringify({ error: error instanceof Error ? error.message : 'invalid mutations' }));
                            return;
                        }
                        const updated = await teamsXRuntime.updateStagedPlanBatch(captain, teamId, mutations, undefined, { via: 'web' });
                        res.writeHead(200, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' });
                        res.end(JSON.stringify({ ok: true, phase: 'staged', review: 'awaiting_review', teamId: updated.id, members: updated.members.length, tasks: updated.tasks.length }));
                        return;
                    }
                    if (action === 'approve') {
                        const approved = await teamsXRuntime.approveStagedTeam(captain, teamId, undefined, { via: 'web' });
                        res.writeHead(200, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' });
                        res.end(JSON.stringify({ ok: true, phase: 'running', ...approved }));
                        return;
                    }
                    if (action === 'continue') {
                        const continued = await teamsXRuntime.continueStagedPlanning(captain, teamId);
                        res.writeHead(200, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' });
                        res.end(JSON.stringify({ ok: true, phase: 'staged', review: 'awaiting_feedback', ...continued }));
                        return;
                    }
                    if (action === 'discard') {
                        const discarded = await teamsXRuntime.discardStagedTeam(captain, teamId);
                        res.writeHead(200, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' });
                        res.end(JSON.stringify({ ok: true, phase: 'archived', ...discarded }));
                        return;
                    }
                    throw new Error(`unknown plan action "${action}"`);
                }
                catch (error) {
                    ctx.logger?.warn?.(`teams-x: plan ${action} failed for ${teamId}: ${String(error)}`);
                    res.writeHead(409, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' });
                    res.end(JSON.stringify({ error: error instanceof Error ? error.message : 'plan action failed' }));
                }
            },
        }), 'teams-x: plan review route');
    };
    registerWebSurface();
    ctx.on('internal/service', (name) => {
        if (WEB_SERVER_KEYS.includes(name)
            || WORKSPACE_KEYS.includes(name)) {
            registerWebSurface();
        }
    });
}
