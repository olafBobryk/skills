# Main thread

The current owner chat follows this procedure. [workflow.yml](workflow.yml) is its matching Spec Kit stage definition; the upstream `speckit` workflow remains unchanged. Normal work does not require a saved engine run. The owner may execute relevant checks or delegate bounded steps using the available harness. A CLI process is a worker, not a replacement communicating owner.

Read the project's AGENTS.md and constitution first. Workers follow their brief and applicable project rules; they return questions and evidence to the owner thread instead of starting a competing conversation with the project owner.

## 1. Route the request

- Answer questions and reviews directly, using relevant sources. No branch or feature spec is needed merely to explain something.
- A narrow correction to already-agreed behavior can use a proportionate fix and verification path. A changed requirement returns to its owning spec.
- New features or material rule changes follow stages 2–6 below.
- If the project has a harvest entry in WORKFLOWS.md, route a requested harvest to that procedure; it reuses the shaping, decision-recording and implementation stages here.
- For client work, use the relevant entry in WORKFLOWS.md: supplied relays → recording; questions about past statements → history lookup; requested replies → drafting; new intake → context gathering; documents → document preparation.

Open the linked canonical procedure before doing its work. Ordinary language is enough to trigger it; the project owner need not name a slash command. A menu entry or workflow run does not grant approval for external actions.

## 2. Shape the change

Follow [Grill a decision](#grill-a-decision) to check intent, reusing known answers. Apply [decision recording](decision-records.md): save material answers immediately, offer optional deeper research/design for a concrete uncertainty, then grill remaining choices. An explicit research/design request opts in for its scope; routine fact-finding needs no separate opt-in. Preserve selected decisions and confirm shared understanding before dependent implementation. Use [the decision board](#review-options-on-a-decision-board) only when requested or required by an explicitly selected project rule.

## 3. Specify the behavior

Follow [Specify a feature](#specify-a-feature), through the owning spec and clarification of remaining gaps. Keep original client evidence separate from accepted requirements. An incoming request does not silently amend contracted scope.

## 4. Plan and assign

Check the approach against the constitution's simplest sufficient solution principle, then run native Spec Kit plan, owner review, tasks and analyze. Resolve material findings with the project owner before dependent work. Tasks identify ownership, dependencies and observable completion evidence.

Delegate independent work in parallel when it benefits the task. Parallel writers have disjoint files; shared files have one owner. Use separate worktrees when shared checkout state would collide. A brief identifies:

```text
Goal and scope:
Owning spec, requirements and tasks:
Read first:
Writable files / checkout:
Constraints and dependencies:
Done when / required evidence:
Return: changed paths, checks and outcomes, limitations, unresolved choices.
```

Workers stop at material gaps and return them to the owner. Delegation does not authorize a push, merge, publication or message.

When workers will build the tasks, follow [Build in batches](../build/README.md). It owns batches with one integration branch and one pull request each, the planner checkpoint before code, the stop conditions, debt checks on every return and the host division.

## 5. Implement and verify

Implement the selected tasks through native Spec Kit procedures. For long or multi-part work, load the pinned `unlazy` skill and write its acceptance gates before execution, so completion is checked against them rather than a done report. Review worker diffs and evidence; a successful worker exit is not verification. Run relevant checks on the combined result, not only each worker's slice. Use an independent read-only review where warranted, through the pinned `ponytail-review` skill or the harness's own code review; give the reviewer the requirements and artifacts without the implementer's verdict. Follow [Verify work](#verify-work).

## 6. Deliver and maintain

Report the concrete result, actual verification and remaining limitations, with the most direct review link. Follow [Land a change](#land-a-change) only within the selected git policy and authorization. Keep feature records and accepted reusable procedures current; completion of a plan is not completion of its work. For a project with the optional harvest procedure, offer it after the user accepts downstream work and wait for a request. Acceptance alone does not start a harvest or select reusable defaults.

## Grill a decision

Use for an explicit grilling request or unresolved material scope, behavior, architecture or implementation choices. Resolve facts first, then load the available `grilling` skill and follow its design-tree rounds. The main workflow calls this same procedure; do not keep a second copy of the skill's questions or rules.

Follow [Decisions, research and design](decision-records.md) to find the owning artifact before asking. Save every material answer before dependent work, including partial rounds. Native feature records retain ownership; otherwise use the indexed topic discussion. Optional research/design uses the pinned `rpi` skill with explicit adaptations. Boards, discussions and specs link the same owning answers; no competing log or custom ID system is required. A recommendation, silence or passing check is not a selection.

## Research and design

Use the [optional HumanLayer research and design](decision-records.md#optional-humanlayer-research-and-design) through the pinned `rpi` skill after intent is understood and the requested investigation/design scope is explicit. This stage is opt-in, while recording answers is always required. Research documents facts; design develops alternatives; remaining material choices return to grilling. Report what actually ran, was skipped or was unavailable.

## Review options on a decision board

Use only when the project owner requests `decision-board` or an explicitly selected project rule requires it. Its menu presence does not make boards mandatory for every grilling round.

Load the available `decision-board` skill. It owns evidence presentation, one board per round, question cards, publication, visual checking and decided stamps. Grilling owns the decision sequence. The user's answer lives in the owning spec/discussion; the board links that record. Exact-result approvals such as sending or landing follow their own approval boundary, not a new option-comparison round.

## Specify a feature

Use for a new feature or changed agreed behavior, after material choices are resolved. Find the owning spec first; amend it rather than create a duplicate. Read the relevant indexed discussions and follow the [decision handoff](decision-records.md#carry-decisions-into-spec-kit), accounting for accepted outcomes and checking links in both directions. Use installed official Spec Kit commands/skills: specify → clarify where gaps remain. Review the agreed behavior before proceeding to stage 4's plan → tasks → analyze. Preserve native artifact ownership and published requirement identities. Do not alter upstream commands or invent feature work during initialization.

## Verify work

Choose checks from the actual project and changed behavior. For setup-only projects, verify the pin/integrations, links, workflow definition and ignore behavior; do not install a runtime or browser suite merely for this procedure. For implemented features, use relevant existing tests and inspect the user-visible result. Fix failures within scope, then rerun affected checks. Report what passed, failed or was not run, and any resulting limits on the claim.

For a live preview, open the exact URL before reporting it as live. Otherwise link the actual files or artifact. A generated screenshot, draft or successful build alone does not prove production behavior.

## Land a change

Read the git policy selected during setup in project entry documentation. Review the diff, verification and concrete destination before requesting any still-needed approval. Under the proposed main/branch policy, ask once for push + PR + merge commit when the change is reviewable; do not squash under that policy. A different selected policy takes precedence. Do not infer remote owner/privacy or create a remote as a side effect. Report the actual PR/commit/result. Production deployment and external communication retain their separate boundaries.

## Maintain workflows

When an accepted reusable operation is established or changes, update its canonical instructions, the necessary AGENTS routing and the names-only WORKFLOWS.md links together. Check local targets/anchors. Reuse existing owners; do not copy full skills into project files or invent a skill for each entry. A one-off task stays in its task/spec record. Material new policy requires the project owner's selection; an experiment or recommendation is not standing policy.

Keep the menu relevant to this project and grow it as work warrants. Surface it on request or when useful, not at every chat startup. The menu file does not itself implement a persistent app sidebar.

## Optional engine checkpoints

The supplied YAML contains gates only: it records attestations that the owner performed the stages above. It does not execute research, grilling, implementation, checks, git changes or communication. Follow this README interactively by default. Start a checkpoint run only when that bookkeeping is useful and requested within the task.

Each gate has a separate empty-default verdict input. An unanswered gate pauses outside a terminal. Supply a verdict only for the reached stage after the required work and actual user choices; never preapprove future gates. Reject aborts. Saved runs keep their original definition, so source edits do not update an existing run. A completed checkpoint run is not independent proof that the work happened.

The skills this procedure calls are pinned in the project's `skills-lock.json`; restore them with `npx skills@1.9.0 install --frozen-lockfile -a claude-code codex`. If a referenced skill is still unavailable, report the specific gap and resolve its canonical source; do not claim it ran, invent a replacement system or install unrelated tools silently.
