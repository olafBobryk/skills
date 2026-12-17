# Derivation spec (the code spec)

What the scripts measure from a data repo's `registry/messages.jsonl`, and
how. The person's writing rules are in the data repo's `constitution.md`; this
file only defines measurements. Change a measurement here first, then the
script, then re-run `derive.py`.

Setup copies this file into the data repo as `derive/SPEC.md`, where the
generated `patterns/patterns.md` links to it.

## Finding the data repo

Every script takes `--repo PATH`. Without it, the scripts use
`$OWN_VOICE_REPO`, then the current folder or the nearest parent that holds a
`voice.json`. They stop with a message when none is found. Python 3 standard
library only.

## Inputs

### `voice.json`

```json
{
  "name": "Sam",
  "pronouns": ["she", "her"],
  "modes": [
    {"name": "work", "for": "Sam to clients and colleagues."},
    {"name": "friends", "for": "Sam with friends and family."}
  ],
  "channels": [
    {"name": "email", "access": "connector: mail"},
    {"name": "whatsapp", "access": "browser: WhatsApp Web"}
  ],
  "sub_channels": [
    {"name": "whatsapp/family-group", "modes": ["friends"]},
    {"name": "email/client-team", "modes": ["work"]}
  ]
}
```

| Field | Meaning |
|---|---|
| `name` | how the patterns and lint refer to the person (default "the writer") |
| `pronouns` | subject and possessive, used in the same text (default `["they", "their"]`) |
| `modes` | each mode the person writes in: a `name` and one line on who it is `for`. One mode is fine. |
| `channels` | each channel: a `name` and its `access`: `connector: <name>`, `browser: <site>` or `by hand` |
| `sub_channels` | named conversations under a channel, written `<channel>/<label>`, each with its default `modes`. Labels say which conversation it is; they are not people's names. |

### `registry/messages.jsonl`

One JSON object per line:

| Field | Meaning |
|---|---|
| `id` | unique, `<project>-<date>-<slug>` |
| `date`, `time` | when it was sent (local time) |
| `mode` | a mode from `voice.json`, or a list of modes when the person decides the message fits several. A string reads as a list of one. |
| `channel` | a channel from `voice.json` |
| `sub_channel` | optional: a sub-channel from `voice.json`, under `channel` |
| `recipient_role` | e.g. `client`, `partner`, `team`, `friend`: roles, never names or numbers. Logged, not measured. |
| `project` | project slug, or `none` |
| `kind` | `sent` |
| `text` | exactly what was sent, typos included |
| `draft` | optional: the agent draft the person rewrote into `text` |
| `origin` | who wrote it, e.g. `own`, `own-rewrite`, `own-rewrite-grammar-passed`. A data repo may use its own names for genuinely human-origin messages. |
| `note` | optional context |

Only messages the person wrote or meaningfully rewrote themselves qualify. A fully AI-generated message is not evidence of their voice, even if sent. `agent-draft-approved` is a legacy origin: new logs reject it and derivation excludes it from **all** measurements. Missing or blank origins and entries with an unchanged recorded draft are excluded too. Custom human-origin labels remain supported; the scripts cannot independently prove authorship, so the declared provenance and original draft must be truthful. Existing data is not deleted automatically. Re-run derivation after upgrading.

Never include received messages.

## Scopes

Each measurement below is computed for:

- **all**: every message, once each.
- **each mode** in `voice.json`, in its order. A message tagged with several
  modes counts in full toward each of them, and once in all. A mode that
  isn't in `voice.json` counts in all only, and `derive.py` warns.
- **each channel and sub-channel**, listed ones first, then any others the
  registry uses. One with at least **5 messages** gets its own patterns, plus
  the emojis of its last message. Below 5, only its count is recorded, and its
  messages count toward their modes only.

## Measurements

1. **Volume:** eligible message count; `weighted_count` is retained for compatibility and equals the count.
2. **Length:** words and characters per message (median, 90th percentile, max), sentences per message, words per sentence (median).
3. **Emoji:**
   - set with counts
   - share of messages with any emoji
   - emojis per message (max)
   - position (end of message or mid-text)
   - back-to-back repeats: the same emoji in two consecutive messages, in date and time order
4. **Openers and closers:** first two words and last three words of each message, counted.
5. **Words:** lowercased word frequencies, top 40, plus words used that agents tend to overuse (the watch list in `derive.py`).
6. **Punctuation and form:** share of messages with `!`, `?`, `…` or `...`, em dash `—`, en dash `–`, `(` parentheses, bullet characters, line breaks; share starting with a capital letter; lowercase `i` as a word.
7. **Last emojis per mode:** the emojis of the last message in each mode, and of the last message in each mode that had any.
8. **Rewrites (draft → sent pairs):** what the person removes and adds across all pairs:
   - emojis removed and added
   - words removed and added, counted
   - length change, from draft to sent

## Outputs

- `patterns/patterns.json`: every measurement, machine-readable. Keys:
  `modes` (`all`, then each mode), `rewrites`, `last_emojis`,
  `last_message_emojis`, `channels`, `sub_channels`, `watch_list`.
- `patterns/patterns.md`: the same, to read: all and each mode, then the
  rewrites, then each channel and sub-channel.

Both are generated by `derive.py` and are never edited by hand.

## Lint

```sh
python3 derive/lint.py --repo DATA --mode work "draft text"           # or --file draft.txt
python3 derive/lint.py --repo DATA --mode work --mode friends "draft"  # a draft in two modes
python3 derive/lint.py --repo DATA --chat whatsapp/family-group "draft"
python3 derive/lint.py --repo DATA --mode work --channel email "draft"
```

`--mode` must be a mode in `voice.json`. `--chat` takes a sub-channel's
default modes and its channel from `voice.json`. Each mode, and the channel
and sub-channel when given, is checked on its own. With one block the output
is the bare list of flags; with several, each block has a `[heading]`.

It flags drift against `patterns.json`:
- an emoji the person hasn't sent in that scope
- the same emoji as their last message in that scope
- more emojis than their maximum per message
- an emoji at all, when they use one in under half their messages
- length above their 90th percentile
- an em dash or en dash when their rate is zero
- bullets when they have never used them
- words from the watch list they haven't used

A channel or sub-channel under 5 messages prints `no data yet` with its
count, and so does a mode with no messages. It warns and doesn't block: the
agent fixes or explains each flag before showing the draft.

## Log

```sh
python3 derive/log.py --repo DATA --id acme-YYYY-MM-DD-intro --mode work \
  --channel email --sub-channel email/client-team --role client --project acme \
  --origin own-rewrite --date YYYY-MM-DD --time 10:25 \
  --text-file sent.txt --draft-file draft.txt
```

It refuses a mode, channel or sub-channel that isn't in `voice.json`, a
sub-channel under another channel, a duplicate `id`, and entries with excluded or unchanged-draft provenance. Repeat `--mode` for
a message in several modes; one mode is stored as a string. It appends the
message and re-runs `derive.py`.
