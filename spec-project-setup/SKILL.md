---
name: spec-project-setup
description: Set up a new project or repository, or adopt an existing one, around pinned official GitHub Spec Kit for Claude and Codex, with a layered constitution, thin entry points, a canonical owner workflow, a build-in-batches workflow and a skills lock that pins the skills those workflows call. Gather context and grill material setup choices. Client and project conversation records apply only when relevant. Use for new project, new repo or Spec Kit setup requests, and to adopt an existing repo or bring it up to a new pin of this base.
---

# Spec Project Setup

Initialize a **new project/repository** around official GitHub Spec Kit, or **adopt an existing one**. Setup (steps 1–5 below) handles new repos; [adoption](references/adopt.md) handles existing ones and is also how a repo stays in sync with its pin. Personal, study, backend, CLI, web and app projects share this core; a client is optional. It is mostly a Spec Kit setup, not a client-intake procedure.

Two roles appear throughout. The **project owner** is the person who decides. The **owner thread** is the one agent conversation that talks with them; workers report to it.

## Ownership and boundaries

- **One owner thread talks with the project owner and delegates work.** Start independent fact-finding in parallel; give workers bounded ownership, verify their returns and bring material choices to the project owner. A worker does not replace the owner thread or receive authority to publish/land changes.
- **Find facts; grill decisions.** Use `grilling`. Recommendations, silence, timeouts and passing reviews are not selections. Wait for explicit answers on materially different scope, architecture, implementation, destination and git choices. An answer covers only its question.
- **Keep Spec Kit canonical.** Use its native artifacts and workflow mechanisms. Do not edit upstream skills, scripts, templates or bundled workflow definitions; tailor the project constitution and use supported project-local workflow additions/overlays.
- **This skill owns the constitution's base section.** Never re-harvest it from a project's constitution. Write it unchanged between its markers and preserve the principles-only [routing rule](references/constitution-skeleton.md). Improvements reach it only through [harvest](references/harvest.md) routed to this base.
- **Reference repos are examples, not authorities.** Repositories the project owner points to may illustrate particular setups. Inspect them only when relevant; never import client facts, stack conventions or newer rules automatically.
- **Scope is setup.** Do not add an implementation stack, runtime, app scaffold, browser suite, deployment or revision/launch process merely because it appeared in a reference. A populated repo goes through [adoption](references/adopt.md), which writes only the files and sections the base owns, as selected, and proposes the rest; setup's new-repo steps never run on it. Do not move a temporary project under this skill.
- **Secrets stay local.** Use ignored owner-only files and direct absolute links; never ask for values in chat, print them or commit them. Raw client source material stays ignored; copy only relevant intake context with provenance into the selected project record.
- Drafts and local setup do not authorize production publication, external messages or other live changes. Preserve the project's applicable approval boundaries.

## 1. Discover and agree the setup

Read the user's request and relevant available material. Delegate independent reads in parallel; the owner thread synthesizes the results. Discover the project's purpose, intended outcome, type, actual constraints and applicable organization conventions. Do not ask the project owner for facts the environment can establish.

Use request/evidence to determine whether the project is a reusable template/toolkit. Offer the optional [harvest layer](references/harvest.md) for that purpose and confirm applicability when unclear; do not infer it from a folder name or add it to ordinary downstream projects. It adds a written procedure and menu entry using the existing main workflow and decision process.

Use request/evidence to determine whether client or project conversation records apply; grill ambiguity instead of assuming a client from a directory name. When they apply, follow [Client context](#client-context--when-applicable). A non-client setup skips it.

Resolve material setup choices before acting on them:

- **Destination/name:** propose the relevant existing folder pattern and a repo name; wait for the project owner's approval unless they already gave the exact destination. Observed organization/year patterns are not a universal naming policy. Check that the destination is new; a supplied name does not authorize overwriting existing work.
- **Git:** propose local `main`, granular plain-English commits on a branch, and one explicit approval for push + PR + merge commit (never squash under that policy). Confirm the policy; do not silently impose it. Confirm remote owner/name/privacy before remote creation. Do not create a remote or land anything before its agreed approval.
- **Stack/tooling:** only what this setup actually needs. A Python backend, study repo or personal project does not acquire Node or browser tests by default. The skills lock below needs `npx` at setup time only.

Use Spec Kit's owning artifacts for feature decisions and clarification answers. Follow [decision recording](assets/main/decision-records.md) for material choices without a feature owner: create or reuse a topic discussion, capture each answer immediately with provenance, and keep it discoverable. The selected layout is `docs/discussions/<topic>/discussion.md`, with a small index and optional `research.md` only when research runs. Check intent through grilling first; offer deeper research/design through the pinned HumanLayer `rpi` skill when useful, then grill remaining choices. Preserve superseded answers and link accepted outcomes into later specs. Do not create empty logs, a duplicate decisions/open-questions pair or mandatory ADRs.

Summarize the setup choices and get the project owner's confirmation of shared understanding before dependent setup work. Record selected principles in the constitution's project section, feature decisions in their native artifacts and relevant non-principle setup facts in the project's entry documentation. Link an existing discussion rather than duplicating it.

## 2. Create the new repo safely

Create the approved destination, initialize git using the selected policy, and move the session there with supported harness tools. Write `.gitignore` before staging; see [repo files](references/repo-files.md). Verify ignores for actual secret/raw-evidence locations before any `git add`. Ignore a raw-evidence directory rather than assuming PDFs/TXT are the only sensitive formats.

An already-created **empty destination for this setup** is fine after verifying it contains no unrelated content. If an existing project is found, stop these new-repo steps, tell the project owner and follow [adoption](references/adopt.md) instead.

## 3. Install official Spec Kit and the skills lock, pinned

Copy [assets/scripts/specify.sh](assets/scripts/specify.sh) to `scripts/specify.sh` unchanged and `chmod +x` it. It pins official Spec Kit **v1.4.5** to its release commit; a newer Spec Kit arrives through a new version of this skill, not by resolving latest at setup. Confirm flags with the release's own `--help`. The verified commands for v1.4.5 are:

```sh
sh scripts/specify.sh init --here --force --non-interactive --integration claude --ignore-agent-tools
sh scripts/specify.sh integration install codex --integration-options="--skills"
sh scripts/specify.sh integration status --json
```

`--force` is only for this verified new setup destination, never permission to replace existing project files. Shared files belong under `.specify/`, Claude skills under `.claude/skills/` and Codex skills under `.agents/skills/`, as provided by the pinned release. Keep upstream outputs intact and commit the installation separately. Record the tag/commit and repeatable commands in README.

Then write the project's `skills-lock.json` with this skill and the skills its workflows call, using the commands in [repo files](references/repo-files.md#skills-lockjson). The lock is the project's receipt for which base it was set up from; a project made from a template also keeps that template's own receipt with its commit. Any clone restores the same skills with `npx skills@1.9.0 install --frozen-lockfile`.

## 4. Constitution, entry points and canonical workflow

- Write `.specify/memory/constitution.md` from the [constitution skeleton](references/constitution-skeleton.md). The base section goes in unchanged between its markers, with `<sha>` set to the `commit` of the `spec-project-setup` entry in `skills-lock.json`. Project principles go after the end marker. Use only real dated quotes or explicitly attributed standing decisions there; do not fabricate quotes or mark it ratified before the project owner adopts it.
- Write thin `AGENTS.md`, `CLAUDE.md` (exactly `@AGENTS.md`) and README using [repo files](references/repo-files.md). Link only things that exist.
- Install the project-owned Spec Kit [main and build workflow packages and the menu](references/orchestration-skeleton.md). `build` sits alongside `main`, which routes work with workers to it. The owner thread follows its README interactively; its matching YAML offers optional manual-stage checkpoints. Keep the upstream workflow intact and do not generate a duplicate `docs/orchestration.md` or claim automatic chat ownership.
- Create the eight-entry core menu, plus five client entries when applicable. Route ordinary requests through thin AGENTS triggers. Keep canonical instructions, routing and menu links current when an accepted reusable process changes; one-off work stays in task/spec records. Grilling shares its existing skill; decision boards remain opt-in or governed by an explicitly selected project rule. No empty procedure scaffolding or automatic external-action permission is implied.
- For an agreed template/toolkit setup, install the optional harvest procedure, routing and menu entry through [orchestration guidance](references/orchestration-skeleton.md#optional-harvest-for-templatetoolkit-projects). After downstream acceptance, offer harvest and wait; a request runs the shared decision process and implements/verifies only selected reuse. Keep this layer absent from non-applicable projects.
- Add `.env.example` only when secret names are needed (names and provenance, never real values). Other files/checks follow actual scope rather than a universal scaffold.

## 5. Verify and offer the result

Verify the pinned launcher, both installed integrations, unmodified upstream outputs, constitution/entry-point links and actual ignore behavior. Check that the constitution's base section matches the skeleton between its markers and that the marker commit equals the `spec-project-setup` lock entry. Restore the skills lock into a scratch copy with `--frozen-lockfile` before claiming it is reproducible. Validate the installed main and build packages with the pinned engine and exercise its optional checkpoints (pause/reject/failure/resume) in isolation before claiming they work. Verify the eight core/five applicable client menu links, the three build agents in `.claude/agents/`, the optional harvest link only where selected, and task routing; a gate-only definition does not prove worker integration or automatic ownership. Do not run a feature-building workflow merely to test project initialization; unverified integration behavior is reported explicitly. Use relevant existing checks; do not install an app/browser test stack just to prove documentation setup.

Commit granular setup changes according to the selected git policy. Offer the concrete result with checks/results, unresolved inputs and the most direct review link: verified live preview if applicable, otherwise PR/artifact or absolute file links. State plainly when no preview is live. Ask the agreed landing question only when its result is ready for review; production remains a separate authorization.

## Client context — when applicable

Gather intake read-only from the sources the project owner supplies or names: briefs, signed scope, emails, questionnaire answers, records in systems they point to, and current-system evidence. Discover what those sources actually expose; do not hardcode a tool name or invent its schema. Parallelize independent reads and preserve source dates, returned links/IDs and uncertainty. No edit to a source system, client message or questionnaire creation is implied.

Reuse an adequate existing brief and copy relevant intake into the repo with provenance; a list of links alone is not the agreed intake. Distinguish recorded client requests, agreed scope, observed facts and unresolved choices. Surface conflicts; do not silently substitute newer notes for a contract. Keep raw contracts/exports/transcripts local and ignored.

Follow the [client record structure and maintenance procedure](references/client-context.md): `docs/client/` with focused intake, stable person records, and channels containing separate overview and indexed native-message batches. Communications are always included for client work. Record the project owner's relays during project work; preserve original message identities, supplied content and reply context. No specific importer or history-retrieval flow is required. Use the selected private-git/raw-local boundary and the writing support the procedure names. A non-client setup creates none of these client records.

Show missing information to the project owner. Questionnaire work is optional and separate, not the default next step. Do not re-ask answered questions, expand contracted scope, publish a questionnaire or contact the client as part of setup. No client-specific workflow applies to non-client projects.
