---
name: decision-board
description: Opt-in. Put every decision you ask the user to make on a decision board, one published page per grilling round with a numbered card for each question. Each card has annotated real screenshots of every option, the sources and context behind the decision, what each option changes, and a clearly marked recommendation. The questions are then asked in chat by card number. Use only when the user names it (decision-board, "decision board", "annotate the options") or when the repo's workflow says to use it; it does not trigger on ordinary grilling.
---

# Decision board

The user can't decide well from brand names or prose alone. Before asking a choice, show each option on real pages, with numbered annotations, and lay out the context they need to refresh themselves: the scope line, the client's own words, the research, and earlier decisions. Every decision gets this treatment, the same way every time.

## What counts

- **A decision**: any question with options. It goes on the board.
- **An approval of a finished thing** ("OK to send this message?", "OK to merge?"): a plain yes or no with a link to the thing. No board.
- **A fact you can look up**: never ask. Find it yourself (grilling rule).

## The board

One page per grilling round (the round's whole frontier), with one card per question, in the order they'll be asked. Put a row of chips at the top linking to each card (the artifact viewer has no find-in-page, so the chips are how the user navigates), and name the card's chip in every question asked in chat. Use [assets/board-template.html](assets/board-template.html) as the starting point: it has the card layout, numbered boxes and pins positioned in percent over an image, a legend, a sources block, an options table, a recommendation callout, and a slot for the decided stamp. Keep the source HTML in the project (for example `docs/explainers/<round>.html`) and share it through the host’s supported page, artifact or verified preview capability. If none is available, provide a clickable link to the saved HTML; do not claim it is published or live. Preserve the project’s chosen destination.

If the project builds on a chosen base (a theme, a template, a framework, a design system), the board opens with **why that base was chosen**, quoted with links (the brief, the contract or scope, the decision log, any fit research), and it states the rule the board follows: the base's default is the starting point, and every recommendation either keeps it, tunes it, or names the reason to change it. Never present the base as a neutral canvas.

Every card has five parts, all mandatory:

0. **The base's starting point** (when there is a base): what the chosen base already does for this decision, as the first annotated capture, with its documentation link. The options table marks each option as keeping, tuning or changing that default.
1. **Annotated screenshots of each option.** Use real captures: the live site, the new theme's trial or demo, or a reference site that shows the option. Draw numbered boxes on the part that matters, and add a legend that says in plain words what each number shows and why it matters for this choice. Name each image's source and page address. Show options side by side when they compete. If there's nothing on a site to capture (a tag, a setting, which system runs a pop-up), show an annotated capture of where it lives (an admin page, an editor panel, the live page where its effect shows), or a simple labelled diagram. Never use a made-up mock-up, and never brand names alone.
2. **Sources and context.** Quote the lines that bear on the decision, each with a link: the signed scope, any agreed-scope document, the client's own words (with date and channel), research findings with their IDs, earlier decisions, and open questions to the client. Say whether the decision is in scope or would be a change request.
3. **Options and what each changes.** For each option: what the shopper or user gets, the trade-off, and what it sets off (features affected, asks to the client, access needed, extra work, cost).
4. **Recommendation, marked.** Our pick and the reason, labelled "Our recommendation". It is not a selection: the user's explicit answer is.

**Timed options → `track-board`, if installed.** When the options themselves are timed media (video edits, motion, audio) and a `track-board` skill is installed, put them on a track board instead of cards. It keeps every rule here and swaps each option in place on a timeline. The paragraph below covers motion that lives on a still page (a site's video slot, controls, a hover or reveal).

**When the decision involves video or motion** (a video's content or placement, video controls, an animation, a transition, a hover or reveal), stills can't be judged. Put the moving thing itself on the card:
- **The footage:** each video, embedded as a playable `<video>` (muted, looping, `playsinline`, with controls), web-encoded small enough to publish. A frame strip or a facts table can sit beside it, never instead of it.
- **Each option in place:** a short screen recording (a few seconds, phone and desktop) of the real page with the option injected, showing the motion as a shopper would see it: the video playing in its slot, controls appearing and hiding, the transition running.

Facts about a video (length, size, weight) support the decision; they don't replace seeing it.

**When choices combine** (fonts with colours, logo and buttons; a card layout with a grid), an option can't be judged alone. Show each option applied together with the other choices, side by side, on the real pages of the base: the actual site or theme with the candidate settings injected in the capture browser (CSS variables, font files, logo image), nothing saved. These are real pages with changed settings, not made-up mock-ups. Use already-decided answers; for open ones, use the recommendation and say so.

Write the card in plain language and define any jargon in one line where it first appears (as the template's "term" block does).

## Steps

1. **Map the round.** Run the grilling design tree and take the current frontier: the questions whose prerequisites are settled.
2. **Gather facts and captures.** Use subagents for the captures and the source quotes. Reuse captures the project already has (a sitemap canvas, research captures) before taking new ones. Captures that carry element boxes (for example the project-map sitemap's `<image>.json` with `boxes` as fractions) can place the annotation boxes directly.
3. **Draft the board** from the template.
4. **Check it yourself.** Open the rendered page in a browser and confirm that every box sits on the element its legend names, at both phone and desktop widths, and that every source link resolves. Fix anything that's off before the user sees it. A subagent's draft is unverified until you've looked.
5. **Ask in chat.** Post the board link, then ask the round with the available question tool, respecting its per-call limit; if no question tool is available, ask in chat and wait. Each question names its card ("Q3 Pairings: …") and makes the recommended option first. Don't re-ask an answered question, and don't treat silence, a timeout or a recommendation as an answer.
6. **Record and stamp.** Write each answer where the project keeps decisions (a feature spec's grilling session, or the project decisions log), with the date and the user's words. Then republish the board with "Decided: <option>, <date>" on each answered card, linking to that record. The board stays a visual reference; the decision itself lives in one place.
7. **Next round.** Recompute the frontier and make the next board, until nothing is left to decide. Confirm the shared understanding before acting on it.
