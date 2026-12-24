/**
 * Ambient structural type declarations for DeepSeek Harness host modules.
 *
 * Replaces the 22 `link:./deepseek-harness/...` devDependencies so the plugin
 * typechecks and builds completely standalone. Covers ONLY `@deepseek-ai/*`
 * packages that live in the host runtime (NOT `@deepseek-ai/schemastery`,
 * which is a real npm devDependency).
 *
 * Note on strictness: every runtime file in `src/` keeps `strict: true`,
 * `noImplicitAny: true`, and `noUncheckedIndexedAccess: true`.
 */

declare module '@deepseek-ai/cordis' {
  export interface Logger {
    info(msg: string, ...args: unknown[]): void
    warn(msg: string, ...args: unknown[]): void
    error(msg: string, ...args: unknown[]): void
    debug(msg: string, ...args: unknown[]): void
  }

  export interface Events {
    'agent/created'(payload: { agent: import('@deepseek-ai/dsh-agent').Agent; source?: string; signal?: AbortSignal }): void
    'agent/disposed'(payload: { agent: import('@deepseek-ai/dsh-agent').Agent }): void
    'agent/error'(payload: { agent: import('@deepseek-ai/dsh-agent').Agent; turn: number; error: unknown }): void
    'agent/request-error'(
      payload: { agent: import('@deepseek-ai/dsh-agent').Agent; signal: AbortSignal; failure: { code: string; message: string } },
      next: () => unknown,
    ): unknown
    'agent/request-finish'(
      payload: {
        agent: import('@deepseek-ai/dsh-agent').Agent
        turn: number
        step: number
        signal: AbortSignal
        reason:
          | { readonly kind: 'error' | 'aborted'; readonly failure: { readonly code: string; readonly message: string } }
          | { readonly kind: string; readonly failure?: { readonly code: string; readonly message: string } }
      },
      next: () => unknown,
    ): unknown
    'internal/service'(name: string): void
    [event: string]: (...args: any[]) => unknown
  }

  export class Context {
    readonly logger: Logger
    readonly agents: {
      get(id: import('@deepseek-ai/dsh-session').SessionId): import('@deepseek-ai/dsh-agent').Agent | undefined
      list(): import('@deepseek-ai/dsh-agent').Agent[]
    }
    readonly sessions: {
      get(id: import('@deepseek-ai/dsh-session').SessionId | string): import('@deepseek-ai/dsh-session').Session | undefined
    } & import('@deepseek-ai/dsh-api-session-controller/client').ISessions
    readonly sessionProjections: {
      stateOf(session: unknown, key: string): unknown
    }
    readonly tools: import('@deepseek-ai/dsh-tools').ToolsService
    readonly llm: import('@deepseek-ai/dsh-llm').LlmService
    readonly subagents: import('@deepseek-ai/dsh-subagent').SubagentService
    readonly systemPrompt: import('@deepseek-ai/dsh-system-prompt').SystemPromptService
    readonly uiWorkspace: import('@deepseek-ai/dsh-client-ui-workspace/client').UiWorkspace
    readonly uiConversation: unknown
    readonly slots: import('@deepseek-ai/dsh-client-ui-slots').SlotsService
    readonly locale: import('@deepseek-ai/dsh-client-locale/client').ClientLocaleService
    readonly sidebarRightTabs: {
      register(def: Record<string, unknown>): () => void
    }
    get<K extends keyof Context>(name: K): Context[K] | undefined
    get<T = unknown>(name: string): T | undefined
    inject(deps: string[], fn: (ctx: Context) => (() => void) | void): () => void
    on<K extends keyof Events>(name: K, listener: Events[K]): () => void
    on(name: string, listener: (...args: any[]) => unknown, options?: { global?: boolean }): () => void
    effect(fn: () => (() => void | Promise<void>) | void, label?: string): () => void
  }
}

declare module '@deepseek-ai/dsh-session/types' {
  export type SessionId = string & { readonly __brand?: 'SessionId' }

  export interface SessionEvent<K extends keyof SessionEventMap = keyof SessionEventMap> {
    readonly seq: number
    readonly type: K | string
    readonly time?: number
    readonly data: K extends keyof SessionEventMap ? SessionEventMap[K] : unknown
  }

  export interface SessionEventMap {
    [eventType: string]: unknown
  }

  export interface SessionHeader {
    readonly id: SessionId
    readonly cwd?: string
    readonly parentSession?: SessionId
  }

  export interface Session {
    readonly id: SessionId
    readonly header: SessionHeader
    append<K extends keyof SessionEventMap>(type: K, data: SessionEventMap[K]): unknown
    ownEvents(): readonly SessionEvent[]
    snapshotEvents?(): readonly SessionEvent[]
    requestHeader(): {
      readonly config?: {
        readonly provider?: string
        readonly model?: string
        readonly reasoningEffort?: import('@deepseek-ai/dsh-llm').ReasoningEffortId
      }
    } | undefined
  }

  export const KNOWN_SESSION_EVENT_TYPES: ReadonlySet<string> | undefined
}

declare module '@deepseek-ai/dsh-session' {
  export * from '@deepseek-ai/dsh-session/types'
}

declare module '@deepseek-ai/dsh-llm' {
  export type ReasoningEffortId = string & { readonly __brand?: 'ReasoningEffortId' }
  export function ReasoningEffortId(id: string): ReasoningEffortId

  export type ContentBlock =
    | { readonly type: 'text'; readonly text: string }
    | { readonly type: string; readonly [key: string]: unknown }

  export interface ContextFormed {
    readonly form: string
    readonly summary?: string
  }

  export interface MessageSourceMap {
    readonly [kind: string]: unknown
  }

  export type MessageSource = MessageSourceMap[keyof MessageSourceMap] | { readonly kind: string; readonly [key: string]: unknown }

  export interface UserMessageInput {
    readonly content: ContentBlock[]
    readonly source?: MessageSource
  }

  export function createUserMessage(input: UserMessageInput): unknown

  export class LlmError extends Error {
    readonly failure: { readonly code: string; readonly message: string }
    constructor(message: string, failure: { readonly code: string; readonly message: string })
  }

  export interface LlmModelInfo {
    readonly id: string
    readonly [key: string]: unknown
  }

  export interface LlmCallConfig {
    readonly provider: string
    readonly model: string
    readonly reasoningEffort?: ReasoningEffortId
  }

  export interface LlmService {
    listModels(provider: string): Promise<readonly LlmModelInfo[]>
    resolveCallConfig(input: { provider: string; model: string; reasoningEffort?: ReasoningEffortId }, signal?: AbortSignal): Promise<LlmCallConfig>
  }
}

declare module '@deepseek-ai/dsh-agent' {
  export type AgentStatus = 'idle' | 'running'

  export interface ModelSelection {
    readonly provider: string
    readonly model: string
    readonly reasoningEffort?: import('@deepseek-ai/dsh-llm').ReasoningEffortId
  }

  export interface Agent {
    readonly id: import('@deepseek-ai/dsh-session').SessionId
    readonly status: AgentStatus
    readonly session: import('@deepseek-ai/dsh-session').Session
    readonly ctx: import('@deepseek-ai/cordis').Context
    readonly options: {
      readonly provider?: string
      readonly model?: string
    }
    readonly model: {
      select(selection: { provider: string; model: string; reasoningEffort?: import('@deepseek-ai/dsh-llm').ReasoningEffortId }): void
      current(): { provider: string; model: string } | undefined
    }
    steer(message: unknown): void
    inject(message: unknown): void
    followup(message: unknown): void
    cancel(reason: { kind: string }, opts?: { keepInbox?: boolean }): void
    whenIdle(): Promise<void>
  }

  export function installModelSelection(ctx: import('@deepseek-ai/cordis').Context): () => void
}

declare module '@deepseek-ai/dsh-subagent' {
  export interface SubagentDescriptor {
    readonly mode: string
    readonly label: string
    readonly agentProvider?: string
    readonly agentModel?: string
  }

  export interface SubagentActivation {
    readonly childId: import('@deepseek-ai/dsh-session').SessionId
    readonly result: Promise<unknown>
    dispose(): Promise<void>
  }

  export interface SubagentProvider {
    readonly continuable?: boolean
  }

  export interface SubagentService {
    getProvider(name: string): SubagentProvider | undefined
    startActivation(spec: {
      provider: string
      label: string
      prompt: import('@deepseek-ai/dsh-llm').ContentBlock[]
      parent: import('@deepseek-ai/dsh-agent').Agent
      agentOptions?: { provider: string; model: string }
      agentPreset?: string
      maxDepth?: number
      signal: AbortSignal
      delivery?: string
    }): Promise<SubagentActivation>
    sendMessage?(
      sender: import('@deepseek-ai/dsh-agent').Agent,
      targetId: import('@deepseek-ai/dsh-session').SessionId,
      content: import('@deepseek-ai/dsh-llm').ContentBlock[],
      options: { signal: AbortSignal },
    ): Promise<unknown>
    interrupt(childId: import('@deepseek-ai/dsh-session').SessionId, by: { kind: string; agent: import('@deepseek-ai/dsh-agent').Agent }): void
  }

  export class SubagentError extends Error {
    readonly code: string
    constructor(message: string, code: string)
  }

  export function foldSubagentDescriptor(events: readonly import('@deepseek-ai/dsh-session').SessionEvent[]): SubagentDescriptor | undefined
}

declare module '@deepseek-ai/dsh-subagent/client' {
  export interface SubagentAddress {
    readonly parentSessionId: import('@deepseek-ai/dsh-session/types').SessionId
    readonly childSessionId: import('@deepseek-ai/dsh-session/types').SessionId
    readonly mode: string
  }
}

declare module '@deepseek-ai/dsh-system-prompt' {
  export const PERSONA_PREFIX_SECTION: string

  export interface SystemPromptService {
    section(def: {
      name: string
      order: number
      text: string | ((context?: {
        readonly agent?: import('@deepseek-ai/dsh-agent').Agent
        readonly session?: import('@deepseek-ai/dsh-session').Session
      }) => string)
    }): () => void
    getSectionOrder(key: string): number
  }
}

declare module '@deepseek-ai/dsh-tools' {
  export interface ToolRunContext {
    readonly agent?: import('@deepseek-ai/dsh-agent').Agent
    readonly session?: import('@deepseek-ai/dsh-session').Session
    readonly cwd?: string
    readonly signal: AbortSignal
  }

  export interface ValueSchemaAnnotations {
    description?: string
    title?: string
    default?: unknown
    examples?: unknown
  }

  export interface StringValueSchemaSpec extends ValueSchemaAnnotations {
    type: 'string'
    enum?: readonly string[]
    const?: string
  }

  export interface NumberValueSchemaSpec extends ValueSchemaAnnotations {
    type: 'number'
    enum?: readonly number[]
    const?: number
  }

  export interface IntegerValueSchemaSpec extends ValueSchemaAnnotations {
    type: 'integer'
    enum?: readonly number[]
    const?: number
  }

  export interface BooleanValueSchemaSpec extends ValueSchemaAnnotations {
    type: 'boolean'
    enum?: readonly boolean[]
    const?: boolean
  }

  export interface NullValueSchemaSpec extends ValueSchemaAnnotations {
    type: 'null'
    enum?: readonly null[]
    const?: null
  }

  export interface ArrayValueSchemaSpec extends ValueSchemaAnnotations {
    type: 'array'
    items?: ValueSchemaSpec
  }

  export interface ObjectValueSchemaSpec extends ValueSchemaAnnotations {
    type: 'object'
    properties?: ParameterSchemaSpec
    additionalProperties: boolean
  }

  export interface JsonValueSchemaSpec extends ValueSchemaAnnotations {
    type: 'json'
  }

  export interface OneOfValueSchemaSpec extends ValueSchemaAnnotations {
    oneOf: readonly [ValueSchemaSpec, ValueSchemaSpec, ...ValueSchemaSpec[]]
  }

  export type ValueSchemaSpec =
    | StringValueSchemaSpec
    | NumberValueSchemaSpec
    | IntegerValueSchemaSpec
    | BooleanValueSchemaSpec
    | NullValueSchemaSpec
    | ArrayValueSchemaSpec
    | ObjectValueSchemaSpec
    | JsonValueSchemaSpec
    | OneOfValueSchemaSpec

  export type ParameterPropertySpec = ValueSchemaSpec & { required?: true }

  export type ParameterSchemaSpec = {
    [key: string]: ParameterPropertySpec
    [key: symbol]: never
  }

  type StringKeyOf<S> = Extract<keyof S, string>
  type RequiredKeys<S> = {
    [K in StringKeyOf<S>]: S[K] extends { required: true } ? K : never
  }[StringKeyOf<S>]

  type InferScalar<S, Fallback> =
    S extends { const: infer C } ? C :
      S extends { enum: readonly (infer E)[] } ? E :
        Fallback

  type InferObject<S extends { additionalProperties: boolean }, Depth extends unknown[]> =
    S extends { properties: infer P }
      ? S['additionalProperties'] extends true
        ? InferProperties<P, Depth> & Record<string, unknown>
        : InferProperties<P, Depth>
      : S['additionalProperties'] extends true
        ? Record<string, unknown>
        : Record<string, never>

  type InferProperties<S, Depth extends unknown[]> =
    & { [K in RequiredKeys<S>]: InferValueAt<S[K], Depth> }
    & { [K in Exclude<StringKeyOf<S>, RequiredKeys<S>>]?: InferValueAt<S[K], Depth> }

  type InferValueAt<S, Depth extends unknown[]> =
    Depth['length'] extends 16 ? unknown :
      S extends { type: 'string' } ? InferScalar<S, string> :
        S extends { type: 'number' | 'integer' } ? InferScalar<S, number> :
          S extends { type: 'boolean' } ? InferScalar<S, boolean> :
            S extends { type: 'null' } ? null :
              S extends { type: 'array' }
                ? S extends { items: infer I } ? InferValueAt<I, [unknown, ...Depth]>[] : unknown[]
                : S extends { type: 'object'; additionalProperties: boolean }
                  ? InferObject<S, [unknown, ...Depth]>
                  : S extends { type: 'json' } ? unknown :
                    S extends { oneOf: readonly unknown[] }
                      ? InferValueAt<S['oneOf'][number], [unknown, ...Depth]>
                      : never

  export type InferValue<S> = InferValueAt<S, []>
  export type InferArgs<S> = InferProperties<S, []>

  export interface ToolDefinition {
    readonly name: string
    readonly description: string
    readonly [key: string]: unknown
  }

  export interface DefineToolOptions<S extends ParameterSchemaSpec, O extends ValueSchemaSpec> {
    readonly name: string
    readonly description: string
    readonly parameters: S
    readonly output: {
      readonly schema: O
      readonly render: (args: InferArgs<S>, value: InferValue<O>) => Array<{ type: 'text'; text: string }>
    }
    readonly isConcurrencySafe?: (args: unknown) => boolean
    execute(args: InferArgs<S>, exec: ToolRunContext): Promise<InferValue<O>>
  }

  export function defineTool<const S extends ParameterSchemaSpec, const O extends ValueSchemaSpec>(
    options: DefineToolOptions<S, O>,
  ): ToolDefinition

  export interface ToolsService {
    register(def: ToolDefinition): () => void
    restrict(options: { deny?: readonly string[] }): void
  }
}

declare module '@deepseek-ai/dsh-workspace' {
  /** A directory resource of an environment (dsh 0.4.0+). */
  export interface EnvironmentResource {
    readonly kind: 'dir'
    readonly path: string
  }

  /** One environment: the ordered directories a workspace's sessions use (dsh 0.4.0+). */
  export interface Environment {
    readonly id: string
    readonly resources: readonly EnvironmentResource[]
  }

  /** The environment store (`registry.environments`, dsh 0.4.0+). */
  export interface EnvironmentStore {
    require(id: string): Environment
    mainDirectory(id: string): string
  }

  export interface WorkspaceEntry {
    readonly title: string
    /** dsh 0.3.x: the workspace directory. Absent on 0.4.0+ (moved into the environment). */
    readonly path?: string
    /** dsh 0.4.0+: identity of the default environment carrying the directories. */
    readonly defaultEnvironmentId?: string
  }

  export interface WorkspaceRegistry {
    list(): readonly WorkspaceEntry[]
    /** dsh 0.4.0+ only. */
    readonly environments?: EnvironmentStore
  }
}

declare module '@deepseek-ai/dsh-client-connection' {
  export type AdmissionResult =
    | { readonly peer: unknown }
    | { readonly rejection: 401 | 403 | 503 }

  export interface HostConnectionService {
    admit(req: {
      headers: Record<string, string | string[] | undefined>
      method?: string
      url?: string
      socket?: { destroyed: boolean }
    }): AdmissionResult
  }
}

declare module '@deepseek-ai/dsh-client-locale/client' {
  export interface ClientLocaleService {
    register(namespace: string, dictionaries: Record<string, Record<string, string>>): () => void
    bind(namespace: string): (key: string, params?: Record<string, string | number>) => string
  }
}

declare module '@deepseek-ai/dsh-client-ui-slots' {
  export interface LocaleNamespaceMap {}

  export type TranslateOf<N> = N extends keyof LocaleNamespaceMap & string
    ? (key: LocaleNamespaceMap[N] & string, params?: Record<string, string | number>) => string
    : (key: string, params?: Record<string, string | number>) => string

  export type PropsLocale<N> = {
    readonly t: TranslateOf<N>
  }

  export type PropsRuntime<Slot extends string, Key extends string = string> =
    Slot extends 'conversation.chat.node'
      ? {
          readonly node: {
            readonly kind: Key
            readonly data: Key extends keyof import('@deepseek-ai/dsh-client-ui-chat/client').ChatNodeDataMap
              ? import('@deepseek-ai/dsh-client-ui-chat/client').ChatNodeDataMap[Key]
              : unknown
          }
        }
      : Slot extends 'sidebar.footer.action'
        ? { readonly wide: boolean }
        : { readonly sessionId: string }

  export interface SlotsService {
    inject(slotName: string, fn: () => () => void): () => void
    register<const Spec extends { name: string; locale?: string; key?: string; inject?: () => Record<string, unknown>; [k: string]: unknown }>(
      meta: Spec,
      component: (
        props: PropsRuntime<Spec['name'], Spec['key'] extends string ? Spec['key'] : string>
          & (Spec['locale'] extends string ? PropsLocale<Spec['locale']> : object)
          & (Spec['inject'] extends () => infer I ? I : object),
      ) => import('react').ReactElement | null,
    ): () => void
  }
}

declare module '@deepseek-ai/dsh-client-ui-chat/client' {
  export interface ChatNodeDataMap {}

  export interface ChatConversationViewNode {
    readonly key: string
    readonly kind: string
    readonly id: string
    readonly target: 'chat'
    readonly anchorSeq: number
    readonly location: unknown
    readonly visibility: 'visible' | 'hidden'
    readonly data: unknown
  }
}

declare module '@deepseek-ai/dsh-client-ui-conversation/client' {
  export interface ConversationMatch {
    readonly id: string
    readonly role: 'start' | 'update'
  }

  export interface ConversationMatchedEvent {
    readonly event: {
      readonly type: string
      readonly seq: number
      readonly data: unknown
    }
    readonly location: unknown
  }

  export interface ConversationNodeDefinition<TState = unknown> {
    readonly kind: string
    readonly target: 'chat'
    match(event: { readonly type: string; readonly data: unknown }): ConversationMatch | null
    start(context: unknown, match: ConversationMatchedEvent): TState
    update(context: { readonly state: TState }, match: ConversationMatchedEvent): TState
    buildViewNode(context: {
      readonly key: string
      readonly id: string
      readonly state: TState
      readonly start?: ConversationMatchedEvent
    }): import('@deepseek-ai/dsh-client-ui-chat/client').ChatConversationViewNode | null
  }
}

declare module '@deepseek-ai/dsh-client-ui-commands/client' {
  export interface CommandUiContract {
    register(def: {
      readonly name: string
      readonly description: () => string
      readonly available?: (session: { readonly sessionId: import('@deepseek-ai/dsh-session/types').SessionId }) => boolean
      readonly ui: {
        readonly kind: string
        readonly options: () => Promise<Array<{ readonly id: string; readonly label: string }>>
        readonly onSelect: (option: unknown, session: { readonly sessionId: import('@deepseek-ai/dsh-session/types').SessionId }) => Promise<void>
      }
    }): () => void
  }
}

declare module '@deepseek-ai/dsh-client-ui-renderer/client' {}
declare module '@deepseek-ai/dsh-client-ui-sidebar/client' {}
declare module '@deepseek-ai/dsh-client-ui-sidebar-right/client' {}
declare module '@deepseek-ai/dsh-client-ui-layout/client' {}

declare module '@deepseek-ai/dsh-client-ui-workspace/client' {
  export interface UiWorkspace {
    openSession(address: import('@deepseek-ai/dsh-subagent/client').SubagentAddress): void
  }
}

declare module '@deepseek-ai/dsh-api-session-controller/client' {
  export interface SessionScopeHandle {
    readonly id?: string
  }

  export interface SessionFace {
    getSnapshot(): { readonly running: boolean }
    subscribe(listener: () => void): () => void
  }

  export interface ISessions {
    scope(id: string): SessionScopeHandle | undefined
    sessionOf(scope: SessionScopeHandle): SessionFace | undefined
    subagentAddress?(id: import('@deepseek-ai/dsh-session/types').SessionId): import('@deepseek-ai/dsh-subagent/client').SubagentAddress | undefined
  }
}
