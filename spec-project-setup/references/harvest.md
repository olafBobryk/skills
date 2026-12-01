# Harvest reusable improvements

Use this procedure for a template/toolkit and the downstream work made from it. It is a written owner procedure, not a separate execution engine. Follow the project's canonical main workflow and its **Decisions, research and design** companion for shared grilling, optional research/design through the pinned `rpi` skill, immediate answer capture and spec handoff. Resolve those procedures through the project's entry points; if required support is missing, report the gap before claiming that process ran.

A template may call its own step of this procedure by another name, such as **backport**, and add its own checks, scanners and record format to it. That step runs inside this procedure: it does not replace the source pin, the routing or the selection rules below.

## Offer after acceptance

When the user accepts a downstream result, offer to harvest its reusable improvements and wait for a request. Do not start the harvest review from acceptance alone. Respect a decline or deferral; do not repeatedly offer for the same unchanged acceptance. A successful build, worker report, deployment or completed task is not evidence of user acceptance.

An explicit harvest request starts the review even if work is unfinished; state its acceptance and verification limits. Acceptance of one output does not select defaults for future outputs. This procedure does not authorize publication, paid generation, external messages or changes to unrelated repositories.

## Pin the source

Name the downstream work as `<owner>/<repo>@<sha>`: the repository and the full commit that was reviewed. Resolve the commit from the repository itself (`git rev-parse HEAD` in a clean checkout, or the hosting API); never from memory or a branch name alone. Every candidate, discussion answer, spec Clarification and resulting commit or PR cites that pin, for example `Harvest from <owner>/<repo>@<sha>`. Later evidence from a newer commit gets its own pin rather than silently replacing the old one. A local folder with no remote is named by its path and commit; uncommitted work is named as such and its limits stated.

## Inspect the work and its destination

Establish which downstream work is being reviewed and which template/toolkit actually produced it, using supplied paths, repository records and available version evidence: the project's `skills-lock.json` pin of this skill, the constitution's base markers and any template receipt. Read both repositories' instructions, relevant specs, existing discussions, procedures and checks. Ask only for material identity/ownership gaps that inspection cannot resolve. Do not infer the source merely from a similar folder name or fetch unrelated chats.

Inspect the accepted result, relevant feedback, existing decisions, fixes, failed attempts and verification evidence available within scope. Distinguish observed behavior, user statements and your interpretation. Missing history stays a coverage limit. Check whether a proposed improvement already exists, has been rejected or conflicts with a current rule; avoid duplicate or stale promotions.

Classify what the evidence supports, using the existing owners:

- Future behavior or a reusable rule belongs in its owning spec and implementation/procedure.
- A reusable fix, prompt, preset, pattern or check belongs in its established source location, with its actual verification limits.
- A downstream-only preference or example stays with that downstream work; it does not become a template default.
- An uncertain or conflicting proposal remains a question until resolved. One successful output does not prove broad suitability; later evidence may qualify or overturn an earlier conclusion.

Keep sensitive client facts, raw assets, secrets and personal account/provider settings out of reusable material. Check the destination's privacy and sharing constraints; private source material does not become shareable merely because it is useful. Promote the general lesson with appropriate provenance, not an unreviewed copy of the source.

## Route each candidate

Every candidate goes to exactly one layer. Propose the route with its reason; the project owner selects it with the change.

| Route | Goes to | Belongs there when |
| --- | --- | --- |
| **Base** | This skill's public repository: the constitution base section, the shared workflows or the setup files | It holds for any project, whatever its stack, template or client. It names no product, tool version, path or person. |
| **Template** | The template that produced the work: its constitution section, specs, workflows and code | It holds for every project made from that template, and depends on the template's stack or conventions. |
| **Child only** | The downstream project itself | It is a product value, client fact, brand, provider or topology, or only one project has shown it works. |

- A base route changes a public repository. Write the candidate without the downstream project's names, values or private material, and treat publishing as its own approval.
- A base change reaches projects only when each bumps its `spec-project-setup` pin and re-runs setup or adoption. Name that follow-up; do not edit the marked base section in a downstream constitution instead.
- One candidate can split: a general rule routed to the base, its stack-specific form to the template and its values left with the child. Keep the parts separately selectable.
- When the route is unclear, the narrower layer wins until more evidence exists.

## Shape and select the changes

Reuse known answers and grill the intended reuse: what should improve, for which future work, and with what exclusions? Routine inspection above is part of every requested harvest. Offer deeper research/design only for a concrete uncertainty. When requested, load and follow the pinned `rpi` skill's research and design steps through the main workflow's decision-recording companion; research facts, develop design alternatives when selected, then grill remaining choices. A link alone is not execution. Report the actual run, skipped or unavailable state.

Present concrete candidates with the source pin and evidence, proposed change, route, exact owning repository/files, useful alternatives or reasons to leave the item child-only, and relevant verification. Keep independently selectable changes separate; do not bundle a new default with an unrelated fix. Reuse the existing grilling procedure. Use a decision board only when requested or required by a selected project rule.

Let the user select which changes to promote and to which layer before dependent implementation. Reuse an explicit earlier selection that already covers the exact reusable change and destination; do not ask again merely to satisfy a harvest checklist. A downstream approval, agent recommendation or passing check does not supply that selection. Surface cross-repository ownership conflicts; the owner thread coordinates bounded work without silently messaging or taking over another owner's chat.

Save each material answer immediately in the owning native spec or existing topic discussion under the main workflow's recording rules. Preserve wording, date/source, chosen outcome and route, stated rationale and meaningful rejected alternatives; unknown reasons stay unknown. Keep a stable heading and superseded history when a choice changes. Link the answer to resulting requirements, tasks and evidence. Do not introduce a separate harvest JSON ledger, custom decision IDs or duplicate current decision record. An empty candidate set is a valid outcome: report why, without manufacturing changes or empty paperwork.

## Implement and verify the selected changes

Reconcile accepted outcomes with the destination's existing requirements before implementation. Use native Spec Kit specify/clarify, plan/tasks and implementation procedures for substantial changes; a narrow correction to already-selected behavior can use the main workflow's proportionate path. Leave rejected, deferred and unresolved changes unimplemented. A broader change discovered during implementation returns to the decision process.

Make bounded changes in the selected destination, preserving unrelated work. Verify against the changed behavior and relevant existing checks. Generalizing a one-off fix must retain the originating case and account for other affected cases; document what has not been exercised. Update a canonical procedure, thin routing and names-only menu together when their reusable behavior changes. Preserve this skill's ownership of the constitution base section; do not regenerate it from a project's constitution.

Report what was selected, routed, implemented and verified, what stayed child-only or unresolved, and links to the owning records and actual reviewable diff/artifacts, each citing the source pin. Distinguish local preparation from landing and deployment. Follow each destination's selected git policy, requesting any remaining approval only when the concrete changes are ready for review. Do not automatically sync other consumers, publish templates or land changes because harvest was requested.
