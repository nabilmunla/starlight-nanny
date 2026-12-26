# Bloat

One line per group: what, where, evidence, verdict. "Nobody" means: no caller, no reader and no string of that name in `js`, checked with a syntax tree over all files, not by eye. Line numbers are those of commit 8fcc80c. `docs/v1` stays.

**Size.** About 17 KB of 2.07 MB in `js` go away, and about 5 KB of tests. The game is large because it is painted, not because it is bloated. Several groups turned out to be finished work that was never connected: those are bugs, see "Review 1" in `PLAN.md`.

## Remove

| What | Where | Evidence |
|---|---|---|
| The attic from before the attic was painted, `bare()` and `attic()`, 2.1 KB | `ui/screens.js:160-171` | Guarded by "is the source of `SN.home.room` shorter than 300 letters". It never is |
| `picture()` and `blank()`, 1.5 KB | `render.js:216-227` | Nobody. Scenes cut their own pictures in `player.js` (`cropSteps`) |
| `settle()` and `BAR` | `render.js:203-211`, export | First line returns whenever `SN.view.top` is set, and `main.js` always sets it |
| Test of a function's length to see whether it is a stand-in, `empty()` | `render.js:41`, `player.js:59` | All `front()` are real now. `if(A.front)` is enough |
| Fallback without `SN.items.pop`; guards for `SN.fx.clear`, `SN.cast.reset`, `SN.home.travel` | `render.js:136,212`, `main.js:133` | All of them always exist in the page |
| `SN.tn` and its only words `ui.coins` | `core.js:44`, `text/ui.js` | Nobody |
| `SN.BLEED`, `SN.VERSION` | `core.js:4-5` | Written, never read |
| `SN.shop.finds` | `data/shop.js:12` | Nobody; the days have the same list in `find` |
| `add` | `data/days.js:165` | Nobody |
| `S.card`, a card nobody can hand over | `ui/hud.js:149`, header | Read, never written. `SN.sim.recipe` and `SN.sim.list` do the work |
| `iconURL`, `canHold`, `hasIcon`, `size`, `tool` of `SN.items` | `art/items.js:487-500` | Nobody, tests neither |
| `warm`, `pose` of `SN.cast` | `art/cast.js:902-904` | Nobody |
| `SN.light.level`, `SN.home.noAttic`, `.tod`, `.spot`, `.seasonOf`, `.things`, `SN.fx.live`, `SN.ui.cord`, `.torn`, `.SKIN`, `.repaint`, `SN.score.MIX`, `.MOOD`, `.voicing`, `.chord` (exports only), `SN.synth.amps`, `.pluck`, `.zone` (exports only) | as named | Nobody outside the own file |
| Names for things that kept their first name: `talk2 power limit visitor gust train2 decor costume mimic tubs`; `filmlight spotlight hatStand`; 20 of 35 in `sfx.js` | `art/items.js:394`, `art/cast.js:719`, `audio/sfx.js:147` | Never asked for |
| Pictures `eggs3 glassTea shoesClean`, holds `cleannappy teapot`, tool `whisk`, hat `sailor`, effect `cryloud` | `art/items.js`, `art/cast.js:589`, `audio/sfx.js` | Never asked for |
| `LIKE` and `why()`, "until the words have a line of their own" | `sim/engine.js:278`, `sim/mech-a.js:71` | All those lines exist |
| `wakeUp`, `MUSICOF`: music chosen by the first chore | `audio/sfx.js:238-244` | `flow.play` has always chosen before |
| `S.scan`, `result.scan`, `result.tree`, `P.shelves`, mechanic fields `vis hats fell` and the tea's `pt` | `sim/engine.js`, `sim/mech-a.js:87`, `sim/mech-b.js` | Written and never read, or read and never written |
| About 70 unused names (destructured brushes, constants, `seq`, `bubble`, `mix3`, `line9`, `K2 S2 W2`) | all over | `no-unused-vars` of ESLint |
| Arithmetic that does nothing: `&&0`, `*0`, `?1:1`, `'box'?0:0`, both arms `Math.max(L.lamp,0)`, the constant fourth argument of `paintMap` | `score.js:459`, `synth.js:197`, `sfx.js:204`, `cast.js:808,875`, `minis.js:59,146`, `light.js:127` | By reading |
| Barks that no call can choose: `feet` rex baron gloria; `helper` robot dasha; `robotShy` robot; `correct` violetta; `seen` max; `stop` gloria; `guest` zoya gloria violetta dasha; `tantrum` rex gloria zoya baron; `tantrumEnd` dasha gloria; `caught` dasha max; `idle` `dark` `light` peace; `moustache` baron; `granny` baron; `swell` raisa baron; `rain` tim; `treeFall` zoya tim | `text/chatter.js` | The caller names another speaker, or the speaker is not in the cast of any such day; not heard once in 700 played days |
| Words `ui.wait ui.shop.poor ui.btn.room mem.m1..m6.title` | `text/ui.js`, `text/story.js` | Nobody |
| Colours `--paper --cream --leaf --wood` | `css/style.css:6` | Nobody. No other unused rule, class, id or animation |
| `STAND-IN` softness in two tests; "not there yet" in two others | `tests/place.js:8,44`, `tests/perf.py:48-55`, `tests/all.sh:6`, `tests/mech.js:51` | No stand-in is left. A lost test file must fail, not be skipped |
| `tests/bot-v1.js` (gone; `tests/blank.py` was kept after all and runs in `all.sh`: it is the only test that sees what is painted, not only what is drawn) | `tests/` | Neither is called. The numbers of the first are in `BASELINE.md`, the second is a part of `flicker.py` |

## Merge

| What | Where | Evidence | Into |
|---|---|---|---|
| Who is an animal: a second list by hand | `render.js:26` | It lacks `cat` and `arkasha`, has `gull` and `fish`, which do not exist | `SN.animals.is`. Also repairs bug 6 |
| Three words for "less motion": `SN.calm`, `S.calm`, `SN.fx.calm` | `render.js:211`, `train.art.js:28,29,413`, `fx.js:21` | The second is never set, the third has its own media query | `SN.calm`. Also repairs bug 12 |
| Colours of speakers, twice, already different for Rex | `ui/screens.js:31`, `scene/player.js:122` | Same table | one table beside the names |
| Ten masks as a list in the album | `ui/screens.js:312` | Same list in `save.js` and `tests/text.js` | `SN.words.masks`; the one in `save.js` stays, it is a format |

## Fix at the origin

| What | Where | Evidence | Origin |
|---|---|---|---|
| The album is opened and at once covered by the room | `main.js:159` | `B.album(...)` directly before `flow.room()` | After a memory: room behind, album in front |
| `SN.stations.sleepers`, a switch that is always on | `stations.js:360`, `render.js:229` | Set once, never off | Drop the switch |
| Words for the six presents in Dasha's room, `gift.*` | `text/chatter.js:859` | The presents are painted (`home.js`), the words are not shown | Whisper each once in the room, on the first evening it stands there; the slip for it exists (`whisper`). If not wanted: remove |

## Move

| What | Where | To |
|---|---|---|
| `_test.js`, the place for tests | `js/places/` | `tests/`; three loaders name it |

## Keep, and why

| What | Why |
|---|---|
| `SN.test`, `SN.audio._`, `scene.still`, `stations.one`, `SN.save.fromV1`, `SN.sheets` | Tests and picture sheets use them |
| Events that nobody hears: `sweep wait peek seen snow clock mutiny lamp` | The rules' own diary, four of them are what tests listen to, no cost. `whistle` and `steps` should be heard: bug 14 |
| Lists in `save.js`, `flags.frame` | A format. Changing them needs a new version of the code |
| Counters without a heart (`shoo`, `declined`, `treesaved`...) | One word each, tests read some |
| Regular expressions over event states in `sfx.js` | Clumsy, right today, and nothing to win |
| Sky, clouds and windows painted twice (`screens.js`, `player.js`) | Two styles on purpose; merging them means looking at 50 pictures again |
| Italic Rubik, 50 KB | The elbow captions use it |
| `DESIGN.md`, `AUDIT.md`, `PLAN.md`, `BASELINE.md`, tests | Not loaded by the game. `DESIGN.md` tells the whole story in public: the owner decides whether it stays after release |
