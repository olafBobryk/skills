#!/usr/bin/env node
// Watch a built track board the way the viewer does, in Chrome. Run it from a folder that has playwright, with nothing else playing.
//
//   node check-board.mjs <out-dir> [Q1-A,Q1-B]     exits 1 when anything below is not clean; ids limit which options play
//
// 1. Every option button is pressed with a real mouse at 1440 and 390 px: covered or missed buttons are listed.
// 2. Every option is played from the click to 1 s past its slot. A hiccup is a frame on screen that is held over 45 ms,
//    steps back, or skips over 45 ms, so a hitch where two videos swap counts too.
import { openBoard, allLoaded } from "./board-page.mjs";

const [dir, only] = process.argv.slice(2);
if (!dir) { console.error("usage: node check-board.mjs <out-dir> [option ids to play, comma-separated]"); process.exit(2); }
let bad = 0;

const press = async (page, id) => { const b = page.locator(`[id="${id}"]`); await b.scrollIntoViewIfNeeded(); const r = await b.boundingBox(); await page.mouse.click(r.x + r.width / 2, r.y + r.height / 2); };
const buttons = page => page.evaluate(() => [...document.querySelectorAll("button.opt")].map(b => b.id));

await Promise.all([1440, 390].map(async width => {
  const { page, errors, close } = await openBoard(dir, { width }), wrong = [];
  await page.waitForTimeout(800);
  const ids = await buttons(page);
  for (const id of ids) {
    await page.locator(`[id="${id}"]`).scrollIntoViewIfNeeded();
    const clear = await page.evaluate(id => { const e = document.getElementById(id), r = e.getBoundingClientRect(), y = r.y + r.height / 2; return [r.x + 4, r.x + r.width / 2, r.right - 4].every(x => e.contains(document.elementFromPoint(x, y))); }, id);
    await press(page, id);
    if (!clear || await page.locator(`[id="${id}"]`).getAttribute("aria-pressed") !== "true") wrong.push(id);
  }
  console.log(`${width} px: ${ids.length} buttons, ${wrong.length} covered or missed ${wrong.join(" ")}${errors.length ? ` | page errors: ${errors.join("; ")}` : ""}`);
  bad += wrong.length + errors.length;
  await close();
}));

const { page, errors, close } = await openBoard(dir);
await allLoaded(page);
await page.evaluate(() => {
  const last = {}; window.__seen = []; window.__played = 0;
  for (const [k, { v, start }] of Object.entries(V)) { const f = (_, m) => { last[k] = m.mediaTime + start; v.requestVideoFrameCallback(f); }; v.requestVideoFrameCallback(f); }
  main.addEventListener("playing", () => { window.__played = performance.now(); });
  const tick = n => { let top = BASE; for (const [k, { v }] of Object.entries(V)) if (k !== BASE && +getComputedStyle(v).opacity > 0.5) top = k; __seen.push([n, last[top]]); requestAnimationFrame(tick); };
  requestAnimationFrame(tick);
});
for (const id of (await buttons(page)).filter(id => !only || only.split(",").includes(id))) {
  const slot = await page.evaluate(id => { const s = CFG.slots.find(s => id.startsWith(s.id + "-") && id.length === s.id.length + 2); __seen.length = 0; __played = 0; return { a: s.a, end: Math.min(s.b + 1, DUR - 0.1) }; }, id);
  await press(page, id);
  await page.waitForFunction(end => __played && !main.seeking && main.currentTime >= end, slot.end, { timeout: 60000, polling: 50 });
  const r = await page.evaluate(() => {
    main.pause();
    const all = __seen.filter(s => s[1] != null), i = all.findIndex((s, k) => k && s[0] >= __played && s[1] > all[k - 1][1] && s[1] - all[k - 1][1] < 0.2), z = all.slice(Math.max(0, i)), hiccups = [];
    let from = z[0];
    for (let k = 1; k < z.length; k++) { const d = z[k][1] - z[k - 1][1]; if (Math.abs(d) < 1e-4) continue; const held = z[k][0] - from[0]; if (held > 45 || d < 0 || d > 0.045) hiccups.push(`${z[k][1].toFixed(2)} s (held ${Math.round(held)} ms, moved ${Math.round(d * 1000)} ms)`); from = z[k]; }
    return { watched: [z[0][1], z.at(-1)[1]].map(t => t.toFixed(2)).join("–"), hiccups };
  });
  const missed = +r.watched.split("–")[0] > slot.a + 0.1;
  console.log(`${id}: watched ${r.watched} s, ${r.hiccups.length} hiccups ${r.hiccups.slice(0, 5).join(", ")}${missed ? " | didn't see the slot's start" : ""}`);
  bad += r.hiccups.length + missed;
}
if (errors.length) console.log(`page errors: ${errors.join("; ")}`);
bad += errors.length;
await close();
console.log(bad ? "not clean" : "clean");
process.exit(bad ? 1 : 0);
