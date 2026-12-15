/**
 * Converged `teamsx_task` tool (shared task execution & captain reassignment):
 * `claim` | `progress` | `update` | `reassign`.
 * @module dsh-teams-x/tools/task-tool
 */
import { defineTool } from '@deepseek-ai/dsh-tools';
import { requireCaptain } from "./runtime.js";
export function registerTaskTool(ops) {
    ops.ctx.tools.register(defineTool({
        name: 'teamsx_task',
        description: 'Operate on a team task: claim (returns attempt_id), progress (append progress note without changing status), update (transition status, submit output/quality evidence, or captain contract revision), or reassign (captain-only handoff/retry/shadow takeover with assignee="captain").',
        parameters: {
            action: {
                type: 'string',
                required: true,
                enum: ['claim', 'progress', 'update', 'reassign'],
                description: 'Task operation to execute.',
            },
            task_id: { type: 'string', required: true, description: 'Target task id.' },
            attempt_id: { type: 'string', description: 'Execution capability from claim (required for members on progress/update).' },
            progress: { type: 'string', description: 'Progress note (required for action="progress"; optional alongside status in action="update").' },
            status: {
                type: 'string',
                enum: ['in_progress', 'completed', 'failed', 'cancelled'],
                description: 'Target status for action="update".',
            },
            output: { type: 'string', description: 'Result summary for action="update" (>8000 chars spill to artifacts/).' },
            assignee: { type: 'string', description: 'Member name (or "captain" for shadow takeover) in reassign; optional member for captain claim.' },
            reason: { type: 'string', description: 'Optional reason for action="reassign".' },
            objective: { type: 'string', description: 'Captain re-contract objective.' },
            inScope: { type: 'array', items: { type: 'string' }, description: 'Captain re-contract inScope paths.' },
            outOfScope: { type: 'array', items: { type: 'string' }, description: 'Captain re-contract outOfScope paths.' },
            acceptance: { type: 'array', items: { type: 'string' }, description: 'Captain re-contract acceptance criteria.' },
            verify: { type: 'array', items: { type: 'string' }, description: 'Captain re-contract verify commands.' },
            contractNote: { type: 'string', description: 'Captain re-contract note.' },
            verdict: {
                type: 'string',
                enum: ['pass', 'needs_revision', 'reject'],
                description: 'Review/requirements verdict.',
            },
            findings: {
                type: 'array',
                items: {
                    type: 'object',
                    additionalProperties: false,
                    properties: {
                        id: { type: 'string', required: true },
                        severity: { type: 'string', enum: ['low', 'medium', 'high', 'blocker'], required: true },
                        problem: { type: 'string', required: true },
                        requiredFix: { type: 'string', required: true },
                        file: { type: 'string' },
                        line: { type: 'number' },
                        resolved: { type: 'boolean' },
                        actionable: { type: 'boolean', description: 'Set false for observational-only findings that must not enter repair inScope.' },
                    },
                },
                description: 'Structured review findings.',
            },
            changedPaths: { type: 'array', items: { type: 'string' }, description: 'Changed workspace-relative paths.' },
            acceptanceResults: {
                type: 'array',
                items: {
                    type: 'object',
                    additionalProperties: false,
                    properties: {
                        criterion: { type: 'string', required: true },
                        status: { type: 'string', enum: ['passed', 'failed'], required: true },
                        evidence: { type: 'string' },
                    },
                },
            },
            commandsRun: {
                type: 'array',
                items: {
                    type: 'object',
                    additionalProperties: false,
                    properties: {
                        command: { type: 'string', required: true },
                        status: { type: 'string', enum: ['passed', 'failed'], required: true },
                        exitCode: { type: 'number' },
                        evidence: { type: 'string' },
                    },
                },
            },
        },
        output: {
            schema: { type: 'object', additionalProperties: true, properties: {} },
            render: (args, value) => {
                switch (args.action) {
                    case 'claim':
                        return [{
                                type: 'text',
                                text: `Task ${String(value['task_id'])} claimed by ${String(value['assignee'])} (attempt ${String(value['attempt'])}${value['attempt_id'] ? `, attempt_id ${String(value['attempt_id'])}` : ''}, status ${String(value['status'])}).`,
                            }];
                    case 'reassign':
                        return [{
                                type: 'text',
                                text: `Task ${String(value['task_id'])} reassigned ${String(value['previous_assignee'] || 'unassigned')} → ${String(value['assignee'])} (attempt ${String(value['attempt'])}, status ${String(value['status'])}).`,
                            }];
                    case 'progress':
                    case 'update':
                        return [{
                                type: 'text',
                                text: `Task ${String(value['task_id'])} attempt ${String(value['attempt'])} → ${String(value['status'])}${value['output'] !== undefined ? `\nOutput: ${String(value['output'])}` : ''}`,
                            }];
                }
            },
        },
        async execute(args, exec) {
            const caller = requireCaptain(exec);
            switch (args.action) {
                case 'claim':
                    return ops.claimTask(caller, { task_id: args.task_id, assignee: args.assignee });
                case 'progress': {
                    const note = args.progress?.trim() ?? '';
                    if (note === '')
                        throw new Error('progress must be a non-empty string for action="progress"');
                    return ops.updateTask(caller, {
                        task_id: args.task_id,
                        attempt_id: args.attempt_id,
                        progress: args.progress,
                    });
                }
                case 'update':
                    return ops.updateTask(caller, {
                        task_id: args.task_id,
                        status: args.status,
                        output: args.output,
                        progress: args.progress,
                        objective: args.objective,
                        inScope: args.inScope,
                        outOfScope: args.outOfScope,
                        acceptance: args.acceptance,
                        verify: args.verify,
                        contractNote: args.contractNote,
                        attempt_id: args.attempt_id,
                        verdict: args.verdict,
                        findings: args.findings,
                        changedPaths: args.changedPaths,
                        acceptanceResults: args.acceptanceResults,
                        commandsRun: args.commandsRun,
                    });
                case 'reassign':
                    return ops.reassignTask(caller, {
                        task_id: args.task_id,
                        assignee: args.assignee ?? '',
                        reason: args.reason,
                    }, exec.signal);
            }
        },
    }));
}
