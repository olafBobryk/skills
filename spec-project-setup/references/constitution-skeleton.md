# Constitution skeleton

This skill owns the constitution's base section. Never re-harvest it from a project's constitution; an improvement to a base principle reaches it through [harvest](harvest.md), routed to this base.

**Routing rule.** Keep only principles that survive changes to tools, stack, numbers and file layout. Commands, exact versions, paths, procedures and project facts belong in their owning workflow, Spec Kit artifact or entry documentation. Later corrections change the constitution only if they change a principle. Do not copy operational scaffolding into a Documentation section and call it governance.

## Layers

One constitution file holds every layer, because Spec Kit reads only one:

```text
# <Project> Constitution
<!-- base:spec-project-setup@<sha> start -->
  base section: 11 principles, written by this skill, never edited in place
<!-- base:spec-project-setup@<sha> end -->
## <Template> principles     only when the project is made from a template
## <Project> principles      the project's own rules
## Governance
```

- **Markers.** `<sha>` is the full commit of this skill's repository that the setup used: the `commit` of the `spec-project-setup` entry in the project's `skills-lock.json`. Both markers carry the same value.
- **The base section is copied, not adapted.** Write the text between the markers exactly as below, with nothing added, removed or reworded. A principle that does not fit the project is a harvest candidate for the base, not a local edit.
- **Repos add their own sections after the end marker.** A template adds its section; a project made from that template keeps the template's section and adds its own product section below it. Each layer may narrow a base principle; none may contradict it.
- **Drift check.** A repo that checks its general layer compares only the text between the markers with what the pinned commit's skeleton writes. Everything after the end marker belongs to the repo and is never compared.
- **Updating the base.** Bump the `spec-project-setup` pin and re-run [adoption](adopt.md): it replaces the marked block with the new commit's text and markers and proposes the project's version and Sync Impact Report change as the constitution command expects.

Use the pinned release's constitution command/governance expectations without editing upstream templates.

## Skeleton

````markdown
# <Project> Constitution

These principles govern work in this project. The project entry point links the canonical workflow and relevant project context.

<!-- base:spec-project-setup@<sha> start -->
## Core Principles

### I. Decisions are explicit and traceable

Research discoverable facts; ask the project owner about material choices. Recommendations, silence, timeouts and successful checks do not select an option. An answer approves only its question. Persist material decisions with their source before dependent work, even before a feature exists. Keep them discoverable; retain superseded choices and reconcile affected current requirements. Record decisions in the artifact that owns them; link rather than creating a competing decision history. Feature clarification may update both its dated answer and the affected requirement within the same owning artifact. Open questions are resolved through grilling.

### II. Work stays within the agreed scope

Build the selected outcome, using the least invasive sufficient approach. Surface conflicting evidence and changes to scope before implementing them. A client request, an agent proposal or research finding does not itself amend agreed scope.

### III. Specify meaningful changes; keep small corrections proportionate

Establish intent and resolve material uncertainty before implementation. The canonical specification and workflow govern substantial changes. Small corrections to agreed behavior may take a lighter path with proportionate verification; they do not bypass scope or approval boundaries.

### IV. One owner communicates; bounded workers execute

One owner thread holds the conversation with the project owner, the plan, choices and final disposition. It delegates implementation, research and review with clear ownership, starts independent work in parallel and prevents concurrent writers from owning the same files. A worker's claim is verified against actual changes and evidence before the owner thread reports completion. Workers do not replace the owner thread or acquire authority to send, land or publish work.

### V. Evidence supports completion

Run checks relevant to the change and its risks. Verify delegated results rather than relaying claims as facts. Report missing or unrun checks explicitly; never present them as passed. Reviewable results include a direct review target.

### VI. Authorization remains specific

Honor the selected git and delivery policy. Local preparation, drafts, review approval and test success do not authorize unrelated external changes. Landing work and exposing production changes follow their agreed approval boundaries. Communication channels and access do not confer permission to send messages or publish content.

### VII. Protect secrets and source material

Keep credentials in ignored owner-only local files; never ask for values in chat or print/commit them. Keep sensitive raw source material local and ignored. Copy relevant project context only with provenance and preserve the distinction between source evidence, interpretation and decisions.

### VIII. Simplest sufficient solution

Choose the smallest change that fully meets the agreed outcome. Prefer what the language, platform or project already provides over new code or dependencies, and add abstraction or configuration only for a need that exists now. Remove what the change makes obsolete. Simplicity never excuses skipping a requirement, a check or an approval boundary.

### IX. One owning source

Each fact, rule and decision lives in one place, its owner; every other mention links to it instead of restating it. When two records disagree, reconcile the owner and replace the copy with a link. A new rule goes to the existing owner of its topic before a new document is created.

### X. One artifact language, English by default

Development artifacts (specs, plans, decisions, procedures, code comments and commit messages) use one language: English unless the project selects another. This is separate from the product's user-facing languages, which the product's own requirements own. Source material and quoted messages keep their original language; a translation is labeled as one.

### XI. `main` stays releasable; unfinished work stays off in production

Every change that reaches `main` leaves it in a state that could be released. Work that is not ready stays off `main` or stays unreachable in production until it is deliberately turned on. A release never waits on unrelated unfinished work.
<!-- base:spec-project-setup@<sha> end -->

## <Project> Principles

<Only principles this project selected. A project made from a template keeps the template's section above this one.>

## Governance

The project owner's corrections take precedence. Record each correction where its rule belongs and reconcile conflicting instructions. Amend this constitution when a governing principle changes; keep operational procedures in their canonical owners. Preserve actual dates and sources for carried standing decisions. Version incompatible principle changes as major, additions as minor and clarifications as patch. The base section changes only through a new pin of this skill.

**Version**: 1.0.0 | **Ratified**: <only after adoption> | **Last Amended**: <date>
````

Git command sequences, the pinned Spec Kit release, file layout and workflow syntax belong outside the constitution. Client-specific communication and record schemas remain subject to their own setup decisions; do not turn them into universal principles. Omit the `<Project> Principles` section until the project selects one.
