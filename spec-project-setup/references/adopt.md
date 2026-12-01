# Adopt an existing repository

Use this procedure when the destination already has content: a repo set up some other way, a template, or a repo that already carries this base and is moving to a new pin. Setup handles new repos; adoption handles existing ones. Re-running it is also how a repo stays in sync with its pin.

Adoption reads the repo, compares it with what the pinned base writes, proposes the differences and writes only what the project owner selects, and only into the base's own files. Everything else in the repo belongs to the repo: adoption may propose changes to it, but never writes them.

## What the base owns

Adoption writes nothing outside this list.

| Path | What the base owns | Written by |
| --- | --- | --- |
| `.specify/memory/constitution.md` | the block from `<!-- base:spec-project-setup@<sha> start -->` to its `end -->` marker, both lines included | step 5.4 |
| `CLAUDE.md` | the whole file: exactly `@AGENTS.md` | step 5.5 |
| `scripts/specify.sh` | the whole file | step 5.2 |
| `.specify/workflows/main/` | `README.md`, `workflow.yml`, `decision-records.md` | Spec Kit `workflow add` |
| `.specify/workflows/build/` | `README.md`, `workflow.yml`, `agents/planner.md`, `agents/worker.md`, `agents/reviewer.md` | Spec Kit `workflow add` |
| `.specify/workflows/workflow-registry.json` | the `main` and `build` entries | Spec Kit `workflow add` |
| `.claude/agents/` | `build-planner.md`, `build-worker.md`, `build-reviewer.md` | step 5.7 |
| `skills-lock.json` | the `spec-project-setup` entry and the entries for the skills its workflows call ([list](repo-files.md#skills-lockjson)) | the skills CLI |
| `.agents/skills/`, `.claude/skills/` | the folders of those same skills | the skills CLI |
| Spec Kit's managed files | what the pinned release's manifests track: `.specify/` scripts, templates, integration state, and the `speckit-*` skills | Spec Kit `integration upgrade` |
| `WORKFLOWS.md` | the base's menu lines ([assets/WORKFLOWS.md](../assets/WORKFLOWS.md)) | step 5.8 |
| `.gitignore` | the base's ignore lines, only where the repo's own ignores leave a path uncovered | step 5.9 |

Repo-owned, never written by adoption: everything in the constitution before the start marker and after the end marker (the title, the repo's own principles, Governance, the version line), `AGENTS.md`, `README.md`, every other line of `WORKFLOWS.md` and `.gitignore`, other lock entries, other workflow packages, any template receipt, and every other file.

## Rules

- Never delete or reword repo-owned content. Where the repo's text overlaps the base, the overlap goes into the proposal for the project owner.
- A recommendation, silence or passing check is not a selection. A selection covers only the items it names.
- Never run Spec Kit `init --force` in a populated repo, and never pass `--force` to an upgrade while a managed file carries a local edit.
- Write nothing when the comparison finds nothing to change.

## 1. Pin the base

The **current pin** is the `commit` of the `spec-project-setup` entry in the repo's `skills-lock.json`, if there is one. The **target pin** is the current pin, unless the project owner asked to update; then it is the commit of the running copy of this skill (its own lock entry) or the commit resolved as in [repo files](repo-files.md#skills-lockjson). Every comparison below uses this skill's files at the target pin: the **reference copy**.

## 2. Read the repo

Read without writing:

- the constitution: whether the base markers exist and their `<sha>`; otherwise its principles and sections;
- the entry points: `AGENTS.md`, `CLAUDE.md`, `README.md`, `WORKFLOWS.md`;
- `.specify/`: `init-options.json` (`speckit_version`), the workflow registry and installed packages, and the pinned release's status, run from the repo root without writing the launcher:
  `uvx --from git+https://github.com/github/spec-kit.git@<commit in the reference launcher> specify integration status --json`;
- `skills-lock.json`, `.claude/agents/`, `.gitignore`, and any template receipt.

## 3. Compare with what the pinned base writes

Give each base-owned item one state: **in sync**, **missing**, **differs**, **collision** (a repo file of its own sits at a base path), or **held** (it can be applied only after a repo-owned choice).

| Item | Reference | Compare |
| --- | --- | --- |
| Constitution block | the block inside the `## Skeleton` section of [constitution-skeleton.md](constitution-skeleton.md), from the start marker to the end marker, with `<sha>` replaced by the target pin | byte for byte with the repo's block |
| `CLAUDE.md`, `scripts/specify.sh` | `@AGENTS.md`; [assets/scripts/specify.sh](../assets/scripts/specify.sh) | `cmp` |
| `main` and `build` packages | [assets/main](../assets/main/README.md), [assets/build](../assets/build/README.md) | `diff -r` with `.specify/workflows/<id>/`; the registry has both ids |
| Build agents | `assets/build/agents/<role>.md` | `cmp` with `.claude/agents/build-<role>.md` |
| Lock | the target pin and the called-skills list | the `spec-project-setup` entry's `commit`; each called skill has an entry |
| Spec Kit | the launcher's release | `speckit_version` equals it and the status shows no missing or modified managed files |
| Menu lines | each line of `assets/WORKFLOWS.md` | present verbatim in `WORKFLOWS.md` |
| Ignore lines | each path below | `git -c core.excludesFile=/dev/null check-ignore -q --no-index <path>` (personal global ignores don't count) |

| Base ignore line | Path probed | Covered when |
| --- | --- | --- |
| `.env`, `.env.*` | `.env`, `.env.local` | ignored |
| `!.env.example` | `.env.example` | not ignored |
| `.secrets/`, `.local/`, `docs/context/raw/` | `<dir>/probe` | ignored |
| `.DS_Store`, `*.log` | `.DS_Store`, `probe.log` | ignored |
| `.claude/worktrees/` | `.claude/worktrees/probe` | ignored |
| `.claude/launch.json`, `.claude/settings.local.json`, `.specify/.workflow-install.lock` | the path itself | ignored |

When every item is in sync, report "in sync at `<sha>`" and stop. Held items and open repo-owned proposals are reported again, and nothing is written.

## 4. Propose; the project owner selects

Show one proposal with two parts.

**Base-owned changes,** one line each: item, path, state, what changes, and the recommendation.

- Missing or differs: recommend applying. For the constitution block, show the diff; edits made inside an existing block are not kept, and a wanted change goes to the base through [harvest](harvest.md).
- Collision: recommend replacing with the base's file, and list what the repo's version carries that the base's lacks. Each of those becomes a repo-owned proposal, so nothing is lost silently. Replacing the repo's `main` with the base's is the usual case.
- Spec Kit older than the pin: list each managed file the repo edited. Each edit needs a repo-owned choice first (keep it through the pinned release's supported override, or let the upgrade replace it), so the upgrade stays **held** until those choices are made.

**Repo-owned proposals,** which adoption never writes. The project owner applies them, or asks for them as a separate change:

- the repo's principles that overlap a base principle, each named with the base principle it overlaps and a suggested outcome (keep as a narrowing, merge into the base through harvest, or drop);
- a heading or numbering that now repeats the base's (`## Core Principles`, roman numerals): a suggested rename for the repo's section;
- the constitution's version and Sync Impact Report: inserting or replacing the base block is a principle change, so suggest the version bump the repo's Governance asks for;
- `AGENTS.md` lines the base's [AGENTS template](repo-files.md#agentsmd) has and the repo lacks, including routing work with workers to `build`, and a `Build settings` section when the repo wants values other than the build defaults;
- menu lines of the repo's that duplicate a base line;
- what a collision would drop, and where it could move.

Wait for the project owner's selection. Record it in the adoption commit message: the pin, the items applied and the items held or declined.

## 5. Apply the selection

Apply only selected base-owned items, in this order, and only those not in sync:

1. **Receipt.** For a new or bumped pin, run the `spec-project-setup` line from [repo files](repo-files.md#skills-lockjson) with the target pin, then the line for each called skill that has no entry. Never re-add an entry that exists: that moves its commit. Updating other skills is `npx skills update`, a separate choice. From here, the reference copy is the repo's own `.agents/skills/spec-project-setup/`.
2. **Launcher.** Copy `assets/scripts/specify.sh` to `scripts/specify.sh` and `chmod +x` it.
3. **Spec Kit,** unless held. With no managed file edited (or each edit settled in step 4), run `sh scripts/specify.sh integration upgrade <key> --force` for each installed integration (Codex with `--integration-options="--skills"`). Without `--force` the upgrade leaves shared files stale; here it replaces only unedited upstream files. A repo with no `.specify/` gets setup's step 3 instead, after checking that none of the paths it writes exist.
4. **Constitution block.** With markers: replace the block, both marker lines included, with the reference block. Without markers: insert the reference block and one blank line directly before the first `## ` heading, after the title and any introduction. Nothing else in the file changes. With no constitution at all, write the [skeleton](constitution-skeleton.md) as setup does.
5. **`CLAUDE.md`.** Write `@AGENTS.md` when it is missing. When it exists with other content, it is a collision: propose moving that content to `AGENTS.md` first.
6. **Packages.** For `main` and `build`, when they differ: `sh scripts/specify.sh workflow add .agents/skills/spec-project-setup/assets/<id> --dev`. The path is relative to the repo root, so the registry records no machine path. A package with the same id is replaced whole.
7. **Agents.** Copy `assets/build/agents/<role>.md` to `.claude/agents/build-<role>.md` for planner, worker and reviewer.
8. **Menu lines.** Add each missing base line directly after the base line that precedes it in `assets/WORKFLOWS.md` (the first goes at the top). The repo's other lines keep their place and order.
9. **Ignore lines.** Append the uncovered lines at the end of `.gitignore`, under `# Base ignores (spec-project-setup)`.

Commit as the selected git policy says, with the message from step 4.

## 6. Verify

- Run steps 2 and 3 again: every applied item is in sync.
- `git diff --stat` against the commit before adoption lists only paths from [What the base owns](#what-the-base-owns).
- The constitution outside the block is unchanged: remove the block from the old and the new file and compare; they are identical.
- Restore the lock into a scratch clone with `npx skills@1.9.0 install --frozen-lockfile -a claude-code codex` (without `-a`, the CLI also links skills for other agents it detects); validate both packages with the pinned engine as [orchestration guidance](orchestration-skeleton.md#execution-and-verification) describes.
- Report the proposal, what was applied, what is held and why, and the repo-owned proposals still open, with links to the changed files.

## Staying in sync

Re-running adoption on an in-sync repo changes nothing. To update, bump the target pin and re-run: the block, the packages, the agents, the launcher, Spec Kit and the lock entry move to the new pin; the repo's own sections do not. A repo that checks its general layer in CI compares the same items as step 3.
