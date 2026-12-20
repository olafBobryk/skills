# New-repo files

Keep the official Spec Kit layout. These are the explicit additions selected for the initializer; fill only actual project facts and link only existing files. Do not add a custom documentation hierarchy just to populate a template.

## scripts/specify.sh

Copy [assets/scripts/specify.sh](../assets/scripts/specify.sh) unchanged and `chmod +x scripts/specify.sh`. It pins official Spec Kit v1.4.5 to its full release commit and runs it through `uvx`; its first run may need network. Record the tag, commit and launcher commands in README. Do not replace the pin with `main` or resolve latest inside the launcher. A newer Spec Kit comes from a new version of this skill, so every project on the same pin writes the same launcher.

## skills-lock.json

The project pins this skill and the skills its workflows call in a committed `skills-lock.json`, written by the skills CLI. Run from the project root, with `npx` available:

```sh
export DISABLE_TELEMETRY=1
npx skills@1.9.0 add olafBobryk/skills@<sha> --skill spec-project-setup -a claude-code codex -y
npx skills@1.9.0 add mattpocock/skills --skill grilling -a claude-code codex -y
npx skills@1.9.0 add olafBobryk/skills@<sha> --skill how-to-ask -a claude-code codex -y
npx skills@1.9.0 add olafBobryk/skills@<sha> --skill decision-board -a claude-code codex -y
npx skills@1.9.0 add humanlayer/skills@4d69d20f6e9b57b4fcf0d501ccfb1be961f0f329 --skill rpi -a claude-code codex -y
npx skills@1.9.0 add Leonxlnx/unlazy --skill unlazy -a claude-code codex -y
npx skills@1.9.0 add DietrichGebert/ponytail --skill ponytail-review -a claude-code codex -y
```

| Skill | Called by |
| --- | --- |
| `spec-project-setup` | this setup; its lock entry is the project's receipt for the base |
| `grilling` | every material choice ([Grill a decision](../assets/main/README.md#grill-a-decision)) |
| `how-to-ask` | every question to the project owner: whether to ask, and the quickest way |
| `decision-board` | choices that need real screens in detail ([Review options on a decision board](../assets/main/README.md#review-options-on-a-decision-board)) |
| `rpi` | optional research and design ([decision recording](../assets/main/decision-records.md#optional-humanlayer-research-and-design)) |
| `unlazy` | long or multi-part implementation ([Implement and verify](../assets/main/README.md#5-implement-and-verify), [Build in batches](../assets/build/README.md#1-settle-the-spec-before-any-worker-starts)) |
| `ponytail-review` | independent review of a change ([Implement and verify](../assets/main/README.md#5-implement-and-verify), the build reviewer) |

- `<sha>` is the full commit of this skill's repository that the setup is using. When the running copy came from a lock, use that lock's `commit`; otherwise resolve it with `gh api repos/olafBobryk/skills/commits/main --jq .sha` and confirm it contains this skill.
- `rpi` stays pinned to the commit the decision-recording adaptations were reviewed against. The others record the commit they resolved to at setup; the lock, not the command, is the pin.
- `-a claude-code codex` writes each skill once to `.agents/skills/` and links it from `.claude/skills/`. `DISABLE_TELEMETRY=1` keeps installs out of public usage counts.
- Commit `skills-lock.json`, `.agents/skills/` and `.claude/skills/` with the setup. Any clone restores the same commits with `npx skills@1.9.0 install --frozen-lockfile -a claude-code codex`, which fails instead of changing the lock.
- A skill the project owner already has globally under the same name keeps working; the project copy is what the lock reproduces for everyone else.

## .gitignore — before staging

```gitignore
# Secret values; .env.example may contain names/provenance only.
.env
.env.*
!.env.example
.secrets/
.local/

# Put sensitive raw project/client evidence here, regardless of extension.
# Use another actual ignored directory if the project selected one.
docs/context/raw/

.DS_Store
*.log
.claude/worktrees/
.claude/launch.json
.claude/settings.local.json
.specify/.workflow-install.lock
```

Add ignores only for tools actually used. Check actual paths with `git check-ignore` before staging, including raw attachments/exports in their real formats and secret files. Do not assume ignoring PDF/TXT protects images, DOCX or JSON. A copied delivery brief is separate from raw evidence and can be versioned when appropriate; do not commit private source material inadvertently.

## AGENTS.md

```markdown
# Agent instructions

<One sentence describing this project's purpose and current setup scope.>

Read the [constitution](.specify/memory/constitution.md). The current owner follows the [canonical main workflow](.specify/workflows/main/README.md); use the [workflow menu](WORKFLOWS.md) to find its shared procedures. <Link relevant project context only if it exists.>

- One owner thread communicates with the project owner, delegates bounded work and verifies returns. Workers bring unresolved choices/results to the owner thread; they do not become a new user-facing owner.
- Research facts; grill material choices. Use `how-to-ask` for whether and how to ask. A recommendation, silence or successful check is not the project owner's selection.
- Use native Spec Kit artifacts for feature requirements, clarifications and technical decisions. Follow [decision recording](.specify/workflows/main/decision-records.md) for intent grilling, immediate capture, indexed topic discussions, optional research/design through the pinned `rpi` skill and linked spec handoffs. Read `docs/discussions/README.md` when present; link it here and in README when the first discussion is created. Preserve superseded answers.
- Keep upstream Spec Kit skills, scripts, templates and bundled workflows intact; use supported local workflow additions/overlays.
- <The explicitly selected git and external-change approval policy.>
- Use relevant checks and report anything not run. Return the most direct review link; call a preview live only after verifying it.
- Secrets go in ignored owner-only local files. Never request values in chat, print them or commit them.
- Route requests to the relevant linked procedure before acting: material choices → grilling; new/changed behavior → specify; a settled spec built by workers → [build in batches](.specify/workflows/build/README.md); completion → verify and selected landing policy.
- Keep canonical procedures, necessary routing and the names-only menu current together when an accepted reusable process is established or changes. One-off tasks do not create new workflows; new material policy still needs selection.
```

Install the main package and menu through [orchestration guidance](orchestration-skeleton.md), then verify their actual paths. Keep the bundled upstream workflow unchanged. Keep this thin. Omit inapplicable reminders and avoid duplicating the constitution/procedure. The installed decision-records procedure owns the optional `rpi` adaptations; do not claim a skill ran because it is installed. `CLAUDE.md` is exactly:

```text
@AGENTS.md
```

## README.md

Project title and a short description of purpose/current setup state. Include the pinned official Spec Kit tag/commit and launcher commands, the skills restore command, links to AGENTS/constitution/canonical main workflow and menu, selected setup/git facts future sessions need, and actual run/check commands when they exist. Include relevant project/client context only when its record has been selected and created. Do not invent a run command, runtime or preview for an unimplemented project.

## .env.example — only if needed

```sh
# Names/provenance only. Real values live in ignored owner-only files.
# <What it is and where it comes from>
<NAME>=
```

Create the ignored value file with owner-only access, link its absolute path and ask the project owner to save only the value. Read it locally after they save it. Do not print it in validation output.

## Setup commit order

Follow the selected git policy. Useful separate commits: ignore rules; unmodified pinned Spec Kit installation; skills lock and installed skills; constitution/entry points/canonical workflow additions; genuinely requested tooling. Do not create empty commits for nonexistent client intake or browser tests.

## Client recording — applicable client projects

Use [client-context.md](client-context.md) for the selected structure, identity, intake provenance, channel metadata, indexed message batches and writing-procedure references. Add a link to `docs/client/overview.md` from AGENTS/README only after creating it. Copy that standalone procedure to `process/client-records.md` and add its five menu entries as described in [orchestration guidance](orchestration-skeleton.md). Add thin triggers: new sources → gather context; relayed/confirmed-sent messages → record; past statements/approvals → history lookup; requested reply → draft; document/export → document preparation. Load the relevant section before acting; do not repeat its full instructions in AGENTS. Communications always apply to client projects; no client files apply to non-client setup.

Preserve the `.gitignore` boundary for raw evidence and verify private storage before staging structured client records. Do not resurrect the old catch-all brief or mandatory decision/question logs.

## Harvest — selected template/toolkit projects

Follow [orchestration guidance](orchestration-skeleton.md#optional-harvest-for-templatetoolkit-projects). Link the actual `process/harvest.md` from AGENTS/README and the names-only menu. Add a thin trigger for offering harvest after downstream acceptance and following the procedure only on request. Keep the detailed steps and approval rules in that procedure. For existing downstream instruction templates, refer back to the canonical source procedure using the project's actual toolkit-location mechanism. Ordinary projects get no harvest scaffolding.
