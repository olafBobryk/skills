#!/usr/bin/env node
// Build a track board from board.json and refuse one that isn't real.
//
//   node make-board.mjs <board.json> <out-dir>   validate, then write <out-dir>/index.html and copy the media
//   node make-board.mjs --check <board.json>     validate only, write nothing
//
// board.json is the template's JSON block (see the comment above it in ../assets/track-template.html), plus an
// optional "boardTitle" for the page <title>. Media paths are relative to board.json and keep the same relative
// paths in out-dir. Needs Node >= 22 and ffprobe on PATH. Any problem prints one "error:" line and exits 1 with
// nothing written; "warn:" lines don't stop the build.

import { readFileSync, writeFileSync, mkdirSync, copyFileSync, existsSync, statSync } from "node:fs";
import { dirname, join, resolve, isAbsolute, normalize } from "node:path";
import { execFileSync } from "node:child_process";

const TEMPLATE = join(import.meta.dirname, "..", "assets", "track-template.html");
const OPEN = '<script type="application/json" id="board">';
const MAX_BYTES = 15_000_000; // an Artifact's per-file limit
const MAX_TOTAL = 64_000_000; // and per publish
const EPS = 1e-3;

const args = process.argv.slice(2);
const check = args.includes("--check");
const [jsonPath, outDir] = args.filter(a => a !== "--check");
if (!jsonPath || (!check && !outDir)) {
  console.error("usage: node make-board.mjs <board.json> <out-dir>\n       node make-board.mjs --check <board.json>");
  process.exit(2);
}

const errors = [], warns = [];
const fail = m => errors.push(m), warn = m => warns.push(m);
const done = () => {
  warns.forEach(m => console.error("warn: " + m));
  errors.forEach(m => console.error("error: " + m));
  if (errors.length) { console.error(`refused: ${errors.length} problem(s); nothing written`); process.exit(1); }
};

const template = readFileSync(TEMPLATE, "utf8");
const tplJson = JSON.parse(template.slice(template.indexOf(OPEN) + OPEN.length, template.indexOf("</script>", template.indexOf(OPEN))));
let cfg;
try { cfg = JSON.parse(readFileSync(jsonPath, "utf8")); } catch (e) { fail(`can't read ${jsonPath}: ${e.message}`); done(); }
const root = dirname(resolve(jsonPath));

// 7. Placeholders: prose still equal to the template's example text, "..." stand-ins, and "#" links.
const PROSE = ["title", "boardTitle", "hint", "question", "why", "label", "changes", "quote", "cite", "foot"];
const tplProse = new Set();
(function collect(o) { if (o && typeof o === "object") for (const [k, v] of Object.entries(o)) typeof v === "string" ? PROSE.includes(k) && k !== "hint" && tplProse.add(v.trim()) : collect(v); })(tplJson);
(function scan(o, path) {
  if (!o || typeof o !== "object") return;
  for (const [k, v] of Object.entries(o)) {
    const p = Array.isArray(o) ? `${path}[${k}]` : path ? `${path}.${k}` : k;
    if (typeof v !== "string") { scan(v, p); continue; }
    const s = v.trim();
    if (PROSE.includes(k) && (tplProse.has(s) || /^(\.\.\.|…)?$/.test(s) || /Project name|Option [A-J] name|Project Track Board/.test(s)))
      fail(`${p} is still template placeholder text ("${s}")`);
    if ((k === "href" || k === "record") && /^#?$/.test(s)) fail(`${p} is "${s}": link the real source or record, or leave it out`);
  }
})(cfg, "");

if (!cfg.title && !cfg.boardTitle) fail("title is empty: name the piece and the round");

// Files: every referenced video and thumb exists, stays inside the board folder and fits an Artifact.
const files = new Set();
const file = (rel, what) => {
  if (typeof rel !== "string" || !rel) return fail(`${what} has no file path`), null;
  if (isAbsolute(rel) || /^[a-z]+:/i.test(rel) || normalize(rel).startsWith("..")) return fail(`${what} "${rel}" must be a path relative to board.json, inside its folder`), null;
  const abs = join(root, rel);
  if (!existsSync(abs)) return fail(`${what} "${rel}" is missing (looked for ${abs})`), null;
  if (statSync(abs).size > MAX_BYTES) fail(`${what} "${rel}" is ${(statSync(abs).size / 1e6).toFixed(1)} MB; the limit is 15 MB per file, re-encode it smaller`);
  files.add(rel);
  return abs;
};

const probe = abs => {
  try {
    const j = JSON.parse(execFileSync("ffprobe", ["-v", "error", "-select_streams", "v:0", "-show_entries",
      "stream=codec_name,pix_fmt,r_frame_rate,width,height:format=duration", "-of", "json", abs], { encoding: "utf8" }));
    const s = j.streams?.[0];
    if (!s) return null;
    const [n, d] = s.r_frame_rate.split("/").map(Number);
    return { dur: Number(j.format.duration), fps: n / d, codec: s.codec_name, pix: s.pix_fmt, w: s.width, h: s.height };
  } catch (e) {
    if (e.code === "ENOENT") { fail("ffprobe not found on PATH"); done(); }
    return null;
  }
};

// 1. A base: the whole piece rendered once.
const videos = cfg.videos && typeof cfg.videos === "object" ? cfg.videos : {};
const baseKey = cfg.base ?? Object.keys(videos)[0];
const NO_RENDER = "render the whole piece first (a draft base is fine), or use decision-board and say so";
const P = {};
for (const [key, v] of Object.entries(videos)) {
  const abs = file(v?.src, `videos.${key}`);
  if (!abs) continue;
  const p = probe(abs);
  if (!p || !(p.dur > 0)) { fail(`videos.${key} "${v.src}" has no readable video stream`); continue; }
  if (p.codec !== "h264" || p.pix !== "yuv420p") warn(`videos.${key} is ${p.codec}/${p.pix}; encode H.264 yuv420p so every browser plays it`);
  P[key] = p;
}
if (!baseKey || !videos[baseKey]) fail(`no base video (videos.${baseKey ?? "<base>"}): there is no render of the whole piece; ${NO_RENDER}`);
const base = P[baseKey];

// 9. Whole edits: one finished video for every combination of picks, each the base's length and frame rate.
if (cfg.edits != null) {
  const E = cfg.edits, by = Object.fromEntries((cfg.slots ?? []).map(s => [s.id, s])), ids = Array.isArray(E.slots) ? E.slots : [];
  if (!ids.length || ids.some(id => !by[id])) fail("edits.slots must list slot ids");
  else {
    const want = ids.reduce((all, id) => all.flatMap(k => by[id].options.map((_, i) => [...k, i])), [[]]).map(k => k.join("-"));
    for (const s of cfg.slots) if (!s.decided && !ids.includes(s.id)) fail(`slot ${s.id} is open but not in edits.slots: a pick there would change nothing`);
    for (const k of want) if (!E.src?.[k]) fail(`edits.src has no video for the picks ${k}`);
    for (const k of Object.keys(E.src ?? {})) if (!want.includes(k)) fail(`edits.src.${k} isn't a combination of picks in ${ids.join(", ")}`);
    if (Object.keys(videos).length > 1) warn("with edits only the base in videos is used");
    for (const [k, src] of Object.entries(E.src ?? {})) {
      const abs = file(src, `edits.src.${k}`), p = abs && probe(abs);
      if (abs && !p) fail(`edits.src.${k} has no readable video stream`);
      if (p && base && (Math.abs(p.dur - base.dur) > 1 / base.fps + EPS || Math.abs(p.fps - base.fps) > 0.01)) fail(`edits.src.${k} runs ${p.dur.toFixed(3)} s at ${p.fps} fps vs the base's ${base.dur.toFixed(3)} s at ${base.fps}`);
    }
  }
}

// 5. Spans: in order, touching, from 0 to the end of the piece.
const spans = Array.isArray(cfg.spans) ? cfg.spans : [];
if (!spans.length) fail("spans is empty: list the piece's segments in order");
spans.forEach((s, i) => {
  if (!(typeof s.a === "number" && typeof s.b === "number" && s.a < s.b)) fail(`spans[${i}] "${s.name}" needs numbers a < b`);
  const prev = i ? spans[i - 1].b : 0;
  if (Math.abs(s.a - prev) > EPS) fail(`spans[${i}] "${s.name}" starts at ${s.a} but ${i ? `spans[${i - 1}] ends at ${prev}` : "the piece starts at 0"}: spans must be in order with no gap or overlap`);
  if (s.thumb != null) file(s.thumb, `spans[${i}].thumb`);
});
const end = cfg.duration ?? Math.max(0, ...spans.map(s => s.b));

// A clip is a video with a start past 0, or one shorter than the base that ends after every slot using it.
const slotsFor = k => (Array.isArray(cfg.slots) ? cfg.slots : []).filter(sl => (sl.options ?? []).some(o => o.video === k));
const isClip = k => {
  const v = videos[k], p = P[k];
  if ((v?.start ?? 0) > 0) return true;
  return !!(p && base && p.dur < base.dur - (1 / base.fps + EPS) && slotsFor(k).every(sl => sl.b <= p.dur + EPS));
};

if (base) {
  const frame = 1 / base.fps + EPS;
  if (base.dur < end - frame) fail(`the base "${videos[baseKey].src}" is ${base.dur.toFixed(3)} s but the timeline runs to ${end} s: it isn't a render of the whole piece; ${NO_RENDER}`);
  if (base.dur > end + frame) fail(`the base runs ${base.dur.toFixed(3)} s but the spans stop at ${end} s: the spans must cover the whole piece`);
  const [aw, ah] = String(cfg.aspect ?? "9/16").split("/").map(Number);
  if (Math.abs(aw / ah - base.w / base.h) > 0.02) warn(`aspect is "${cfg.aspect}" but the base is ${base.w}x${base.h}`);
  // 3. A full-length alternate matches the base to the frame.
  for (const [key, v] of Object.entries(videos)) {
    const p = P[key];
    if (key === baseKey || !p || isClip(key)) continue;
    if (Math.abs(p.dur - base.dur) > frame) fail(`videos.${key} is full-length (start 0) but runs ${p.dur.toFixed(3)} s vs the base's ${base.dur.toFixed(3)} s (more than one frame off): render it from the same timeline, or give it the "start" it sits at`);
    if (Math.abs(p.fps - base.fps) > 0.01) fail(`videos.${key} runs at ${p.fps.toFixed(3)} fps vs the base's ${base.fps.toFixed(3)} fps`);
  }
}

// 5 and 6. Slots: inside the timeline, no overlap, real options and a recommendation.
const slots = Array.isArray(cfg.slots) ? cfg.slots : [];
if (!slots.length && cfg.cutdown == null) fail("slots is empty: a track board needs at least one open decision (or a cutdown)");
const ids = new Set(), used = new Set([baseKey]);
slots.forEach((sl, i) => {
  const at = `slots[${i}] ${sl.id ?? ""}`.trim();
  if (!sl.id || ids.has(sl.id)) fail(`${at} needs a unique id (its search code, e.g. R1-Q${i + 1})`);
  ids.add(sl.id);
  if (!(typeof sl.a === "number" && typeof sl.b === "number" && sl.a < sl.b)) fail(`${at} needs numbers a < b`);
  else if (sl.a < -EPS || sl.b > end + EPS) fail(`${at} runs ${sl.a}–${sl.b} s, outside the timeline 0–${end} s`);
  const opts = Array.isArray(sl.options) ? sl.options : [];
  if (opts.length < 2) fail(`${at} has ${opts.length} option(s); a decision needs at least 2`);
  if (!Number.isInteger(sl.rec) || sl.rec < 0 || sl.rec >= opts.length) fail(`${at} rec is ${sl.rec}; it must mark one of its ${opts.length} options (0–${opts.length - 1})`);
  if (sl.decided != null && (!Number.isInteger(sl.decided.option) || sl.decided.option < 0 || sl.decided.option >= opts.length)) fail(`${at} decided.option is ${sl.decided.option}, not one of its options`);
  opts.forEach((o, j) => {
    if (cfg.edits != null && o.video == null) return; // whole edits: the picks choose the file
    const v = videos[o.video], p = P[o.video];
    if (!v) return fail(`${at} option ${j} names video "${o.video}", which isn't in videos`);
    used.add(o.video);
    // 4. A per-slot clip covers the whole slot.
    if (p && isClip(o.video) && ((v.start ?? 0) > sl.a + EPS || (v.start ?? 0) + p.dur < sl.b - EPS))
      fail(`videos.${o.video} covers ${v.start ?? 0}–${((v.start ?? 0) + p.dur).toFixed(3)} s but ${at} runs ${sl.a}–${sl.b} s: the clip must cover the whole slot`);
  });
});
[...slots].sort((x, y) => x.a - y.a).forEach((sl, i, s) => { if (i && sl.a < s[i - 1].b - EPS) fail(`slots ${s[i - 1].id} (${s[i - 1].a}–${s[i - 1].b} s) and ${sl.id} (${sl.a}–${sl.b} s) overlap`); });
Object.keys(videos).filter(k => !used.has(k)).forEach(k => warn(`videos.${k} isn't used by any option`));

// 8. Cutting-down mode (optional): the script in order inside the timeline, every cut on a part and explained.
if (cfg.cutdown != null) {
  const cd = cfg.cutdown, sc = Array.isArray(cd.script) ? cd.script : [], cuts = Array.isArray(cd.cuts) ? cd.cuts : [];
  if (!sc.length) fail("cutdown.script is empty: list the script's parts in order, each with its a/b on the timeline");
  if (!cuts.length) fail("cutdown.cuts is empty: highlight at least one part that could go");
  const cids = new Set(cuts.map(c => c.id));
  sc.forEach((p, i) => {
    if (typeof p.text !== "string" || !p.text.trim()) fail(`cutdown.script[${i}] has no text`);
    if (!(typeof p.a === "number" && typeof p.b === "number" && p.a < p.b)) return fail(`cutdown.script[${i}] needs numbers a < b`);
    if (p.a < -EPS || p.b > end + EPS) fail(`cutdown.script[${i}] runs ${p.a}–${p.b} s, outside the timeline 0–${end} s`);
    if (i && typeof sc[i - 1].b === "number" && p.a < sc[i - 1].b - EPS) fail(`cutdown.script[${i}] starts at ${p.a} s, before script[${i - 1}] ends (${sc[i - 1].b} s): parts must be in order without overlap`);
    if (p.cut != null && !cids.has(p.cut)) fail(`cutdown.script[${i}] names cut "${p.cut}", which isn't in cutdown.cuts`);
  });
  const seen = new Set();
  cuts.forEach((c, i) => {
    if (!c.id || seen.has(c.id)) fail(`cutdown.cuts[${i}] needs a unique id (C1, C2...)`);
    seen.add(c.id);
    if (!sc.some(p => p.cut === c.id)) fail(`cutdown.cuts ${c.id} isn't on any script part`);
    if (!c.why) warn(`cutdown.cuts ${c.id} has no "why": say what dropping it costs or saves`);
  });
}
const total = [...files].reduce((n, f) => n + statSync(join(root, f)).size, 0);
if (total > MAX_TOTAL) warn(`the media is ${(total / 1e6).toFixed(0)} MB; one Artifact publish takes 64 MB, so encode smaller or publish it in parts`);
done();

// Build: the template byte for byte, with only the JSON block and the <title> replaced.
const short = String(cfg.title ?? "").split(" · ")[0].trim();
const title = (cfg.boardTitle ?? (/board$/i.test(short) ? short : `${short} Track Board`)).replace(/[&<>]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]);
const words = title.split(/\s+/).length;
if (words < 2 || words > 4) console.error(`warn: <title> "${title}" is ${words} words; set "boardTitle" to two to four words`);
if (check) { console.log(`ok: ${jsonPath} passes (${Object.keys(videos).length} videos, ${slots.length} slots${cfg.edits ? `, ${Object.keys(cfg.edits.src).length} whole edits` : ""}${cfg.cutdown ? `, ${cfg.cutdown.cuts.length} cuts` : ""}, ${end} s)`); process.exit(0); }

const i0 = template.indexOf(OPEN) + OPEN.length, i1 = template.indexOf("</script>", i0);
if (base && cfg.fps == null) cfg.fps = Math.round(base.fps * 1000) / 1000; // the page steps and scrubs frame by frame
const json = "\n" + JSON.stringify(cfg, null, 2).replace(/</g, "\\u003c") + "\n";
const html = (template.slice(0, i0) + json + template.slice(i1)).replace(/<title>[^<]*<\/title>/, () => `<title>${title}</title>`);
const out = resolve(outDir);
for (const rel of files) {
  const to = join(out, rel);
  if (to === join(root, rel)) continue; // building in place: the media is already there
  mkdirSync(dirname(to), { recursive: true });
  copyFileSync(join(root, rel), to);
}
mkdirSync(out, { recursive: true });
writeFileSync(join(out, "index.html"), html);
console.log(`wrote ${join(out, "index.html")} (${files.size} media files)`);
