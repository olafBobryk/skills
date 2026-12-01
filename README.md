# skills

Public base skills for coding agents. Each skill lives in its own folder and
installs with the [skills CLI](https://skills.sh).

| Skill | What it does |
| --- | --- |
| [decision-board](decision-board/SKILL.md) | Puts every decision you ask the user to make on a board: one card per question, with annotated screenshots of each option, sources, what each option changes and a marked recommendation. |
| [spec-project-setup](spec-project-setup/SKILL.md) | Sets up a new repository for spec-driven work, or adopts an existing one: pinned GitHub Spec Kit for Claude and Codex, a constitution whose base section it owns, a main workflow, a build-in-batches workflow with debt checks, thin entry points and a skills lock for the skills those workflows call. Adoption rewrites only the files and sections the base owns and proposes the rest. |

## Install

```sh
npx skills add olafBobryk/skills --skill decision-board
npx skills add olafBobryk/skills --skill spec-project-setup
```

Commit the `skills-lock.json` it writes. Anyone who clones the project can
restore the same version with `npx skills install --frozen-lockfile -a claude-code codex`.

## Coming later

`own-voice` (drafts messages in your own writing voice) will be added here.

## Before each push

```sh
node scripts/leak-scan.mjs
```

It fails on personal names, home paths and phone numbers.

## License

[MIT](LICENSE)
