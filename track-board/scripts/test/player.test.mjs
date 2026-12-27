// node --test skills/track-board/scripts/test/   (run from a folder that has playwright; skipped without it, Chrome or ffmpeg)
// Plays a small whole-edits board in Chrome: the pick on the button is always the video in the player.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { execFileSync, spawnSync } from "node:child_process";
import { openBoard, allLoaded, findPlaywright } from "../board-page.mjs";

const skip = spawnSync("ffmpeg", ["-version"]).status !== 0 ? "ffmpeg not on PATH" : !findPlaywright() && "playwright not found";
const dir = mkdtempSync(join(tmpdir(), "track-board-player-")), out = join(dir, "out");
const COMBOS = ["0-0", "0-1", "1-0", "1-1"];

before(() => {
  if (skip) return;
  mkdirSync(join(dir, "media"));
  COMBOS.forEach((k, i) => execFileSync("ffmpeg", ["-v", "error", "-y", "-f", "lavfi", "-i", `testsrc2=size=144x256:rate=30,hue=h=${i * 90}`, "-frames:v", "180", "-c:v", "libx264", "-pix_fmt", "yuv420p", "-movflags", "+faststart", join(dir, `media/${k}.mp4`)]));
  const slot = (id, a, b) => ({ id, a, b, rec: 0, decided: null, question: "Which?", why: "It reads faster.", options: [{ label: "One", changes: "a cut" }, { label: "Two", changes: "a hold" }] });
  writeFileSync(join(dir, "board.json"), JSON.stringify({ title: "Player test", boardTitle: "Player Test Board", hint: "toggle", aspect: "9/16", base: "base",
    videos: { base: { src: "media/0-0.mp4" } }, edits: { slots: ["Q1", "Q2"], src: Object.fromEntries(COMBOS.map(k => [k, `media/${k}.mp4`])) },
    spans: [{ name: "All", a: 0, b: 6 }], slots: [slot("Q1", 1.5, 2.5), slot("Q2", 2.5, 3.5)] }));
  execFileSync(process.execPath, [join(import.meta.dirname, "../make-board.mjs"), join(dir, "board.json"), out]);
});
after(() => rmSync(dir, { recursive: true, force: true }));

const state = page => page.evaluate(() => ({ file: __files[main.src], picks: CFG.edits.slots.map(id => pick[id]).join("-"), t: main.currentTime, paused: main.paused, still: !still.hidden }));
const matches = (s, k) => { assert.equal(s.picks, k); assert.equal(s.file, `media/${k}.mp4`); assert.equal(s.still, false, "the held frame is gone"); };

test("a file that arrives late never replaces a newer pick", { skip }, async () => {
  const { page, errors, close } = await openBoard(out, { delay: p => /(0-1|1-0|1-1)\.mp4/.test(p) ? 1200 : 0 });
  try {
    await page.waitForFunction(() => main.readyState >= 3 && still.hidden);
    await page.click("#Q1-B"); await page.waitForTimeout(300); await page.click("#Q1-A");
    await page.waitForTimeout(500); matches(await state(page), "0-0");
    await page.waitForTimeout(1500); const s = await state(page); matches(s, "0-0"); assert.equal(s.paused, false);
    assert.deepEqual(errors, []);
  } finally { await close(); }
});

test("quick clicks end on the last pick, undo goes back one, and a scrub while loading is kept", { skip }, async () => {
  const { page, errors, close } = await openBoard(out);
  try {
    await allLoaded(page);
    for (const id of ["Q1-B", "Q2-B", "Q1-A", "Q1-B", "Q2-A"]) { await page.click("#" + id); await page.waitForTimeout(40); }
    await page.waitForTimeout(600); matches(await state(page), "1-0");
    await page.keyboard.press("Control+z"); await page.waitForTimeout(600); matches(await state(page), "1-1");
    const t = await page.evaluate(async () => { setPick(CFG.slots[0], 0, true); seekFrame(135); await new Promise(r => setTimeout(r, 700)); return main.currentTime; });
    const s = await state(page); matches(s, "0-1"); assert.equal(s.paused, true); assert.ok(Math.abs(t - 135.5 / 30) < 0.01, `at ${t}`);
    assert.deepEqual(errors, []);
  } finally { await close(); }
});

test("full screen shows the whole picture, not a crop to the screen's shape", { skip }, async t => {
  const board = await openBoard(out, { width: 1600, height: 900, channel: null }).catch(e => { if (/Executable doesn't exist/.test(e.message)) return null; throw e; });
  if (!board) return t.skip("playwright's own Chromium isn't installed");
  const { page, close } = board, fit = () => page.evaluate(() => getComputedStyle(main).objectFit);
  try {
    assert.equal(await fit(), "cover");
    await page.evaluate(() => play.addEventListener("click", () => main.requestFullscreen(), { once: true }));
    await page.click("#play"); await page.waitForFunction(() => document.fullscreenElement === main, null, { timeout: 10000 });
    assert.equal(await fit(), "contain");
  } finally { await close(); }
});
