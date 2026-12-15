/**
 * Converged `teamsx_plan` tool (captain-only roster, DAG & staged edits):
 * `add_member` | `remove_member` | `create_task` | `edit_batch`.
 * @module dsh-teams-x/tools/plan-tool
 */
import { type TeamsXOperations } from './runtime.ts';
export declare function registerPlanTool(ops: TeamsXOperations): void;
