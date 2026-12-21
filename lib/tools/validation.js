/**
 * Pure validation, parsing, and staged-plan feedback helpers.
 *
 * Extracted from `tools/runtime.ts` so input validation and DAG checks stay
 * decoupled from runtime state mutation and host orchestration.
 * @module dsh-teams-x/tools/validation
 */
import { CAPTAIN_KEY } from "../state.js";
/** Hard cap on one browser edit batch. */
export const MAX_STAGED_PLAN_MUTATIONS = 64;
/** Strict runtime validation for browser-supplied staged-plan mutations. */
export function parseStagedPlanMutations(input) {
    if (!Array.isArray(input) || input.length === 0) {
        throw new Error('at least one staged plan operation is required');
    }
    if (input.length > MAX_STAGED_PLAN_MUTATIONS) {
        throw new Error(`too many staged plan operations in one batch (limit ${MAX_STAGED_PLAN_MUTATIONS})`);
    }
    const nonEmpty = (value, label, index) => {
        if (typeof value !== 'string' || value.trim() === '') {
            throw new Error(`mutation ${index}: "${label}" must be a non-empty string`);
        }
        return value;
    };
    const optionalStringOrNull = (value) => (value === null ? null : typeof value === 'string' && value.trim() !== '' ? value : undefined);
    const dependencies = (value, index) => {
        if (!Array.isArray(value) || value.some((item) => typeof item !== 'string')) {
            throw new Error(`mutation ${index}: "dependencies" must be an array of strings`);
        }
        return value;
    };
    return input.map((raw, index) => {
        if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) {
            throw new Error(`mutation ${index} is not an object`);
        }
        const mutation = raw;
        switch (mutation['action']) {
            case 'update_member':
                return {
                    action: 'update_member',
                    memberName: nonEmpty(mutation['memberName'], 'memberName', index),
                    provider: nonEmpty(mutation['provider'], 'provider', index),
                    model: nonEmpty(mutation['model'], 'model', index),
                    role: optionalStringOrNull(mutation['role']),
                    reasoningEffort: optionalStringOrNull(mutation['reasoningEffort']),
                    executionPrompt: optionalStringOrNull(mutation['executionPrompt']),
                };
            case 'update_task':
                return {
                    action: 'update_task',
                    taskId: nonEmpty(mutation['taskId'], 'taskId', index),
                    subject: nonEmpty(mutation['subject'], 'subject', index),
                    description: optionalStringOrNull(mutation['description']),
                    assignee: optionalStringOrNull(mutation['assignee']),
                    dependencies: dependencies(mutation['dependencies'], index),
                };
            case 'add_task':
                return {
                    action: 'add_task',
                    subject: nonEmpty(mutation['subject'], 'subject', index),
                    description: optionalStringOrNull(mutation['description']),
                    assignee: optionalStringOrNull(mutation['assignee']),
                    dependencies: dependencies(mutation['dependencies'], index),
                };
            case 'remove_task':
                return { action: 'remove_task', taskId: nonEmpty(mutation['taskId'], 'taskId', index) };
            case 'remove_member':
                return { action: 'remove_member', memberName: nonEmpty(mutation['memberName'], 'memberName', index) };
            default:
                throw new Error(`mutation ${index} has unknown action ${JSON.stringify(mutation['action'])}`);
        }
    });
}
export function validateStagedGraph(team, requireRunnable) {
    const members = team.members.filter((member) => member.status !== 'removed');
    if (requireRunnable && members.length === 0)
        throw new Error('add at least one member before approving the plan');
    if (requireRunnable && team.tasks.length === 0)
        throw new Error('add at least one task before approving the plan');
    const memberNames = new Set(members.map((member) => member.name));
    const taskIds = new Set(team.tasks.map((task) => task.id));
    for (const task of team.tasks) {
        if (task.subject.trim() === '')
            throw new Error(`task "${task.id}" must have a subject`);
        if (task.assignee !== undefined && task.assignee !== CAPTAIN_KEY && !memberNames.has(task.assignee)) {
            throw new Error(`task "${task.id}" assignee "${task.assignee}" is not an active member`);
        }
        for (const dependency of task.dependencies) {
            if (dependency === task.id)
                throw new Error(`task "${task.id}" cannot depend on itself`);
            if (!taskIds.has(dependency))
                throw new Error(`task "${task.id}" depends on unknown task "${dependency}"`);
        }
    }
    const visiting = new Set();
    const visited = new Set();
    const byId = new Map(team.tasks.map((task) => [task.id, task]));
    const visit = (taskId) => {
        if (visiting.has(taskId))
            throw new Error(`task dependency graph contains a cycle at "${taskId}"`);
        if (visited.has(taskId))
            return;
        visiting.add(taskId);
        for (const dependency of byId.get(taskId)?.dependencies ?? [])
            visit(dependency);
        visiting.delete(taskId);
        visited.add(taskId);
    };
    for (const task of team.tasks)
        visit(task.id);
}
export function stagedPlanDiscardContext(teamName) {
    return [
        `The user discarded the staged TeamsX plan "${teamName}" from the pre-run review surface.`,
        'That decision is final for this draft: it has been archived, no members were created, and no tasks may run.',
        'Do not call teamsx_team (action="create" or "approve") or recreate a replacement team merely because the old team is no longer active.',
        'Wait for a later explicit user request. If the next user message is unrelated to TeamsX, answer it normally and do not start a team.',
    ].join('\n');
}
export function stagedPlanFeedbackContext(teamName) {
    return [
        `The user selected "return to chat and revise" for the staged TeamsX plan "${teamName}".`,
        'The existing staged plan is still the only draft. Do not create a replacement team, approve it, spawn members, or start work in this turn.',
        'Ask the user one concise question about what should change, then stop and wait for their answer.',
        'After the user answers, revise this same staged roster and DAG with one atomic teamsx_plan(action="edit_batch") call, summarize the revision, and wait for review again.',
    ].join('\n');
}
export function parseFindings(value) {
    if (value === undefined)
        return undefined;
    if (!Array.isArray(value))
        throw new Error('findings must be an array');
    return value.map((item, index) => {
        if (typeof item !== 'object' || item === null || Array.isArray(item)) {
            throw new Error(`findings[${index}] must be an object`);
        }
        const raw = item;
        if (typeof raw['id'] !== 'string' || raw['id'].trim() === '')
            throw new Error(`findings[${index}].id is required`);
        if (raw['severity'] !== 'low' && raw['severity'] !== 'medium' && raw['severity'] !== 'high' && raw['severity'] !== 'blocker') {
            throw new Error(`findings[${index}].severity is invalid`);
        }
        if (typeof raw['problem'] !== 'string' || raw['problem'].trim() === '')
            throw new Error(`findings[${index}].problem is required`);
        if (typeof raw['requiredFix'] !== 'string' || raw['requiredFix'].trim() === '')
            throw new Error(`findings[${index}].requiredFix is required`);
        return {
            id: raw['id'].trim(),
            severity: raw['severity'],
            problem: raw['problem'],
            requiredFix: raw['requiredFix'],
            ...typeof raw['file'] === 'string' && raw['file'].trim() !== '' ? { file: raw['file'] } : {},
            ...typeof raw['line'] === 'number' ? { line: raw['line'] } : {},
            ...typeof raw['resolved'] === 'boolean' ? { resolved: raw['resolved'] } : {},
            ...typeof raw['actionable'] === 'boolean' ? { actionable: raw['actionable'] } : {},
        };
    });
}
export function parseAcceptanceResults(value) {
    if (value === undefined)
        return undefined;
    if (!Array.isArray(value))
        throw new Error('acceptanceResults must be an array');
    return value.map((item, index) => {
        if (typeof item !== 'object' || item === null || Array.isArray(item)) {
            throw new Error(`acceptanceResults[${index}] must be an object`);
        }
        const raw = item;
        if (typeof raw['criterion'] !== 'string' || raw['criterion'].trim() === '') {
            throw new Error(`acceptanceResults[${index}].criterion is required`);
        }
        if (raw['status'] !== 'passed' && raw['status'] !== 'failed') {
            throw new Error(`acceptanceResults[${index}].status must be "passed" or "failed"`);
        }
        return {
            criterion: raw['criterion'],
            status: raw['status'],
            ...typeof raw['evidence'] === 'string' && raw['evidence'].trim() !== '' ? { evidence: raw['evidence'] } : {},
        };
    });
}
export function parseCommandResults(value) {
    if (value === undefined)
        return undefined;
    if (!Array.isArray(value))
        throw new Error('commandsRun must be an array');
    return value.map((item, index) => {
        if (typeof item !== 'object' || item === null || Array.isArray(item)) {
            throw new Error(`commandsRun[${index}] must be an object`);
        }
        const raw = item;
        if (typeof raw['command'] !== 'string' || raw['command'].trim() === '') {
            throw new Error(`commandsRun[${index}].command is required`);
        }
        if (raw['status'] !== 'passed' && raw['status'] !== 'failed') {
            throw new Error(`commandsRun[${index}].status must be "passed" or "failed"`);
        }
        return {
            command: raw['command'],
            status: raw['status'],
            ...typeof raw['exitCode'] === 'number' ? { exitCode: raw['exitCode'] } : {},
            ...typeof raw['evidence'] === 'string' && raw['evidence'].trim() !== '' ? { evidence: raw['evidence'] } : {},
        };
    });
}
