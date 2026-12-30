// Leaving a game asks first, a message never blocks a button, and the "Your name" box is readable.
//   node tests/keep-game-ui.mjs [--dir <folder to serve>] [--shots <folder>]
// Serves the folder itself and blocks every other address, so no room and no Firestore write can happen.
import http from 'node:http';
import { readFileSync, existsSync, statSync, mkdirSync } from 'node:fs';
import { join, resolve, extname, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { homedir } from 'node:os';

const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i > 0 ? process.argv[i + 1] : d; };
const DIR = resolve(arg('dir', join(dirname(fileURLToPath(import.meta.url)), '..')));
const SHOTS = arg('shots', '');
if (SHOTS) mkdirSync(SHOTS, { recursive: true });
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
const server = http.createServer((q, r) => {
  const f = join(DIR, decodeURIComponent(new URL(q.url, 'http://x').pathname).replace(/\/$/, '/index.html'));
  if (!existsSync(f) || statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'Content-Type': TYPES[extname(f)] || 'application/octet-stream' }); r.end(readFileSync(f));
});
await new Promise(ok => server.listen(0, '127.0.0.1', ok));
const URL_ = `http://127.0.0.1:${server.address().port}/?botms=20`;
const pw = createRequire(join(homedir(), '.claude', 'tools', 'package.json'))('playwright');

let bad = 0;
const ok = (c, t) => { console.log((c ? 'ok   ' : 'FAIL ') + t); if (!c) bad++; };

async function run(tag, engine, ctxOpt) {
  const b = await pw[engine].launch();
  try {
    const ctx = await b.newContext({ ...ctxOpt, serviceWorkers: 'block' });
    await ctx.route(u => u.hostname !== '127.0.0.1', r => r.abort());
    const p = await ctx.newPage(); p.setDefaultTimeout(15000);
    const errs = []; p.on('pageerror', e => errs.push(e.message));
    const shot = n => (SHOTS ? p.screenshot({ path: join(SHOTS, `${tag}-${n}.png`) }) : null);
    const st = () => p.evaluate(() => {
      const s = (JSON.parse(localStorage.getItem('kot-lab-v1') || '{}') || {}).saved, d = document.querySelector('.pf-dlg');
      return { gid: s ? s.meta.gid : null, ask: d ? d.querySelector('b').textContent + ' ' + d.querySelector('p').textContent : null, lost: window.Profile.stats().losses, table: !!document.querySelector('#v-play #game') };
    });
    const load = async () => { await p.goto(URL_); await p.waitForFunction(() => window.__kot && document.querySelector('#v-play #btn-new, #v-play #game')); await p.waitForTimeout(200); await p.evaluate(() => { if (window.COACH) COACH.closeOffer(); }); };
    const wipe = async () => { await load(); await p.evaluate(() => localStorage.clear()); await load(); };
    const start = async move => {
      await wipe(); await p.click('#v-play #btn-new');
      await p.waitForSelector('#v-play #btn-roll:not([disabled])', { timeout: 60000 });
      if (move) { await p.click('#v-play #btn-roll'); await p.waitForFunction(() => window.__kot.snap.pub.ask.type === 'roll'); await p.waitForTimeout(300); }
      return (await st()).gid;
    };
    const quit = async () => { await p.click('#btn-menu'); await p.click('#btn-quit'); await p.waitForTimeout(250); };
    const answer = async yes => { const x = p.locator(`.pf-dlg [data-a="${yes ? 1 : 0}"]`); if (await x.count()) await x.click(); await p.waitForTimeout(250); };

    // "Quit this game"
    let k = await start(false), s;
    await quit(); s = await st();
    ok(!s.ask && !s.table && s.lost === 0, `${tag}: a game with no move made yet still closes at once`);
    k = await start(true);
    await quit(); s = await st();
    ok(s.ask === 'Quit this game? It counts as a loss.' && s.table && s.gid === k && s.lost === 0, `${tag}: Quit asks before it costs a loss (${JSON.stringify(s)})`);
    await p.waitForTimeout(700);   // the menu sheet is gone and its history step is done: the question must still be there, on top
    ok(await p.evaluate(() => { const e = document.elementFromPoint(innerWidth / 2, innerHeight / 2), o = document.querySelector('.pf-ov'); return !!(e && e.closest('.pf-ask') && getComputedStyle(o).opacity === '1'); }), `${tag}: and the question stays on top of the table`); await shot('1-quit');
    await answer(false); s = await st();
    ok(s.table && s.gid === k && !s.ask && s.lost === 0, `${tag}: Keep playing goes on with the same game`);
    if (s.table) { await quit(); await answer(true); } s = await st();
    ok(!s.table && !s.gid && s.lost === 1, `${tag}: Quit ends it, one loss`);

    // a new game over the saved one: Start game's twin, Daily and the tutorial
    for (const [name, press] of [
      ['New game', () => p.click('#v-play #btn-new')],
      ['Daily game', () => p.click('#btn-daily0')],
      ['Replay tutorial', async () => { await p.click('[data-tab="settings"]'); await p.click('#btn-tut'); }],
    ]) {
      k = await start(true); await load(); s = await st();
      ok(s.gid === k && !s.table, `${tag}: after a reload the saved game waits`);
      await press(); await p.waitForTimeout(300); s = await st();
      ok(s.ask && s.gid === k && s.lost === 0, `${tag}: ${name} asks before replacing it`);
      await answer(false); s = await st();
      ok(s.gid === k && s.lost === 0, `${tag}: Keep playing keeps it`);
      if (s.gid === k) { await press(); await p.waitForTimeout(250); await answer(true); } s = await st();
      ok(s.table && s.gid && s.gid !== k && s.lost === 1, `${tag}: Quit starts the new one, one loss`);
    }

    // the Undo message lets taps through to what is under it
    await start(true);
    await p.click('#btn-undo'); await p.waitForSelector('.toast');
    const under = await p.evaluate(() => { const t = document.querySelector('.toast'), r = t.getBoundingClientRect(), at = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return { blocked: t.contains(at), at: at && (at.id || at.className) }; });
    ok(!under.blocked, `${tag}: a tap on the Undo message reaches what is under it (${JSON.stringify(under)})`); await shot('2-undo');

    // "Your name": the hint fits its box, with Find players there
    await wipe(); await p.waitForSelector('[data-online-find]');
    const fit = await p.evaluate(() => ['#in-name', '#in-code'].map(q => {
      const e = document.querySelector(q), c = getComputedStyle(e), x = document.createElement('canvas').getContext('2d');
      x.font = `${c.fontWeight} ${c.fontSize} ${c.fontFamily}`;
      const need = x.measureText(e.placeholder).width + e.placeholder.length * (parseFloat(c.letterSpacing) || 0);
      return { q, need: Math.round(need), has: Math.round(e.clientWidth - parseFloat(c.paddingLeft) - parseFloat(c.paddingRight)) };
    }));
    ok(fit.every(f => f.has >= f.need), `${tag}: the name and code boxes show their whole hint ${JSON.stringify(fit)}`);
    const flow = await p.evaluate(() => { const r = document.querySelector('[data-online-find]').getBoundingClientRect(); return { over: document.documentElement.scrollWidth - innerWidth, right: Math.round(innerWidth - r.right), bottom: Math.round(innerHeight - r.bottom) }; });
    ok(flow.over <= 0 && flow.right > 0, `${tag}: Find players is on screen, nothing overflows (${JSON.stringify(flow)})`); await shot('3-setup');
    ok(!errs.length, `${tag}: no page errors ${errs.slice(0, 2).join(' | ')}`);
  } catch (e) { ok(false, `${tag}: ${e.message.split('\n')[0]}`); }
  await b.close();
}
await run('393', 'webkit', { viewport: { width: 393, height: 659 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
await run('1440', 'chromium', { viewport: { width: 1440, height: 900 } });
server.close();
console.log(bad ? `\n${bad} FAILED` : '\nall ok');
process.exit(bad ? 1 : 0);
