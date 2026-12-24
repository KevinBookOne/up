// Renders the creature concept pictures in headless Chrome (muted, own profile and port).
// usage: node capture.mjs <outDir> job...   jobs: hero:<style>  sheet:<style>  overview  single:<style>:<view>
import { spawn } from 'node:child_process';
import { writeFileSync, mkdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const dir = fileURLToPath(new URL('.', import.meta.url));
const [outDir, ...jobs] = process.argv.slice(2);
const notes = JSON.parse(readFileSync(dir + 'notes.json', 'utf8'));
const port = 9237, prof = '/tmp/claude-1000/s/211099286417/scratchpad/creature-art/chrome-prof';
mkdirSync(prof, { recursive: true }); mkdirSync(outDir, { recursive: true });
const ch = spawn('google-chrome', ['--headless=new', '--mute-audio', '--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--no-first-run', '--no-default-browser-check',
  `--remote-debugging-port=${port}`, `--user-data-dir=${prof}`, '--window-size=800,600', 'about:blank'], { stdio: 'ignore', detached: true });
const sleep = ms => new Promise(r => setTimeout(r, ms));
let targets;
for (let i = 0; i < 80; i++) { try { targets = await (await fetch(`http://127.0.0.1:${port}/json`)).json(); if (targets.find(t => t.type === 'page')) break; } catch { } await sleep(250); }
const page = targets.find(t => t.type === 'page');
const ws = new WebSocket(page.webSocketDebuggerUrl);
await new Promise(r => ws.onopen = r);
let id = 0; const pend = new Map(); const logs = [];
ws.onmessage = m => { const d = JSON.parse(m.data); if (d.id && pend.has(d.id)) { pend.get(d.id)(d); pend.delete(d.id); }
  if (d.method === 'Runtime.consoleAPICalled') logs.push(d.params.type + ': ' + d.params.args.map(a => a.value ?? a.description).join(' '));
  if (d.method === 'Runtime.exceptionThrown') logs.push('EXC: ' + JSON.stringify(d.params.exceptionDetails).slice(0, 900)); };
const send = (method, params = {}) => new Promise(r => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async expr => { const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true }); if (r.result?.exceptionDetails) logs.push('EVAL: ' + JSON.stringify(r.result.exceptionDetails).slice(0, 900)); return r.result?.result?.value; };
await send('Runtime.enable');
await send('Page.navigate', { url: new URL("render.html", import.meta.url).href });
let ok = false;
for (let i = 0; i < 200; i++) { await sleep(250); if (await ev('!!window.__ready')) { ok = true; break; } }
const order = ['current', 'chitin', 'sinew', 'bone', 'root', 'abyss', 'pale', 'raw', 'mottled', 'dark'];
const names3 = { webbedA: '10-pale-webbed-hero.png', webbedB: '10b-pale-webbed-one-web-hero.png' };
if (ok) for (const job of jobs) {
  const t0 = Date.now(), [kind, name, view] = job.split(':');
  let expr, file;
  if (kind === 'hero') { expr = `A.hero(${JSON.stringify(name)})`; file = names3[name] ? names3[name] : name === 'current' ? '0-current.png' : `${order.indexOf(name)}-${name}-hero.png`; }
  else if (kind === 'sheet') { expr = `A.sheet(${JSON.stringify(name)},${JSON.stringify(notes[name])})`; file = `${order.indexOf(name)}-${name}-sheet.png`; }
  else if (kind === 'sheet3') { expr = `A.sheet3(${JSON.stringify(notes.webbed)})`; file = '10-pale-webbed-sheet.png'; }
  else if (kind === 'overview3') { expr = `A.overview(['current','pale','webbedA','webbedB'],${JSON.stringify(notes.titles3)},2)`; file = 'overview-3.png'; }
  else if (kind === 'overview2') { expr = `A.overview(['current','pale','raw','mottled','dark'],${JSON.stringify(notes.titles2)})`; file = 'overview-2.png'; }
  else if (kind === 'overview') { expr = `A.overview(${JSON.stringify(order.slice(0, 6))},${JSON.stringify(notes.titles)})`; file = 'overview.png'; }
  else { expr = `A.single(${JSON.stringify(name)},${JSON.stringify(view)})`; file = `t-${name}-${view}.png`; }
  const url = await ev(expr);
  if (!url) { console.log('no image for', job); continue; }
  writeFileSync(`${outDir}/${file}`, Buffer.from(url.split(',')[1], 'base64'));
  console.log('wrote', file, Date.now() - t0, 'ms');
}
else console.log('page never ready');
for (const l of logs.filter(l => !l.includes('deprecated'))) console.log(l.slice(0, 900));
ws.close();
try { process.kill(-ch.pid, 'SIGKILL'); } catch { }
spawn('pkill', ['-f', `user-data-dir=${prof}`]);
await sleep(300); process.exit(0);
