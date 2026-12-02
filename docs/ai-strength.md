# King of Tokyo computers: strength work

## 1. What "perfect" means here
King of Tokyo is a 2-6 player dice game with hidden deck order and chance on every roll, so there is no single "solved" strategy; perfect = the policy that maximises win probability given public information. Within one turn the dice keeps ARE exactly computable: `js/dice.js` already solves the keep decision by dynamic programming over the rerolls for a given value of each face (Hard looks the full 2 rerolls ahead). The weak part is not dice arithmetic but the values fed to it (what a star / heart / claw / energy is worth in this position) and the stay-or-leave-Tokyo and buy decisions. Reachable on a phone: yes for exact dice keeps; near-perfect whole-game play would need learned position values (self-play), not reachable in one session.

## 2. Method so far (session 2026-12-01, cut short by a usage reset)
- Built the arena `tests/arena.js` (real engine, seeded, tested seat rotated over every position, 95% interval) and froze today's Hard as `tests/baseline-ai.js`.
- Fairness check: old vs old, 2 players, 200 games: 50.0% (CI 43.1-56.9). Fair.
- Tried one knob: Hard's leave-Tokyo threshold (`CFG.stayKo`, now 0.22). 0.12 gave 27.5% as one seat vs 3 old Hard over 600 games (fair 25%, CI 23.9-31.1): not a clear gain. Nothing shipped.

## 3. Sources
Not researched yet this session (no time). To do: published KoT bot work (e.g. "King of Tokyo AI" Monte Carlo / RL projects on GitHub, BoardGameGeek strategy threads on yield thresholds and energy value).

## 4. Measured results
Old Hard ms/decision on this laptop (saturated CPU): about 0.7-0.9 ms. Plenty of budget for search.

## 5. Next step toward perfect
1. Replace the hand-set face values with a value learned from position: a simple win-probability model (logistic over stars, health, energy, Tokyo, rivals' stars/health) fitted on arena self-play games, then value each final dice set as the change in win probability. Feed that into the exact keep solver.
2. Stay/leave Tokyo and buys: compare win probability of both choices with that same model (one-step lookahead) instead of fixed thresholds.
3. Measure with `node tests/arena.js 1000 N new` for N = 2..6; ship only on a clear gain (CI above the fair share).
