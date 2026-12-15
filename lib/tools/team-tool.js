/**
 * Converged `teamsx_team` tool (captain-only team lifecycle):
 * `create` | `approve` | `halt` | `resume` | `delete`.
 * @module dsh-teams-x/tools/team-tool
 */
import { defineTool } from '@deepseek-ai/dsh-tools';
import { requireCaptain } from "./runtime.js";
export function registerTeamTool(ops) {
    ops.ctx.tools.register(defineTool({
        name: 'teamsx_team',
        description: 'Manage a TeamsX team lifecycle (captain only): create (staged with approval="required" or immediate with "automatic"), approve a staged plan, halt all running work, resume a halted team, or archive/delete the team.',
        parameters: {
            action: {
                type: 'string',
                required: true,
                enum: ['create', 'approve', 'halt', 'resume', 'delete'],
                description: 'Lifecycle action to perform.',
            },
            name: { type: 'string', description: 'Required for action="create": team name (also its stable id).' },
            description: { type: 'string', description: 'Goal/purpose for action="create". May start with profile=<name>.' },
            approval: {
                type: 'string',
                enum: ['required', 'automatic'],
                description: 'For action="create": "required" stages for user review; "automatic" starts immediately.',
            },
            profile: { type: 'string', description: 'Optional template profile name for action="create".' },
            confirmation: { type: 'string', description: 'Required for action="approve": explicit user approval statement from a new turn.' },
            reason: { type: 'string', description: 'Required for action="resume": why the halted team is resuming.' },
        },
        output: {
            schema: { type: 'object', additionalProperties: true, properties: {} },
            render: (args, value) => {
                switch (args.action) {
                    case 'create':
                        return [{
                                type: 'text',
                                text: value['phase'] === 'staged'
                                    ? `Team "${String(value['team_name'])}" plan created under ${String(value['state_dir'])}. It is staged: finish the roster and DAG, then wait for the user to approve it. Do not start or approve it yourself.`
                                    : `Team "${String(value['team_name'])}" created (id ${String(value['team_id'])}) under ${String(value['state_dir'])}. You are the captain.`,
                            }];
                    case 'approve':
                        return [{
                                type: 'text',
                                text: `Team ${String(value['team_id'])} approved and running (${String(value['members'])} members, ${String(value['tasks'])} tasks).`,
                            }];
                    case 'halt':
                        return [{
                                type: 'text',
                                text: value['already_halted'] === true
                                    ? `Team ${String(value['team_id'])} is already halted.`
                                    : `Team ${String(value['team_id'])} halted (${String(value['cancelled_tasks'])} task(s) cancelled).`,
                            }];
                    case 'resume':
                        return [{
                                type: 'text',
                                text: value['status'] === 'already_running'
                                    ? `Team ${String(value['team_id'])} is already running.`
                                    : `Team ${String(value['team_id'])} resumed (${String(value['reason'])}).`,
                            }];
                    case 'delete':
                        return [{
                                type: 'text',
                                text: `Team "${String(value['team_name'])}" deleted.`,
                            }];
                }
            },
        },
        async execute(args, exec) {
            const captain = requireCaptain(exec);
            switch (args.action) {
                case 'create':
                    return ops.createTeam(captain, {
                        name: args.name ?? '',
                        description: args.description,
                        approval: args.approval,
                        profile: args.profile,
                    });
                case 'approve':
                    return ops.approveTeam(captain, args.confirmation ?? '', exec.signal);
                case 'halt':
                    return ops.haltTeam(captain, exec.signal);
                case 'resume':
                    return ops.resumeTeam(captain, args.reason ?? '');
                case 'delete':
                    return ops.deleteTeam(captain, exec.signal);
            }
        },
    }));
}
