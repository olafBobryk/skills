# Decisions, research and design

The owner thread follows this procedure with [Main thread](README.md). Check intent through grilling first, offer deeper research/design when useful, grill remaining choices, then carry accepted outcomes into Spec Kit. Existing answers count: an intent check can be a brief confirmation. Routine fact-finding is part of ordinary work; a separate comprehensive investigation requires opt-in. An explicit research/design request supplies that opt-in for its stated scope.

## Find the record before asking

Read relevant project context, existing specs and `docs/discussions/README.md` when present. Reuse the owning record. Feature requirement clarification belongs in its native spec; feature technical decisions belong in its research/plan records. Pre-feature and project-wide choices belong in a topic discussion. Do not create another record for an answer already owned elsewhere.

For the first such topic, create `docs/discussions/<topic>/discussion.md` and a small `docs/discussions/README.md` index. Create the index with real entries, never empty setup paperwork. Link it from AGENTS.md and README.md. Each entry gives the topic, whether questions remain, and links to the discussion and resulting specs; it does not repeat answers. Use a concise descriptive topic name and retain the path once other records link to it.

The topic folder holds `research.md` only if deeper research actually runs. Keep topic investigations here; native feature `research.md` remains owned by Spec Kit. Reuse suitable existing repo discussion locations instead of relocating their history.

## Record every material answer

Use the pinned `rpi` design discussion shape below, adding sections as the work warrants. Initial intent grilling need not invent a proposed architecture or implementation patterns. Put unanswered questions under Design Questions. Put explicitly answered questions under Resolved Design Questions. Only the user can select material choices; unclear answers remain open.

```markdown
# <Topic>

## Summary of the Request
## Current State
## Desired End State
## Scope
## Proposed End State Architecture
## Design Questions
## Resolved Design Questions
## Patterns to Follow
```

For each question, retain its meaningful alternatives and the evidence needed to understand them. On acceptance, save the answer before the next dependent question or work step. Record:

- The question and chosen outcome, distinguishing the user's wording from the agent's interpretation.
- Answer date, who answered and a source link or honest source description. Never fabricate a message link or timestamp.
- The user's supplied wording and stated rationale. If a reason was not supplied or established, say unknown; an agent's recommendation is not the user's rationale.
- Meaningful alternatives not selected and known reasons; leave unknown reasons unknown.
- Links to affected specs, research or other evidence when those exist.

Capture partial rounds too. Accepting an individual answer is distinct from confirming the whole design. Skipping optional research/design never skips recording. Immediate persistence is a file write, not an instruction to commit or publish after every answer. Follow the project's git policy.

Use ordinary file/heading links, not a custom ID system. Give each question a unique, stable heading within its discussion. Preserve it when moving an answered question to the resolved section, so board and spec links still resolve. Clarifications already owned by a feature use native dated Spec Kit sessions rather than copying them into this discussion.

## Optional HumanLayer research and design

Use HumanLayer's `rpi` skill, pinned in the project's `skills-lock.json` to `humanlayer/skills@4d69d20f6e9b57b4fcf0d501ccfb1be961f0f329` (path `plugins/rpi/skills/rpi`). This pin is the reviewed source, not a claim of latest. Restore it with the lock; do not silently follow `main` or install HumanLayer's application.

| Requested work | `rpi` step |
| --- | --- |
| Investigate the existing system or scoped external facts | `create-research` |
| Extend or correct that investigation | `iterate-research` |
| Develop alternatives from agreed intent and available evidence | `create-design-discussion` |
| Refine an existing design discussion | `iterate-design-discussion` |

Before execution, load `rpi`'s `SKILL.md` and the selected step's `references/<step>/process.md` fully, with the templates and subagent instructions it names. A link alone does not mean a procedure ran. If the skill or a required resource is missing, restore the lock; if it still cannot be obtained, report that optional procedure as unavailable and continue independent supported work. The mandatory local recording rules above remain usable.

Apply these explicit project adaptations to the upstream procedure:

1. **Storage:** the task artifact directory is the selected repo topic folder, not `rpi`'s default `.agents/artifacts/` directory. Research writes/updates `research.md`; design writes/updates `discussion.md`. Preserve the existing intent answers. Do not reset them to open merely because upstream describes an initially empty resolved section. Do not create a parallel numbered document history.
2. **Inputs:** give research a concrete factual question extracted from settled intent. Respect upstream's separation of factual investigation from proposed design and its input-reading constraints; do not silently pass every client/ticket document to research. Design reads the relevant evidence and existing discussion. A missing repository or empty new project is a coverage fact, not grounds to invent code findings.
3. **Interaction:** use shared grilling for questions and explicit selections, and `how-to-ask` for how each is asked; boards link to the same record. This selected workflow's explicit research/design opt-in invokes the corresponding upstream step. Upstream output templates do not override how this project asks, its save-before-dependent-work rule or final shared-understanding confirmation.
4. **Workers:** use `rpi`'s bundled subagent instructions (`codebase-locator`, `codebase-analyzer`, `codebase-pattern-finder`, `web-search-researcher`) as it directs, passing them to the harness's generic worker when the named roles are not registered. Use bounded research briefs and return evidence to the owner thread. State substitutions. No worker becomes the communicating owner.
5. **Host output:** use actual file/artifact links. Cloud permalinks and hooks are optional HumanLayer host features, not available merely from reading these skills. Never fabricate them or wait for a nonexistent hook to determine whether questions are resolved.
6. **Authority and handoff:** a newer document never overrides an explicit user choice automatically. Resolve conflicts with the owner thread/user. Stop at accepted design; use Spec Kit for specification, planning, tasks and implementation. Do not automatically continue into `rpi`'s PRD, TDD, outline or implementation steps.

Research and design may be requested separately, or together in that order. Offer them with the concrete uncertainty they would resolve, not as a mandatory ceremony. Return remaining material choices to grilling. Update the topic index after the discussion changes state or gains a spec link.

## Changed decisions

Keep the existing question heading. On a later explicit change, retain the old dated answer under a clearly labeled superseded subsection and add the new answer with date, source and reason. If its replacement belongs in another discussion, link both directions. Preserve evidence rather than silently editing what the user previously said.

Update affected requirements, plans, tests and accepted procedures within the authorized scope; identify dependent work that still needs a choice. Do not infer a change from a research recommendation, a newer plan or silence. A reopened question is unresolved, and dependent implementation waits. Supersession history explains the past; it is not a competing current requirement.

## Carry decisions into Spec Kit

Before specifying or planning, read the relevant discussion and current native records. Account for each applicable accepted outcome: incorporate it into the appropriate requirement, constraint or technical rationale, or explicitly surface why it cannot apply. Link from the spec/plan to the originating question heading, and from the discussion/index to the resulting feature. Do not manufacture a new approval for an unchanged selection or quietly drop an inconvenient decision.

The spec/plan is the current feature work contract; the discussion preserves originating rationale and project-wide choices. Subsequent feature clarification is recorded once in the native artifact and updates its requirements. Boards link to whichever artifact owns the answer. When the two conflict, surface and reconcile the conflict rather than treating the later timestamp as authority.

Before declaring shaping complete, verify that all answers relied on are saved, unresolved choices are visible, the optional phase's actual run/skipped/blocked state is truthful, and the user has confirmed shared understanding. Before declaring handoff complete, check the source and destination links and the accepted-outcome coverage.

## Provenance

The discussion sections and create/iterate behavior come from the pinned `rpi` skill's design discussion template (`references/create-design-discussion/references/design_discussion_template.md` at the commit above). Preserving replaced decisions borrows [Nygard's ADR principle](https://cognitect.com/blog/2011/11/15/documenting-architecture-decisions), applied here within a discussion. Repo storage, discovery, immediate provenance capture, stable heading preservation and the Spec Kit handoff are this skill's project integration; they are not claimed as native HumanLayer runtime features.
