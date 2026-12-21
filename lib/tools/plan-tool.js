/**
 * Converged `teamsx_plan` tool (captain-only roster, DAG & staged edits):
 * `add_member` | `remove_member` | `create_task` | `edit_batch`.
 * @module dsh-teams-x/tools/plan-tool
 */
import { defineTool } from '@deepseek-ai/dsh-tools';
import { requireCaptain } from "./runtime.js";
export function registerPlanTool(ops) {
    ops.ctx.tools.register(defineTool({
        name: 'teamsx_plan',
        description: 'Build or edit the team roster and task DAG (captain only): add_member (supports context="fresh" or "fork"), remove_member, and create_task (supports quality contracts) work in both staged and running phases; only edit_batch is restricted to a staged plan.',
        parameters: {
            action: {
                type: 'string',
                required: true,
                enum: ['add_member', 'remove_member', 'create_task', 'edit_batch'],
                description: 'Planning action to perform.',
            },
            name: { type: 'string', description: 'Member name (required for add_member / remove_member).' },
            role: { type: 'string', description: 'Member role for add_member (e.g. researcher, engineer, reviewer).' },
            context: {
                type: 'string',
                enum: ['fresh', 'fork'],
                description: 'Member context mode for add_member: "fresh" (default clean session) or "fork" (inherits captain context).',
            },
            preset: {
                type: 'string',
                description: 'Optional DSH Agent Preset id for add_member (e.g. "agentx-worker", "agentx-research"). Only valid when context is "fresh" (cannot combine with context="fork").',
            },
            provider: { type: 'string', description: 'Optional LLM provider route for add_member (requires model).' },
            model: { type: 'string', description: 'Optional model override for add_member.' },
            reasoning_effort: { type: 'string', description: 'Optional reasoning effort override for add_member, or "default".' },
            executionPrompt: { type: 'string', description: 'Optional member-specific execution guidance for add_member.' },
            subject: { type: 'string', description: 'Required non-empty title for create_task.' },
            description: { type: 'string', description: 'Detailed task description for create_task.' },
            dependencies: { type: 'array', items: { type: 'string' }, description: 'Upstream task ids for create_task.' },
            assignee: { type: 'string', description: 'Optional member assignee for create_task.' },
            kind: {
                type: 'string',
                enum: ['work', 'requirements', 'implementation', 'verification', 'review', 'repair', 'integration'],
                description: 'Task kind for create_task (defaults to work). Quality kinds require objective & acceptance (plus inScope & verify for implementation/repair).',
            },
            round: { type: 'number', description: '1-based review/repair round for create_task.' },
            objective: { type: 'string', description: 'Required non-empty objective for quality kinds.' },
            inScope: { type: 'array', items: { type: 'string' }, description: 'Workspace-relative POSIX paths allowed to change.' },
            outOfScope: { type: 'array', items: { type: 'string' }, description: 'Workspace-relative POSIX paths forbidden to change.' },
            acceptance: { type: 'array', items: { type: 'string' }, description: 'Acceptance criteria (required for quality kinds).' },
            verify: { type: 'array', items: { type: 'string' }, description: 'Verification commands (required for implementation/repair).' },
            operations: {
                type: 'array',
                description: 'Required for edit_batch: atomic, ordered batch of staged-plan mutations.',
                items: {
                    type: 'object',
                    additionalProperties: false,
                    properties: {
                        action: {
                            type: 'string',
                            required: true,
                            enum: ['update_member', 'update_task', 'add_task', 'remove_task', 'remove_member'],
                        },
                        member_name: { type: 'string' },
                        task_id: { type: 'string' },
                        subject: { type: 'string' },
                        description: { type: 'string' },
                        assignee: { type: 'string' },
                        dependencies: { type: 'array', items: { type: 'string' } },
                        role: { type: 'string' },
                        provider: { type: 'string' },
                        model: { type: 'string' },
                        reasoning_effort: { type: 'string' },
                        execution_prompt: { type: 'string' },
                    },
                },
            },
        },
        output: {
            schema: { type: 'object', additionalProperties: true, properties: {} },
            render: (args, value) => {
                switch (args.action) {
                    case 'add_member':
                        return [{
                                type: 'text',
                                text: value['phase'] === 'staged'
                                    ? `Member "${String(value['member_name'])}" added to the staged roster (${String(value['provider'])}/${String(value['model'])}); no child was spawned.`
                                    : `Member "${String(value['member_name'])}" added (subagent id ${String(value['member_id'])}, ${String(value['provider'])}/${String(value['model'])}, status ${String(value['status'])}).`,
                            }];
                    case 'remove_member':
                        return [{
                                type: 'text',
                                text: `Member "${String(value['member_name'])}" removed (status ${String(value['status'])}); requeued tasks: ${value['requeued_tasks']?.join(', ') || 'none'}.`,
                            }];
                    case 'create_task':
                        return [{
                                type: 'text',
                                text: `Task "${String(value['subject'])}" created as ${String(value['task_id'])} (status ${String(value['status'])}${value['assignee'] ? `, assigned to ${String(value['assignee'])}` : ''}).`,
                            }];
                    case 'edit_batch':
                        return [{
                                type: 'text',
                                text: `Staged plan updated atomically (${String(value['members'])} members, ${String(value['tasks'])} tasks). No members were spawned and no tasks were scheduled.\n${(value['graph'] ?? []).join('\n')}`,
                            }];
                }
            },
        },
        async execute(args, exec) {
            const captain = requireCaptain(exec);
            switch (args.action) {
                case 'add_member':
                    return ops.addMember(captain, {
                        name: args.name ?? '',
                        role: args.role,
                        context: args.context,
                        preset: args.preset,
                        provider: args.provider,
                        model: args.model,
                        reasoning_effort: args.reasoning_effort,
                        executionPrompt: args.executionPrompt,
                    }, exec.signal);
                case 'remove_member':
                    return ops.removeMember(captain, args.name ?? '', exec.signal);
                case 'create_task':
                    return ops.createTask(captain, {
                        subject: args.subject ?? '',
                        description: args.description,
                        dependencies: args.dependencies,
                        assignee: args.assignee,
                        kind: args.kind,
                        round: args.round,
                        objective: args.objective,
                        inScope: args.inScope,
                        outOfScope: args.outOfScope,
                        acceptance: args.acceptance,
                        verify: args.verify,
                    });
                case 'edit_batch':
                    return ops.editPlanBatch(captain, (args.operations ?? []), exec.signal);
            }
        },
    }));
}
