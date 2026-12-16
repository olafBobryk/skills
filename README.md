# skills

Public base skills for coding agents. Each skill lives in its own folder and
installs with the [skills CLI](https://skills.sh).

| Skill | What it does |
| --- | --- |
| [decision-board](decision-board/SKILL.md) | Puts every decision you ask the user to make on a board: one card per question, with annotated screenshots of each option, sources, what each option changes and a marked recommendation. |
| [own-voice](own-voice/SKILL.md) | Drafts, lints, sends and logs messages in your own voice. You define modes, channels and named conversations; patterns are derived from a private registry of what you actually sent, and lint flags drift in each draft. Sends only after your yes on the exact text, recipient and channel. Sets up the private data repo on first use. |
| [spec-project-setup](spec-project-setup/SKILL.md) | Sets up a new repository for spec-driven work, or adopts an existing one: pinned GitHub Spec Kit for Claude and Codex, a constitution whose base section it owns, a main workflow, a build-in-batches workflow with debt checks, thin entry points and a skills lock for the skills those workflows call. Adoption rewrites only the files and sections the base owns and proposes the rest. |
| [vocabulary-board](vocabulary-board/SKILL.md) | Turns your task into an offline visual glossary. Hover, tap or focus a tile to see the term and a request that uses it. |

## Install

```sh
npx skills add olafBobryk/skills --skill decision-board
npx skills add olafBobryk/skills --skill own-voice
npx skills add olafBobryk/skills --skill spec-project-setup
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
