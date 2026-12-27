# skills

Public base skills for coding agents. Each skill lives in its own folder and
installs with the [skills CLI](https://skills.sh).

| Skill | What it does |
| --- | --- |
| [decision-board](decision-board/SKILL.md) | Shows a decision's options on one page. Each card has the question, the options and a marked recommendation, plus only the blocks it needs: big pictures, before and after, sources, specs, issues or what each option changes. |
| [how-to-ask](how-to-ask/SKILL.md) | Helps an agent decide whether to ask you something, and the quickest way to ask it: a question card, a drawing in the chat, a board or plain text. Learns from wrong picks when you ask for a harvest. |
| [own-voice](own-voice/SKILL.md) | Drafts, lints, sends and logs messages in your own voice. You define modes, channels and named conversations; patterns are derived from a private registry of what you actually sent, and lint flags drift in each draft. Sends only after your yes on the exact text, recipient and channel. Sets up the private data repo on first use. |
| [spec-project-setup](spec-project-setup/SKILL.md) | Sets up a new repository for spec-driven work, or adopts an existing one: pinned GitHub Spec Kit for Claude and Codex, a constitution whose base section it owns, a main workflow, a build-in-batches workflow with debt checks, thin entry points and a skills lock for the skills those workflows call. Adoption rewrites only the files and sections the base owns and proposes the rest. |
| [track-board](track-board/SKILL.md) | A decision board for options you have to see play: video edits, motion, transitions, sound. The whole piece plays on a timeline, and A/B/C toggles swap each open stretch in place. Works with decision-board; the build script needs Node and ffmpeg, and its playback check needs Playwright and Chrome. |
| [vocabulary-board](vocabulary-board/SKILL.md) | Turns your task into an offline visual glossary. Hover, tap or focus a tile to see the term and a request that uses it. |

## Install

```sh
npx skills add olafBobryk/skills --skill decision-board
npx skills add olafBobryk/skills --skill how-to-ask
npx skills add olafBobryk/skills --skill own-voice
npx skills add olafBobryk/skills --skill spec-project-setup
npx skills add olafBobryk/skills --skill track-board
npx skills add olafBobryk/skills --skill vocabulary-board
```

Commit the `skills-lock.json` it writes. Anyone who clones the project can
restore the same version with `npx skills install --frozen-lockfile -a claude-code codex`.

## Before each push

```sh
node scripts/leak-scan.mjs
```

It fails on personal names, home paths and phone numbers.

## License

[MIT](LICENSE)
