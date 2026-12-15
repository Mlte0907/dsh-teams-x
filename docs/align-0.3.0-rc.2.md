# dsh-teams-x 对齐 DeepSeek Harness 0.3.0-rc.2

本文件是 v0.11.6 的核对底稿：版本基线、差异清单（含证据）、逐项改动、行为差异、验证方式与结果。

## 1. 版本基线

| 项 | 值 | 来源 |
|---|---|---|
| 目标宿主 | `@deepseek-ai/dsh-desktop-runtime` **0.3.0-rc.2** | ① 运行中宿主的 `Runtime.getVersion`（cordis_inspect）返回 `0.3.0-rc.2`；② `/opt/DeepSeek Harness/resources/app.asar` 内 `dsh/package.json` 同为 `0.3.0-rc.2` |
| 宿主构建 | app.asar 内 `dshBuildCommit = 841f76d3c51966375ebed9b25512ebce4ac02079` | 同上 manifest |
| 依赖实际版本 | cordis 4.2.0、schemastery 3.20.0、其余 `@deepseek-ai/dsh-*` 0.3.0-rc.2 | app.asar 内 `dsh/package.json` 的 dependencies |
| 插件基线 | dsh-teams-x 0.11.5（面向 0.2.1-alpha.2） | 仓库 `package.json` / `CHANGELOG.md` |
| 参照实现 | npm 上 `@deepseek-ai/<pkg>@0.2.1-alpha.2` 与 `@0.3.0-rc.2` 的 `lib/types/*.d.ts` + `src/*.ts` | 逐包 `npm pack` 解包后对比（见 §5 复现命令） |

> 注意：`/opt/DeepSeek Harness/resources/app/dsh/`（未打包目录）是 **0.2.3-alpha.3** 的陈旧残留，不是运行体；运行体在 `app.asar` 内。凡是引用宿主源码的地方都以 app.asar / npm 0.3.0-rc.2 为准。

## 2. 差异清单

### 2.1 安装与元数据（对齐前为硬阻断）

| # | 项 | 0.2.1-alpha.2 | 0.3.0-rc.2 | 影响 |
|---|---|---|---|---|
| M1 | `engines.dsh` 语义 | 有 `engines.dsh` 时它单独决定兼容性，peer 不再参与 | 同（`dsh-app-boot` 的 `unmetRequirements`） | 插件旧范围 `>=0.2.1-rc.1 <0.3.0-0` 在 `includePrerelease` 下**不接受** `0.3.0-rc.2` → 插件被判定不兼容、启动时被跳过 |
| M2 | peer 版本区间 | `>=0.2.1-alpha.2` | 同上语义，但宿主已是 0.3.0-rc.2 | pnpm `autoInstallPeers` 下会解析到错误版本；描述/文档同步失真 |
| M3 | `dsh.bundle.patch` / `dsh.client.inject` / `platform` | — | 未发现语义变化；`inject` 里 7 个包名全部仍存在 | 无需改动 |

### 2.2 子代理激活契约（团队主链路）

| # | 项 | 0.2.1-alpha.2 | 0.3.0-rc.2 | 影响 |
|---|---|---|---|---|
| S1 | `SubagentActivationSpec` 形状 | `{ provider, label, request: {…}, signal, delivery }` | 扁平：`provider/label/name?/prompt/parent/signal/agentOptions/maxDepth/delivery`（`types.d.ts:30-47`） | 旧的 `request` 外壳不再被读取 → 成员派生落空 |
| S2 | `delivery` | 必填 `'parent' \| 'caller'` | 必填，同 | 旧代码没写（两版都要求）→ 现补 `'parent'` |
| S3 | continuable 能力标记 | `SubagentProvider.prepareContinuable()` 方法即能力 | `readonly continuable?: true`（方法删除） | 旧判定恒假 → 任何成员派生都抛「does not support continuable members」 |
| S4 | `SubagentStartRequest.persona` / `.toolFilter` | 有 | **删除**；`SubagentCapabilities` 同步删除这两项（宿主自己 `tool-subagent` 对这两个配置直接抛错，指引改用 Agent Preset） | 成员人设与队长专属工具隔离失去启动参数 |
| S5 | `ctx.subagents.list()` | 有 | 删除（provider 目录改走 `subagent/provider-added|removed` 事件 + `getProvider`） | 报错文案路径 TypeError |
| S6 | `ctx.subagents.drainChildren(parent, ids)` / `drainContinuableChildren` | 有（后者更早） | 两个都删除；官方指引：没有按 id 释放单个常驻子代理的替代，整树才用 `drainDescendants([root])`；`SubagentActivation.dispose()` 是「只停并释放这一个」的句柄 | halt 时无法释放成员激活，中断信号发得出去但句柄不还 |
| S7 | `installModelSelection` | `(agentCtx, selectionRef)`，可变 ref 参与提示装配与请求路由 | `(agentCtx)`，只装「切换提示」监听；路由改为 Session 的 `model/selection` 投影 + `agent.model.select()` | 成员路由/备用路由切换机制失效 |
| S8 | `SubagentInterruptAuthority` | `{kind:'user', parentSessionId} \| {kind:'ancestor', agent}` | `{kind:'user'} \| {kind:'ancestor', agent}` | TeamsX 用的是 `ancestor`，不受影响 |
| S9 | `waitForChildren` → `waitForTreeWork`、新增 `rootOf/capacityOf/namesOf/resolveName/selectModel`、`interruptByParent` → `interruptByUser` | — | — | TeamsX 均未使用 |

### 2.3 客户端面（结论：无需改动）

| # | 项 | 结论 | 证据 |
|---|---|---|---|
| C1 | 13 个客户端包的 `./client` 入口 | 全部仍在（`ui-slots` 新增 `./client`，其 `"."` 类型入口改为 `lib/types/client/index.d.ts`，与裸包名等价） | 各包 `package.json` exports；`tsc -p tsconfig.client.json` 零错 |
| C2 | `ISessions` / `HostConnectionService` / `ChatConversationViewNode` / `CommandUiContract` / `ConversationNodeDefinition` / `PropsLocale` / `PropsRuntime` / `UiWorkspace` / `SubagentAddress` | 全部仍导出，形状兼容（仅 `PopupSelectSpec.searchMode` 被删，TeamsX 未用） | 新旧 `d.ts` 对照 |
| C3 | 5 个 slot（`conversation.session.header.actions`、`conversation.chat.node`、`sidebar.footer.action`、`sidebar.right.pane.tab`、`sidebar.right.pane.tab.title`） | 声明逐字未变 | 宿主 `src/client/apply.ts` / `contract/slots.d.ts` |
| C4 | 12 个 `--dsw-alias-*` 主题变量 | 0.3.0-rc.2 明暗两套仍有定义 | `dsh-client-ui-theme@0.3.0-rc.2` 的 `design-platform.css` |
| C5 | **例外：Connection 信任门** `requestRejection(request) → status \| undefined` | **删除**，改为 `admit(request) → {peer} \| {rejection: 401\|403\|503}` | `client-connection` 的 `rpc-host.d.ts:35`、`rpc.d.ts:99-105` |

### 2.4 行为级差异（不改变代码形状，但会改变观感/时序）

| # | 项 | 说明 |
|---|---|---|
| B1 | `Session.ownEvents()` / `snapshotEvents()` / `eventAt()` | 0.3.0-rc.2 仍存在但标 `@deprecated`，推荐 `readEvents()` / `sessionQuery`。TeamsX 继续用 `ownEvents()` 读子代理描述符（既有技术债，非新破坏） |
| B2 | `ctx.emit()` 语义（rc.1 起） | 先跑完全部监听器再聚合抛错；TeamsX 的监听器不依赖「首个抛错即中断」 |
| B3 | 消息来源 | `MessageSourceMap` 仍 merge-extensible，`{kind:'dsh-teams-x', form:'relay'|'notice'}` 仍合法 |
| B4 | 重试与模型选择 | 0.3.0-rc.2 的步骤在准备时捕获选择，`agent/request-error` 的 `retry` 复用该选择 → 同一轮内换路由不会生效（详见 §4） |
| B5 | 宿主已有内建团队 | `@deepseek-ai/dsh-agent-team` + `team/*` 事件 + `lead`/`namesOf`/`resolveName` 已存在，属产品定位问题，不在本次对齐范围 |

## 3. 具体改动

| 文件 | 改动 |
|---|---|
| `package.json` | `version` 0.11.6；`engines.dsh` → `>=0.3.0-rc.2 <0.4.0-0`；14 个 `@deepseek-ai/dsh-*` peer → `>=0.3.0-rc.2`；`cordis` → `>=4.2.0`；`schemastery` → `>=3.20.0`；`description` 改为 0.3.0-rc.2 |
| `src/members.ts:710` `spawnMember` | 能力判定改 `provider.continuable === true`；删除 persona/toolFilter 的 capability 断言；`startActivation` 改扁平 spec 并补 `delivery: 'parent'`；不再传 `persona`/`toolFilter`；记录激活句柄 `trackActivation(start.childId, () => start.dispose())`，并对 `start.result` 挂结算观察（避免未处理 rejection） |
| `src/members.ts:661` `applyMemberComposition`（新） | 在 `agent/created` 的创建窗口内用 `child.ctx` 重建被删除的两项：`systemPrompt.section({ name: PERSONA_PREFIX_SECTION, order: getSectionOrder('DEPLOYMENT_PERSONA_PREFIX'), text: memberPersona(...) })` 与 `tools.restrict({ deny: MEMBER_DENIED_TOOLS })`；全程 try/catch，绝不打断创建 |
| `src/members.ts:432` | `installModelSelection(childCtx)` 单参；创建窗口内 `child.model.select(modelSelection(selection))` 记录初始路由（含 reasoningEffort） |
| `src/members.ts:450-465` | fallback 切换由「写可变 ref」改为 `child.model.select(transition.selection)`；读取当前路由改 `child.model.current()` |
| `src/members.ts:306` | `installMemberSelectionRuntime(ctx, stateDir, executionPrompt, cb)` 多带 `executionPrompt`，供 persona 重建 |
| `src/compat.ts:126-180` | 新增 `trackActivation` / `forgetActivation` / `releaseActivations`：先 dispose 本进程持有的激活句柄，再对没有句柄的成员回退旧 `drainChildren` → `drainContinuableChildren`，都没有返回 `'unavailable'`；`drainChildren` 旧实现删除；文件头注释按 0.3.0-rc.2 重写 |
| `src/tools.ts:405,506` | halt 走 `releaseActivations`；`installMemberSelectionRuntime` 补 `config.executionPrompt` |
| `src/web-routes.ts:19,41` | 认证门 `Pick<HostConnectionService,'admit'>`；按 `'rejection' in admission` 取状态，缺 Connection 仍 503 |
| `scripts/full-functional-test.mjs` | 宿主替身对齐新契约：mock provider `continuable: true` + `capabilities{agentOptions,agentPreset,outputSchema,depthLimit}` + `startActivation` 返回带 `dispose()`/`result` 的激活（旧 `startContinuable`/`prepareContinuable`/`list` 删除）；G18–G20 改测 `releaseActivations`；I11–I13 改测 `admit` |
| `README.md` / `README_ZH.md` | 宿主版本声明改为 0.3.0-rc.2，并写明 `engines.dsh` |
| `CHANGELOG.md` | 新增 0.11.6 条目（含本节要点与行为差异） |
| `lib/**` | 重新构建产出（tsc 双面 + tsdown 打包，版本注入 0.11.6） |

## 4. 需要决策的行为差异（未自行取舍）

1. **成员人设的安装者变了**：旧版由宿主启动参数安装 `deployment:persona-prefix`；新版该参数被删除，改由 TeamsX 在 `agent/created` 中安装同一段落（同名、同 order、同文本来源）。可见效果不变，但责任方变了。
2. **队长专属工具的收窄也搬到 TeamsX 侧**：旧版由宿主按 `toolFilter` 在创建窗口 `restrict`；新版改由 TeamsX 在 `agent/created` 里 `restrict`。若宿主未来把 Preset 定为唯一组合入口，这段应迁到 Preset。
3. **fallback 重试不再换路由**：0.3.0-rc.2 的步骤在准备时捕获模型选择，`retry` 复用该选择。因此「切到备用模型并立即重试同一步」会以原模型重试一次；`child.model.select()` 记录的新路由从下一个步/下一轮生效。这是宿主能力缺口，TeamsX 侧无法在不 invoke 私有 API 的前提下复现旧语义。**若要「同轮内换路由续跑」，需宿主提供步骤级重选。**
4. **`Session.ownEvents()` 迁移**：仍可用但已弃用。是否现在就迁到 `readEvents()`/`sessionQuery`（会改变成员检测时序）留作后续决定，本次不动。

## 5. 验证

### 5.1 复现命令

```bash
# 1) 取两版宿主类型（本机没有 link:./deepseek-harness 检出）
mkdir -p /tmp/dshdiff/{old,new} && cd /tmp/dshdiff/old
for p in dsh-agent dsh-subagent dsh-session dsh-tools dsh-llm dsh-system-prompt dsh-workspace; do npm pack @deepseek-ai/$p@0.2.1-alpha.2; done
cd ../new && for p in …; do npm pack @deepseek-ai/$p@0.3.0-rc.2; done
# 2) 用真实 0.3.0-rc.2 发布包跑编译/测试（devDependencies 的 link: 换成 0.3.0-rc.2）
cp -r . /tmp/teamsx-verify && cd /tmp/teamsx-verify && pnpm install
npx tsc -p tsconfig.json --noEmit && npx tsc -p tsconfig.client.json --noEmit
pnpm build && pnpm verify:version && pnpm smoke:client && pnpm verify:flow && node scripts/full-functional-test.mjs
# 3) 用宿主真实门禁函数复算兼容性
node --input-type=module -e "…evaluatePluginCompatibility(manifest, {}, '0.3.0-rc.2')…"
```

### 5.2 结果

| 检查 | 结果 |
|---|---|
| `tsc -p tsconfig.json --noEmit`（对 0.3.0-rc.2 类型） | **0 error** |
| `tsc -p tsconfig.client.json --noEmit` | **0 error** |
| `tsdown` 打包 | 通过（`lib/client.js` 195.54 kB / gzip 46.11 kB） |
| `pnpm verify:version` | `version sourcing clean: 0.11.6 lives in package.json only, injected into lib/client.js` |
| `pnpm smoke:client` | `client bundle smoke test: PASS (load + apply + render)` |
| `pnpm verify:flow` | `ALL CHECKS PASSED` |
| `scripts/full-functional-test.mjs` | **248 / 248 PASS** |
| `pnpm verify:icons` | **未通过（环境）**：本机 Node 24.19 `process.features.typescript === false`，脚本无法加载 `src/client/icon-data.ts`；与本次改动无关 |
| 宿主兼容性门禁（真实 `dsh-app-boot` 的 `evaluatePluginCompatibility`，runtimeVersion `0.3.0-rc.2`） | 0.11.5：`requirements {"engines.dsh":">=0.2.1-rc.1 <0.3.0-0"}` → 不兼容；0.11.6：`NONE (compatible)` |

### 5.3 环境限制（如实记录）

- 仓库 `devDependencies` 全部 `link:./deepseek-harness/...`，该检出在本机不存在；因此 CI 之外的本地 `pnpm verify` 历史上从未跑过。本次验证在副本里改用 npm 发布的 0.3.0-rc.2 包完成，仓库内的 `link:` 写法**未改**（属于开发期约定，不是对齐内容）。
- 副本里 `tsdown` 需要两个环境兜底：`NAPI_RS_NATIVE_LIBRARY_PATH` 指向 `@rolldown/binding-linux-x64-gnu@1.1.5` 的 `.node`（pnpm 12 重装后 rolldown 无法自行解析原生绑定），以及补装 `unrun`（tsdown 0.22.2 的配置加载器依赖在全新安装中缺失）。两者都与源码无关，仓库自身的 `pnpm build` 在有完整开发环境和锁文件的机器上不需要这些兜底。
- 未在真实桌面窗口里目视 TeamsX 面板：本次未改客户端代码，且 profile 内安装的是 0.11.5（被引擎门禁挡住）。要让运行中的宿主用上新版，需要把 0.11.6 装进 profile 后重启/刷新。
