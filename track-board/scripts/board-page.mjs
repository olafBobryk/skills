// Open a built track board in Chrome for a test. Needs playwright, resolved from the folder you run in.
import { createRequire } from "node:module";
import { createServer } from "node:http";
import { createReadStream, existsSync } from "node:fs";
import { extname, join, resolve } from "node:path";

export function findPlaywright() {
  for (const name of ["playwright", "playwright-core"]) try { return createRequire(join(process.cwd(), "x.js"))(name); } catch {}
  return null;
}
const TYPES = { ".html": "text/html", ".mp4": "video/mp4", ".jpg": "image/jpeg", ".png": "image/png" };

// delay(path) in ms lets a test make a file arrive late; channel null uses playwright's own Chromium, which allows full screen without a window
export async function openBoard(dir, { width = 1440, height = 1000, delay = () => 0, channel = "chrome" } = {}) {
  const pw = findPlaywright();
  if (!pw) throw new Error("playwright not found: run this from a project that has it, or npm i -D playwright");
  const root = resolve(dir);
  const server = createServer((q, r) => {
    const path = q.url.split("?")[0], f = join(root, path === "/" ? "index.html" : path);
    if (!f.startsWith(root) || !existsSync(f)) { r.writeHead(404); return r.end(); }
    setTimeout(() => { r.writeHead(200, { "content-type": TYPES[extname(f)] ?? "application/octet-stream" }); createReadStream(f).pipe(r); }, delay(path));
  }).listen(0, "127.0.0.1");
  await new Promise(r => server.once("listening", r));
  const browser = await pw.chromium.launch(channel ? { channel } : {}).catch(e => { server.close(); throw e; });
  const page = await browser.newPage({ viewport: { width, height } }), errors = [];
  page.on("pageerror", e => errors.push(e.message));
  // which file each video holds, although they load as blobs
  await page.addInitScript(() => {
    const names = window.__files = {}, get = window.fetch, make = URL.createObjectURL;
    window.fetch = async (u, ...a) => { const r = await get(u, ...a), blob = r.blob.bind(r); r.blob = async () => Object.assign(await blob(), { __name: String(u) }); return r; };
    URL.createObjectURL = b => { const u = make.call(URL, b); names[u] = b.__name; return u; };
  });
  await page.goto(`http://127.0.0.1:${server.address().port}/`);
  return { page, errors, close: async () => { await browser.close(); server.close(); } };
}
export const allLoaded = page => page.waitForFunction(() => CFG.edits ? document.body.dataset.ready === "1" : Object.values(V).every(x => x.v.readyState >= 3), null, { timeout: 60000 });
