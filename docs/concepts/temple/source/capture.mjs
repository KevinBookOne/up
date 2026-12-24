// usage: node capture.mjs <style> [view...]  -> out/<style>-<view>.png
import { spawn } from 'node:child_process';
import { writeFileSync, mkdirSync } from 'node:fs';
const dir = new URL('.', import.meta.url).pathname;
const style = process.argv[2], views = process.argv.slice(3).length ? process.argv.slice(3) : ['fp', 'ov'];
const port = 9400 + Number(style);
const prof = `${dir}chrome-prof-${style}`;
mkdirSync(prof, { recursive: true });
const ch = spawn('google-chrome', ['--headless=new', '--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--no-first-run', '--no-default-browser-check',
  `--remote-debugging-port=${port}`, `--user-data-dir=${prof}`, '--window-size=1500,900', 'about:blank'], { stdio: 'ignore', detached: true });
const sleep = ms => new Promise(r => setTimeout(r, ms));
let targets;
for (let i = 0; i < 60; i++) { try { targets = await (await fetch(`http://127.0.0.1:${port}/json`)).json(); if (targets.find(t => t.type === 'page')) break; } catch { } await sleep(250); }
const page = targets.find(t => t.type === 'page');
const ws = new WebSocket(page.webSocketDebuggerUrl);
await new Promise(r => ws.onopen = r);
let id = 0; const pend = new Map(); const logs = [];
ws.onmessage = m => { const d = JSON.parse(m.data); if (d.id && pend.has(d.id)) { pend.get(d.id)(d); pend.delete(d.id); }
  if (d.method === 'Runtime.consoleAPICalled') logs.push(d.params.type + ': ' + d.params.args.map(a => a.value ?? a.description).join(' '));
  if (d.method === 'Runtime.exceptionThrown') logs.push('EXC: ' + JSON.stringify(d.params.exceptionDetails).slice(0, 600)); };
const send = (method, params = {}) => new Promise(r => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async (expr, awaitP = false) => (await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: awaitP })).result?.result?.value;
await send('Runtime.enable');
await send('Page.navigate', { url: `file://${dir}render.html?style=${style}` });
let ok = false;
for (let i = 0; i < 240; i++) { await sleep(250); const st = await ev('window.__ready?"r":(window.__error||"")'); if (st === 'r') { ok = true; break; } if (st) { console.log('ERROR', st); break; } }
if (ok) for (const v of views) {
  const t0 = Date.now();
  const url = await ev(`renderView(${JSON.stringify(v)})`);
  if (!url) { console.log('no image for', v); continue; }
  writeFileSync(`${dir}out/${style}-${v}.png`, Buffer.from(url.split(',')[1], 'base64'));
  console.log('wrote', `out/${style}-${v}.png`, Date.now() - t0, 'ms');
}
for (const l of logs.filter(l => !l.includes('deprecated'))) console.log(l.slice(0, 400));
ws.close();
try { process.kill(-ch.pid, 'SIGKILL'); } catch { }
// kill any leftover chrome from this profile only
spawn('pkill', ['-f', `user-data-dir=${prof}`]);
await sleep(300);
process.exit(0);
