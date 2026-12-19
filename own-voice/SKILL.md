---
name: own-voice
description: >
  Write, edit and send messages in a person's own voice, measured from what they actually send. The person defines modes (who they are writing to), channels and named conversations. Use it to draft or rewrite anything the person will send under their name, to read a conversation before replying, to send a message after their yes on the exact text, and to log what they sent so their patterns stay current. It reads their own rules and the patterns derived from a private registry of their real messages, and lints each draft for drift: emojis they don't use, emoji repeats, length, dashes, AI words. Sets up the private data repo on first use.
---

# Own voice

Drafts should sound like the person, measured from what they actually send,
not like a polished assistant. The skill holds the procedure and the scripts.
The person's data lives in their own **private data repo**, read live:

- `voice.json`: their modes, channels and sub-channels, and how each channel is reached.
- `constitution.md`: their own writing rules. Light on purpose.
- `registry/messages.jsonl`: every message they sent, exactly as sent.
- `patterns/`: derived from the registry. Never edit by hand.
- `derive/SPEC.md`: what the scripts measure (a copy of [derive/SPEC.md](derive/SPEC.md)).

Below, `SKILL` is this skill's folder and `DATA` is the data repo.

## How it works (tell a new person this, in a few lines)

1. **Log your own writing.** Record messages you wrote or meaningfully rewrote
   from a draft, exactly as sent, typos included. Never log unchanged or fully
   AI-generated messages, even when you approved and sent them.
2. **Patterns come from the log.** Length, emojis, openers, closers, words and
   punctuation are measured from it, and so is what you change in drafts.
3. **Lint compares a draft with your patterns** and flags drift before you
   see it.
4. **Modes** are who you are writing to, for example `work` and `friends`.
   One mode is fine. A message can carry several modes when you decide it
   fits more than one; it then counts toward each.
5. **Channels** are where you write (`email`, `whatsapp`). **Sub-channels** are
   named conversations under a channel (`whatsapp/family-group`), each with
   its default modes, so drafting for that chat picks the register itself.
6. **The 5-message rule:** a channel or sub-channel gets its own patterns
   from 5 messages. Below that, lint says "no data yet" for it, and its
   messages count toward their modes only. Drafting works from the first
   message.

## Finding the data repo

In this order:
1. A path the person or a wrapper skill gives.
2. `$OWN_VOICE_REPO`.
3. The current folder, or a parent, that holds a `voice.json`.
4. If there is no configured data repo, ask whether the person already has one. If they do not, offer setup immediately on first use instead of drafting generically. If the person gives an empty, unconfigured directory, offer to initialize it there; never overwrite or initialize an unrelated nonempty directory. Wait for their confirmation before creating the repo.

Every script takes `--repo DATA`; never hard-code a home path.

## Setup (no data repo yet)

When the person first invokes the skill for a draft and has no configured data repo, offer setup instead of generating a generic draft (for example: “I don't see a voice profile yet. Want to set it up first?”). If they agree, setup runs instead of drafting. If they decline, explain that the skill cannot personalize the draft yet.

1. **Explain** how it works, using the six points above.
2. **Ask**, one question at a time:
   - which modes they write in, each with one line on who it is for;
   - which channels they use, and how each is reached: a connector, the
     browser, or by hand;
   - which conversations to name as sub-channels, each with its default
     modes. Use labels for conversations, never people's names or numbers;
   - how the patterns and lint should name them (`name`, `pronouns`);
   - where the repo should live.
3. **Write a private local repo:**

   ```sh
   mkdir -p "$DATA" && cp -R "$SKILL/assets/starter/." "$DATA/"
   mkdir -p "$DATA/derive" && cp "$SKILL/derive/SPEC.md" "$DATA/derive/SPEC.md"
   # write the answers into $DATA/voice.json (shape: derive/SPEC.md)
   git -C "$DATA" init -q
   python3 "$SKILL/derive/derive.py" --repo "$DATA"
   git -C "$DATA" add -A && git -C "$DATA" commit -qm "Set up own-voice"
   ```

   That is an empty registry, `voice.json`, a starter constitution for their own
   rules, the spec, and empty patterns.
4. **No remote.** Create a private remote only when the person says yes.
   Never a public one: the registry holds real messages.
5. Tell them how the skill will find the repo on the next use. If a data repo is configured but its registry is empty, do not repeat setup: explain that there is no writing evidence yet, and offer to log one or more genuine previously sent human-written messages by hand before claiming to draft in their voice. If they choose to draft without samples, label it as unpersonalized and do not claim a voice match.

## Drafting a message

1. **Understand the situation silently.** Identify the recipient, what they
   already know, and what they need to understand or do next. Pick the mode
   from that relationship or use the defaults in `voice.json` for
   `--chat <channel>/<label>`.
   - Use the current conversation first. For gaps that matter, check only
     relevant sources you are allowed to read, such as the recipient's
     thread or the project record. Keep private working context separate
     from what the recipient has actually seen.
   - If a missing or conflicting detail still changes the message, ask the
     user one focused question before drafting. Never guess a decision,
     commitment or permission to disclose. Omit optional details and proceed.
   - Include what the recipient needs, in terms they use. Leave out internal
     debate, private reactions and technical steps unless relevant and
     appropriate to share. Preserve any material impact, risk or next step.
2. **Read the inputs:** `constitution.md`, then that mode's section of
   `patterns/patterns.md` (and the channel's or sub-channel's, once it has
   data), then "What … changes in drafts". That last section is the strongest
   signal: it shows what the person deletes and adds.
3. **Draft to the patterns.**
   - **Length:** near their median.
   - **Emojis:** use the person's history as a guide. An uncommon emoji can
     fit the relationship or an explicit preference, especially with few samples.
   - **Openers and closers:** their own.
   - **Claims:** plain ones, with no marketing flourishes.
   - A project's own rules still apply (see that project's docs).
4. **Lint:**

   ```sh
   python3 "$SKILL/derive/lint.py" --repo "$DATA" --mode <mode> "<draft>"
   python3 "$SKILL/derive/lint.py" --repo "$DATA" --chat <channel>/<label> --file draft.txt
   ```

   Treat statistical flags as prompts to review. Respect explicit rules.
   Keep a justified exception when it fits the situation. Explain it briefly
   outside the draft if useful. "No data yet" is not a flag.
5. **Check the recipient's perspective** before showing the draft. Remove
   unnecessary disclosures and check that the intended point is clear.
   Show the draft without narrating the checks.

When the person hands you their own text, keep their phrasing: fix grammar
and clarity only, then lint. Don't rewrite their ideas.

## Reading and sending

`voice.json` names how each channel is reached: a connector, the browser, or
by hand.

- **Reading:** open the thread through that access to see what you are
  replying to. Read only what the reply needs.
- **Sending:** only after the person's yes on the exact text, the recipient
  and the channel, **every time**. A yes to one message never covers another,
  and an edit after the yes needs a new yes.
- **Never sign in for the person.** If the access isn't signed in, ask them
  to sign in, or work by hand: you draft, they send and tell you.
- Without access set up, everything works by hand.

A project that keeps its own conversation records asks this skill to read,
draft and send, then records the send in its own files.

## When the person sends something

When the person confirms a message is sent (a screenshot, "sent", or a send
you made after their yes), log it exactly as sent, typos included, only if they
wrote it or meaningfully rewrote your draft. If a message was wholly generated
by an agent and sent unchanged, do not log it or label it as their writing.
If you drafted a message they rewrote, log the original draft too:

```sh
python3 "$SKILL/derive/log.py" --repo "$DATA" --id <project>-<date>-<slug> \
  --mode <mode> [--mode <mode>] --channel <channel> [--sub-channel <channel>/<label>] \
  --role client --project <slug> --origin own-rewrite --date YYYY-MM-DD --time HH:MM \
  --text-file sent.txt --draft-file draft.txt
```

- Only the person's own sent messages go in, never messages they received or fully AI-generated messages. Sending and learning are separate decisions.
- Recipients go in by role (`client`, `partner`, `team`, `friend`), never by
  name or phone number.
- `log.py` refuses modes, channels and sub-channels that aren't in
  `voice.json`. Add a new one there first, with the person's yes.
- `log.py` re-derives the patterns. Then commit in `DATA`. Push only to the
  person's private remote, if they have one.

**Origins:**
- `own`: they wrote it.
- `own-rewrite`: they rewrote your draft.
- `own-rewrite-grammar-passed`: they rewrote it, then you fixed its grammar.
- `agent-draft-approved` is a legacy origin, rejected for new logs and excluded from every derived pattern. Existing private registries may have their own labels for genuinely human-origin messages. Do not invent a human-origin label for AI text.

## Changing the rules

- **A new rule from the person** goes in `constitution.md`, with the date and
  their words in its changelog.
- **A new mode, channel or sub-channel** goes in `voice.json`. Then re-run
  `derive.py`.
- **A new measurement** goes in [derive/SPEC.md](derive/SPEC.md) first, then
  `derive.py` and `lint.py`, in this skill.

Because the registry keeps the raw messages, every pattern can be rebuilt
after any change. After upgrading, re-run `derive.py` before using existing
patterns; review excluded entries privately. No automatic deletion or upload.
