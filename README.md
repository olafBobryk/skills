# skills

Public base skills for coding agents. Each skill lives in its own folder and
installs with the [skills CLI](https://skills.sh).

| Skill | What it does |
| --- | --- |
| [decision-board](decision-board/SKILL.md) | Puts every decision you ask the user to make on a board: one card per question, with annotated screenshots of each option, sources, what each option changes and a marked recommendation. |

## Install

```sh
npx skills add olafBobryk/skills --skill decision-board
```

Commit the `skills-lock.json` it writes. Anyone who clones the project can
restore the same version with `npx skills install --frozen-lockfile`.

## Coming later

`project-init` (sets up a repository for spec-driven work) and `own-voice`
(drafts messages in your own writing voice) will be added here.

## Before each push

```sh
node scripts/leak-scan.mjs
```

It fails on personal names, home paths and phone numbers.

## License

[MIT](LICENSE)
