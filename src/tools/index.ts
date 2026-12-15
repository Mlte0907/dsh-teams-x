/**
 * TeamsX v2 converged tool registry (6 tools total):
 * `teamsx_team`, `teamsx_plan`, `teamsx_task`, `teamsx_message`, `teamsx_status`, `teamsx_artifact`.
 * @module dsh-teams-x/tools
 */

import type { Context } from '@deepseek-ai/cordis'
import { createTeamsXOperations, type TeamsXRuntime, type ToolsConfig } from './runtime.ts'
import { registerTeamTool } from './team-tool.ts'
import { registerPlanTool } from './plan-tool.ts'
import { registerTaskTool } from './task-tool.ts'
import { registerCommTools } from './comm-tool.ts'

export {
  haltTeamWork,
  MAX_STAGED_PLAN_MUTATIONS,
  parseStagedPlanMutations,
  type StagedPlanMutation,
  type TeamsXRuntime,
  type ToolsConfig,
} from './runtime.ts'

/**
 * Register the 6 converged `teamsx_*` tools and return the Web runtime bridge.
 */
export function registerTeamsXTools(ctx: Context, config: ToolsConfig): TeamsXRuntime {
  const ops = createTeamsXOperations(ctx, config)
  registerTeamTool(ops)
  registerPlanTool(ops)
  registerTaskTool(ops)
  registerCommTools(ops)
  return ops.runtime
}
