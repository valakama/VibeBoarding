// Capture image par image des scènes via Chromium headless + DevTools Protocol.
import { spawn } from "node:child_process";
import { readFileSync, writeFileSync, mkdtempSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

// Chemin de Chromium/Chrome : variable CHROME, sinon Chromium.app sur macOS.
const DIR = join(dirname(fileURLToPath(import.meta.url)), "build") + "/";
const CHROME = process.env.CHROME || "/Applications/Chromium.app/Contents/MacOS/Chromium";
const FPS = Number(process.env.FPS || 25);
const SCALE = Number(process.env.SCALE || 1.5);
mkdirSync(join(DIR, "frames"), { recursive: true });
const scenes = JSON.parse(readFileSync(DIR + "scenes.json", "utf8"));

const profile = mkdtempSync(join(tmpdir(), "bado-chrome-"));
const chrome = spawn(CHROME, [
  "--headless=new", "--remote-debugging-port=9333", `--user-data-dir=${profile}`,
  "--hide-scrollbars", "--allow-file-access-from-files", "about:blank",
], { stdio: "ignore" });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let target;
for (let i = 0; i < 50 && !target; i++) {
  await sleep(200);
  try {
    const list = await (await fetch("http://127.0.0.1:9333/json")).json();
    target = list.find((t) => t.type === "page");
  } catch {}
}
if (!target) { chrome.kill(); throw new Error("Chromium ne répond pas"); }

const ws = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((r) => ws.addEventListener("open", r));
let id = 0; const pending = new Map(); const waiters = [];
ws.addEventListener("message", (ev) => {
  const m = JSON.parse(ev.data);
  if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); }
  if (m.method) waiters.forEach((w) => w(m));
});
const send = (method, params = {}) => new Promise((res, rej) => {
  const i = ++id; pending.set(i, (m) => (m.error ? rej(new Error(JSON.stringify(m.error))) : res(m.result)));
  ws.send(JSON.stringify({ id: i, method, params }));
});
const evalJs = (expression) => send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true });

await send("Page.enable");
await send("Emulation.setDeviceMetricsOverride", { width: 1280, height: 720, deviceScaleFactor: SCALE, mobile: false });

let n = 0;
for (const s of scenes) {
  const loaded = new Promise((r) => { const w = (m) => { if (m.method === "Page.loadEventFired") r(); }; waiters.push(w); });
  await send("Page.navigate", { url: "file://" + DIR + s.file });
  await loaded;
  await evalJs("document.fonts.ready.then(() => document.fonts.size)");
  await sleep(300);
  const frames = Math.round(s.dur * FPS);
  for (let f = 0; f < frames; f++) {
    const t = (f * 1000) / FPS;
    await evalJs(`document.getAnimations().forEach(a => { a.pause(); a.currentTime = ${t}; }); 1`);
    const { data } = await send("Page.captureScreenshot", { format: "png" });
    writeFileSync(join(DIR, "frames", String(n).padStart(5, "0") + ".png"), Buffer.from(data, "base64"));
    n++;
  }
  console.log(s.file, frames, "images");
}
console.log("total", n);
ws.close(); chrome.kill();
