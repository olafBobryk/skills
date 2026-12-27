// node --test skills/track-board/scripts/test/
// Generates tiny media with ffmpeg at test time (nothing binary is committed): a 6 s base, a matching full-length
// alternate, and a per-slot clip. Each case edits a passing board.json and expects make-board to pass or refuse.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, writeFileSync, readFileSync, existsSync, truncateSync, mkdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { execFileSync, spawnSync } from "node:child_process";

const SCRIPT = join(import.meta.dirname, "..", "make-board.mjs");
const TEMPLATE = join(import.meta.dirname, "..", "..", "assets", "track-template.html");
const hasFfmpeg = spawnSync("ffmpeg", ["-version"]).status === 0;
const dir = mkdtempSync(join(tmpdir(), "track-board-"));

const ff = (...a) => execFileSync("ffmpeg", ["-v", "error", "-y", ...a], { cwd: dir });
const video = (name, frames, codec = ["-c:v", "libx264", "-pix_fmt", "yuv420p"]) =>
  ff("-f", "lavfi", "-i", "testsrc2=size=144x256:rate=30", "-frames:v", String(frames), ...codec, "-movflags", "+faststart", `media/${name}`);

before(() => {
  if (!hasFfmpeg) return;
  mkdirSync(join(dir, "media"));
  video("base.mp4", 180);          // 6.000 s
  video("set-b.mp4", 180);         // full-length alternate
  video("alt-1f.mp4", 181);        // one frame longer: allowed
  video("alt-2f.mp4", 182);        // two frames longer: refused
  video("clip.mp4", 90);           // 3 s per-slot clip
  video("mpeg4.mp4", 180, ["-c:v", "mpeg4"]);
  for (const t of ["t0", "t1"]) ff("-f", "lavfi", "-i", "color=c=gray:s=144x256", "-frames:v", "1", `media/${t}.jpg`);
  ff("-f", "lavfi", "-i", "color=c=gray:s=144x256", "-frames:v", "1", "media/big.jpg");
  truncateSync(join(dir, "media/big.jpg"), 15_100_000); // over the 15 MB Artifact limit
});

const good = () => ({
  title: "Test piece · preview 1", boardTitle: "Test Track Board", hint: "toggle each slot", aspect: "9/16", base: "base",
  videos: { base: { src: "media/base.mp4" }, "set-b": { src: "media/set-b.mp4" }, clip: { src: "media/clip.mp4", start: 1.5 } },
  spans: [{ name: "Open", a: 0, b: 3, thumb: "media/t0.jpg" }, { name: "Close", a: 3, b: 6, thumb: "media/t1.jpg" }],
  slots: [
    { id: "R1-Q1", a: 2, b: 4, rec: 0, decided: null, question: "Which middle?", why: "A reads cleaner.",
      options: [{ label: "Cut", video: "base", changes: "a cut" }, { label: "Hold", video: "set-b", changes: "a hold" }, { label: "Slide", video: "clip", changes: "a slide" }],
      sources: [{ quote: "keep it short", cite: "The client, chat" }] },
    { id: "R1-Q2", a: 5, b: 6, rec: 1, decided: null, question: "Which end?", why: "B lands the CTA.",
      options: [{ label: "Fade", video: "base", changes: "a fade" }, { label: "Hard", video: "set-b", changes: "a hard cut" }] },
  ],
});

let n = 0;
function run(edit, ...flags) {
  const cfg = good(); edit?.(cfg);
  const json = join(dir, `board-${++n}.json`), out = join(dir, `out-${n}`);
  writeFileSync(json, JSON.stringify(cfg));
  const r = spawnSync(process.execPath, [SCRIPT, ...flags, json, ...(flags.includes("--check") ? [] : [out])], { encoding: "utf8" });
  return { ...r, out };
}
const refuses = (edit, pattern) => {
  const r = run(edit);
  assert.equal(r.status, 1, r.stderr);
  assert.match(r.stderr, pattern);
  assert.ok(!existsSync(r.out), "nothing is written on refusal");
};
const t = (name, fn) => test(name, { skip: !hasFfmpeg && "ffmpeg not on PATH" }, fn);

t("a real board passes and differs from the template only in the JSON block and title", () => {
  const r = run();
  assert.equal(r.status, 0, r.stderr);
  const strip = h => {
    const open = '<script type="application/json" id="board">', i = h.indexOf(open) + open.length;
    return (h.slice(0, i) + h.slice(h.indexOf("</script>", i))).replace(/<title>[^<]*<\/title>/, "");
  };
  const html = readFileSync(join(r.out, "index.html"), "utf8");
  assert.equal(strip(html), strip(readFileSync(TEMPLATE, "utf8")));
  assert.match(html, /<title>Test Track Board<\/title>/);
  assert.ok(existsSync(join(r.out, "media/clip.mp4")) && existsSync(join(r.out, "media/t1.jpg")));
});

t("--check validates without writing", () => {
  const r = run(null, "--check");
  assert.equal(r.status, 0, r.stderr);
  assert.ok(!existsSync(r.out));
});

t("an alternate one frame off is allowed", () => {
  const r = run(c => { c.videos["set-b"].src = "media/alt-1f.mp4"; }, "--check");
  assert.equal(r.status, 0, r.stderr);
});

t("a non-H.264 video warns but passes", () => {
  const r = run(c => { c.videos["set-b"].src = "media/mpeg4.mp4"; }, "--check");
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stderr, /warn: videos\.set-b is mpeg4/);
});

t("no base video is refused", () => refuses(c => { delete c.videos.base; c.slots.forEach(s => s.options[0].video = "set-b"); }, /no base video.*render the whole piece first.*decision-board/));
t("a base file that is missing is refused", () => refuses(c => { c.videos.base.src = "media/nope.mp4"; }, /videos\.base "media\/nope\.mp4" is missing/));
t("a base shorter than the timeline is refused", () => refuses(c => { c.videos.base.src = "media/clip.mp4"; delete c.videos.clip; c.slots[0].options.pop(); }, /isn't a render of the whole piece/));
t("a missing thumb is refused", () => refuses(c => { c.spans[1].thumb = "media/t9.jpg"; }, /spans\[1\]\.thumb "media\/t9\.jpg" is missing/));
t("a full-length alternate more than one frame off is refused", () => refuses(c => { c.videos["set-b"].src = "media/alt-2f.mp4"; }, /videos\.set-b is full-length.*more than one frame off/));
t("a clip that doesn't cover its slot is refused", () => refuses(c => { c.videos.clip.start = 2.5; }, /videos\.clip covers 2\.5.*the clip must cover the whole slot/));
t("overlapping slots are refused", () => refuses(c => { c.slots[1].a = 3.5; }, /slots R1-Q1 .* and R1-Q2 .* overlap/));
t("spans with a gap are refused", () => refuses(c => { c.spans[1].a = 3.2; }, /spans\[1\] "Close" starts at 3\.2/));
t("a slot outside the timeline is refused", () => refuses(c => { c.slots[1].b = 7; }, /outside the timeline/));
t("a slot with one option is refused", () => refuses(c => { c.slots[1].options.pop(); }, /has 1 option\(s\)/));
t("rec out of range is refused", () => refuses(c => { c.slots[1].rec = 2; }, /rec is 2/));
t("an unknown video is refused", () => refuses(c => { c.slots[1].options[1].video = "set-z"; }, /names video "set-z"/));
t("decided.option out of range is refused", () => refuses(c => { c.slots[1].decided = { option: 5, date: "1 Dec", record: "decisions.md" }; }, /decided\.option is 5/));
t("template placeholder text is refused", () => refuses(c => { c.slots[0].options[1].label = "Option B name"; c.slots[0].sources[0].href = "#"; c.slots[1].why = "..."; },
  /options\[1\]\.label is still template placeholder[\s\S]*href is "#"[\s\S]*slots\[1\]\.why is still template placeholder/));
t("the template's own example board is refused", () => {
  const tpl = readFileSync(TEMPLATE, "utf8"), open = '<script type="application/json" id="board">', i = tpl.indexOf(open) + open.length;
  const json = join(dir, "template-board.json");
  writeFileSync(json, tpl.slice(i, tpl.indexOf("</script>", i)));
  const r = spawnSync(process.execPath, [SCRIPT, "--check", json], { encoding: "utf8" });
  assert.equal(r.status, 1);
  assert.match(r.stderr, /Project name[\s\S]*media\/q2-c\.mp4" is missing/);
});
const hookClip = c => {
  c.videos.hook = { src: "media/clip.mp4" }; // 3 s, no start: a clip for a slot that opens the piece
  c.slots.unshift({ id: "R1-Q0", a: 0, b: 1.5, rec: 0, decided: null, question: "Which hook?", why: "A is quicker.",
    options: [{ label: "Cold open", video: "base", changes: "starts on the line" }, { label: "Title card", video: "hook", changes: "a card first" }] });
};
t("a short clip at start 0 passes for a slot at the start of the piece", () => {
  const r = run(hookClip, "--check");
  assert.equal(r.status, 0, r.stderr);
});
t("a short clip at start 0 used in a slot it doesn't reach is refused", () => refuses(c => { hookClip(c); c.slots[2].options[1].video = "hook"; }, /videos\.hook is full-length.*more than one frame off/));
t("a file over 15 MB is refused", () => refuses(c => { c.spans[0].thumb = "media/big.jpg"; }, /media\/big\.jpg" is 15\.1 MB; the limit is 15 MB/));

// Cutting-down mode: the script with cut candidates; slots may then be empty.
const cutdown = c => {
  c.cutdown = { script: [{ text: "We open on the line.", a: 0, b: 2 }, { text: "This part could go.", a: 2, b: 3.5, cut: "C1" }, { text: "And we land it.", a: 3.5, b: 6 }],
    cuts: [{ id: "C1", why: "saves 1.5 s; the line before still sets it up" }] };
};
t("a cutdown passes", () => { const r = run(cutdown, "--check"); assert.equal(r.status, 0, r.stderr); assert.match(r.stdout, /1 cuts/); });
t("a cutdown board may have no slots", () => { const r = run(c => { cutdown(c); c.slots = []; delete c.videos["set-b"]; delete c.videos.clip; }, "--check"); assert.equal(r.status, 0, r.stderr); });
t("no slots and no cutdown is refused", () => refuses(c => { c.slots = []; }, /slots is empty: a track board needs at least one open decision \(or a cutdown\)/));
t("a script part naming an unknown cut is refused", () => refuses(c => { cutdown(c); c.cutdown.script[2].cut = "C9"; }, /cutdown\.script\[2\] names cut "C9"/));
t("script parts out of order are refused", () => refuses(c => { cutdown(c); c.cutdown.script[1].a = 1.5; }, /cutdown\.script\[1\] starts at 1\.5 s, before script\[0\] ends/));
t("a cut on no part is refused", () => refuses(c => { cutdown(c); c.cutdown.cuts.push({ id: "C2", why: "x" }); }, /cutdown\.cuts C2 isn't on any script part/));
t("a script part past the end is refused", () => refuses(c => { cutdown(c); c.cutdown.script[2].b = 7; }, /cutdown\.script\[2\] runs 3\.5–7 s, outside the timeline/));

// Whole edits: one finished video per combination of picks.
const edits = c => {
  c.videos = { base: { src: "media/base.mp4" } };
  c.slots.forEach(s => s.options.forEach(o => { delete o.video; }));
  const e = "media/set-b.mp4", b = "media/base.mp4";
  c.edits = { slots: ["R1-Q1", "R1-Q2"], src: { "0-0": e, "0-1": b, "1-0": e, "1-1": e, "2-0": e, "2-1": e } };
};
t("whole edits pass, and their options need no video", () => { const r = run(edits, "--check"); assert.equal(r.status, 0, r.stderr); assert.match(r.stdout, /6 whole edits/); });
t("whole edits are copied with the page", () => { const r = run(edits); assert.equal(r.status, 0, r.stderr); assert.ok(existsSync(join(r.out, "media/set-b.mp4"))); });
t("a missing combination is refused", () => refuses(c => { edits(c); delete c.edits.src["2-1"]; }, /edits\.src has no video for the picks 2-1/));
t("a combination that isn't one is refused", () => refuses(c => { edits(c); c.edits.src["3-0"] = "media/set-b.mp4"; }, /edits\.src\.3-0 isn't a combination of picks/));
t("an edit that runs longer than the base is refused", () => refuses(c => { edits(c); c.edits.src["1-0"] = "media/alt-2f.mp4"; }, /edits\.src\.1-0 runs .* vs the base's/));
t("an open slot left out of the edits is refused", () => refuses(c => { edits(c); c.edits.slots = ["R1-Q1"]; c.edits.src = { 0: "media/set-b.mp4", 1: "media/set-b.mp4", 2: "media/set-b.mp4" }; }, /slot R1-Q2 is open but not in edits\.slots/));
t("without edits an option still needs a video", () => refuses(c => { delete c.slots[0].options[1].video; }, /names video "undefined"/));

after(() => rmSync(dir, { recursive: true, force: true }));
