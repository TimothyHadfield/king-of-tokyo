# King of Tokyo Lab: chat log

## 2027-01-01: shared kits e980ca45 / 2.5.2 / 1.0.4 (builder rollout-A): copied in, three small changes around joining, leaving and reloading a room; see progress.md.

## 2026-10-20: first build (builder agent, manager wave "add 12 games")
- **Asked** (Tim): "add risk, clue, battleship, connect four, stratego, clue, checkers, pandemic, splendor, king of tokyo, 7 wonders, and evolution to the list of games." The manager briefed a phase 1 + phase 2 build: exact rules plus variants, mixed human/computer/online seats, rules-check, ideas, original art, QA pass.
- **Decided**: 2016 rules by default, 2011 as a switch; Tokyo Bay automatic at 5-6; 2-player variant switch; random first player; reshuffle on an empty deck; no official art (copyright).
- **Built**: engine (step queue, both editions, 66 cards each), exact keep solver, Easy/Medium/Hard computers, odds at each decision (best keep, KO risk, stay value, card win %), Odds/Cards/Settings tabs, online via shared `_online`, own SVG art, icons.
- **Verified**: 37 engine tests + 6 online checks (seen failing on a broken engine); full screen games at 393 px WebKit and 1280 px Chromium; 6-monster game with reload; two-browser online room with reload; measured levels (`tools/measure-levels.js 400 1500`).
- **Open**: see progress.md NOT verified (card wording sources, Psychic Probe timing, real iPhone).
- **QA pass** (fresh agent, live site) found 11 issues; all fixed the same day, with `tests/ui-fixes.mjs` seen failing on the old live build and passing on the fix. The 2-player variant is now disabled on the 2011 deck (rulebook variant is 2016).

## 2026-10-20: visibility pass (builder, manager wave)
- **Asked** (Tim): cards/board "too small to easily see what's going on"; fill the screen with the board, fit the rest in the empty space, make dense parts readable (full quote in progress.md).
- **Built** (css/style.css, js/app.js, index.html): true 2:1 board that fills its area; deck + pile beside the board on phone; landscape board across the left; laptop Reroll/Done under the dice, my area under the board; larger rival dials, tags and card names; overlap-to-fit card rows (thin strip opens the full list); ability buttons beside my cards; scrolling sheets; log panel only at ≥1700 px.
- **Verified**: new `tests/layout-ui.mjs` (old build 42 fails, new ALL PASS at 393/320/659 WebKit, 1280/1440/1536/1920 Chromium); engine+fx 41, online 6, ui-fixes, edge-ui, ui-play (393 + desktop), fx-ui, two-browsers. Before/after shots + one read-only review in the manager scratchpad `vis/king-of-tokyo/`.
- **Open**: real iPhone; laptop still has empty wood beside my cards.

## 2026-10-20: weird-case pass (builder, manager wave)
- **Asked** (Tim): "making each game perfect especially in scenarios that the game doesn't expect or are a little weird" (full quote in progress.md). Plus leftovers: flaky double-tap test, 3× slower redraw, blank discard after reload.
- **Built**: solid tap guard (`markDrawn`), partial redraw, `discardTop` in the public view, single auto-done timer, knocked-out button, smaller fan with 5 rivals, purple deal ghost, mid-game speed change, `_table` 1.0.1 re-copy + `.gitattributes`.
- **Verified**: 44 scenarios; 10 failed on the old build, all pass now. New `tests/edge-ui.mjs` (old build 4 fails, new ALL PASS), ui-fixes 1b (old 3/3 fail, new 3 runs pass), engine 38, fx 3, online 6, ui-play 393 WebKit + 1280 Chromium, fx-ui, two-browsers.
- **Open**: paint time and real iPhone; two tabs; online AFK.

## 2026-10-20: visual design pass (builder, manager wave)
- **Asked** (Tim): "once you're finished with all the games, review them again for design improvements especially visually..."
- **Built**: CSS polish + small render tweaks (app.js cardFace watermark, Sweep markup, pboard subtitle, logList); no rules changes. Kept: dice lift on keep (deliberate feedback), phone Odds "Your health" wrap (nowrap clipped it).
- **Verified**: 37 engine + 6 online + ui-fixes ALL PASS + ui-play (393 WebKit 6 monsters with reload, 1280 Chromium). Before/after shots in the manager's scratchpad `design/king-of-tokyo/`.

## 2026-10-20: table look (builder, manager wave)
- **Asked** (Tim): make each game look like the real board or cards on a real table, "like you're looking through a camera that is connected to a user's glasses" (full quote in progress.md).
- **Built**:
  - Play screen rebuilt as a table from your seat: wood surface, opponents' boards, Tokyo board with standees, deck, 3 cards and discard, black and green dice, your board and cards at the bottom.
  - Shared `_table` kit copied in; `_fx/fx.js` 1.0.3 re-copied.
  - Two read-only reviews against `real.md`, with their fixes applied: standee only stomps on entry, opponents' card fan, 40 px buttons, long names, tilted dice, landscape market placement.
- **Verified** (2026-10-20):
  - engine 37 + fx 3 + online 6 pass.
  - ui-play: 393 WebKit and 1280 Chromium.
  - fx-ui and two-browsers pass.
  - Shots at 320, 393, 659 landscape and 1280: no scroll, no overflow, no console errors.
  - Effects speed and game Speed change independently.
  - The ui-fixes double-tap check is flaky under load, on the old build too (see NOT verified).

## 2026-10-20: sound & effects (builder, manager wave)
- **Asked** (Tim): "add opptional sounds you can add to the games that reflect what's happening in the game accurately as well as win celebrations, and other fun annimations to go along with everything. Just make sure everything is customizable in the settings so the user can play as preffered."
- **Built**: `js/fx.js` (shared library, copied unchanged), `js/fx-events.js` (snapshot diff → events → sounds, plus our own roar/smash/heal/zap/star recipes), app.js hooks (onSnap → fxReact, keep knock, error sound, countUp/flash/shake/pop/pulse, celebrate), Settings "Sound & effects" panel, CSS gating the game's own animations (`fx-noanim`, `fx-fast`).
- **Verified**: tests/fx.test.js (3 tests) + tests/fx-ui.mjs, both seen failing on the old build; 37 engine, ui-fixes, ui-play 393 WebKit + 1280 Chromium all pass. Shots in the manager scratchpad `design/king-of-tokyo-fx/`.

## 2026-10-27: rules sheet + guided first game (builder, manager wave "improve", resumed after a laptop crash)
- **Asked** (manager, plan item 2): shared kit `_coach` (guided first game + rules sheet), piloted here; the site had no rules page.
- **Built**: kit repo TimothyHadfield/game-coach (coach.js/coach.css, demo, tests); here `js/tutorial.js` (rules in our own words, seed 11, scripted rolls, 17 steps), app.js wiring (offer once, Rules from setup/⋯ menu/Settings, Replay tutorial, resume after reload, Back closes rules).
- **Verified**: tutorial.test.js 8/8 (seen failing with the rig off / seed changed); coach-ui.mjs ALL PASS at 393, 320, 659×393 (WebKit), 1280, 1440 (Chromium); engine/fx/online, ui-fixes, ui-play (393 + desktop reload), layout-ui, edge-ui, fx-ui all pass. One reviewer pass: fixed the step-7 wording vs the green dots, "you still lose the ♥" when leaving, Bay hits, ⋯ menu pointer.
- **Open**: see NOT verified (tutorial stops after turn 2; chips scroll on phone).

## 2026-10-27: improve pass (builder, manager wave "per-game improve")
- **Asked** (manager): fix the coach pilot gaps (guided game stops after turn 2; rules tabs scroll sideways), Hard ≥65% vs Medium with the ladder holding, rival "steal" items, Undo + replay, `_profile` 1.1.0, `_pwa` 1.2.0, bigger key-moment art, no empty wood on laptop. Don't touch online.js/online flows or kit sources.
- **Built** (commits f87860f, 403719f, 280dafb, a67b3de, f420143): Hard retune (by rivals left; kill/20th-star bonus; advice keeps old values); guided game to a win (27 steps); rules tabs wrap; My stats + achievements + Daily; Undo with the same dice; Review sheet; offline app; laptop log under the table; bigger portraits; claw swipe; rival-card toast; Medium spends saved energy (reviewer found it bought ~1 card a game).
- **Verified**: node tests 59/59 (ladder test failed on old bots at 59.9%; Medium-buys test failed on old bots at 1.1/game; 4 tutorial tests failed on the old tutorial); online 6/6; UI suites ui-play, layout-ui, edge-ui, coach-ui (5 sizes, now to the win, never counted), new profile-ui (19 checks), ui-fixes (one flaky console line, see Traps); pwa-check 18/18; live at f420143 (phone-view, no errors). One read-only reviewer pass.
- **Open**: Tim's calls (stats/Daily row sits under Online on phones, below the fold, so Join stays visible at 6 monsters; tutorial length 27 steps; achievement names); online lobby/timers not done (online files off-limits).

## 2026-10-28: wave 3 (builder, manager wave "make every game better")
- **Asked** (Tim): "go through each project adding features or changing things that you think should be changed… links to youtube videos… variations… Just make the games better." Manager brief: Videos in Rules, Evolutions (Power Up! idea) as an off-by-default option with computers, online, Undo and tests; leftovers.
- **Built** (ef279be, a3c0670, 67abf86): Rules Videos tab; `js/evolutions.js` (48 cards, own words), engine + all computer levels, Settings switch "Evolutions", hand/played cards in your row, play sheet, ability buttons, sheets for every evolution decision, rules text, docs/rules-check.md section; 320 px ability buttons no longer overflow.
- **Verified**: evo.test.js 54/54 (all failed first); base game byte-identical over 300 games; ladder with evolutions Hard v Medium 82.6%, Hard v Easy 84.9%, Medium v Easy 63.1%; node suites 116 pass; online 7/7; evo-ui.mjs failed on the old screen, passes at 5 sizes (WebKit); ui-fixes, ui-play, edge-ui, fx-ui, profile-ui pass; layout-ui passes (one flaky Metamorph check, see Traps); coach-ui "runs to the end" flaky on the pre-wave build too.
- **Open**: Tim's calls (switch wording; dashed edge for hand cards; My stats/Daily below the fold vs Join at 6 seats); two-browsers test blocked by the first-visit offer (pre-existing).

## 2026-10-28 — kit sweep (builder b1): `_coach` 1.2.0 (offer `place:'auto'`, avoids Start + Rules/My stats/Daily; `--coach-offer-bottom` overrides gone), `_pwa` 1.4.0 build 16; offer 0 px over tab bar/Start at 3 sizes (covers small Rules only at 320×568, the one spot left), settings 320 ok; node 116, online 7, coach-ui ALL PASS (new "clear of Start" check), ui-fixes, pwa-check 18/18; live ea945c9.

## 2026-11-27: fit pass (builder, manager wave "fit every game")
- **Asked** (Tim): "right now in [King of Tokyo] I can barely see my pile at the bottom, and when someone gains a card, make it so that it uses the space effeciently, but you can always see everything you need to see in good sizeing."
- **Built**: phone my-area as a 5-column grid (board 2x2, ability buttons in the last column, keep cards as name tabs with a kind-colour strip); rows grow with the hand, capped at 3 (4 on tall phones) with inside scroll; laptop cards grow with screen height; rival card count always shown; tighter sideways/SE spacing; tiny Tokyo board hides standees. Stamps style 19, app 16, pwa 18.
- **Verified**: tightened `tests/layout-ui.mjs` failed 19 checks on the old build, passes now at 7 sizes (bar the known Metamorph flake); node 116, ui-fixes, edge-ui, fx-ui, evo-ui pass; board size measured for 0-13 cards at 393x659, 320x568, 659x393, 393x852.
- **Open**: hyphenation and inside scroll not tried on a real iPhone.
