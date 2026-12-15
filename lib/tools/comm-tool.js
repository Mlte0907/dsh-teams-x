/**
 * Communication, status, and artifact-inspection tools:
 * `teamsx_message`, `teamsx_status`, `teamsx_artifact`.
 * @module dsh-teams-x/tools/comm-tool
 */
import { defineTool } from '@deepseek-ai/dsh-tools';
import { requireCaptain } from "./runtime.js";
function renderStatus(value) {
    const tasks = value['tasks'];
    const members = value['members'];
    const lines = [];
    lines.push(`Team: ${String(value['team_name'])} (phase ${String(value['phase'])}${value['halted'] === true ? ', HALTED' : ''})`);
    for (const member of members ?? []) {
        lines.push(`  member ${member.name} (${member.role || 'member'}): ${member.status}/${member.activity}`);
    }
    for (const task of tasks ?? []) {
        lines.push(`  ${task.id} [${task.status}] ${task.subject} → ${task.assignee || 'shared'}${task.dependencies.length > 0 ? ` (after ${task.dependencies.join(', ')})` : ''}`);
    }
    return lines.join('\n');
}
export function registerCommTools(ops) {
    // ── teamsx_message ──
    ops.ctx.tools.register(defineTool({
        name: 'teamsx_message',
        description: 'Send a message to "captain" or a teammate. Stored durably in the recipient mailbox and delivered live if online.',
        parameters: {
            to: { type: 'string', required: true, description: 'Recipient: "captain" or a member name.' },
            content: { type: 'string', required: true, description: 'Message text.' },
            from: { type: 'string', description: 'Optional sender (defaults to caller; impersonation is rejected).' },
        },
        output: {
            schema: {
                type: 'object',
                additionalProperties: false,
                properties: {
                    message_id: { type: 'string', required: true },
                    from: { type: 'string', required: true },
                    to: { type: 'string', required: true },
                    delivered: { type: 'string', required: true },
                },
            },
            render: (_args, value) => [{
                    type: 'text',
                    text: `Message ${value.message_id} ${value.from} → ${value.to} delivered via ${value.delivered}.`,
                }],
        },
        async execute(args, exec) {
            const caller = requireCaptain(exec);
            return ops.sendMessage(caller, { to: args.to, content: args.content, from: args.from }, exec.signal);
        },
    }));
    // ── teamsx_status ──
    ops.ctx.tools.register(defineTool({
        name: 'teamsx_status',
        description: 'Read team snapshot: members with live activity, tasks with status/dependencies/artifacts, and unread mailboxes.',
        parameters: {},
        output: {
            schema: { type: 'object', additionalProperties: true, properties: {} },
            render: (_args, value) => [{ type: 'text', text: renderStatus(value) }],
        },
        isConcurrencySafe: () => true,
        async execute(_args, exec) {
            const caller = requireCaptain(exec);
            return ops.getStatus(caller);
        },
    }));
    // ── teamsx_artifact ──
    ops.ctx.tools.register(defineTool({
        name: 'teamsx_artifact',
        description: 'Read the full text of a task output that spilled to `<teamDir>/artifacts/` (supply either `task_id` or `file`).',
        parameters: {
            task_id: { type: 'string', description: 'Task id whose spilled artifact to read.' },
            file: { type: 'string', description: 'Artifact filename (e.g. "t1-a1.txt" or "artifacts/t1-a1.txt").' },
            max_chars: { type: 'number', description: 'Maximum characters to return (default 32000).' },
        },
        output: {
            schema: {
                type: 'object',
                additionalProperties: false,
                properties: {
                    team_id: { type: 'string', required: true },
                    file: { type: 'string', required: true },
                    bytes: { type: 'number', required: true },
                    truncated: { type: 'boolean', required: true },
                    content: { type: 'string', required: true },
                },
            },
            render: (_args, value) => [{
                    type: 'text',
                    text: `[${value.team_id}/${value.file}, ${value.bytes} bytes${value.truncated ? ', truncated' : ''}]\n${value.content}`,
                }],
        },
        isConcurrencySafe: () => true,
        async execute(args, exec) {
            const caller = requireCaptain(exec);
            return ops.readArtifact(caller, {
                file: args.file,
                task_id: args.task_id,
                max_chars: args.max_chars,
            });
        },
    }));
}
