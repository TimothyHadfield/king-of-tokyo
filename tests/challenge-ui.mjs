// Challenge games + game log, headless: node tests/challenge-ui.mjs <url> [shotDir]
import { check } from '../../_profile/tools/challenge-check.mjs';
// one tap of my own, whatever the game is asking for (true when the game is over)
const tap = (p) => p.evaluate(() => { const s = __kot.snap; if (!s || !s.pub || s.pub.over) return true; const b = [...document.querySelectorAll('#v-play .acts button')].find((x) => !x.disabled && /btn-(done|end|stay|pass|roll)/.test(x.id)) || [...document.querySelectorAll('#v-play .acts button')].find((x) => !x.disabled); if (b) b.click(); return false; });
await check({
  game: 'king-of-tokyo', url: process.argv[2] + '?botms=20', out: process.argv[3],
  init: () => { try { if (!localStorage.getItem('kot-lab-v1')) localStorage.setItem('kot-lab-v1', JSON.stringify({ settings: { level: 'easy', kinds: ['human', 'computer', 'computer'] } })); } catch (e) {} },
  ready: async (p) => { await p.waitForTimeout(800); const no = p.getByText('No thanks', { exact: true }); if (await no.isVisible().catch(() => false)) await no.click(); },
  setup: (p) => p.click('#seg-n [data-n="2"]'),
  start: async (p) => { await p.click('#btn-new'); await p.waitForTimeout(400); },
  off: (p) => p.evaluate(() => !document.querySelector('#btn-undo, .die.hint') && !/Best|risk/.test(document.querySelector('#odds').textContent)),
  move: async (p) => { await p.waitForFunction(() => { const s = __kot.snap; return s.pub.ask && s.pub.ask.waiting.includes(s.mySeat); }, null, { timeout: 15000 }); await tap(p); await p.waitForTimeout(600); },
  resume: (p) => p.click('#btn-resume'),
  leave: async (p) => { await p.click('#btn-menu'); await p.waitForTimeout(300); await p.click('#btn-quit'); },
  lost: () => { const s = JSON.parse(localStorage['kot-lab-v1']); s.saved = null; localStorage['kot-lab-v1'] = JSON.stringify(s); },
  finish: async (p) => { for (let i = 0; i < 2500; i++) { if (await tap(p)) return; await p.waitForTimeout(60); } },
  finishMs: 5000, need: ['n', 'f', 'k', 'l', 'v', 'o', 'sc', 'os'], x: ['alive', 'cards', 'tok', 'lost'],
});