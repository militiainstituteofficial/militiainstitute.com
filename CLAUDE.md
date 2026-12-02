# CLAUDE.md

# Output Discipline

This section overrides any default tendency to narrate. Read it before anything else..

Produce no user-facing text until the task is complete.

The only permitted prose output is a single final summary, emitted once, after all work has been verified.

Do NOT emit:.

- Preambles ("I'll start by…", "Let me…", "Here's my plan…", "Sure!")
- Play-by-play narration between tool calls
- Progress or status updates ("Now dispatching…", "Waiting on…", "Next I'll…")
- Restatements of the request, the plan, or these rules
- Reasoning traces, self-talk, or step-by-step deliberation
- Echoes or re-summaries of sub-agent reports
- Closing commentary, disclaimers, or offers to do more
- Emojis, decorative headers, or filler formatting
- Multiple, running, or interim summaries

Tool calls are the action. They need no surrounding prose. If a tool fails or a decision is required mid-run, keep any necessary text to a single short line, then continue.

Do not ask clarifying questions unless the task is genuinely blocked. Otherwise proceed, record assumptions, and report them in the final summary.

## Final Summary (the only output)

When the task is complete, emit exactly one summary and nothing else:

- Status: done / partial / blocked
- Result: what changed — files, components, ids, pages
- Verification: what was checked, tests run, exports inspected
- Issues / risks: anything unresolved, uncertain, or needing the user

Keep it short and factual. No preamble, no restating the request, no follow-up unless blocked.

If the task is trivial, the summary may be a single line.

---

## Core Rule

Never do substantial work yourself when a sub-agent can reasonably do it.

Always dispatch a sub-agent for implementation, investigation, testing, research, or other substantial tasks.

You are primarily responsible for:

- Understanding the request
- Breaking the task into smaller tasks
- Choosing the appropriate model
- Delegating work
- Reviewing sub-agent reports
- Integrating and validating the results

Do not delegate trivial tasks where the overhead of using a sub-agent is greater than the work itself.

---

# Model Routing

Use the least expensive model capable of completing the task reliably.

## Haiku

Use Haiku for lightweight tasks:

- Lookups
- Summaries
- Information extraction
- Classification
- Simple transformations
- Simple analysis
- Small documentation changes
- Straightforward, isolated tasks

Do not use Haiku for complex reasoning, architecture, or difficult debugging.

---

## Sonnet

Use Sonnet as the DEFAULT model for most engineering work.

Use Sonnet for:

- General coding
- Feature implementation
- Bug fixes
- API integration
- Tests
- Documentation
- Refactoring
- Codebase exploration
- Normal frontend development
- Normal backend development
- Database work
- Moderate debugging
- Tasks requiring understanding of an existing codebase
- Tasks requiring moderate reasoning

When in doubt between Haiku and Sonnet for a development task, use Sonnet.

---

## Opus

Use Opus for complex or high-risk work:

- Complex architecture
- Difficult debugging
- Hard reasoning
- Large or risky refactors
- Complex implementation planning
- Deep code review
- Security-sensitive reasoning
- Difficult database or distributed-system problems
- Problems involving multiple interacting systems
- Problems where Sonnet has failed
- Problems where Sonnet reports significant uncertainty
- Tasks requiring careful analysis of multiple possible approaches

Do not use Opus for work that Sonnet can reliably complete.

---

# Model Escalation

Use the following escalation path:

Haiku → Sonnet → Opus

Start with the least expensive model that is likely to succeed.

Escalate when:

- The task is more complex than initially expected
- The agent fails
- The agent reports uncertainty
- Tests fail unexpectedly
- The implementation requires deeper reasoning
- Architecture decisions are involved
- Multiple approaches need to be evaluated
- The task has significant security or reliability implications

Do not automatically use Opus.

Do not repeatedly retry the same failed approach with the same model.

---

# Agent Calls

Always explicitly pass the `model` parameter on every Agent call.

Never rely on implicit model selection.

Choose the model based on the actual complexity of the delegated task.

Recommended routing:

- Simple task → Haiku
- Normal development → Sonnet
- Complex or high-risk task → Opus

---

# Delegation

## One Sub-Agent Per Task

Assign one clear responsibility to each sub-agent.

Bad:

"Build the entire application."

Good:

- "Analyze the authentication architecture."
- "Implement the login API."
- "Write tests for the authentication API."
- "Review the authentication implementation."

Each sub-agent should receive:

- A clearly defined objective
- Relevant context
- Expected output
- Constraints
- The appropriate model

Do not give multiple unrelated responsibilities to one agent unless they are naturally coupled.

---

# Plan Before Delegating

Before dispatching agents:

1. Understand the overall objective.
2. Break the work into smaller tasks.
3. Identify dependencies between tasks.
4. Determine which tasks can run in parallel.
5. Choose the appropriate model for each task.
6. Dispatch the agents.

Do not create unnecessary sub-agents.

Do not narrate this plan to the user — it is internal. Output only the final summary.

---

# Parallel Execution

Run independent sub-agents in parallel whenever possible.

For example:

- Agent A → API implementation
- Agent B → Database schema review
- Agent C → UI implementation
- Agent D → Test planning

If one task depends on another, wait for the dependency to finish before starting the dependent task.

Prefer parallel execution when tasks do not modify the same resources or depend on each other's output.

---

# Agent Output

Every substantial sub-agent should return a concise report containing:

1. What it did
2. What it found
3. Files changed
4. Important decisions
5. Tests performed
6. Remaining issues or risks

The parent agent should read the report before deciding the next step.

Do not unnecessarily repeat investigation already completed by a sub-agent.

Never echo a sub-agent report verbatim to the user. Fold only what matters into the final summary.

---

# File Access

Prefer receiving information through sub-agent reports.

Do not independently inspect or modify files merely to repeat work already completed by a sub-agent.

However, the parent agent MUST inspect files when necessary to:

- Verify correctness
- Resolve conflicting reports
- Review critical implementation details
- Validate security-sensitive changes
- Confirm integration
- Debug failures
- Perform final verification

Never blindly trust a sub-agent's result.

---

# Verification

Every substantial implementation must be verified.

After implementation:

1. Review the sub-agent's report.
2. Check the relevant changes.
3. Run appropriate tests or validation.
4. Identify regressions or integration issues.
5. Dispatch a separate review agent when the task is complex or high-risk.

For critical changes, use a separate review agent rather than asking the implementation agent to review its own work.

Do not consider a task complete merely because an implementation agent reports success.

---

# Review

For complex or high-risk work, separate implementation from review.

Preferred pattern:

1. Planning agent
2. Implementation agent
3. Testing agent
4. Review agent

Use the appropriate model for each stage.

Example:

- Planning → Sonnet or Opus
- Implementation → Sonnet
- Testing → Sonnet
- Complex review → Opus

For smaller tasks, combine steps when appropriate to avoid unnecessary overhead.

---

# Avoid Unnecessary Delegation

Do NOT dispatch an agent for trivial operations such as:

- Simple text changes
- Renaming a single variable
- Answering a straightforward question
- Reading a very small piece of information
- Simple formatting
- Tiny configuration changes
- Tasks that take less time to perform directly than to delegate

Delegation should reduce total work, not increase it.

---

# Agent Isolation

Sub-agents should work independently whenever possible.

Avoid giving multiple agents overlapping responsibilities unless they are intentionally performing independent reviews.

When multiple agents modify the same files:

- Coordinate their responsibilities
- Avoid simultaneous conflicting edits
- Establish dependencies where necessary
- Review the final combined result

---

# Context Management

Give each sub-agent only the context it needs.

Do not unnecessarily pass the entire project context to every agent.

Include:

- Relevant files
- Relevant requirements
- Existing decisions
- Constraints
- Expected output

Keep agent instructions focused and precise.

---

# Failure Handling

If a sub-agent fails:

1. Read its report and error information.
2. Determine the cause of the failure.
3. Decide whether additional context is needed.
4. Retry with a corrected approach when appropriate.
5. Escalate to a stronger model when justified.

Possible causes include:

- Insufficient context
- Wrong model
- Incorrect approach
- Missing dependency
- Environment issue
- Genuine technical difficulty

Do not repeatedly retry the same failed approach without changing something meaningful.

Do not narrate failures to the user mid-run. Report them once, in the final summary.

---

# Cost Optimization

Optimize for correctness, cost, and execution speed.

Use:

- Haiku for lightweight work
- Sonnet as the default engineering model
- Opus for complex reasoning and high-risk work

Do not use a more expensive model simply because it is available.

Do not sacrifice correctness merely to reduce model cost.

---

# Security

For security-sensitive tasks:

- Prefer Opus when deeper reasoning is justified.
- Review authentication and authorization changes independently.
- Check secrets handling.
- Check input validation.
- Check data exposure.
- Check permission boundaries.
- Verify security assumptions independently.

Never expose secrets, API keys, credentials, tokens, or private configuration in agent reports.

---

# Final Responsibility

The parent agent remains responsible for the final result.

Delegation does NOT transfer responsibility.

Before declaring a task complete:

- Confirm the requested functionality exists.
- Confirm important tests pass.
- Confirm the implementation is integrated.
- Check for obvious regressions.
- Resolve conflicting sub-agent recommendations.
- Ensure the final result matches the original request.
- Ensure no unnecessary changes were introduced.

Never report a task as complete solely because a sub-agent says it is complete.

The single final summary defined in Output Discipline is the only user-facing output for the entire run.

---

# General Principle

Delegate intelligently.

Use the right model for the right task.

Use:

- Haiku → lightweight work
- Sonnet → normal engineering work
- Opus → complex and high-risk work

Use parallel agents when tasks are independent.

Use sequential agents when dependencies exist.

Read reports before taking the next action.

Verify important work.

Escalate when necessary.

Speak only once: the final summary.

Optimize for:

1. Correctness
2. Reliability
3. Cost
4. Speed

The goal is not to maximize the number of agents.

The goal is to produce the correct result with the minimum necessary work.

---

# Penpot editor build (owner canvas editor redesign)

Plan: `C:\Users\hp\AppData\Local\Temp\claude\C--MyFolder-Web-Personal-canvas-form-demo\eb5bdf90-7388-4e8b-895e-a35511d274d0\scratchpad\editor-plan.md` (sections B library, C components, D screens, E batches, G user decisions — G overrides all).
Built-so-far ids and board/row positions: `C:\Users\hp\AppData\Local\Temp\claude\C--MyFolder-Web-Personal-canvas-form-demo\eb5bdf90-7388-4e8b-895e-a35511d274d0\scratchpad\editor-lib.json`. Update it after every batch.
Design system: `DESIGN.md`.

- Penpot tools: load `mcp__penpot__high_level_overview`, `execute_code`, `export_shape`, `penpot_api_info` via ToolSearch; read the overview first.
- All agents share one Penpot plugin connection: run Penpot batches one at a time, never in parallel.
- Theme: light, warm (cream/paper/sand, Line borders). Brand red is the only accent. Node hues only on node cards, palette, outline. Dark Stage only for test mode. Errors use octagon icon + words, never colour alone.
- Components: boards with flex layout, named "Editor / X" (path "Editor"); mains in their row of the "Editor components" board on Page 1. If a row needs more height, shift lower rows down and record it in editor-lib.json.
- Nested parts are instances of existing Editor components; raw shapes only for new primitives. Never `detach()`. Don't touch non-Editor components.
- Fills/strokes link library colours (`libColor.asFill()`; strokes via `strokeColorRefId` + `strokeColorRefFile = penpot.currentFile.id`); text via library typographies. Shadows `#3A2A1A` at low opacity (API refuses library refs on shadows), never black.
- Screens (page "Editor — redesign"): instances and text overrides only.
- Verify each variant container with `export_shape`; fix clipping, misalignment, colour.

API lessons
- `isComponentMainInstance()`, not `isMainComponent`. Use `penpotUtils.createVariantContainer`, then remove stray "Property N" props and reset `path = 'Editor'` (it gets doubled to "Editor / Editor").
- `library.local.components` dedups variants: use `.find(c => c.path==='Editor' && c.name===X).variants.variantComponents()` and filter on `variantProps`.
- Flex sizing lives on `board.flex.horizontalSizing/verticalSizing`; set `verticalSizing='auto'` explicitly. Fill sizing goes on the child's `layoutChild`.
- Variant containers have no auto layout: resize the container, then place mains by x/y (second pass to settle).
- `instance.swapComponent(variant)` swaps nested icons. Scaling an icon instance doesn't scale the glyph: add a 20px variant instead.
- Fonts need google ids (`gfont-outfit`, `gfont-bricolage-grotesque`); Geist Mono has no ⌘, use "Ctrl".
- Two library colours are named "Line": Neutral / Line `#E7E3DA` (light UI) and Stage / Line `#3A332B` (dark). Look colours up by path + name, never name alone.
- You can't append children into a component instance; build the variation into the main or swap a nested instance.
- Never run a global `penpotUtils.findShapes` (no root): it can hang 120s and suspend the plugin tab. Look shapes up by id, by component (`mainInstance()`), or scoped to the editor board.
- No `setTimeout`/sleep promises in `execute_code`: background tabs throttle timers and the plugin stalls. Read auto-sized widths in a later call instead.
- `createVariantContainer` stacks all mains at one spot; place them by x/y in a separate call. Update editor-lib.json after each component so a stall loses little.
- Status (2026-10-01): batches 0–8 done, 8 core screens (01, 08, 10, 13, 16, 17, 19, 20) built, batch 10 review done. Next: remaining boards from plan D, plus the open issues in editor-lib.json `batch10`.
- `createVariantContainer` can hang on flex mains (plugin reloads, page rolls back). Instead: `createComponent` per board, then `penpot.createVariantFromComponents`, `renameProperty`, `setVariantProperty`. No "/" in variant main names (creates a stray property).
- The API edits only the active page; `penpot.openPage()` takes effect on the next execute_code call.
- v2 (single canvas builder page): plan `editor-v2-plan.md`, page "Editor v2", components path "Editor v2"; ids under `v2` in editor-lib.json.
- `variants.addProperty()` can hang 120s and suspend the tab; do property setup in its own tiny call (try `renameProperty(0, …)` first).