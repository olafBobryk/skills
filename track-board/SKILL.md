---
name: track-board
description: The decision board for timed options. When a decision's options are timed media (video edits, motion, transitions, animation, audio) and the user has to see them play to choose, show them on one track board instead of decision-board cards. The whole piece plays on a timeline of its segments. Each open decision is a slot on that timeline with A/B/C toggles that swap that stretch in place, and almost nothing sits outside the track. Composed on decision-board, so its rules apply unchanged (real material only, only the blocks a question needs, a marked recommendation, the answer recorded where the project keeps decisions, and decided stamps). Use it when `how-to-ask` points here, when the user asks for a board and the options are timed, or when the repo's workflow calls for it. Still options stay on decision-board.
---

# Track board

Timed options can't be judged from stills, or one at a time out of context. On a track board you play the piece, flip a slot from A to B, and see and hear that stretch swap in place, with what comes before and after it unchanged. The board only demonstrates interchangeable choices, and nearly everything on it is the track.

**No render of the whole piece, no track board.** A track board plays the edit itself, so it needs a base: one render of the whole piece, start to end. If there isn't one yet, render a draft base first, or put the round on decision-board and say why. Loose clips, stills or a reference reel on a page called "track board" are not a track board.

## Composed on decision-board

Read the decision-board skill first. Everything in it still holds, unchanged: what counts as a decision, real material only (never a mock-up), the blocks each decision needs, a clearly marked recommendation that is not a selection, asking in plain words, recording the answer where the project keeps decisions, decided stamps, and one round at a time. This skill only replaces the page form when the options are timed.

- **Timed options** (a cut, a beat's footage, a transition, a motion curve, an animation, SFX, music, voice): a track board.
- **Still options** (a font, a colour, a layout, a still frame, a setting): decision-board cards.
- **A round with both:** put the timed questions on the track board and the still ones on a decision board, and link each page from the other's title line. Ask them in one round.
- **Approving a finished render** ("OK to master this?"): a plain yes or no with a link to it. No board.

## The page

Write only `board.json`: the JSON block of [assets/track-template.html](assets/track-template.html) (the comment above it documents every field), plus an optional `boardTitle` for the page `<title>`. Media paths are relative to `board.json`. Then build the page with the skill's script:

```sh
node <skill>/scripts/make-board.mjs board.json <out-dir>     # writes <out-dir>/index.html and copies the media
node <skill>/scripts/make-board.mjs --check board.json       # validates only
```

It copies the template, puts the JSON in its `#board` block and sets the `<title>`; nothing else changes. Hand-editing the HTML, or building the page any other way, is not a track board. The template's script builds everything else:

- **The preview** at the piece's aspect ratio (`aspect`), with a Play button and a timecode.
- **The track:** one block per segment (`spans`) with its thumbnail and name, a ruler and a red playhead. Press anywhere on the track and drag to scrub: the playhead follows frame by frame and never snaps to a segment's start. Left/Right step one frame, Shift+Left/Right one second, and the timecode shows the frame number. make-board writes the base's frame rate into the page as `fps`.
- **The slots:** a blue box over each open decision's stretch (`slots`, from `a` to `b`), with one toggle per option (A, B, C…). The green dot marks our recommendation (`rec`). Clicking a toggle rewinds `lead` seconds (default 1) before the slot and plays through it, so the swap is seen in context. On narrow slots the toggles stack in rows, so none covers another. A badge on the video names the slot and option that's showing.
- **The markers:** a click on the video pauses it and drops an id (M1, M2…) at that time and spot, shown on the video, on the track and in a list under it. There is nothing to type: the user names the id in chat ("at M2, make this slower"), and the agent looks it up (step 6). Each one holds the time, the place on screen, the segment and the option that was showing. Ids are never reused, so a removed M2 doesn't come back as something else. Ctrl/Cmd+Z undoes the last marker dropped or removed, or the last option picked; Shift+Ctrl/Cmd+Z (or Ctrl+Y) redoes it. An undone marker is stored as removed, so its id still isn't reused.
- **The notes:** one collapsed fold under the track holds, for each slot, the question, our recommendation and why, and the decision-board blocks it needs, such as what each option changes or sources. Nothing else goes outside the track.
- **Decided:** set `decided` on a slot (`{"option": i, "date": "…", "record": "<link to the record>"}`). The slot turns green, shows the stamp and starts on the decided option.

The page loads every video whole as a blob, so seeking and swapping are instant on any host, including hosts that don't serve range requests. Alternates play silently and in sync on top of the base; the player keeps them there with small speed changes, never by seeking a playing video. Only the one picked for the slot under the playhead is visible.

## Cutting-down mode

When the user wants to see what can go ("what can we cut down", "toggle that part off"), add `cutdown` to `board.json`: the spoken script in order, one part per phrase or line with its `a`/`b` on the timeline (from the build's own word times), and `"cut": "C1"` on each part that could go, plus `cuts: [{id, why}]` saying what dropping each one costs or saves (a dependent line, a score that would no longer add up). Parts of one id drop together. Under the track the page shows the script with those parts highlighted. A click drops one: playback skips its stretch, so the piece plays as the shorter cut, the track hatches the gap, and the header gives the new length. Ctrl/Cmd+Z undoes it. A board with a cutdown may have no slots. The choices land in the page's `cuts` collection (`{removed}` per id; read it with the data tool's list action, like the markers) or, without a database, in the browser with a Copy button. Preview the cut by playing across it, then render the real cut: skipping on the board is a sketch, the render is the edit.

## Render the options

Every option is a real render, made by the project's own pipeline (render every option as its own preview).

- **The base** (`videos.<base>`): the whole piece with the recommended option, or the current one, in every slot. It carries the sound.
- **The alternates.** Pick one way per board and say which in the footer:
  1. **One alternate render per option set:** a full-length render with option B in every slot, another with C, and so on. Slots don't overlap, so one render holds one option for every slot. Each render must have the same length and frame timing as the base. `start` is 0.
  2. **Per-slot clips:** a clip of just that slot's stretch, rendered from the same build so its edges match the base. Give it `start` = the timeline second its first frame sits at. This is cheaper when slots need different numbers of options.
- **Options that change a slot's length** shift everything after the slot, so a swap can't line up. Either keep the slot's length (trim or hold inside it), or show that option on a decision-board card as its own full preview, and say why.
- **Sound options** (SFX, music, voice): render the alternate with its audio and set `"audio": true` on it. Inside its slot the base is muted and the alternate plays with sound. Otherwise the base's sound plays throughout, so say in the footer that the voice or music is the base's in every option.
- **Encode for the web:** H.264 MP4 with `yuv420p` and `+faststart`, at most 15 MB per file (an Artifact's limit). For example: `ffmpeg -i in.mov -c:v libx264 -crf 26 -preset slow -pix_fmt yuv420p -vf scale=-2:960 -c:a aac -b:a 128k -movflags +faststart media/base.mp4`. Thumbnails: one JPEG per segment, taken from a frame that shows it, about 256 px tall (`ffmpeg -ss <t> -i media/base.mp4 -frames:v 1 -vf scale=-2:256 media/t00.jpg`).
- **Check the timing** before building the page. make-board `ffprobe`s every render and refuses the board when a full-length alternate is off the base's duration or frame rate by more than a frame, or a per-slot clip doesn't cover its slot. Segment and slot times come from the build's own timeline (its beat list or edit decision list), not from scrubbing.

## Steps

1. **Map the round** (decision-board step 1). Take the frontier and keep the timed questions.
2. **Render** the base and the alternates, then encode, probe and take the thumbnails (above). Use subagents for independent renders.
3. **Write `board.json` and build it:** `title`, `hint`, `aspect`, `videos`, `spans`, and a `slots` entry per question with its code, in and out points, options, `rec`, `question`, `why`, each option's `changes` and the `sources`. Set `boardTitle` to two to four words (for example "Launch Film Track Board"). Run make-board. Its refusal list is the check: no base or a base shorter than the timeline, a missing video or thumbnail, an alternate or clip that doesn't line up, spans or slots out of order or overlapping, a slot without two real options and a recommendation, template placeholder text or `#` links left in, and a file over 15 MB (a codec other than H.264 `yuv420p` only warns). Fix the material and run it again until it builds; never get round a refusal by editing the page.
4. **Check it yourself.** Passing make-board isn't the watch-through. Serve the out-dir locally and open it in a browser. For every slot and every option, play through the slot and confirm the swap lands on the slot's in and out points, with no jump, freeze or drift at either edge. For each option also count the shown video's `seeking` and `waiting` events and its longest gap between frames while it plays inside the slot: 0, 0 and no visible freeze (over about 100 ms). Drift alone misses stutter. Measure with nothing else playing. Press every toggle with a real mouse click at desktop and phone width; `element.click()` misses a covered button. Step frame by frame across each boundary when a cut sits on it. Check the sound, phone and desktop widths, the notes, and that there are no console errors. A subagent's board is unverified until you've watched it.
5. **Publish.** Keep `board.json` and the built page where the project keeps boards (for example `docs/boards/<date>-<name>-track.json` and `.html`). Keep the media where the project keeps review media, out of git unless the project says otherwise. In Claude Code, publish with the Artifact tool: `file_path` is the page, `files` maps each published path the JSON uses to its local file (`{"media/base.mp4": "<path>", "media/t00.jpg": "<path>", …}`), `icon` is `video`, plus a one-sentence `description`. The limits are 16 MB for the page and 15 MB for each binary file. Up to 255 files and 64 MB go in one publish; publish more to the same `url`. Republish to the same URL by reusing the same file path. Publish with the `db` capability declared (`{"db": {}}`), which is what keeps the markers where you can read them; without it they stay in the user's browser and the board's Copy button hands them over. Other hosts use their own page tool or a static server, with the media next to the page at the same relative paths.
6. **Ask in chat** (decision-board step 5): post the board link, then ask the way `how-to-ask` says, naming the slot in plain words with the recommended option first ("The storyboard: one at a time (B), or …?"). When the user names a marker ("M2", "marker two"), read the board's `markers` collection (the Artifact data tool's list action) before acting: `t` is the second on the board's timeline, `x` and `y` the place as fractions of the frame, `segment` and `option` what was showing. Look at that frame, and say back what you took the marker to point at.
7. **Record and stamp** (decision-board step 6): write each answer, with the date and the user's words, where the project keeps decisions. Then set `decided` on each answered slot in `board.json`, linking to that record, rebuild with make-board and republish to the same URL. If an answer changes the piece, the next preview gets a new board. Don't edit an old one into the new cut.
