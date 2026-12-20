---
name: decision-board
description: Show a decision's options on one published page, with a card per question built from interchangeable blocks (big pictures of each option, before and after, sources, specs, issues, what each option changes), so each card carries only what that question needs. Use it when the user has to see real screens in detail to choose, when they name it ("decision board", "annotate the options"), or when the repo's workflow calls for it.
---

# Decision board

For choices the user can't make from words or a small picture. If a `how-to-ask` skill is installed, it helps decide whether a board is the quickest way; this skill says how to make one.

## What goes on it

- **A decision**: a question with options that needs seeing.
- **Not an approval of a finished thing** ("OK to send this message?", "OK to merge?"): a plain yes or no with a link to the thing.
- **Not a fact you can look up**: find it yourself.

## A card

Every card has a small core:

- the question, in one plain line;
- the options, one line each;
- our recommendation and why, marked. It is not a selection: the user's explicit answer is.

Then add the blocks this question needs and leave out the rest. No block is mandatory and there is no limit. The test is whether the user could choose from this card alone: add what's missing, cut what doesn't help them choose.

| Block | Use it when |
| --- | --- |
| **Big picture of each option** | The choice is about how something looks. Side by side when they compete |
| **Before and after** | An option changes something that already exists |
| **Numbers on a picture** | The part that matters is easy to miss. Say in plain words what each number shows |
| **Moving clip** | It moves: a video, an animation, a hover. Show it playing in its real place, on phone and desktop |
| **What each option changes** | The effects (cost, work, access, what people get) don't fit in one line |
| **Sources** | A client's words, research or an earlier decision bears on the choice. Quote the line and link it |
| **Spec** | A spec or agreed scope limits the choice, or would change. Quote the line and say whether it is in scope |
| **Issue** | It is about a tracker issue (Linear, GitHub). Title, one line and the link |
| **Starting point** | The project builds on a theme, template or design system. Show its default and which options keep, tune or change it |
| **Labelled diagram** | There is nothing to capture, such as which system runs something |

If none fits, make the block the question needs.

**Timed options → `track-board`, if installed.** When the options themselves are timed media (video edits, motion, audio), put them on a track board instead.

## Real material

- Use real captures: the live site, a trial, a demo, or a reference that shows the option. Never a made-up mock-up, and never brand names alone. Name each picture's source.
- When choices combine (fonts with colours, a card layout with a grid), show each option applied together with the others on the real page, with nothing saved. Use the decided answers; for open ones, use the recommendation and say so.
- Facts about a video support the decision; they don't replace seeing it.

## The page

One page per round, one card per question, in the order they'll be asked. With more than one card, put a row of chips at the top linking to each. Start from [assets/board-template.html](assets/board-template.html) and delete the blocks you don't use. Keep the source HTML in the project (for example `docs/explainers/<round>.html`) and share it through the host’s supported page, artifact or verified preview capability. If none is available, link the saved HTML; do not claim it is published or live. Preserve the project’s chosen destination.

## Steps

1. **Take the open questions** whose prerequisites are settled.
2. **Pick the blocks** per question, then gather what they need. Reuse captures the project already has. Use subagents when there is a lot to gather.
3. **Draft the board** from the template.
4. **Check it yourself** in a browser, at phone and desktop widths: every number sits on what its text names, and every link opens. Fix anything that's off before the user sees it. A subagent's draft is unverified until you've looked.
5. **Ask.** Give the board link with the question, name the card in plain words, and put the recommended option first. Don't re-ask an answered question, and don't treat silence, a timeout or a recommendation as an answer.
6. **Record and stamp.** Write each answer where the project keeps decisions, with the date and the user's words. Then republish the board with "Decided: <option>, <date>" on the card, linking to that record. The decision itself lives in one place.
7. **Next round**, until nothing is left to decide. Confirm the shared understanding before acting on it.
