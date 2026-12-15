/**
 * Converged `teamsx_team` tool (captain-only team lifecycle):
 * `create` | `approve` | `halt` | `resume` | `delete`.
 * @module dsh-teams-x/tools/team-tool
 */
import { type TeamsXOperations } from './runtime.ts';
export declare function registerTeamTool(ops: TeamsXOperations): void;
