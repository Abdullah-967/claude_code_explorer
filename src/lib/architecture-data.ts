// Architecture data model and structured facts extracted from Claude Code v2.1.89 source analysis
// Source: cli.js — 16,824-line minified TypeScript-compiled bundle

// ─── Types ───────────────────────────────────────────────────────────────────

export interface SourceRef {
  file: string;
  mangledName: string;
  line: number | string;
  description: string;
}

export interface LoopPhase {
  id: string;
  name: string;
  description: string;
  stateChanges: string[];
  pseudocode: string;
  sourceRefs: SourceRef[];
}

export interface LoopTermination {
  reason: string;
  condition: string;
  description: string;
}

export interface SubsystemNode {
  id: string;
  label: string;
  category: "core" | "orchestration" | "subsystem" | "boundary";
  description: string;
  keyFunctions: SourceRef[];
  pseudocode: string;
  deepDive: string; // markdown content for the deep-dive page
}

export interface SubsystemEdge {
  source: string;
  target: string;
  label: string;
  description: string;
}

export interface SequenceStep {
  from: string;
  to: string;
  label: string;
  description: string;
  dataFlow?: string;
}

export interface Sequence {
  id: string;
  title: string;
  description: string;
  steps: SequenceStep[];
}

export interface ArchStrength {
  title: string;
  description: string;
  evidence: string;
  comparison: string; // vs naive approach
}

// ─── Source file reference ───────────────────────────────────────────────────

export const SOURCE_FILE =
  "~/.vscode/extensions/anthropic.claude-code-2.1.89/resources/claude-code/cli.js";

// ─── Master Loop Phases ──────────────────────────────────────────────────────

export const LOOP_PHASES: LoopPhase[] = [
  {
    id: "context-prep",
    name: "Context Preparation",
    description:
      "Normalize messages, run microcompact (time-gap cleanup of old tool results), then autocompact (threshold-based summarization when context window is near capacity).",
    stateChanges: [
      "Messages array normalized via n2()",
      "Old tool results cleared if time gap exceeded (microcompact)",
      "Full context summarized if token count above threshold (autocompact)",
      "Turn tracking counters updated",
    ],
    pseudocode: `// Phase 1 — Context Preparation
messages = normalize(messages)
messages = microcompact(messages, querySource)
  // if time gap > threshold: clear old tool_result content
  // keeps last N tool results intact

{compacted, messages} = autocompact(messages, model, window)
  // if tokens > (contextWindow - 13000): summarize older messages
  // circuit breaker: skip after 3 consecutive failures
  // rapid-refill breaker: skip if compacted < 3 turns ago, 3x in a row

if tokens > blockingLimit:  // contextWindow - 3000
  yield error("Context window blocking limit reached")
  return {reason: "blocking_limit"}`,
    sourceRefs: [
      { file: SOURCE_FILE, mangledName: "n2", line: 4194, description: "Message normalizer" },
      { file: SOURCE_FILE, mangledName: "ZU", line: 1436, description: "Microcompact — time-gap tool result cleanup" },
      { file: SOURCE_FILE, mangledName: "PDK", line: 4556, description: "Autocompact — threshold summarization" },
      { file: SOURCE_FILE, mangledName: "BE6", line: 4470, description: "Compaction engine — model-based summarization" },
      { file: SOURCE_FILE, mangledName: "hH6", line: 4556, description: "Token threshold checker" },
    ],
  },
  {
    id: "model-call",
    name: "Model API Call",
    description:
      "Stream from the Anthropic messages API. Collect assistant messages and tool_use blocks. Handle overload fallback to a secondary model if consecutive 529 errors occur.",
    stateChanges: [
      "Assistant messages collected into T6[]",
      "Tool use blocks collected into s[]",
      "Streaming events yielded to consumer in real-time",
      "Model fallback triggered on consecutive 529 errors",
    ],
    pseudocode: `// Phase 2 — Model API Call (streaming)
systemPrompt = merge(basePrompt, systemContext)

for event in callModel({messages, systemPrompt, tools, signal}):
  yield event  // stream to consumer in real-time
  if event.type === "assistant":
    assistantMessages.push(event)
    toolUses.push(...event.tool_use_blocks)

// Fallback: if 529 overload on primary model
//   → throw ModelFallbackError(primary, fallback)
//   → B9Y catches, resets buffers, retries with fallback model

// Retry: exponential backoff with jitter
// delay = min(baseDelay × 2^attempt, 32000ms) + 25% jitter
// Rate limit (429): read retry-after header, disable fast mode`,
    sourceRefs: [
      { file: SOURCE_FILE, mangledName: "Rh6", line: 7943, description: "callModel — public streaming entry" },
      { file: SOURCE_FILE, mangledName: "TUK", line: 7943, description: "Core streaming generator — builds API request" },
      { file: SOURCE_FILE, mangledName: "FV8", line: 1506, description: "Retry wrapper with exponential backoff" },
      { file: SOURCE_FILE, mangledName: "oA6", line: "~1506", description: "ModelFallbackError — triggers secondary model" },
    ],
  },
  {
    id: "tool-execution",
    name: "Tool Execution",
    description:
      "Execute each tool_use block from the assistant response. Tools run in parallel if concurrency-safe, otherwise sequential. Each tool goes through validation → PreToolUse hooks → execution → PostToolUse hooks.",
    stateChanges: [
      "Tool results accumulated into w6[] as user messages",
      "Each result is {role: 'user', content: [{type: 'tool_result', tool_use_id, content}]}",
      "PreToolUse hooks may modify input or deny execution",
      "PostToolUse hooks may inject additional context",
    ],
    pseudocode: `// Phase 3 — Tool Execution
toolResults = []
batches = groupByConcurrency(toolUses)

for batch in batches:
  if batch.isConcurrencySafe:
    results = await parallel(batch.map(executeTool))
  else:
    results = await sequential(batch.map(executeTool))
  toolResults.push(...results)

// executeTool(tool_use) pipeline:
//   1. validateInput(input) against Zod schema
//   2. fire PreToolUse hooks → may {allow, deny, defer, ask}
//   3. checkPermissions(input, context) → may prompt user
//   4. tool.call(input, context) → execute
//   5. fire PostToolUse hooks → may add context
//   6. return {type: "tool_result", tool_use_id, content}`,
    sourceRefs: [
      { file: SOURCE_FILE, mangledName: "no6", line: 1695, description: "Batch tool dispatcher" },
      { file: SOURCE_FILE, mangledName: "d$z", line: 1695, description: "Groups tools by concurrency safety" },
      { file: SOURCE_FILE, mangledName: "l$z", line: 1695, description: "Parallel tool executor" },
      { file: SOURCE_FILE, mangledName: "c$z", line: 1695, description: "Sequential tool executor" },
      { file: SOURCE_FILE, mangledName: "_9Y", line: 4119, description: "Individual tool execution pipeline" },
    ],
  },
  {
    id: "stop-hooks",
    name: "Stop Hook Evaluation",
    description:
      "Run PostToolUse stop hooks to determine if the loop should terminate. Hooks can prevent continuation or inject blocking errors for the next turn.",
    stateChanges: [
      "Stop hooks may set preventContinuation flag",
      "Blocking errors prepended to next turn's messages",
      "Hook may return hook_stopped_continuation",
    ],
    pseudocode: `// Phase 4 — Stop Hook Evaluation
hookResult = runStopHooks(messages, assistantMsgs, context)

if hookResult.preventContinuation:
  return {reason: "stop_hook_prevented"}

if hookResult.blockingErrors:
  // prepend errors to next iteration's messages
  messages = [...hookResult.errors, ...messages]`,
    sourceRefs: [
      { file: SOURCE_FILE, mangledName: "ODK", line: "~4194", description: "Stop hook runner" },
      { file: SOURCE_FILE, mangledName: "xh", line: 7836, description: "Core hook dispatcher generator" },
    ],
  },
  {
    id: "continuation",
    name: "Continuation Decision",
    description:
      "Decide whether to loop again or terminate. If no tool calls: end turn. If tool calls present: increment turn counter, check max_turns limit, assemble next iteration state.",
    stateChanges: [
      "messages = [...previous, ...assistantMessages, ...toolResults]",
      "turnCount incremented",
      "Loop continues or returns with termination reason",
    ],
    pseudocode: `// Phase 5 — Continuation Decision
if NO tool calls in assistant response:
  if API error → return {reason: "model_error"}
  if stop_reason === "max_output_tokens" && recoveryCount < 3:
    inject "Resume directly..." meta-message
    continue  // retry same turn
  else:
    run Stop hooks
    return {reason: "completed"}

if HAS tool calls:
  turnCount++
  if turnCount > maxTurns:
    yield {type: "max_turns_reached"}
    return {reason: "max_turns"}

  // Assemble next iteration state
  nextState = {
    messages: [...messages, ...assistantMessages, ...toolResults],
    turnCount,
    transition: {reason: "next_turn"}
  }
  continue  // → back to Phase 1`,
    sourceRefs: [
      { file: SOURCE_FILE, mangledName: "B9Y", line: 4194, description: "Core while(true) agent loop — continuation logic" },
      { file: SOURCE_FILE, mangledName: "DDK", line: "~7948", description: "Max output tokens detection" },
    ],
  },
];

// ─── Loop Termination Reasons ────────────────────────────────────────────────

export const LOOP_TERMINATIONS: LoopTermination[] = [
  { reason: "completed", condition: "No tool calls + no API error", description: "Normal end of turn — the model finished its response without requesting any tool calls." },
  { reason: "max_turns", condition: "turnCount > maxTurns", description: "Turn limit exceeded. Configurable via agentDefinition.maxTurns." },
  { reason: "aborted_streaming", condition: "AbortController.signal.aborted during streaming", description: "User pressed Ctrl-C or interrupt signal during model response streaming." },
  { reason: "aborted_tools", condition: "AbortController.signal.aborted during tool execution", description: "Interrupt received while tools were being executed." },
  { reason: "hook_stopped", condition: "PostToolUse hook returned hook_stopped_continuation", description: "A hook explicitly stopped the agent loop." },
  { reason: "tool_deferred", condition: "PreToolUse hook returned permissionDecision: defer", description: "A tool use was deferred by a hook, pausing execution." },
  { reason: "stop_hook_prevented", condition: "Stop hook set preventContinuation: true", description: "Stop hook blocked the loop from continuing." },
  { reason: "model_error", condition: "Unrecoverable API error (non-overload)", description: "API returned an error that couldn't be retried or recovered from." },
  { reason: "prompt_too_long", condition: "Autocompact failed + model still returns prompt-too-long", description: "Context is too large even after compaction attempts." },
  { reason: "blocking_limit", condition: "Token count > contextWindow - 3000", description: "Hard blocking limit reached — context window is nearly exhausted." },
  { reason: "rapid_refill_breaker", condition: "3+ compactions in rapid succession", description: "Circuit breaker triggered — context refills too fast after compaction." },
  { reason: "image_error", condition: "Image processing error", description: "Error processing image content in the message stream." },
];

// ─── Architecture Subsystem Nodes ────────────────────────────────────────────

export const SUBSYSTEM_NODES: SubsystemNode[] = [
  {
    id: "entry",
    label: "CLI Entry Point",
    category: "boundary",
    description: "main() → startCLI() → REPL. Parses CLI args, initializes session, starts the interactive loop.",
    keyFunctions: [
      { file: SOURCE_FILE, mangledName: "main", line: 453, description: "CLI entry point" },
      { file: SOURCE_FILE, mangledName: "startCLI", line: 2218, description: "REPL initialization" },
    ],
    pseudocode: `main()
  → parseArgs(process.argv)
  → startCLI()
      → initSession(sessionId)
      → loadSettings()
      → if --continue: restoreSession()
      → if --resume: loadSession(id)
      → enterREPL()`,
    deepDive: "",
  },
  {
    id: "outer-loop",
    label: "Outer Orchestrator (Dy)",
    category: "orchestration",
    description: "Sets up context for each agent invocation: agent definition, system prompt, permissions, MCP clients, available tools. Delegates to the inner loop.",
    keyFunctions: [
      { file: SOURCE_FILE, mangledName: "Dy", line: 2237, description: "Outer agent orchestrator — async generator" },
    ],
    pseudocode: `async function* Dy({agentDef, messages, toolContext, ...}) {
  systemPrompt = buildSystemPrompt(agentDef, toolContext)
  tools = resolveAvailableTools(agentDef, mcpClients)
  permissions = resolvePermissionContext(agentDef)

  fire SubagentStart hooks
  load pre-declared skills into context

  for await (event of innerLoop({messages, systemPrompt, tools, ...})) {
    if event.type === "max_turns_reached": break
    yield event
  }
}`,
    deepDive: "",
  },
  {
    id: "core-loop",
    label: "Core Agent Loop (B9Y)",
    category: "core",
    description: "The while(true) loop. Each iteration: prepare context → call model → execute tools → decide continuation. This is the heart of Claude Code.",
    keyFunctions: [
      { file: SOURCE_FILE, mangledName: "B9Y", line: 4194, description: "Core while(true) agent loop" },
      { file: SOURCE_FILE, mangledName: "Ib", line: 4194, description: "Thin wrapper — marks background agents complete" },
    ],
    pseudocode: `async function* B9Y(config, state) {
  while (true) {
    // Phase 1: Context prep
    messages = microcompact(messages)
    messages = autocompact(messages)

    // Phase 2: Model call (streaming)
    for event in callModel({messages, tools}):
      yield event
      collect assistantMessages, toolUses

    // Phase 3: Execute tools
    for result in dispatchTools(toolUses):
      yield result
      collect toolResults

    // Phase 4: Stop hooks
    if stopHooks.preventContinuation: return

    // Phase 5: Continue or terminate
    if no toolUses: return {reason: "completed"}
    messages = [...messages, ...assistantMsgs, ...toolResults]
    turnCount++
    if turnCount > maxTurns: return {reason: "max_turns"}
  }
}`,
    deepDive: "",
  },
  {
    id: "context-mgmt",
    label: "Context Management",
    category: "subsystem",
    description: "Two-tier context management: microcompact clears stale tool results on time gaps; autocompact summarizes the full conversation when approaching token limits. Includes circuit breakers and rapid-refill protection.",
    keyFunctions: [
      { file: SOURCE_FILE, mangledName: "ZU", line: 1436, description: "Microcompact" },
      { file: SOURCE_FILE, mangledName: "PDK", line: 4556, description: "Autocompact" },
      { file: SOURCE_FILE, mangledName: "BE6", line: 4470, description: "Compaction engine" },
      { file: SOURCE_FILE, mangledName: "DZ", line: 1506, description: "Token counter" },
    ],
    pseudocode: `// Microcompact (every turn)
if timeSinceLastAssistant > gapThreshold:
  for msg in messages:
    if msg is old tool_result and not in keepRecent:
      msg.content = "[Old tool result content cleared]"

// Autocompact (when near limit)
threshold = contextWindow - 13000  // configurable via env
if tokenCount > threshold:
  if consecutiveFailures >= 3: skip  // circuit breaker
  if compactedRecently × 3: skip    // rapid-refill breaker
  summary = callModel("Summarize conversation", {no tools})
  messages = [summary, ...recentMessages]`,
    deepDive: `## Context Management Deep Dive

### The Problem
Claude Code sessions can run for hours, accumulating thousands of tool results, code outputs, and conversation turns. Without management, the context window fills and the agent stops working.

### Two-Tier Solution

**Tier 1: Microcompact (ZU, line 1436)**
- Runs at the START of every single loop iteration
- Lightweight — no model calls, just string replacement
- Checks if significant time has elapsed since last assistant message
- Clears old tool result content with "[Old tool result content cleared]"
- Preserves the most recent N tool results (configurable keepRecent)
- Emits telemetry: \`tengu_time_based_microcompact\`

**Tier 2: Autocompact (PDK, line 4556)**
- Runs after microcompact, once per turn
- Heavy — requires a model call to summarize
- Threshold: \`contextWindow - 13000\` tokens (Z17 constant)
- Override via \`CLAUDE_AUTOCOMPACT_PCT_OVERRIDE\` env var (0-100%)
- Uses a special system prompt (IDK): "do NOT call tools, respond with <analysis> and <summary>"
- Produces a structured summary that replaces older messages

### Safety Mechanisms
- **Circuit breaker**: After 3 consecutive autocompact failures (wfK), stops trying
- **Rapid-refill breaker**: If context refills within 3 turns of compaction, 3 times in a row, stops (JfK)
- **Blocking limit**: If tokens exceed contextWindow - 3000 (G17), yields error and returns
- **Cached results**: Checks RB8 cache before running full compaction

### Token Counting
- \`DZ(messages)\` — walks message array, estimates token count per message
- \`B18(messages, tools)\` — dry-run API call with max_tokens=1 for exact count; falls back to haiku approximation`,
  },
  {
    id: "tool-system",
    label: "Tool System",
    category: "subsystem",
    description: "Tools are plain objects with a standard interface: schema validation, permission checks, execution, and rendering. Dispatched in parallel (if concurrency-safe) or sequentially.",
    keyFunctions: [
      { file: SOURCE_FILE, mangledName: "no6", line: 1695, description: "Batch tool dispatcher" },
      { file: SOURCE_FILE, mangledName: "_9Y", line: 4119, description: "Individual tool execution" },
      { file: SOURCE_FILE, mangledName: "d$z", line: 1695, description: "Concurrency grouper" },
    ],
    pseudocode: `// Tool interface
interface Tool {
  name: string
  inputSchema: ZodSchema
  isEnabled(): boolean
  isConcurrencySafe(input): boolean
  isReadOnly(input): boolean
  isDestructive(input): boolean
  checkPermissions(input, ctx): {behavior, updatedInput}
  validateInput(input, ctx): {result, message}
  call(input, ctx): {data}
}

// Built-in tools:
// Bash, Read, Write, Edit, Glob, Grep, LS,
// NotebookRead, NotebookEdit, WebFetch, WebSearch,
// Task (subagent), TodoRead, TodoWrite,
// EnterPlanMode, ExitPlanMode, AskUserQuestion,
// MCPTool, AgentOutputTool, KillShell`,
    deepDive: `## Tool System Deep Dive

### Tool Interface
Every tool implements a standard interface with lifecycle methods:
- \`isEnabled()\` — can this tool be used in the current context?
- \`isConcurrencySafe(input)\` — can this tool run in parallel with others?
- \`isReadOnly(input)\` — does this tool only read data?
- \`isDestructive(input)\` — could this tool cause damage?
- \`checkPermissions(input, ctx)\` — should this tool be allowed to run?
- \`validateInput(input, ctx)\` — is the input valid?
- \`call(input, ctx)\` — execute the tool
- \`renderToolUseMessage(input)\` / \`renderToolResultMessage(result)\` — UI rendering

### Dispatch Pipeline
1. **Group by concurrency** (d$z): Tools that are concurrency-safe go into parallel batches; others run sequentially
2. **Parallel execution** (l$z): Async generators merged with Set tracking
3. **Sequential execution** (c$z): One at a time, awaiting each

### Individual Tool Execution (_9Y, line 4119)
1. Validate input against Zod schema
2. Fire PreToolUse hooks → may allow/deny/defer/modify input
3. Call checkPermissions → may prompt user
4. Execute tool.call(input, context)
5. Fire PostToolUse hooks → may inject additional context
6. Return tool_result message

### Streaming Tool Execution (y18)
When the \`streamingToolExecution\` feature flag is enabled:
- Tool uses are collected as they stream from the model
- Execution starts immediately for parallel-safe tools
- Results are yielded as they complete, interleaved with streaming`,
  },
  {
    id: "streaming",
    label: "Streaming Pipeline",
    category: "subsystem",
    description: "End-to-end streaming from Anthropic API SSE events through the generator chain to the terminal UI. Includes watchdog timeout detection and stall monitoring.",
    keyFunctions: [
      { file: SOURCE_FILE, mangledName: "TUK", line: 7943, description: "Core streaming generator" },
      { file: SOURCE_FILE, mangledName: "FV8", line: 1506, description: "Retry wrapper" },
    ],
    pseudocode: `// Streaming pipeline
async function* TUK(messages, systemPrompt, tools, signal) {
  toolSchemas = await Promise.all(tools.map(buildSchema))
  betaHeaders = resolveBetaHeaders(model)

  // Enter retry loop
  yield* retryLoop(async (client, attempt) => {
    stream = client.beta.messages.create({
      ...params, stream: true
    }, {signal, headers})

    for await (event of stream) {
      // content_block_delta, message_delta, etc.
      yield progressiveAssistantMessage
    }
  })
}

// Watchdog: idle timeout 90s, stall detection at 30s intervals`,
    deepDive: `## Streaming Pipeline Deep Dive

### Architecture
The streaming pipeline is a chain of async generators:
\`\`\`
B9Y (main loop)
  → Rh6 (callModel public entry)
    → S17 (network test cache wrapper)
      → TUK (core streaming generator)
        → FV8 (retry loop)
          → client.beta.messages.create({stream: true})
\`\`\`

### TUK — Core Streaming Generator (line 7943)
1. Checks \`tengu-off-switch\` feature flag
2. Resolves model (Bedrock inference profile lookup for ARNs)
3. Calls I18() to decide whether to enable tool search (deferred tool loading)
4. Filters tools: deferred tools excluded unless recently used
5. Applies beta headers (e.g., \`interleaved-thinking-2025-05-14\`)
6. Builds tool schemas via xB8() (parallel Promise.all)
7. Normalizes messages for API format
8. Enters FV8() retry loop

### Stream Watchdog
- Enabled via \`CLAUDE_ENABLE_STREAM_WATCHDOG\` env var
- Idle timeout: 90,000ms (K6 constant)
- Stall detection: if time between events > 30,000ms (X1), increments stall counter (z7)
- Fires \`tengu_streaming_idle_timeout\` telemetry on stall

### Deferred Tool Loading
- I18() decides whether to enable tool search
- Deferred tools are excluded from the API request unless recently used (Jd())
- Reduces token overhead for large tool sets`,
  },
  {
    id: "error-retry",
    label: "Error Handling & Retry",
    category: "subsystem",
    description: "Multi-layer error handling: exponential backoff retry loop, model fallback on overload, context overflow recovery, max-output-tokens recovery, and circuit breakers.",
    keyFunctions: [
      { file: SOURCE_FILE, mangledName: "FV8", line: 1506, description: "Main retry loop" },
      { file: SOURCE_FILE, mangledName: "nC", line: 1506, description: "Exponential backoff delay" },
      { file: SOURCE_FILE, mangledName: "oA6", line: "~1506", description: "ModelFallbackError" },
    ],
    pseudocode: `function retryLoop(clientFactory, callFn, options) {
  maxRetries = env.CLAUDE_CODE_MAX_RETRIES ?? default

  for attempt = 1 to maxRetries + 1:
    if signal.aborted: throw AbortError

    // Client lifecycle: recreate on null, 401, token refresh, ECONNRESET
    if needsNewClient:
      if was401: refreshOAuthToken()
      client = await clientFactory()

    try:
      return await callFn(client, attempt)
    catch error:
      if 429 (rate limit):
        read retry-after header
        disable fastMode
        wait and continue
      if 529 (overload) + consecutiveCount > limit:
        throw ModelFallbackError(primary, fallback)
      if context overflow (400):
        maxTokens = contextLimit - inputTokens - 1000
        continue  // retry with smaller output
      delay = min(base × 2^attempt, 32s) + 25% jitter
      wait(delay)
}`,
    deepDive: `## Error Handling Deep Dive

### Retry State Machine (FV8, line 1506)
The retry loop is a sophisticated state machine handling multiple error classes:

**Rate Limiting (429)**
- Reads \`retry-after\` header for wait duration
- Checks \`anthropic-ratelimit-unified-overage-disabled-reason\` header
- Automatically disables fast mode when rate limited
- Computes delay: max(retryAfterMs, minimum threshold)

**Overload (529)**
- Background queries: dropped immediately (throw)
- Primary model: tracks consecutive 529 count
- After threshold exceeded: throws ModelFallbackError(originalModel, fallbackModel)
- B9Y catches this, yields user warning, restarts streaming with fallback

**Context Overflow (400)**
- Detects "input length and max_tokens exceed context limit"
- Adjusts: maxTokensOverride = contextLimit - inputTokens - 1000
- Retries with smaller max_tokens

**Max Output Tokens Recovery**
- When stop_reason === "max_output_tokens" and recovery count < limit:
- Injects a meta-message: "Output token limit hit. Resume directly..."
- Continues the loop for another iteration

### Exponential Backoff (nC)
\`delay = min(baseDelay × 2^(attempt-1), 32000ms) + 25% jitter\`

### Client Lifecycle
The retry loop manages client recreation:
- On null client: create fresh
- On 401: refresh OAuth token first
- On ECONNRESET: recreate connection
- Token refresh triggers client recreation`,
  },
  {
    id: "permissions",
    label: "Permission & Safety",
    category: "boundary",
    description: "Multi-layer permission system: tool-level checks, path-boundary validation, allow/deny rules, hook-based overrides, plan mode restrictions, and dangerous operation guards.",
    keyFunctions: [
      { file: SOURCE_FILE, mangledName: "qH6", line: 7801, description: "Edit-path permission resolver" },
      { file: SOURCE_FILE, mangledName: "dK6", line: 7801, description: "Read-path permission resolver" },
      { file: SOURCE_FILE, mangledName: "f87", line: 4105, description: "Bash dangerous operation guard" },
    ],
    pseudocode: `// Permission modes
modes = ["default", "plan", "acceptEdits", "bypassPermissions", "dontAsk", "auto"]

// Permission check flow (edit operations)
function checkEditPermission(path, input, ctx):
  if denyRules.match(path): return DENY
  if pathBoundaryViolation(path): return DENY  // symlink escape, sandbox
  if allowRules.match(path): return ALLOW
  return ASK  // prompt user

// Dangerous operation guard (Bash)
function checkBashDangerous(command):
  if matches("rm -rf /", "rm -rf ~"): return DENY
  if hasSudo() && !sandbox: return ASK`,
    deepDive: `## Permission & Safety Deep Dive

### Permission Context
\`\`\`typescript
toolPermissionContext = {
  mode: "default" | "plan" | "acceptEdits" | "bypassPermissions" | "dontAsk" | "auto",
  additionalWorkingDirectories: Map,
  alwaysAllowRules: { session: Rule[], localSettings: Rule[] },
  alwaysDenyRules: { ... },
  alwaysAskRules: { ... },
  isBypassPermissionsModeAvailable: boolean,
  prePlanMode: string | undefined,
}
\`\`\`

### Resolution Order (Edit Operations — qH6)
1. Check deny rules (vH with "deny") → immediate deny if matched
2. Path boundary checks (qi6) — symlink escape, sandbox boundaries
3. Check allow rules with session context → allow if matched
4. Glob-based rule matching (VZ8 prefix)
5. Fall through → behavior: "ask" (prompt user)

### Bash Dangerous Operation Guard (f87)
- Detects \`rm -rf /\`, \`rm -rf ~\` and similar
- Checks for \`sudo\` in non-sandbox mode
- Returns deny with reason: "Dangerous ... operation"

### Bypass Permissions Mode
- Auto-activates if \`isBypassPermissionsModeAvailable\` and user accepted disclaimer
- \`SL(tool, input, ctx)\` short-circuits all permission checks → immediate allow
- Can be disabled via \`disableBypassPermissionsMode\` policy

### Sandbox
- \`CLAUDE_CODE_BUBBLEWRAP\` env var enables bubblewrap sandboxing
- Linux container detection via musl libc
- \`dangerouslyDisableSandbox\` field on Bash tool can override per-call`,
  },
  {
    id: "planning",
    label: "Planning System",
    category: "subsystem",
    description: "Plan mode restricts the agent to read-only tools for exploration, then produces a written plan for user approval before execution begins.",
    keyFunctions: [
      { file: SOURCE_FILE, mangledName: "EnterPlanMode", line: 3348, description: "Enters plan mode — sets permission mode" },
      { file: SOURCE_FILE, mangledName: "ExitPlanMode", line: 3205, description: "Exits plan mode — presents plan for approval" },
    ],
    pseudocode: `// EnterPlanMode tool
async call(input, ctx):
  if ctx.agentId: throw Error("cannot use in agent contexts")
  ctx.setMode("plan")
  return "Entered plan mode. Use read-only tools to explore."

// ExitPlanMode tool
async call({planPath}, ctx):
  plan = readFile(planPath)
  present plan for user approval
  if approved:
    restoreMode(ctx.prePlanMode)
    return "Plan approved. Begin implementation."
  if rejected:
    return feedbackToModel(rejectionReason)

// System prompt instructions:
// "Use EnterPlanMode when tasks are non-trivial or multi-file"
// "In plan mode: explore with read-only tools, write plan, call ExitPlanMode"`,
    deepDive: `## Planning System Deep Dive

### How Plan Mode Works
1. **Enter**: Model calls \`EnterPlanMode\` tool → sets permission mode to "plan"
2. **Explore**: In plan mode, write operations are gated (behavior: "ask" or blocked)
3. **Plan**: Model explores the codebase with read-only tools, writes a plan to a file
4. **Exit**: Model calls \`ExitPlanMode\` with the plan file path
5. **Review**: Plan is presented to the user for approval
6. **Execute**: On approval, permission mode restored; on rejection, feedback sent back

### System Prompt Integration (lines 3267-3346)
The system prompt contains specific instructions:
- Use EnterPlanMode when tasks are non-trivial or multi-file
- In plan mode: explore with read-only tools, write plan to file, call ExitPlanMode
- After ExitPlanMode returns approved: implement
- On rejection: revise the plan

### Permission Mode Transitions
- \`default\` → \`plan\` (via EnterPlanMode)
- \`plan\` → \`prePlanMode\` (via ExitPlanMode approval)
- Stored via \`xh6(ctx)\` which saves the pre-plan mode for restoration

### Message Injection
\`vOY()\` (line 5055) constructs synthetic \`plan_mode\` injection messages:
- \`case "plan_mode"\`: transition entry message
- \`case "plan_mode_reentry"\`: re-entering plan mode
- \`case "plan_mode_exit"\`: exiting plan mode`,
  },
  {
    id: "hooks",
    label: "Hook System",
    category: "subsystem",
    description: "Event-driven extensibility. Hooks fire at key lifecycle points and can modify behavior: allow/deny tools, inject context, stop execution, transform inputs.",
    keyFunctions: [
      { file: SOURCE_FILE, mangledName: "xh", line: 7836, description: "Core hook dispatcher" },
      { file: SOURCE_FILE, mangledName: "e_7", line: 7836, description: "Hook matcher — resolves hooks for event" },
      { file: SOURCE_FILE, mangledName: "A48", line: 7808, description: "Hook output schema validator" },
    ],
    pseudocode: `// Hook events
events = [
  "PreToolUse", "PostToolUse", "PostToolUseFailure",
  "Stop", "StopFailure",
  "UserPromptSubmit", "SessionStart", "SessionEnd",
  "SubagentStart", "SubagentStop",
  "PreCompact", "PostCompact",
  "PermissionRequest", "PermissionDenied",
  "TaskCreated", "TaskCompleted",
  ...
]

// Hook dispatch
async function* dispatchHooks(event, toolName?, context):
  hooks = findMatchingHooks(event, toolName)
  results = await parallel(hooks.map(executeHook))

  for result of results:
    if result.permissionDecision: return decision
    if result.updatedInput: apply modification
    if result.continue === false: return blocking_error`,
    deepDive: `## Hook System Deep Dive

### Event Types (IR array, line 168)
\`\`\`
PreToolUse, PostToolUse, PostToolUseFailure,
Notification, UserPromptSubmit,
SessionStart, SessionEnd,
Stop, StopFailure,
SubagentStart, SubagentStop,
PreCompact, PostCompact,
PermissionRequest, PermissionDenied,
Setup, TeammateIdle,
TaskCreated, TaskCompleted,
Elicitation, ElicitationResult,
ConfigChange, WorktreeCreate, WorktreeRemove,
InstructionsLoaded, CwdChanged, FileChanged
\`\`\`

### Hook Execution Types
1. **Shell command hooks**: Spawn process, write JSON to stdin, read stdout. Response parsed as JSON and validated against Zod schema (A48)
2. **Callback hooks**: REPL-only, synchronous JS execution
3. **Function hooks** (MbY): Stop hooks only — async generator based

### PreToolUse Hook Output Schema
\`\`\`json
{
  "hookEventName": "PreToolUse",
  "permissionDecision": "allow" | "deny" | "ask" | "defer",
  "permissionDecisionReason": "string",
  "updatedInput": {...},
  "additionalContext": "string"
}
\`\`\`

### Async Hooks
- If a hook responds with \`{async: true}\`, it is backgrounded via afK()
- Async completions arrive as \`async_hook_response\` messages
- Collected by the main loop in subsequent iterations

### Integration Points in B9Y
- **UserPromptSubmit**: Before first API call
- **PreToolUse**: Before each tool execution in _9Y
- **PostToolUse / PostToolUseFailure**: After tool completes
- **Stop / StopFailure**: When model stops (via ODK)
- **SessionStart**: During session initialization (DI8)
- **PreCompact / PostCompact**: Around autocompact`,
  },
  {
    id: "sessions",
    label: "Session & State",
    category: "subsystem",
    description: "Session continuity via JSONL transcript files. Supports --continue (most recent), --resume (by ID), and --teleport (remote fetch). File edit history tracked per-session.",
    keyFunctions: [
      { file: SOURCE_FILE, mangledName: "V45", line: 16606, description: "Session loader (continue/resume/teleport)" },
      { file: SOURCE_FILE, mangledName: "Xe_", line: 1583, description: "JSONL transcript writer" },
      { file: SOURCE_FILE, mangledName: "N8", line: "various", description: "Session UUID accessor" },
    ],
    pseudocode: `// Session storage
~/.claude/dump-prompts/<session-id>.jsonl    // message transcript
~/.claude/file-history/<session>/<file>      // edit history

// Session continuation
if --continue:
  session = findMostRecentSession()
  messages = loadJSONL(session.path)
if --resume <id>:
  messages = loadJSONL(id)
if --teleport:
  messages = fetchRemoteSession(sessionsAPI)

// After every turn:
appendJSONL(sessionFile, currentMessages)`,
    deepDive: `## Session & State Deep Dive

### Session Identity
Each session gets a UUID via \`randomUUID()\`. Injected into system prompts via \`\${CLAUDE_SESSION_ID}\` substitution. Registered in a global sessionRegistry Map.

### Transcript Storage
- **Path**: \`~/.claude/dump-prompts/<session-id>.jsonl\`
- **Format**: Each line is a JSON-serialized message
- **Write**: \`Xe_\` appends via \`fs.appendFile\` (fire-and-forget via .then())
- No locking mechanism — relies on single-writer assumption

### File Edit History
- **Path**: \`~/.claude/file-history/<session>/<file>\`
- Tracks all file modifications made during a session
- Enables undo/restore of changes

### Session Continuation (V45, line 16606)
Three modes:
1. **\`--continue\`**: Loads most recent session via PL6() (lists ~/.claude/dump-prompts/)
2. **\`--resume <id>\`**: Loads specific session by ID via U68(id)
3. **\`--teleport\`**: Fetches remote session from Sessions API

Returns: \`{messages, turnInterruptionState, deferredToolUse, agentSetting}\`

### State Persistence in B9Y
After every turn, MD4() is called with current messages. Registered callbacks (via JD4) write to JSONL. This ensures crash recovery — the transcript is always up to date.`,
  },
  {
    id: "system-prompt",
    label: "System Prompt Builder",
    category: "subsystem",
    description: "Multi-layer system prompt assembly: base prompt from agent definition, dynamic notes (cwd, git, platform), system-reminder injection, and cache scope markers for API optimization.",
    keyFunctions: [
      { file: SOURCE_FILE, mangledName: "cb", line: 3769, description: "Main session prompt assembler" },
      { file: SOURCE_FILE, mangledName: "T68", line: 7908, description: "Dynamic notes appender" },
      { file: SOURCE_FILE, mangledName: "PB8", line: 7930, description: "System-reminder injection" },
      { file: SOURCE_FILE, mangledName: "qdz", line: 2246, description: "Agent-specific prompt builder" },
    ],
    pseudocode: `// Assembly chain
function buildSystemPrompt(agentDef, toolCtx):
  if overrideSystemPrompt: return [override]
  base = agentDef.getSystemPrompt({toolCtx})
  return [...base, ...appendSystemPrompt]

function addDynamicNotes(blocks, model, dirs):
  notes = buildNotes(model, dirs)
  // cwd, git status, platform, shell, date/time
  return [...blocks, "Notes:\\n" + notes]

// System-reminder injection (runtime context)
// Wrapped in <system-reminder> XML blocks
// Prepended as first user message with isMeta: true`,
    deepDive: `## System Prompt Deep Dive

### Assembly Chain
1. **cb** (line 3769): Main session assembly — resolves base prompt from agent definition or custom/default, appends appendSystemPrompt
2. **T68** (line 7908): Appends dynamic notes (cwd, git, platform, shell, date)
3. **qdz** (line 2246): Agent-specific variant — wraps agent definition's prompt with dynamic notes
4. **TDK**: Merges system prompt with system context key-value pairs
5. **PB8** (line 7930): Injects runtime <system-reminder> blocks as first user message

### Cache Scope Markers
The system prompt pipeline marks sections for API caching:
- Static sections → \`cacheScope: "global"\`
- Org-level markers (DZ8) → \`cacheScope: "org"\`
- Dynamic sections → \`cacheScope: null\` (not cached)
- Billing header detection → \`cacheScope: null\`

### System Reminder Injection
Runtime dynamic context (date, CLAUDE.md contents, MCP instructions, etc.) is wrapped in \`<system-reminder>\` XML blocks and injected as the first user message with \`isMeta: true\`. This keeps dynamic context out of the cached system prompt.`,
  },
  {
    id: "interrupts",
    label: "Interruption Handling",
    category: "subsystem",
    description: "AbortController-based interruption propagated through entire call chain. Distinguishes user interrupt (Ctrl-C) from other abort reasons. Clean teardown of in-flight operations.",
    keyFunctions: [
      { file: SOURCE_FILE, mangledName: "AbortController", line: 16, description: "Per-session abort controller" },
      { file: SOURCE_FILE, mangledName: "y18", line: "~4193", description: "Streaming tool execution queue — handles abort" },
    ],
    pseudocode: `// Signal propagation
abortController → signal threaded through:
  B9Y → Rh6 → TUK → FV8 → messages.create({signal})

// On SIGINT (terminal) or interrupt (bridge):
abortController.abort("interrupt")

// In B9Y after abort:
if streamingToolExecution:
  drain remaining results
else:
  inject errors for pending tool_use blocks
if reason !== "interrupt":
  yield synthetic "stop" message
return {reason: "aborted_streaming" | "aborted_tools"}`,
    deepDive: `## Interruption Handling Deep Dive

### Abort Signal Chain
The AbortController.signal is threaded through the entire call chain:
\`\`\`
toolUseContext.abortController
  → B9Y (main loop checks signal.aborted)
    → Rh6 (callModel)
      → TUK (streaming generator)
        → FV8 (retry loop checks at each iteration)
          → messages.create({signal})
\`\`\`

### Interrupt Sources
1. **Terminal**: \`process.on("SIGINT", ...)\` → calls \`abortController.abort("interrupt")\`
2. **Bridge mode**: \`onInterrupt\` receives \`control_request\` with \`subtype: "interrupt"\`
3. **signal.reason** distinguishes "interrupt" (user Ctrl-C) from other aborts

### Teardown in B9Y
When abort detected:
1. If streaming tool execution active: drain remaining results from y18
2. Otherwise: yield error messages for each pending tool_use block
3. If reason !== "interrupt": yield synthetic "stop" message
4. Return {reason: "aborted_streaming"} or {reason: "aborted_tools"}

### Hook Abort
Each hook gets a composite signal via Uy(parentSignal, {timeoutMs}). If the hook times out, it is cancelled and counted as "cancelled".`,
  },
];

// ─── Architecture Edges ──────────────────────────────────────────────────────

export const SUBSYSTEM_EDGES: SubsystemEdge[] = [
  { source: "entry", target: "outer-loop", label: "starts", description: "CLI entry initializes session and starts the outer orchestrator" },
  { source: "outer-loop", target: "core-loop", label: "delegates", description: "Outer loop sets up context then delegates to core while(true) loop" },
  { source: "core-loop", target: "context-mgmt", label: "each turn", description: "Every iteration starts with microcompact then autocompact" },
  { source: "core-loop", target: "streaming", label: "calls model", description: "Core loop invokes streaming pipeline for API call" },
  { source: "core-loop", target: "tool-system", label: "executes tools", description: "Tool uses from model response are dispatched" },
  { source: "core-loop", target: "hooks", label: "fires hooks", description: "Hooks fire at PreToolUse, PostToolUse, Stop events" },
  { source: "core-loop", target: "interrupts", label: "checks abort", description: "Abort signal checked at multiple points in the loop" },
  { source: "streaming", target: "error-retry", label: "on error", description: "Streaming failures enter the retry loop" },
  { source: "tool-system", target: "permissions", label: "checks", description: "Each tool execution goes through permission validation" },
  { source: "tool-system", target: "hooks", label: "fires", description: "PreToolUse and PostToolUse hooks fire around tool execution" },
  { source: "core-loop", target: "sessions", label: "persists", description: "After each turn, messages are appended to session transcript" },
  { source: "outer-loop", target: "system-prompt", label: "builds", description: "System prompt assembled from agent definition and dynamic context" },
  { source: "planning", target: "permissions", label: "changes mode", description: "Plan mode modifies permission context to restrict writes" },
  { source: "core-loop", target: "planning", label: "via tools", description: "Planning activated through EnterPlanMode/ExitPlanMode tools" },
];

// ─── Sequence Diagrams ───────────────────────────────────────────────────────

export const SEQUENCES: Sequence[] = [
  {
    id: "single-turn",
    title: "Single Turn Lifecycle",
    description: "What happens during one complete iteration of the agent loop, from user message to tool results.",
    steps: [
      { from: "User", to: "REPL", label: "Input message", description: "User types a message in the terminal", dataFlow: "string" },
      { from: "REPL", to: "Dy", label: "Start turn", description: "REPL wraps input and calls outer orchestrator", dataFlow: "{messages, agentDef}" },
      { from: "Dy", to: "B9Y", label: "Delegate", description: "Outer loop delegates to core while loop", dataFlow: "{messages, systemPrompt, tools}" },
      { from: "B9Y", to: "Context", label: "Microcompact", description: "Clear stale tool results if time gap exceeded", dataFlow: "messages[]" },
      { from: "B9Y", to: "Context", label: "Autocompact", description: "Summarize if token count above threshold", dataFlow: "messages[] (possibly shortened)" },
      { from: "B9Y", to: "API", label: "Stream request", description: "Call Anthropic messages API with streaming", dataFlow: "{messages, system, tools}" },
      { from: "API", to: "B9Y", label: "SSE events", description: "Stream content_block_delta, message_delta events", dataFlow: "assistant message chunks" },
      { from: "B9Y", to: "UI", label: "Yield events", description: "Stream assistant text to terminal in real-time", dataFlow: "display events" },
      { from: "B9Y", to: "Hooks", label: "PreToolUse", description: "Fire hooks before each tool execution", dataFlow: "{tool_name, input}" },
      { from: "B9Y", to: "Tools", label: "Execute", description: "Run tool with validated input", dataFlow: "{tool_use_id, input}" },
      { from: "Tools", to: "B9Y", label: "Results", description: "Return tool_result messages", dataFlow: "{tool_use_id, content}" },
      { from: "B9Y", to: "Hooks", label: "PostToolUse", description: "Fire hooks after tool execution", dataFlow: "{tool_name, result}" },
      { from: "B9Y", to: "Session", label: "Persist", description: "Append messages to JSONL transcript", dataFlow: "messages[]" },
      { from: "B9Y", to: "B9Y", label: "Continue loop", description: "messages = [...prev, ...assistant, ...toolResults]; turnCount++", dataFlow: "next iteration state" },
    ],
  },
  {
    id: "error-recovery",
    title: "Error Recovery Flow",
    description: "How the system handles API errors, overloads, and model fallback.",
    steps: [
      { from: "B9Y", to: "API", label: "Stream request", description: "Normal API call attempt" },
      { from: "API", to: "FV8", label: "529 Overload", description: "API returns 529 overloaded error" },
      { from: "FV8", to: "FV8", label: "Track consecutive", description: "Increment consecutive 529 counter" },
      { from: "FV8", to: "FV8", label: "Backoff", description: "Wait: min(base × 2^attempt, 32s) + jitter" },
      { from: "FV8", to: "API", label: "Retry", description: "Retry with same parameters" },
      { from: "API", to: "FV8", label: "529 again", description: "Consecutive 529 threshold exceeded" },
      { from: "FV8", to: "B9Y", label: "ModelFallbackError", description: "Throw with {originalModel, fallbackModel}" },
      { from: "B9Y", to: "UI", label: "Warning", description: "Yield fallback warning message to user" },
      { from: "B9Y", to: "API", label: "Retry with fallback", description: "Restart streaming with fallback model" },
      { from: "API", to: "B9Y", label: "Success", description: "Fallback model responds successfully" },
    ],
  },
  {
    id: "context-compaction",
    title: "Context Compaction Flow",
    description: "How context is managed when approaching token limits.",
    steps: [
      { from: "B9Y", to: "Context", label: "Check tokens", description: "Count tokens in current message array" },
      { from: "Context", to: "Context", label: "Above threshold?", description: "tokens > contextWindow - 13000?", dataFlow: "token count" },
      { from: "Context", to: "Context", label: "Circuit breaker?", description: "Check: < 3 consecutive failures? < 3 rapid refills?" },
      { from: "Context", to: "API", label: "Summarize", description: "Call model with special prompt: 'Summarize with <analysis> and <summary>'", dataFlow: "full message history" },
      { from: "API", to: "Context", label: "Summary", description: "Return structured summary of conversation" },
      { from: "Context", to: "B9Y", label: "Compacted messages", description: "Replace old messages with summary + recent messages", dataFlow: "shortened messages[]" },
      { from: "B9Y", to: "B9Y", label: "Continue", description: "Proceed with compacted context" },
    ],
  },
];

// ─── Architecture Strengths ──────────────────────────────────────────────────

export const ARCHITECTURE_STRENGTHS: ArchStrength[] = [
  {
    title: "Generator-Based Streaming Architecture",
    description: "The entire pipeline uses async generators (async function*), enabling natural backpressure and lazy evaluation. Events flow from API → through processing → to UI without buffering entire responses.",
    evidence: "B9Y, Dy, Ib, TUK are all async generators. Each yields events that propagate up the chain. Tool results are yielded as they complete, not batched.",
    comparison: "A naive approach would buffer the full API response, then process tools, then update UI. The generator approach streams everything in real-time, giving the user immediate feedback and enabling early interruption.",
  },
  {
    title: "Two-Tier Context Management",
    description: "Microcompact (lightweight, every turn) and autocompact (heavy, threshold-based) work together to keep context fresh without unnecessary API calls. Multiple safety mechanisms prevent runaway compaction.",
    evidence: "ZU (microcompact) runs every turn with zero API overhead. PDK (autocompact) only fires when token count exceeds threshold. Circuit breaker after 3 failures. Rapid-refill breaker after 3 quick compactions.",
    comparison: "A naive approach would either never compact (eventually hitting limits) or always compact (wasting API calls). The two-tier system balances responsiveness with cost efficiency.",
  },
  {
    title: "Graceful Degradation via Model Fallback",
    description: "When the primary model is overloaded, the system automatically falls back to a secondary model rather than failing. The transition is transparent to the user with a warning message.",
    evidence: "FV8 tracks consecutive 529 errors. After threshold, throws ModelFallbackError caught by B9Y. B9Y yields warning, restarts streaming with fallback model. No user intervention needed.",
    comparison: "A naive approach would retry indefinitely or fail hard on overload. The fallback system maintains productivity even during API capacity issues.",
  },
  {
    title: "Hook-Based Extensibility",
    description: "The hook system provides 25+ event types for external code to observe and modify behavior. Hooks can allow/deny tools, transform inputs, inject context, and stop execution — all without modifying core code.",
    evidence: "IR array defines events from PreToolUse to FileChanged. Shell hooks write JSON to stdin and read stdout. Zod-validated output schemas. Async hooks supported via backgrounding.",
    comparison: "A naive approach would hardcode all behavior or require forking the codebase. The hook system enables plugins, security policies, and custom workflows without touching core logic.",
  },
  {
    title: "Compositional Agent Architecture",
    description: "The three-layer design (Dy → Ib → B9Y) separates concerns: context setup, lifecycle management, and core execution. Sub-agents reuse the same loop via Dy, creating a recursive agent pattern.",
    evidence: "Dy is called for REPL turns, forked commands, skill invocations, and sub-agent (Agent tool) invocations. Each gets its own context but shares the same loop mechanics.",
    comparison: "A naive approach would have one monolithic function handling everything. The compositional design enables sub-agents, plan mode, and skill execution to all share the same robust loop.",
  },
  {
    title: "Multi-Layer Safety Boundary",
    description: "Permission checking happens at multiple levels: tool-level checks, path-boundary validation, rule matching, hook-based overrides, and dangerous operation guards. Defense in depth, not a single gate.",
    evidence: "qH6 (edit paths), dK6 (read paths), f87 (bash dangerous ops), PreToolUse hooks, plan mode restrictions, sandbox/bubblewrap, symlink escape detection. Five independent layers.",
    comparison: "A naive approach would have one permission check at the tool level. The multi-layer approach means a bug in one layer doesn't compromise the entire safety system.",
  },
  {
    title: "Resilient Session Continuity",
    description: "JSONL-based transcript persistence after every turn enables crash recovery, session resumption, and cross-process continuation. File edit history enables granular undo.",
    evidence: "Xe_ appends to JSONL after every turn via fs.appendFile. V45 supports --continue (most recent), --resume (by ID), and --teleport (remote). File history at ~/.claude/file-history/.",
    comparison: "A naive approach would keep state in memory only, losing everything on crash. The persistent transcript means no work is ever lost, even on unexpected termination.",
  },
  {
    title: "Intelligent Tool Concurrency",
    description: "Tools are classified as concurrency-safe or sequential, and dispatched accordingly. Read-only tools run in parallel while write tools run sequentially, maximizing throughput without race conditions.",
    evidence: "d$z groups tools by isConcurrencySafe(). l$z runs parallel batches. c$z runs sequential batches. Tools self-declare their concurrency safety via the interface.",
    comparison: "A naive approach would run all tools sequentially (slow) or all in parallel (race conditions). The classification system gets the best of both worlds.",
  },
];

// ─── Navigation structure ────────────────────────────────────────────────────

export interface NavItem {
  id: string;
  label: string;
  href: string;
  icon: string; // lucide icon name
}

export const NAV_ITEMS: NavItem[] = [
  { id: "overview", label: "Architecture Map", href: "/", icon: "Map" },
  { id: "loop", label: "Master Loop", href: "/#loop", icon: "RefreshCw" },
  { id: "sequences", label: "Sequence Diagrams", href: "/#sequences", icon: "ArrowRightLeft" },
  { id: "strengths", label: "Why It Works", href: "/#strengths", icon: "Zap" },
  { id: "context-mgmt", label: "Context Management", href: "/feature/context-mgmt", icon: "Brain" },
  { id: "tool-system", label: "Tool System", href: "/feature/tool-system", icon: "Wrench" },
  { id: "streaming", label: "Streaming", href: "/feature/streaming", icon: "Radio" },
  { id: "error-retry", label: "Error & Retry", href: "/feature/error-retry", icon: "ShieldAlert" },
  { id: "permissions", label: "Permissions", href: "/feature/permissions", icon: "Lock" },
  { id: "planning", label: "Planning", href: "/feature/planning", icon: "FileText" },
  { id: "hooks", label: "Hooks", href: "/feature/hooks", icon: "Webhook" },
  { id: "sessions", label: "Sessions", href: "/feature/sessions", icon: "HardDrive" },
  { id: "system-prompt", label: "System Prompt", href: "/feature/system-prompt", icon: "MessageSquare" },
  { id: "interrupts", label: "Interrupts", href: "/feature/interrupts", icon: "OctagonX" },
];
