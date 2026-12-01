# Install the canonical owner workflow

The selected default is an interactive owner following the project-owned Spec Kit package, with executable checks/workers used selectively. A saved engine run is optional, not required for every conversation. Do not generate a duplicate docs/orchestration.md or an automatic chat-management system.

## Package and menu

Install [assets/main](../assets/main/README.md) into `.specify/workflows/main/` and [assets/build](../assets/build/README.md) into `.specify/workflows/build/` using the pinned release's local package installation support. The v1.4.5 commands, run after the skills lock has installed this skill into the project, are `sh scripts/specify.sh workflow add .agents/skills/spec-project-setup/assets/main --dev` and the same for `assets/build`. The launcher changes directory to the project, so the path is relative to its root and the registry records no machine path. This registers each package and preserves its companion files. Never overwrite an unrelated installed workflow with the same ID; in an existing repo, [adoption](adopt.md) proposes that replacement.

Copy `assets/build/agents/planner.md`, `worker.md` and `reviewer.md` to `.claude/agents/build-planner.md`, `build-worker.md` and `build-reviewer.md`, so Claude Code loads the build roles by name. Their model and effort are settings, not part of the files; see the build README.

The package includes the owner procedure, its decision-records companion and the corresponding gate-only definition. Verify that the companion was installed. It owns immediate answer capture and optional upstream research/design; actual topic records are created only as needed. Keep the bundled upstream `speckit` workflow untouched. Adapt references only for real selected project facts; keep its owner role, bounded delegation, explicit choices and verification boundaries.

Create WORKFLOWS.md from [the eight-entry menu](../assets/WORKFLOWS.md). These are established procedures, not empty scaffold. Keep it names-only: each entry links its canonical procedure. For client projects, copy [client-context.md](client-context.md) to `process/client-records.md` and add the five links below. Do not create that file or these entries for non-client projects.

```markdown
- [Gather client context](process/client-records.md#gather-client-context)
- [Record client messages](process/client-records.md#record-client-messages)
- [Look back through client history](process/client-records.md#look-back-through-client-history)
- [Draft a client message](process/client-records.md#draft-a-client-message)
- [Prepare a client document](process/client-records.md#prepare-a-client-document)
```

Link AGENTS/README to the actual owner package and names-only menu. Include thin task triggers so ordinary language routes to relevant procedures. The main package already contains the shared grilling, opt-in board, specifying, verification, landing and maintenance sections; do not duplicate them in a second workflow document.

## Execution and verification

The README is followed by the current owner; workers return to that owner. Its YAML gates only attest to manual stage completion. They perform no research, implementation, external action or integration dispatch. No automatic ownership adapter is claimed. Empty verdicts pause noninteractively; distinct verdict inputs permit deliberate resumption, and rejection aborts. Never populate a verdict from a recommendation or worker success.

Use the pinned engine's Python `WorkflowEngine.load_workflow` then `validate` for nonexecuting structural checks. `workflow info` and `workflow resolve` are inspection tools, not complete verification; `workflow run` validates and then executes. Do not invent a `workflow validate` command. Exercise pause, rejection, failure and resume in a disposable fixture before describing executable checkpoints as tested. Do not run a feature-building workflow just to test setup.

Command/prompt steps added later invoke an integration CLI, not the current chat. Check actual integration behavior before claiming delegated execution works. The present gate-only package does not require such a dispatch test and does not imply Claude/Codex worker handoff was verified.

Check installed package contents, local menu/entrypoint targets and anchors, opt-in board behavior, and representative task routing. Report structural checks, checkpoint tests and behavioral walkthroughs distinctly. Preserve all upstream managed files; an existing repo follows [adoption](adopt.md).

## Official references

- [v1.4.5 workflow packages](https://github.com/github/spec-kit/blob/v1.4.5/docs/workflows/developing.md)
- [Workflow overlays](https://github.com/github/spec-kit/blob/v1.4.5/docs/workflows/overlays.md)
- [Step types](https://github.com/github/spec-kit/blob/v1.4.5/docs/workflow-steps/types.md)
- [Workflow CLI](https://github.com/github/spec-kit/blob/v1.4.5/docs/workflows/cli.md)

## Optional harvest for template/toolkit projects

When the setup purpose includes producing reusable downstream work and this layer is selected, copy [harvest.md](harvest.md) to `process/harvest.md`. Add this names-only menu entry:

```markdown
- [Harvest reusable improvements](process/harvest.md)
```

Link the procedure from AGENTS/README and add thin routing: after user acceptance of downstream work, offer harvest and wait for a request; requested harvest follows the linked procedure. Its shared decision process is already owned by `.specify/workflows/main/README.md` and `decision-records.md`; verify both exist and are discoverable. Do not add another YAML package, duplicate skill or decision ledger.

Record actual source/downstream locations as they become known, without a mandatory adapter registry. If the project already supplies downstream agent instructions, include a thin referral to this source-owned procedure so the acceptance offer is reachable from the downstream owner too; do not invent a generator or duplicate the procedure in each consumer. Existing skills/procedures may locate the toolkit. A missing source location is a gap to resolve, not permission to guess.

Check the complete route from downstream acceptance to the offer, and from a harvest request to candidate selection, answer capture, implementation and verification. Preserve the main workflow's optional `rpi` research/design and board rules. A non-applicable project gets no harvest file or menu entry. This optional layer is not added to an existing repo by adoption; separately requested maintenance follows that repo's own rules.
