# Build in batches

The owner thread follows this procedure when [Main thread](../main/README.md) routes work that workers will build: a settled spec whose tasks are split into worker units. [workflow.yml](workflow.yml) is its matching Spec Kit stage definition. Workers, planners and reviewers never talk to the project owner, push, merge or send messages; they return to the owner thread.

The roles are written into the repo so a brief carries only a unit's specifics:

| Role | Definition | Returns |
| --- | --- | --- |
| Planner | [agents/planner.md](agents/planner.md), read-only tools | an approach note, or `STOPPED:` |
| Worker | [agents/worker.md](agents/worker.md) | `DONE:` with a shortcut list, or `STOPPED:` |
| Reviewer | [agents/reviewer.md](agents/reviewer.md), given only the code and the spec | a review with requirements, findings and debt |

Setup copies the three definitions to `.claude/agents/build-planner.md`, `build-worker.md` and `build-reviewer.md` so Claude Code loads them by name. A harness without project agent files starts the role with the definition's body at the top of its brief, and gives the planner no write access.

## Settings

Each setting has a default. The repo states its own values in a `Build settings` section of `AGENTS.md`; without one, the project owner's own instructions apply; without those, the defaults below. Never edit the installed definitions to change a setting: the base owns them.

| Setting | Default |
| --- | --- |
| Model and effort per role | the owner thread's own; set at launch where the harness allows it |
| Hosts | one host, the current machine, takes every kind of work |
| Workers at once, per host | as many independent units as the plan allows; fewer, larger units are preferred |
| Starting work on another host | ask the project owner each time |
| The repo's check command and debt checks | named in the repo's entry documentation |

## Host division

Each kind of work is assigned to a host:

| Kind of work | What runs there |
| --- | --- |
| Owner | talking to the project owner, approving approach notes, verifying returns, landing |
| Planning and research | planners and read-only research |
| Workers | worker units, in their own worktrees |
| Reviewers | reviewer runs |
| Checks | tests and check suites, containers, browsers |

There can be any number of hosts. A host entry names the host, how it is reached, the kinds of work it takes, how many workers it can run at once and any limits that matter (memory, missing tools). The default is a single host, the current machine, for every kind.

The contract is the same for every host:

1. **Push the work first.** A host gets the branches it needs through the repository's remote, never by copying files, and pushes only work branches (never `main`) within the selected git policy. On a single host, committing to the branch the next role reads is enough.
2. **Run it there,** in that host's own worktrees, following this procedure.
3. **Return branches and check output:** the branch names, the commits, and each check command with its exit code and failing lines.
4. **The owner verifies** from the returned branches by re-running the checks, on the checks host. A host's report is not evidence.

A host never asks the project owner about choices: spec gaps and material choices come back to the owner thread.

## 1. Settle the spec before any worker starts

1. Grill the project owner on the spec's material choices and record each answer immediately ([decision recording](../main/decision-records.md)).
2. Run Spec Kit `clarify`, then `plan` and `tasks`. `tasks.md` groups the work into **worker units**: each names the requirement IDs it covers, the files it owns, the interfaces it exports and the units it depends on. Parallel units own disjoint files; every shared file (dependency manifests, build and lint configuration, root layouts, CI files) has one owner.
3. Run `analyze` and resolve every requirement without a task, task without a requirement, contradiction and term mismatch before dispatch.
4. Load the pinned `unlazy` skill and write gates for each unit and for the batch, with runnable checks wherever a command can decide the outcome.
5. Check open blockers. If one holds any of the batch's work, ask the project owner whether to drop that work or wait.

## 2. Run the batch

A batch is a set of units that lands together: one integration branch and one pull request.

1. Create the batch's integration branch from `main`, and one worktree and branch per unit cut from it.
2. Fill each brief from the [main workflow's brief template](../main/README.md#4-plan-and-assign): goal, owning spec and requirement IDs, tasks, worktree and branch, owned files and who owns the rest, done-when and gates. A worker brief also carries the approved approach note.
3. Run independent units in parallel, up to each host's workers at once.

**Checkpoint before code.** Launch the planner for each unit first. It cannot write files, so no code exists before its note is approved. Check each note against the spec and the other units' notes (overlapping files, interfaces that don't fit, requirement IDs without a test). Take real spec problems to the project owner, then launch the worker with the approved note.

**Stop conditions.** The planner and the worker stop with `STOPPED: <condition>` when:

1. the spec is silent, ambiguous or contradictory;
2. a file outside the unit's ownership is needed;
3. an unplanned dependency is needed;
4. a check would be silenced;
5. a workaround is needed (patching or wrapping framework, library or shared-client internals, copied code, placeholders);
6. the work is clearly bigger than planned.

Every final report returns to the owner thread.

**When a worker stops.** Keep its worktree. Check whether the gap is real or a misreading, and answer a misreading yourself. Take a real gap to the project owner as a grilling question in full detail, write the answer into the owning spec as a dated Clarifications session, then continue the same worker with its context instead of starting a new one.

**Catching ignored stop conditions.** Condition 2 is caught by the ownership check; 3 by comparing the dependency manifest with the plan; 4 by the suppression check; 5 by the unused-code check and the reviewer; 1 and 6 by comparing the files touched with the files the note promised, and by the reviewer.

## 3. Check every worker's return for debt

Before a worker's branch merges into the integration branch:

1. **Re-run the checks yourself,** on the checks host. A report is not evidence. Run the repo's check command and its debt checks.
2. **Ownership check:** `git diff --name-only <integration branch>...<worker branch>` lists only files the brief let the worker own. This check belongs to this procedure, not to CI.
3. Read the diff against the unit's requirement IDs.
4. Launch the reviewer with only the worktree, the base and the owning spec, not your conclusions. It maps each requirement to code and test, runs `ponytail-review` and `code-review`, and lists hidden debt.
5. Read the worker's **shortcut list.** Take each shortcut to the project owner. An accepted shortcut becomes a known limitation in the owning spec, with a requirement to repay it; the rest go back to the worker. Nothing undocumented merges.

Merge accepted worker branches into the integration branch in the dependency order the plan names.

### Repo debt checks

This procedure names four checks; each repo implements its own in its check command, locally and in CI, and its entry documentation names them. A check a repo does not have yet is reported as not run, never as passed.

| Check | Fails when |
| --- | --- |
| Suppressions | a lint or type suppression, a skipped or focused test, or a TODO/FIXME is added without a reason and a requirement ID |
| Unused code | a file, export or dependency is unused |
| Complexity | a function exceeds the repo's complexity limit |
| Requirement trace | a requirement has no test whose name starts with its spec path and ID, or a test names an ID that does not exist; a requirement no test can prove is marked "Checked in review" in the spec |

A repo may start a check as a report, or with a baseline that may only shrink, and make it blocking per spec once that spec's tests are named.

## 4. Land the batch

1. Run the repo's full required checks and the batch's gates on the integrated branch.
2. Ask the project owner before pushing the integration branch or opening the pull request, unless the selected git policy already allows it. One pull request per batch.
3. Merge only under the selected git policy.
4. Remove `plan.md` and `tasks.md` from specs whose work is merged and proved, if the repo keeps living specs, and remove the batch's worktrees.
5. Dispatch the next batch whose dependencies are now merged.

## Optional engine checkpoints

The YAML contains gates only, as in the main workflow: it records that the owner performed the stages above and executes nothing. Each gate has its own empty-default verdict input; supply a verdict only for the reached stage, never from a recommendation or a worker's success.

The skills this procedure calls (`unlazy`, `ponytail-review`) are pinned in the project's `skills-lock.json`; `code-review` is the harness's own.
