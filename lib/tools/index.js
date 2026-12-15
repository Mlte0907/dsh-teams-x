/**
 * TeamsX v2 converged tool registry (6 tools total):
 * `teamsx_team`, `teamsx_plan`, `teamsx_task`, `teamsx_message`, `teamsx_status`, `teamsx_artifact`.
 * @module dsh-teams-x/tools
 */
import { createTeamsXOperations } from "./runtime.js";
import { registerTeamTool } from "./team-tool.js";
import { registerPlanTool } from "./plan-tool.js";
import { registerTaskTool } from "./task-tool.js";
import { registerCommTools } from "./comm-tool.js";
export { haltTeamWork, MAX_STAGED_PLAN_MUTATIONS, parseStagedPlanMutations, } from "./runtime.js";
/**
 * Register the 6 converged `teamsx_*` tools and return the Web runtime bridge.
 */
export function registerTeamsXTools(ctx, config) {
    const ops = createTeamsXOperations(ctx, config);
    registerTeamTool(ops);
    registerPlanTool(ops);
    registerTaskTool(ops);
    registerCommTools(ops);
    return ops.runtime;
}
