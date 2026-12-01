# Client intake and communication records

Apply only to client projects. This is a thin Markdown record structure, not a CRM replacement, importer, message sender or background sync service. Normal history input is the project owner relaying what people said and what they sent.

Use the matching procedure from ordinary requests; no slash command is required:

- New client setup or supplied source material: [Gather client context](#gather-client-context).
- “They said…” or “I sent…”: [Record client messages](#record-client-messages).
- “What did they say/approve?” or a reply needing earlier context: [Look back through client history](#look-back-through-client-history).
- “Draft a reply…”: [Draft a client message](#draft-a-client-message).
- “Prepare this document…”: [Prepare a client document](#prepare-a-client-document).

The shared record rules below apply to each procedure. Read relevant existing records before changing them. Procedure use does not authorize contacting a client, changing a source system or expanding agreed scope.

## Layout and storage

```text
docs/client/
├── overview.md
├── people/
│   └── P-001.md
├── intake/
│   ├── sources/             # dated, relevant intake snapshots with provenance
│   ├── scope.md             # current agreed scope and exclusions, linked to evidence
│   ├── context.md           # current project understanding/constraints, when needed
│   └── assets.md            # supplied/needed material and source pointers, when needed
└── channels/
    └── <slug>/
        ├── overview.md
        └── messages/
            ├── index.md
            ├── 0001.md
            └── 0002.md
```

Populate areas from actual information, not empty placeholder inventories. The client overview is a short entry point linking people, intake and known channels; communications always belong to client setup. If no channel is known, record that gap in the overview without inventing a channel. Split focused intake documents further as content warrants. Do not recreate one catch-all brief.

Version structured client records and message batches only in a **confirmed private repository**. Before staging, verify the intended remote's actual visibility (or the selected private destination before remote creation) and relevant sharing constraints. A public/shared destination needs an explicit storage decision. Until resolved, retain material in ignored local storage rather than stage it. Secrets, raw exports, contracts, transcripts and attachments stay ignored locally, regardless of format; use `docs/context/raw/` from the base ignore template or another verified ignored location. Structured source snapshots contain relevant copied facts, not unrestricted raw exports. Link raw evidence by local path/source pointer; never embed credentials or secret-bearing URLs. Repository privacy does not override secret handling.

## Gather client context

Use during applicable new-project setup or when relevant new source material is supplied. Start with the client overview, existing intake and source snapshots so the work adds evidence instead of recreating it.

Read the sources the project owner supplies or names read-only, discovering what each actually exposes (schemas, relations, tools). Identify the right project/opportunity; copy relevant existing answers, notes and other intake with source IDs/returned links, source date/version where known, and capture date. Research relevant supplied documents and other sources. Reuse adequate existing material within the focused structure rather than asking answered questions again.

`intake/sources/` holds dated relevant source snapshots. Keep source facts, quoted wording and agent interpretation distinguishable. `scope.md` links the evidence for agreed deliverables/exclusions; `context.md` can capture outcomes, users, constraints and existing integrations; `assets.md` can track supplied material/dependencies. Include commercial facts only when relevant to delivery. Unknowns remain unknown. Do not turn a client request or newer note into a contract amendment. Surface conflicts and link approved changes.

Feature requirements/clarifications/technical decisions belong in native Spec Kit artifacts. Link them from client records rather than creating a second authoritative specification. Setup discussion can use the pinned `rpi` research/design steps when useful; no forced decision/question log. Show gaps to the project owner. Questionnaires are optional separate work, never an automatic output of intake.

Finish with source-linked current records, an overview that points to them, and a concise account of material gaps or conflicts. Refresh only what the new evidence supports; a dated snapshot remains evidence of its capture, not a claim that all source data is current.

## Identity and references

- Assign stable project-local channel IDs `CH-001`, person IDs `P-001`, and message IDs `CH-001-M000001`.
- Check existing records before allocating; IDs are never recycled or changed after slug, name, timestamp or file edits. The owner is the single writer for allocation/index updates; parallel workers return proposed records to it.
- Channel IDs identify the actual conversation (for example one WhatsApp group), not the whole WhatsApp platform. A channel rename retains the ID; a different group gets a different ID.
- Each original message keeps its own ID and boundary, including multiple short messages in a burst. A relay that does not expose original message boundaries is one explicitly marked relay, not fabricated original messages.
- Keep external source message/thread IDs separately when supplied; do not confuse them with project IDs. Cross-project references include the project identifier recorded in the client overview.
- Use IDs plus relative file/anchor links for navigation; from `docs/client/overview.md`, for example, `[CH-001-M000001](channels/client-chat/messages/0001.md#ch-001-m000001)`. Message headings provide stable anchors. Update path links if a channel slug changes; keep IDs unchanged.

## People

One file per known person, with stable ID, name, aliases list and nickname. Nickname defaults to the first name when known; do not invent a legal name from a handle. Record supplied/verified organization, roles, known decision authority and channel identities as useful. Do not infer approval authority from a title. Distinguish two people sharing a nickname through their IDs; don't merge identities merely because names match.

Example (synthetic):

```markdown
# P-001 — Jamie Example

- Name: Jamie Example
- Nickname: Jamie
- Aliases: J. Example, jamie-design
- Organization / role: Example client; project contact
- Decision authority: design approval, confirmed by the project owner on <date>
- Channel identities: CH-001 — Jamie
- Source: the project owner's setup instructions, <date>
```

## Channel overview

Record ID, current name/type, purpose, participants by person ID, who normally sends and approves messages, supplied language/style preferences, history sources/coverage and a link to `messages/index.md`. Record known thread conventions when relevant. Sender/approver describes the arrangement; access or a channel record never authorizes the agent to send. Leave unknown facts explicit instead of enforcing schedules or invented channel rules.

Coverage must be honest: "the project owner's relays received since <date>; earlier history not supplied" is valid. Do not claim full source history, exact wording or timestamps from partial relays. The goal is to retain all supplied history with its context, not silently filter it into summaries. There is no mandatory retrieval/import workflow.

## Message batches and index

Preserve each channel's native structure. Chat preserves known chronological order as recorded, with indexed late additions as described below; email retains subject/thread/reply relationships. Files are storage batches, **not inferred topic groups**. Several adjacent messages may concern one topic or several; preserve both cases without inventing semantic segmentation.

Soft chat limits: about **100 original messages or 20,000 characters**, whichever comes first. Finish the immediate message burst before rolling over. Never split a single message to meet a limit. Keep email threads together where practical; split unusually large threads with explicit continuation links. No automatic topic-classification system or hard file-count target.

Use numbered batch files and a small index:

```markdown
# Message index — CH-001

Coverage: supplied relays only; earlier channel history unavailable.

| Batch | Sent-time coverage | Message IDs | Navigation notes |
| --- | --- | --- | --- |
| [0001](0001.md) | <date>; some times unknown | M000001–M000003 | Initial design feedback; one reply target unresolved |
```

Record native thread references/continuations and gaps as needed. Dates/ID ranges need not imply uninterrupted coverage. The reader starts at the index or searches IDs/text, then opens the relevant batch plus linked reply/continuation context. The index is navigation, not an authoritative summary of client decisions.

Keep closed batches stable rather than routinely rebatching. Late-added historical messages receive new IDs, retain known actual sent dates, and are indexed as late additions. ID/allocation order is not necessarily sent order. Link their reply/context to earlier batches; the index exposes overlapping dates. Correct confirmed transcription errors with a dated correction note; preserve substantive prior wording/provenance. Source-edited messages retain identity with known revision history. Never silently rewrite the client's record.

Example message (synthetic):

```markdown
## CH-001-M000001

- Sender: [P-001 — Jamie](../../../people/P-001.md)
- Recipients: CH-001 participants
- Sent: <date>; time unknown
- Recorded: <date>
- Status: received, relayed by the project owner
- Fidelity: verbatim text supplied by the project owner
- Reply to: unknown
- Source: the project owner's relay in project chat, <date>
- Attachments: none supplied

> Please use the blue version.

Context: which blue version is not established by the supplied history.
```

Optional fields are omitted when irrelevant. Preserve paragraph boundaries and attachment/caption references. Never fill unknown time, recipients, reply target, reactions or delivery/read state from guesses. If the provided text is a paraphrase, label it as such and do not present it as a verbatim quote. Preserve original text/language; any translation or interpretation is labeled separately. A message with several topics stays one message and may be linked from several tasks.

## Record client messages

Use as part of project work when the project owner relays an incoming message or confirms what they sent. Read the relevant channel overview and message index, then:

1. Identify the channel and person using known IDs/aliases; ask only if an ambiguity matters. Preserve unresolved identity explicitly rather than assigning the wrong speaker.
2. Check supplied source IDs and existing content/context before allocating new IDs. Repeated reporting of the same event updates provenance instead of duplicating it. Identical wording such as "yes" at different times is not necessarily a duplicate.
3. Append intact supplied messages to the current batch, or roll over using the soft limits. Keep verbatim/paraphrase, source, known sent time and recorded time distinct. Preserve all supplied message content except credentials/secrets, whose omission is marked without reproducing them.
4. Update the index and channel coverage, and any newly verified people/channel facts. Do not claim unseen earlier messages were captured.
5. Link resulting requirements/actions to their owning Spec Kit records. A request is not approval; an ambiguous "yes" stays ambiguous without adequate reply context. Resolve material uncertainty through the owner thread.

Drafts stay labeled draft in their editable source and are not entered as sent history. Approval to send and confirmation of actual sending are distinct. Record confirmed outgoing text only when sending is established; a sent message does not imply delivery/read/acceptance. No automatic sending, retrieval, monitoring, channel reconciliation engine or scheduled importer is part of this procedure. A later need for such a workflow requires its own scope decision.

## Look back through client history

Use when the answer depends on what someone said, requested or approved, and before drafting a reply that depends on earlier conversation.

1. Read the client overview and relevant channel overview. Resolve people through their IDs/aliases and note history coverage before treating the record as complete.
2. Use the channel's message index to select date/ID ranges or native email threads. Search known IDs or supplied phrases when useful; open the actual batch content, not only its navigation notes.
3. Read the surrounding messages and follow reply targets, thread continuations and relevant late additions across batches. Allocation order is not sent order. Expand the context when a reference, short answer or topic boundary is unclear; do not load every batch merely because it exists.
4. Cite the supporting message IDs and file/anchor links in the answer or resulting Spec Kit record. Distinguish supplied wording, paraphrase, interpretation and a verified approval. An index label or an isolated “yes” is not proof of approval.
5. State any material coverage or reply-context gap. If the missing fact affects the next action, bring it to the owner thread; do not infer unseen history or begin automatic retrieval.

The result is an evidence-backed answer with enough conversation context to explain it. Reading history alone does not change source records or create a new feature requirement.

## Draft a client message

Use when the project owner requests a reply or outreach draft. If the request also relays new messages, [record them](#record-client-messages) first.

1. Read the channel overview, relevant people and agreed scope; [look back through history](#look-back-through-client-history) for the question or decision being answered. Use the channel's actual language/style and sender/approver arrangement; do not invent channel defaults.
2. Draft through the applicable [writing support](#writing-support), with the requested outcome and any unresolved material question clear. Link supporting context when useful; distinguish a proposal from an agreed commitment.
3. Present the draft for review in the requested form. Keep any saved editable source labeled draft and separate from sent-message batches. Revise with the project owner's wording and selections; do not silently turn their edits into new scope.
4. Sending requires explicit authorization for the actual channel, recipient and content. A draft or approval of its wording is not evidence it was sent. Once the outgoing message is confirmed sent, use [Record client messages](#record-client-messages) for the actual text and known status, then follow the voice skill's confirmed-sent procedure when one is installed.

Completion means a reviewable draft or revision, with a direct link when saved. Delivery is a separate action and state.

## Prepare a client document

Use when the project owner requests a document, revision or export. Read the relevant intake, scope and source material; use [history lookup](#look-back-through-client-history) when the document depends on client instructions or approval.

Use the applicable [writing support](#writing-support). Reuse the designated editable document source, distinguish quoted evidence from synthesis, and link relevant source/message IDs; preserve the source evidence.

Keep draft, approved, exported and delivered states distinct. Produce only the requested document/export and verify it through the owning document procedure. A requested export does not authorize sharing or sending it. Return the most direct review link, plus material unresolved inputs. Record client messages about the document through [Record client messages](#record-client-messages); document creation itself does not belong in sent-message history.

## Writing support

Resolve the writing skills the project owner has installed and read their actual procedures at use time; do not hardcode installation paths or copy their implementations. If a needed skill is unavailable, say so and draft plainly rather than claiming its procedure ran. The project owner may name, for example:

- a voice skill for messages written as the project owner, including its confirmed-sent learning procedure. Incoming client text is not the project owner's writing and must not enter that skill's registry as theirs.
- an editing skill for trimming drafted prose while preserving meaning, qualifications and the project owner's selections. Never apply editorial cuts to historical message evidence.
- a document skill for drafting/revising the designated document source and explicitly requested exports. Export/send permissions remain distinct.

Link the five procedure headings from the client's names-only `WORKFLOWS.md`, with thin ordinary-request routing in AGENTS and a link to the actual client overview. Keep this document as their canonical instruction source; shared record rules are not copied into each entry. When an accepted reusable process changes, update its instructions, routing and menu links together. One-off work stays in the owning task/spec; a new material policy requires the project owner's selection. Keep the Spec Kit feature/orchestration sequence canonical.

## Setup verification

Check unique IDs, valid person/channel/message references and relative links, intact message boundaries/content, explicit coverage and status, and private/gitignore boundaries before staging. Exercise a synthetic burst, adjacent unrelated messages, a repeated relay, an ambiguous "yes", a late historical addition and a renamed channel. These validate the record semantics; they do not require reading real client history, contacting anyone or installing a message-import system.
