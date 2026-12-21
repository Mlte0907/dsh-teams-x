# Changelog

## 2.0.0-alpha.4 (2026-12-21)

- 重构：跨进程文件锁与进程内串行队列抽离为独立模块 `src/lock.ts`，新增 `DSH_TEAMSX_LOCK_DIR` 动态目录覆写以隔离锁测试
- 重构：从 `src/scheduler.ts` 抽离修复回路 `src/repair.ts` 与停滞检测 `src/stall.ts`；从 `src/tools/runtime.ts` 抽离纯校验与解析 `src/tools/validation.ts`（原文件保留 re-export 兼容）
- 新增：成员与模板原生支持 `preset`（透传至 DSH `startActivation({ agentPreset })`），可按角色绑定 `agentx-worker` / `agentx-research` 等预设；禁止与 `context="fork"` 混用
- 修复：跨进程锁获取失败后同团队锁永久挂起（lock.ts withTeamLock）
- 修复：agent/created 监听器遇损坏 team.json 或成员组合/模型选择安装异常时不再向宿主事件链抛错
- 修复：delete/removeMember/approve/addMember 失败回滚路径释放子代理 activation；compat.releaseActivations 单句柄 dispose 抛错不再泄漏其余句柄；whenIdle 增加 10s 超时
- 修复：automatic 模板含依赖环/无效 assignee 不再被接受
- 修复：halt/member-pause/plan 路由请求体 1MB 上限（413 + pause + connection: close，避免 TCP RST）；state 路由异常返回 500
- 修复：计划审批栏仅 continue 后复位 busy（避免 approve/discard 双击触发 409）；计划编辑器新增行勾选移除不再提交 add_task
- 测试：M3-1 注入超时消除偶发失败；R7–R9 与 W1–W2 使用隔离锁目录（不再触碰宿主共享锁目录）；新增 releaseActivations 容错（G21）、锁恢复、模板环与路由 413/500 用例
- 流程：verify 链加入 smoke:client；CI 改用 scripts/build.mjs、pnpm test:functional 并运行 test:v2

## 0.11.6 (2026-12-15)

- **对齐 DeepSeek Harness 0.3.0-rc.2（运行中的宿主：`@deepseek-ai/dsh-desktop-runtime` 0.3.0-rc.2，app.asar build `841f76d3c51966375ebed9b25512ebce4ac02079`）。** 上一版面向 0.2.1-alpha.2；0.3.0 系列重做了子代理激活契约与客户端信任门。差异逐条对照 npm 上 0.2.1-alpha.2 与 0.3.0-rc.2 的包源码/类型得到，未依赖推测。

  **A. 安装与元数据（此前是硬阻断）**
  1. `engines.dsh` 原为 `>=0.2.1-rc.1 <0.3.0-0`，在 `semver.satisfies(..., {includePrerelease:true})` 下**不接受 0.3.0-rc.2**（`rc.2` > `0-`），而 host 的 `plugin-compatibility` 规定「存在 `engines.dsh` 时它单独决定，peer 全被忽略」→ 插件在 0.3.0-rc.2 上**不会激活**（profile 里 0.11.5 的安装即为此状态：`teamsx_*` 工具全不出现）。改为 `>=0.3.0-rc.2 <0.4.0-0`。
  2. `peerDependencies` 的 14 个 `@deepseek-ai/dsh-*` 统一 `>=0.3.0-rc.2`；`cordis` `>=4.2.0`、`schemastery` `>=3.20.0`（与 0.3.0-rc.2 运行时实际携带的版本一致）。

  **B. 成员派生（`src/members.ts`）—— 主链路**
  3. `SubagentActivationSpec` 扁平化：0.2.x 的 `request: { prompt, parent, persona, toolFilter, agentOptions, maxDepth }` 外壳被删除，任务字段直接内联。`spawnMember` 改为扁平 spec，并补上两版都要求、旧代码一直没写的 `delivery: 'parent'`（0.3.0-rc.2 的 manager 会读它决定结算通知）。
  4. `SubagentProvider.prepareContinuable`（方法即能力）被删除，改为 `continuable: true` 标记位；`spawnMember` 的能力判定随之改为该标记位。
  5. **`persona` / `toolFilter` 从启动参数里移除**（`SubagentStartRequest` 与 `SubagentCapabilities` 都不再有这两个字段；宿主自己的 `tool-subagent` 现在对这两个配置直接抛错，指引改用 Agent Preset）。TeamsX 不能为每个成员生成 Preset（Preset 是部署 YAML），因此把这两项搬到**子 Agent 自己的创建窗口**：`agent/created` 监听器里用 `child.ctx` 注册 `deployment:persona-prefix` 段落（与宿主退役选项同名同 order，仍然遮蔽部署人设）+ `child.ctx.get('tools').restrict({ deny: 队长专属工具 })`。`agent/created` 的契约就是「创建完成前被 await，AgentLoop 在此前不取用输入」，所以落点与旧启动参数等价。
  6. `installModelSelection(agentCtx, selectionRef)` 降为单参 `installModelSelection(agentCtx)`：路由不再是可变 ref，而是 Session 上的 `model/selection` 投影 + `agent.model.select()`。成员路由改为创建窗口内 `child.model.select(...)` 记录（含 reasoningEffort），fallback 切换改为 `child.model.select(fallbackRoute)`。

  **C. 回收与停止（`src/compat.ts` / `src/tools.ts`）**
  7. `ctx.subagents.drainChildren(parent, childIds)` 与更早的 `drainContinuableChildren`**都被删除**，官方指引称没有「按 id 释放单个常驻子代理」的替代、只有整树 `drainDescendants([root])`。TeamsX 改为**持有** `startActivation` 返回的 `SubagentActivation.dispose()` 句柄（`compat.trackActivation` / `releaseActivations`），halt 时逐个 dispose；对热重载前启动、本进程没有句柄的成员，仍回退到旧的两级 drain 方法探测。
  8. `ctx.subagents.list()` 被删除（只在 provider 缺失的报错文案里用到），改为不列清单的明确报错；provider 发现仍走 `getProvider`。

  **D. 客户端信任门（`src/web-routes.ts`）**
  9. Connection 的 `requestRejection(request)` 被 `admit(request)` 取代，后者返回 `{ peer }` 或 `{ rejection: 401|403|503 }`。活动面板两条裸 Web 路由的认证包装改为 `admit`，缺 Connection 仍按 503 处理。

  **E. 需要知道的行为差异（未自行取舍，如实列出）**
  - **成员人设的落地位置变了**：从「子 Agent 作用域的系统提示段落（由宿主启动参数安装）」变为「同一段落，但由 TeamsX 在 `agent/created` 里安装」。文本与 order 不变，安装者变了。
  - **fallback 重试不再换路由**：0.3.0-rc.2 的步骤在准备时捕获模型选择，`agent/request-error` 返回 `retry` 会复用该选择，因此「切到备用模型并立即重试同一步」不会用上备用路由（重试仍是原模型）。现在 `child.model.select()` 记录的新路由从**下一个步/下一轮**生效；重试仍保留一次（对瞬时错误仍有效），失败后按原路径记失败并在后续轮次使用备用路由。若要求「同一轮内换路由续跑」，需要宿主提供步骤级重选能力，属宿主侧缺口。
  - **成员可见工具由 TeamsX 自己收窄**（见 B5），而非宿主启动期裁剪；若未来宿主 Preset 成为唯一组合入口，这段可迁到 Preset。
  - `Session.ownEvents()` 在 0.3.0-rc.2 仍在但已 `@deprecated`（推荐 `readEvents` / `sessionQuery`）；TeamsX 继续用它读子代理描述符，未迁移，属既有技术债而非本版新破坏。

- **验证（本机实跑，宿主类型取 npm 发布的 0.3.0-rc.2）**：`devDependencies` 原本全部 `link:./deepseek-harness/...`（该检出在本机不存在，故 `pnpm verify` 历史上从没跑过），本次在 `/tmp/teamsx-verify` 副本里把它们替换成 `0.3.0-rc.2` 的发布包后：`tsc -p tsconfig.json`、`tsc -p tsconfig.client.json` **双双零错**；`tsdown` 打包通过（`lib/client.js` 195.54 kB）；`verify:version`、`smoke:client`、`verify:flow` 全绿；`scripts/full-functional-test.mjs` **248/248 PASS**。为此同步改了测试里的宿主替身：mock provider 改 `continuable: true` + `startActivation` 返回带 `dispose()` 的激活，drain 用例改测句柄释放与旧方法回退（G18–G20），认证门用例改测 `admit`（I11–I13）。`verify:icons` 未跑通：本机 Node 24.19 的 `process.features.typescript === false`（编译时未带 TS 支持），脚本无法加载 `src/client/icon-data.ts`，与本次改动无关。

## 0.11.5 (2026-10-11)

- **版本号改成「只在 `package.json` 里写一次」**：`src/client/version.ts` 不再携带任何版本字面量——构建期由 tsdown `define` 注入；注入不到（裸 `tsc`、烟测直接 import 模块文件）就渲染**不带版本号**的标题（`tab.plain` / `panel.title.plain`），而不是渲染一个可能过期、还得靠人记得同步的数字。新增 `scripts/verify-version.mjs`（`pnpm verify:version`，也接进 CI 的同一道门）：校验已入库的 `lib/client.js` 的注入值等于 `package.json`、且 `lib/client/version.js` 与源码里**不含**任何版本字面量——"改了版本号却忘了重建 `lib/`"从此是**失败**，不是静默发出一个错版本。

  0.11.4 那版虽然也走构建期注入，但源码里留了一份兜底字面量，bump 时得手改三处（源 / tsc 产物 / bundle）——那正是这次要消灭的漂移点。

## 0.11.4 (2026-10-11)

- **Fix: 团队一启动，右栏被 dsh-better-sidebar 的「任务管理」页抢走。** TeamsX 启动团队必然派生成员，而成员就是当前会话的直接子代理——`dsh-better-sidebar` 的 `use-host-feeds.ts`（`activateTasksPage`）正是监听「当前会话首次出现直接子代理（0→N，500ms 防抖）」，宽屏下直接把右栏展开到它的 `subagent` 页（页名即「任务管理」）。用户看到的现象是：用 TeamsX 组队，右栏弹出来的是别人家的任务页。

  修法**不碰第三方插件**，而是抢在它前面把栏占住——它自己的门禁写着「右栏已展开且当前页不是它的页时，只建页 + 打未读红点，不抢栏」。于是 `ActivityPanel` 在本会话团队**出现那一刻**（staging，早于成员 spawn）就 `ctx.sidebarRight.openTab('teams-x')`：

  - 触发点是 0→N，且基线由**第一次成功读取**武装（`useTeamData` 为此新增 `read` 字段）——刷新页面、切会话、本来就有团队的会话都不会抢布局，只有"团队真的刚出现"才弹。
  - 触发时刻选在团队出现而不是成员 spawn：中间隔着人工审批，正常情况下稳赢；即便极端情况被它先得手，随后的 `openTab` 也会把栏抢回来。
  - 窄屏（<768px，宿主把右栏画成全屏抽屉）只放 tab 不展开：原本收起的栏会被复位，手机不会被盖住。
  - 宿主没有右栏时静默 no-op；`openTab` 抛错被吞并记一条 warn。
  - 打开**不以本实例注册成功为前置**：热替换后 tab 类型可能仍挂在上一个化身名下（注册表对同 id 二次注册直接 throw），只要 kind 存在就应当能打开。

- **标题带版本号**：右栏 tab chip、引导页条目与面板标题现在读作 `TeamsX v{version}` / `TeamsX 团队活动 v{version}`（徽标 tooltip 同）。版本由 `package.json` 在**构建期**经 tsdown `define` 注入 `src/client/version.ts`（裸 tsc 走字面量兜底）——因为 tab chip 的标题在 tab **铸造那一刻**就固定，早于任何状态请求，取不到宿主版本；三处渲染统一走 `makeT`，宿主 locale 不插值时插件自己插。

  验证：改动过的产物逐个过 `node --check`；用孪生 React 加载**真实** `lib/client.js` 驱动 0→N 端到端，**18 项断言全过**（有/无宿主插值下的三处标题、无团队不弹、0→N 弹 `teams-x`、团队存续期间不重复弹、已有团队重载不弹、窄屏 park、无右栏 no-op、`openTab` 抛错不外泄、热替换注册被拒仍能弹）。

  未在真实窗口目视：测试期间应用窗口停在别的会话，本会话 badge 未挂载、触发条件不成立；页面已按 client-hmr 热重载本改动（Chromium Code Cache 里 8 条不同 rev 的 `…/plugins/??dsh-teams-x/client.js&rev=…`，最后一条在最后一次写盘后 2 秒），**刷新窗口（Ctrl+R）即可生效，无需重启宿主**。`lib/client.js.map` 相对手改后的 bundle 已过期（仅影响 devtools 行号）。本机没有 `link:./deepseek-harness` 开发检出，`pnpm verify` 未跑；CI 的 Runtime verification 一步在上一提交（6da3247）就已红、同一步同样 1 秒暴毙，与本改动无关。

## 0.11.3 (2026-10-11)

- **Fix: 对齐 dsh 0.2.1-alpha.2 —— 成员派生路径在 0.2.0 之后已被宿主改名，TeamsX 表面可用、实际完全起不来。** 本版把插件从「面向 0.2.0-rc.1」推进到「面向 0.2.1-alpha.2」，共两处硬断点，都在派生/回收成员这条主链路上：

  1. **`src/members.ts` 调用了宿主已删除的 `subagents.startContinuable()`。** 0.2.1-alpha.2 的 `subagents` 服务上**不再有** `startContinuable`，取而代之的是 `startActivation(spec)`；两者 spec 形状一致（`provider` / `label` / `request.{prompt,parent,persona,toolFilter,agentOptions,maxDepth}` / `signal`），返回值同样含 `childId`，所以是一处纯改名。后果是**任何 approve 之后的成员派生都会直接抛 `TypeError: ctx.subagents.startContinuable is not a function`**——插件能挂载、13 个 `teamsx_*` 工具都能注册，但一旦真要组队就全盘失败，属于最难自查的那种坏法。已改为 `startActivation`。
  2. **`src/compat.ts` 的 `drainChildren()` 只探测已删除的 `drainContinuableChildren`。** 0.2.1-alpha.2 把它换成了 `drainChildren(parent, childIds)`（参数列表完全一致，只换了名字）。原实现的 `typeof` 守卫恒不成立，于是 delete / halt 路径永远返回 `'unavailable'`：中断信号发得出去，但激活句柄**不会被真正释放**。现按 compat 层「优先新面、再优雅降级」的既定策略，先探测 `drainChildren`，再退回 `drainContinuableChildren`，最后才返回 `'unavailable'`。

- **元数据对齐：`peerDependencies` 的 `>=0.2.0-rc.1` 在 semver 下根本不接受 0.2.1-alpha.2。** 按 semver §11.3，预发布版本只有在比较子共享同一 `[major,minor,patch]` 元组时才会被范围接纳，而 `>=0.2.0-rc.1` 的元组是 `0.2.0`、宿主是 `0.2.1`。用本机 DSH 自带的那份 semver 实测：

  ```
  semver.satisfies('0.2.1-alpha.2', '>=0.2.0-rc.1')    === false
  semver.satisfies('0.2.1-alpha.2', '>=0.2.1-alpha.2') === true
  ```

  即插件声明的兼容区间一直把自己正在运行的宿主排除在外。因为这些 peer 全在 `peerDependenciesMeta` 里标了 `optional`，安装不会被挡住，所以这个错误此前一直静默。14 个 `@deepseek-ai/dsh-*` peer 统一改为 `>=0.2.1-alpha.2`；由于 `startActivation` 在 0.2.0 上并不存在，收紧这个下限也是**如实**反映代码现状，不是额外收紧。`description` 里的「Native to dsh 0.2.0-rc.1」同步更正。

- **`compat.ts` 头部注释整段重写。** 原文声称插件「natively targets 0.1.3-alpha.1 source checkout」，并把若干漂移点写成 `alpha.2`/`alpha.3`——而 DSH 的版本序列里根本没有 0.1.3-alpha.1 这种写法，且 `drainContinuableChildren` 被写成「老宿主上可选」，与事实相反（它在 0.2.0 存在、在 0.2.1 才消失）。现在逐条写成 0.2.1-alpha.2 的真实状态，并显式记录一条设计约定：**成员派生不放进 compat 层**——它没有可降级的第二条路径，必须靠版本对齐而不是能力探测，所以留在 `members.ts` 里直接调用。

- **本版的核对方式，以及它的边界。** 把插件 `lib/` 里每一处宿主调用，与从本机 `app.asar`（`@deepseek-ai/dsh-desktop` 0.2.1-alpha.2，build `d7432673`）里取出的真实宿主源码逐条对账：23 个不同的宿主成员、91 处调用点。结论是 **除上述两处外没有其它破坏性漂移**——包括一个此前被怀疑的点：`ctx.subagents.interrupt(id, { kind: 'ancestor', agent })` 的签名、以及 Agent 句柄上的 `followup/steer/inject/cancel/whenIdle`（这些实现在 `dsh-agent-loop` 而非 `dsh-agent`，查错包会误判成「调用了不存在的方法」）。
  **未覆盖**：`pnpm typecheck` / `pnpm build` / `scripts/full-functional-test.mjs` 都没有跑——它们依赖 `devDependencies` 里那批 `link:./deepseek-harness/...` 的宿主源码检出，本机不存在。`lib/` 的改动是照着 `src/` 手工镜像的（改动本身是纯改名 + 分支重排，不涉及编译期行为）。**合并前请在有宿主检出的机器上跑一次 `pnpm verify`。**

## 0.11.2 (2026-09-29)

- **Fix: 全新安装会失败（`postinstall` 找不到它自己）。** `package.json` 的 `postinstall` 指向 `scripts/postinstall-check.mjs`，但 `files` 白名单里没有 `scripts/`，而 pnpm 对 `github:` 依赖同样按 `files` 打包——于是**任何首次安装**都会得到 `Error: Cannot find module .../scripts/postinstall-check.mjs` 并以 `ELIFECYCLE` 中断。已在其它机器（Windows desktop profile）实测复现。
  - 讽刺之处：这个检查脚本自己的注释写的就是「best effort — **never fails the install**」，但它恰恰因为模块根本加载不到而让安装失败。
  - 修法：把 `scripts/postinstall-check.mjs` 单独加入 `files`（只加这一个文件；`prepublishOnly` 用的 `clean-build.mjs` 是发布期在仓库里跑，不需要进包）。
  - 验证：`npm pack` 后从 tarball 干净解包直接跑 postinstall——bundle 齐全时打印 `plugin bundles present` 退出 0；删掉 `lib/` 后打印缺件提示并**仍然退出 0**，兑现它「绝不使安装失败」的承诺。

## 0.11.1 (2026-09-29)

- **Fix: `teamsx_update_task` 同一次调用里传 `status` 和 `progress` 时，`status` 被静默丢弃。** `src/tools.ts` 的 progress 分支在追加完笔记、写下 `team.json` 后**无条件 `return`**，真正的状态迁移（`tools.ts:1776-1780`）只有 `progress === undefined` 时才可达。后果：成员按常规流程「标 in_progress + 写进度」永远不生效；随后想直接跳 completed 又会被 claimed-不能跳的规则拒掉，形成看起来像调度器故障的死锁。更糟的是提前返回分支回显的是**未改变**的 `task.status`，工具不报错、还打印 `attempt N → claimed` 这种成功形态的字样。
  - 修法：progress 分支改为**仅在同调用没有携带 `status` / `output` 时**才早返回（保持纯笔记调用的原行为与时间线不变）；否则落下去走主路径，进度已挂在 task 上，与状态迁移一并持久化。质量门（`evaluateQualityCompletion`）与迁移合法性校验因此仍然生效——已验证该门在 `status === undefined` 时直接放行（`quality.ts:299`、`:306`），纯笔记不会被误拒。
  - `progress` 参数描述同步更正：原文写着 "WITHOUT changing status"，既与新的合并语义不符，也在鼓励一种会静默失败的分两次调用。
  - 回归测试 B8a–B8e 五条：合并调用返回新状态、落盘已迁移、进度确实进 `progressLog`；纯笔记不改状态且不产生多余的 `task-updated` 时间线条目。反向验证：把旧版 `lib/tools.js` 换回去，B8a/B8b 以 `got claimed` 失败、B8c 通过——与实机报告的现象逐字一致。
  - 该缺陷由本仓库的成员子代理在实跑中独立发现并给出 `team.json` 时间戳佐证，不是本次对齐任务的产物。

## 0.11.0 (2026-09-29)

- **Fix: 点击成员名跳转恢复**（v0.10.3 记录的已知问题，本版修复）。两处独立根因，都早于 0.2.0-rc.1：
  1. **导航接口已从 `ISessions` 删除**。`openSubagent` / `refreshSubagents` / `open` 三个方法宿主都已移除——导航归视图属主（`packages/api/session-controller/src/client/contract/sessions.ts:49-51`）。旧守卫恒真，于是走 `sessions.open(...)` 抛 TypeError。现改为注入 `uiWorkspace` 并调 `uiWorkspace.openSession(address)`；`openSession` 入参本就是 `SessionTarget`，按其 JSDoc 即「known Session identity **or durable direct-parent subagent address**」。冷子代理不在普通会话列表里，所以仍传 captain/child 的持久地址而非裸 SessionId。
  2. **打包方式让这段代码根本加载不了**。`src/client/index.tsx` 原本动态 `import('./session-navigation.ts')`，被 `tsdown.config.ts` 编成同步 `require("./session-navigation-2QJqPWyL.cjs")`；宿主只通过 `require.async` 下发 `client.<name>.js` 形态的相对 chunk（`packages/client/modules/src/client/system.ts:335` 的 `CLIENT_CHUNK` 正则），这个名字两关都不过，异常被 `.catch` 吞成一行 warning。现改为静态 import，不再产生 sibling chunk，并删除已入库的 `lib/session-navigation-2QJqPWyL.cjs(.map)` 死文件。
- 客户端 inject 增加 `uiWorkspace`；`ActivityPanel` 的 `sessions` prop 是**从未被读取的死参数**（实际跳转走 `openMember`），一并移除。
- 类型改为直接引用宿主真实类型 `@deepseek-ai/dsh-client-ui-workspace/client` 的 `UiWorkspace` 与 `@deepseek-ai/dsh-subagent/client` 的 `SubagentAddress`，不再自造结构类型——这正是 0.10.3 记的「类型盲区」那类问题的反面：自造类型会让未来的签名漂移静默通过 tsc。对应地在 `devDependencies` 补上 `dsh-client-ui-workspace` 的宿主链接、`peerDependencies` 补 `>=0.2.0-rc.1`。

## 0.10.4 (2026-09-29)

- Fix: 聊天内团队卡的「已暂停」徽标改用宿主真实存在的 `--dsw-alias-state-warn-primary`（`packages/client/ui-theme/src/styles/design-platform.css:257`）。此前 `TeamsXCard.module.css` 用的是 `--dsw-alias-state-warning-primary`，宿主没有这个变量，该徽标一直退到硬编码的浅色琥珀色，在深色主题下偏亮。`ActivityPanel.module.css` 早已用的是正确名字，这次把卡片侧对齐到同一处。

## 0.10.3 (2026-09-29)

- Align to DeepSeek Harness 0.2.0-rc.1:
  - `peerDependencies` for the twelve `@deepseek-ai/dsh-*` peers move from `>=0.1.2-alpha.2` / `>=0.1.5-rc.1` to `>=0.2.0-rc.1`. The old ranges evaluated **false** against `0.2.0-rc.1` under semver's prerelease rule (a prerelease only satisfies a range whose comparator shares its `[major, minor, patch]` tuple), so the manifest misdeclared the host it runs on and blocked installs on profiles using pnpm's default `autoInstallPeers: true`.
  - `package.json` description and both READMEs now state 0.2.0-rc.1 as the targeted host instead of 0.1.3-alpha.1 / 0.1.5-rc.2.
  - Verified against the 0.2.0-rc.1 tree: both compiler faces typecheck clean, 242/242 functional tests pass, `verify:flow` and the client bundle smoke test pass. The host-side surface (`foldSubagentDescriptor`, `SubagentError`, `subagents.sendMessage`, `drainContinuableChildren`) and the client-side surface (`sidebar.footer.action` list slot with `id`, keyed `conversation.chat.node`, `sidebar.right.pane.tab{,.title}`, `commandUi` `popupSelect` contribution) are all still present and unchanged in shape.
  - Known issue, not fixed in this release: clicking a member name (badge, chat card, or right-Sidebar tab) does nothing. Two independent causes, both predating 0.2.0-rc.1: (a) `src/client/index.tsx:57` dynamic-imports `session-navigation.ts`, which the current `tsdown.config.ts` compiles to a synchronous `require("./session-navigation-2QJqPWyL.cjs")` — the host only resolves relative chunks through `require.async` under the name `client.<name>.js` (`packages/client/modules/src/client/system.ts:335`), so the request never resolves and the rejection is swallowed into one `console.warn`; (b) even if the chunk loaded, it calls `sessions.openSubagent` / `sessions.refreshSubagents` / `sessions.open`, all removed from `ISessions` — navigation now belongs to view owners (`packages/api/session-controller/src/client/contract/sessions.ts:49-51`). The fix is to inject `uiWorkspace` and call `uiWorkspace.openSession(subagentAddress)`, plus either adopting the host's `tsdown.client.ts` preset or inlining the 42-line module so no sibling chunk is emitted.
  - Known policy drift, not fixed here: `src/compat.ts` reads a child's descriptor through `Session.ownEvents()`, which the host deprecated in 0.2.0-rc.1 (`.agents/notes/implemented/architecture/2026-09-09-deprecate-synchronous-session-event-reads.md` — "existing logic may remain unmigrated for now, but new calls are prohibited"). It still works, and the descriptor folding itself is delegated to the host's current `foldSubagentDescriptor`. The non-deprecated path is the async `sessionQuery` + `subagentCatalog` projection the host uses in `list-children.ts`; migrating would change member-detection timing, so it is left as a tracked follow-up rather than folded into a metadata alignment pass.

## 0.10.2 (2026-09-24)

- Fix: 适配 DSH 0.1.7 Session V4 的 producer-owned message source——成员汇报和计划评审通知改用 `dsh-teams-x` 来源，移除会被原生 V4 拒绝的通用 `kind: "plugin"` 包装。

## 0.10.1 (2026-09-17)

- Fix: 成员详情浮层被吸附过滤条遮挡——`.memberChipPop` z-index 6→20（与过滤条同处面板滚动容器层叠上下文，须高于其 sticky z-index 10），悬停/聚焦/钉住三通道现可完整盖过「正在发生」条、任务水位行、过滤 chips 与时间流；任务详情浮层（fixed, 70）不受影响。
- Fix: 任务消息不自动换行——`.streamDetail` 去掉单行省略（nowrap）改为自然换行（`overflow-wrap: anywhere`），×N 合并徽标移到详情之前避免歧义；`.tcSubj` 任务主题改两行钳制；`.msgRich` 长 token（URL/路径）可断行，`pre` 代码块横向滚动。

## 0.10.0 (2026-09-17)

- 面板信息架构重设计 v0.10「时间线叙事流」（方向 C 定稿）：依据 teamsx-redesign 交付包（redesign-proposal §10 方向 C + coverage-checklist M1-M27 全覆盖 + handoff-and-integration 落地路径），把「调度台」的四大分块（成员区/任务区/动态区/收件箱）重排为单列统一时间流：
  - **统一时间流（timeline-stream）**：结构化操作与队长来信按 ts 穿插排序（快照 `captainInbox` 补投影 `ts`，窗口 5→10 条），连续同源操作 60s 合并 ×N、飞行态（派发/认领/上报）空心轨点、失败/完成事件色点；任务不再独立成区——每个任务在其**最新事件处**内联一张状态卡（id/R# 轮次/队长接管/耗时/主题/状态/第 N 层/↻ 修复源/N×上报/裁决签/deps/执行人印记点 + 上报次数火花线），流与状态从此同栏互证；跨天自动日分隔，超 10 条折叠"载入更早"；点击状态卡弹任务详情浮层（描述/执行人/依赖/最新进度/耗时，点外/Esc/滚动关闭）
  - **头部仪表重排**：完成度环（32px 环心 done/total + 百分比）、任务总耗时、token 输入/输出双条；运行中团队另配**任务状态分段条**（五态堆叠条 + 计数图例）
  - **「正在发生」钉条**：工作中成员（26px 印记色迷你进度环 + 当前任务 id/主题 + 未读徽标）+ 无人驱动的运行任务；点成员钉条即"只看该成员"（过滤流），点任务即定位
  - **成员印记条**：全员紧凑芯片（徽记 = 详情开关，悬停预览 + 点击钉住 + focus-within 三通道；名字 = 会话跳转；工作中静态点；未读角标），模型/token/任务进度/暂停收进浮层——替代原成员通道条且不占分块
  - **任务水位线**：全任务一行迷你状态块（终态满格、进行/阻塞半格、语义色），点击展开折叠并在流中滚动定位该任务最新事件
  - **过滤 chips**：全部/任务/消息（含未读数）+ 动态"只看 {name}"成员片 + 计数，吸附在滚动口顶部；时间流与过滤共享同一 applyStreamFilter
  - **挂点适配**：徽标下拉窗 420→560px、上限 720px（交接文档 §3 形态适配），≤520px 窄容器时间列自动内联降级；流内执行者可点击直达其会话记录
  - **退役**：member-row / task-row / activity-ticker 三个组件及其样式块（功能全部并入时间线流 + 成员印记条，无一静默丢失）；动效预算重立：徽标呼吸 + 正在发生运行点脉冲共 2 处常驻循环，reduced-motion 全停改常亮
  - **locales**：新增 19 键（正在发生/过滤/水位/浮层等，zh 键集基准 + en 镜像，142/142 对齐）
  - **工程面**：客户端全量测试绿（typecheck/build/smoke/verify:flow/functional/icons，267 项 PASS）；无头 Chromium + CDP 真实信任事件驱动实测——明暗双主题、staged/halted/archive/busy 四态、过滤/成员只看/折叠展开/水位定位/任务浮层/成员浮层/Esc 关闭/会话跳转全通过

## 0.9.1 (2026-09-14)

- 借鉴 dsh-flow（MIT）的精华并全部自研重写，零原实现痕迹；面板静默化 + 成员身份系统：
  - **静默轮询（snapshot-compare）**：每拍快照先做结构等值比较，渲染等价的轮询零提交——面板不再每 4 秒无谓重渲染，悬浮/焦点/控件状态不被打扰；轮询失败时保留 last-known-good 列表并降级为一行"连接断开"状态条（panel.stale），红色错误盒只留给"完全无数据"；转圈只随手动刷新出现
  - **收件箱 RichText（rich-text）**：队长收件箱消息体从单行纯文本升级为两行钳制的富版式（代码 span/围栏、加粗、列表）；渲染器只产出 React 元素、零 HTML 字符串，模型输出天然惰性（XSS-by-construction），无需净化器
  - **成员印记系统（member-identity）**：名字 FNV-1a 哈希 → 六档身份墨水（--tx-mate-0..5，明暗双主题稳定、刻意避开状态色相），双语关键词桶（zh/en、特异→宽泛、首匹配）→ 角色徽记；同一成员在成员格徽记芯片、任务执行人点、收件箱发送者点处处同色同形；是视觉法则"禁止第四色相"唯一文档化例外（仅限最小标识面）
  - **脉搏层（live-activity + client-runtime）**：订阅宿主 sessions 服务的成员会话 running 位——成员开跑/收工毫秒级反映（轮询 4s 兜底、30s TTL 交还权威）；宿主 face 由壳层 provideSessions 注入，不穿透四层 props；全程 feature-detect，旧宿主/冷子代理自动回退轮询
  - **砍项**：成员转录"落点直达最新汇报"——实测宿主 ChatView 新开即落尾、重访恢复上次位置是宿主有意的续读设计，不重复造轮子
  - **徽标呼吸（任务在跑 → 闪烁变色）**：触发条件为任务 claimed/in_progress（非成员活动位），徽标本体 1.6s 脉冲闪烁（肤色↔accent 变色 + 1.06 轻微缩放，无外圈光晕，循环预算仍全屏仅此 1 处）；点状指示改常亮；展开态与 reduced-motion 停动改常亮工作色；折叠徽标在本会话有团队后自动升 4s 快轮询，呼吸及时点亮
  - **修复：徽标 token 作用域脱靶**（呼吸验证时揪出的 v0.9 潜伏 bug）：--tx-* token 只定义在 .panel/.panelWindow/.panelSheet 上，而徽标位于会话头部、不在任何面板根内部——其上所有 var(--tx-*) 未定义，颜色/字号静默退化为 currentColor/inherit，accent 状态点实际不可见，基于 var() 的动画声明整体失效。将 .badgeFab 纳入 token 作用域，徽标主题化全面生效
  - **修复：队长收件箱"永远空白"**：面板取数用的是 readUnreadMailbox（仅未读）——队长按工作流及时读信后消息就从面板消失，健康运行中面板必然空白。改为读完整邮箱历史（最近 5 条、最新在前，已读未读都显示），未读徽标（messageCount）语义不变；真实会话验证：成员自动完成的任务通知与 teamsx_send_message 自由汇报均在已读后持续可见
  - **修复：token 统计恒为 "--"（真实会话实测揪出三层断链，全部修复）**：
    1. `stateOf` 返回 meter 内部折叠态 `{ totals, last }`（扁平桶在 `totals` 下），读取器按顶层扁平取值 → 永远 undefined
    2. 该宿主版本公开 `Agent` 面只有 `id` 没有 `.session`，`agents.get(id).session` 第一道守卫即短路 → 改走宿主 `sessions` 注册表（`sessions.get(id)`，与 session-title 等宿主服务同款访问），agents 旧形态留作回退
    3. cordis 访问控制：未声明 inject 的服务读取被拒（`cannot get property "sessionProjections" without inject`）→ 服务端 inject 声明补 `sessions` + `sessionProjections`（数组只授访问权，旧宿主缺服务时读取器优雅降级，不炸加载）
    4. **持久化增强**：成员子会话 idle 即卸载，实时读数归零 → 任务完结捕获时把累计用量同步写入成员档案（team.json），快照装配"实时优先、持久兜底"，面板在成员空闲后仍显示最后一次累计值
    5. **耗时瓦片改总耗时**：原语义"最长运行中任务耗时"在任务全部完成后归 "--"；改为任务总耗时（终态任务计最终时长、运行中任务计实时增长时长），标签同步改"任务总耗时/Total task time"
    6. 真实会话验证（1 名成员 6 个任务）：运行中用量逐秒爬升（↑23.4k→26.1k）、完结任务任务级落盘（t5/t6 *U）、idle 后成员行与仪表行稳定显示 ↑26k ↓6.3k；U15 系列测试更新至宿主真实 shape 并补扁平兼容/空值/agents 回退三组断言（239 项全过）
- 工程面：client-smoke 新增 4 段单测（印记稳定性/双语映射、等值闸门同值异象、RichText 渲染+惰性、脉搏权威模型），zh/en 132/132 对齐
## 0.9.0 (2026-09-13)

- 面板 UI 全新重设计（「调度台」）：依据 docs/panel-redesign-v0.9-proposal.md（taste-skill + ui-ux-pro-max + emilkowalski_skills 三技能合流，双评审可行性审核 + 动效门禁全过）
  - **融合修复（P0）**：修 4 处悬空 CSS 变量引用（--dsw-alias-surface-primary/elevated-surface/press-surface/--dsw-font-family-mono → bg-overlay / interactive-bg-hover / --ds-font-family-code），亮色主题不再漏暗色底；字号吃宿主可调 --dsh-content-font-size（12-17px 全档跟随）；999px 胶囊按宿主规范成对声明 corner-shape: round；清除全部 em-dash 与硬编码中文（补 14 个 locale 键，zh/en 132/132 对齐）
  - **组件拆分（P0）**：856 行 ActivityPanel 拆为 endpoints/api/format/member-row/task-row/plan-review/team-card/panel-body，消除 ActivityPanel↔StagedPlanEditor 循环依赖；导出面不变（smoke 5 模块锚点保持）
  - **视觉系统（P1）**：「调度台」仪表形态——身份行（名称+阶段签+停止）、仪表行（24px 六态进度环，cancelled 剔除分母；耗时=运行中任务 elapsed 最大值；全队 token 求和）、成员通道条（等宽格、静态形状态件、未读/暂停常驻、hover/focus/点击三通道信息浮层）、任务行胶囊徽章墙改 mono 注记（仅接管/裁决保留 4px 方角签）、活动脉冲带（operations 动词化 + kebab 回退 + 60s 同源合并）、收件箱单行预览（messageCount 未读徽标）；团队卡去盒（DENSITY 8，hairline 分节）
  - **任务轨道图（P2）**：依赖 DAG 升格为 SVG 泳道图——宽容器列=深度、窄容器行=深度（同一布局函数转置）；节点态纯描边/形态编码；focus/hover 双通道详情浮层（含"依赖含已取消任务"警示）；实时默认图形、归档默认列表，一键互切；布局纯函数化（信任服务端 task.depth，未知依赖边丢弃，9/9 单测），指纹 memo + 一次性入场 stagger（前 12 节点 ×30ms）
  - **tabInfo 感知（P2）**：右侧栏页签消费宿主 useTabInfo，全屏态轨道图横排泳道；error boundary 防御未提交 tab 记录的 throw，降级窄布局
  - **动效（Emil 门禁 PASS）**：循环动画全屏仅折叠徽标脉冲 1 处（展开即停、数字移出 6px 点）；收起=即时卸载；面板入场 180ms origin-aware；reduced-motion 重构（位移动画全停、面板退化为纯 opacity 淡入、颜色过渡保留）；进度轨 scaleX 替代 width 动画
- 浏览器实测修正（桌面 1440px + iPhone 390×844 视口，dsh-remote-x 移动层）：
  - 移动端会话头抽屉与右侧栏页签同开时双卡堆叠 → 抽屉展开时页签正文自动让位（模块信号 sheet-visibility）
  - 任务轨道图方向改按容器实测宽度（ResizeObserver，≥520px 泳道横排）——590px 侧栏不再误用纵排导致横向截断
  - 连线可见度增强（1.4px + text-3 60% 混合色，完成边 65%）；节点浮层改渲染在节点下方并随容器翻转/钳制
  - 任务行列距收紧（id 40px、列距 4px）；轨道图细滚动条；reduced-motion 下进度环保留颜色过渡
- 用户回访迭代（第二轮）：
  - 品牌徽标换为机器人头形（用户供图）：图标系统支持 fill 型图标（自定义 viewBox / fill=currentColor），导出管线同步
  - 面板/浮层背景从 bg-overlay 改为 bg-base，完全跟随宿主主题色
  - 下拉面板停靠改贴左侧栏右缘（sidebarCol 结构锚点 + tablist/徽标双兜底）
  - 任务图形重做：节点只显示 id（64×24），悬停/点击/聚焦弹详情浮层
  - 列表模式去标题：新增分段进度条（一段一任务、2px 缝分隔、状态着色、悬停出详情卡），行内仅保留 id/注记/指派/状态
- 用户回访迭代（第三轮）：
  - 取消图形/列表双模式切换与分段进度条，任务区统一为「轨道图 + 条形卡片」单一视图
  - 任务列表重做为状态条形卡片：彩色左轨 + 状态染色面（绿/蓝/橙/红/取消淡灰），行内 id/注记/指派/耗时，悬停/聚焦弹详情浮层
  - 右侧栏 TeamsX 页签正文加 16px 两侧留白（对齐 dsh-context 插件的面板边距）
- 用户回访迭代（第四轮）：
  - 下拉面板与左侧栏间距改为 10px
  - 移除任务轨道图（SVG DAG）与 task-layout 纯函数及单测（verify 链同步收敛）；任务详情浮层独立为 task-popover 模块
  - 面板大区块卡片化（对齐 dsh-context 插件分区语言）：成员卡 / 任务卡 / 动态+收件箱卡，卡头带标题与计数
  - 进度环放大为 72px（对齐 context 面板 Token 统计的环+中心读数形态），中心显示 完成数/分母 + 标签，右侧耗时与 token 改为统计瓦片
  - 任务 id（t1/t2）改为小背景长方块（行内代码片样式，状态着色）
- 用户回访迭代（第五轮）：取消任务条形卡片的悬停/键盘聚焦详情浮层（task-popover 模块移除），任务识别回归原生 hover 提示
- 用户回访迭代（第六轮）：右侧栏 TeamsX 页签正文改为自适应宽度——随容器流式伸缩，超宽容器（全屏态 ~1470px）下收在 760px 可读列内并水平居中
- 用户回访迭代（第七轮）："任务"标题行与"队长收件箱"标题行下方各加一条分隔线（标题与线间隔 6px）
- 验证：pnpm verify 全绿（typecheck + build + smoke + verify:flow + 236 功能用例 + icons）
- 注：0.8.1 为部署副本手工版本号（修移动端面板错位），未建 CHANGELOG 条目，变更已包含在本版本基线中

## 0.8.0 (2026-09-13)

- 面板 UI 全量重构（taste-skill + ui-ux-pro-max design-system + emil-design-eng 三技能合流）：
  - **三层 token 架构**：新增 --tx-* 组件 token 层（字阶/间距/圆角/动效曲线/语义色），
    全部 90 个类只引用组件 token，主题适配由 DSW 语义别名承担
  - **动效体系（Emil 框架）**：自定义曲线 ease-out cubic-bezier(0.23,1,0.32,1) /
    ease-inout / drawer；按压 120ms scale(0.97)；条目 ease-out、屏上 ease-inout；
    下拉窗从徽标原点展开（scale 0.97 + opacity，永不用 scale(0)）；移动端底板抽屉曲线
  - **排版重构**：字阶 10/11/12/12.5/14；任务主题 500、团队名 14px/600/-0.01em；
    分节微标签（uppercase + 0.08em tracking）；数字全 tabular-nums + 等宽栈
  - **UI 重构**：hairline 表面（去重阴影）、圆角层级（容器 10 / 内件 6 / 控件 4）、
    分节微标签（成员/任务/时间线/收件箱，双语）、任务行/成员行 hover、
    收件箱行 hover、进度条宽度过渡
  - 布局防御修正：分节标签渲染后 DAG 空态/时间线结构保持（避免列错位回归）
- 功能零改动；smoke:client PASS；236 项功能测试全绿
