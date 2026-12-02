// Arena: one seat played by the NEW Hard (js/bots.js) against the rest played by the FROZEN old Hard
// (tests/baseline-ai.js), real engine, seeded, the new seat rotated over every position.
//   node tests/arena.js [games=400] [players=4] [newSide=new|old] [seed=1]
// newSide=old plays old vs old (fairness check: must come out at the fair share 1/players).
// Prints the win rate of the tested seat, the fair share and a 95% interval.
const E = require('../js/engine.js');
const NEW = require('../js/bots.js');
const OLD = require('./baseline-ai.js');
const { mulberry } = require('../tools/sim.js');

if (process.env.STAYKO) NEW.CFG.stayKo = +process.env.STAYKO;
const G = +process.argv[2] || 400, N = +process.argv[3] || 4, side = process.argv[4] || 'new', seed0 = +process.argv[5] || 1;
let wins = 0, t0 = Date.now(), decisions = 0;
for (let g = 0; g < G; g++) {
  const rng = mulberry(seed0 * 100003 + g * 7919);
  const test = g % N;
  const seats = Array.from({ length: N }, (_, i) => ({ kind: 'computer', name: 'C' + (i + 1) }));
  let s = E.setup(N, { edition: '2016', levels: Array(N).fill('hard') }, rng, seats);
  let steps = 0;
  while (!s.over) {
    const seat = E.toAct(s)[0];
    const brain = seat === test && side === 'new' ? NEW : OLD;
    const a = brain.decide(s, seat, 'hard', rng, E.privateView(s, seat));
    decisions++;
    s = E.apply(s, seat, a, rng);
    if (++steps > 20000) throw new Error('runaway game');
  }
  if (s.winners.includes(test)) wins += 1 / s.winners.length;
}
const p = wins / G, se = Math.sqrt(p * (1 - p) / G);
console.log(`${side} Hard as one seat vs ${N - 1} old Hard, ${G} games: ${(p * 100).toFixed(1)}% (fair ${(100 / N).toFixed(1)}%), 95% CI ${((p - 1.96 * se) * 100).toFixed(1)}-${((p + 1.96 * se) * 100).toFixed(1)}%, ${((Date.now() - t0) / decisions).toFixed(2)} ms/decision`);
