# Progress of version 2

| Step | What | Result |
|---|---|---|
| Plan | Audit of version 1, design, architecture, tasks | AUDIT, DESIGN, ARCHITECTURE, PLAN |
| A | Skeleton, painting kit, saves, sound, all words | load, save, text green |
| B | Rules, mansion and light, people and animals, things | First judge: 8 of 10; second round fixed the rest |
| C | Mechanics, interface, yacht, villa | unit 93 cases, mech 146 |
| D | Train, Granny's house, scenes one, 42 days | Walking fell from about 70% of a day to 41% |
| E | Scenes two, finale, New Year, attic | 27 scenes, 6 memories, 12 photographs |
| F | Speed, languages, two fresh judges, soak tests | see below |

## Bugs worth remembering: where it showed, where it started

- Blank flash now and then on a real phone. Showed: in play. Started: the canvas was given a new size after the frame had been drawn, each time the browser bar moved. Fixed at the start: size and picture change together (`js/main.js`), guarded by `tests/flicker.py`.
- Tapping a speech bubble did nothing (version 1). Started: bubbles were drawn but never part of the hit area. Now `sim.at` knows both.
- Lost day while a clean house went to bed (version 1). Started: one clock for day and bedtime. Bedtime has none now.
- Photographs missing after a reload. Started: the save check allowed only names as keys while the game numbers them (`js/save.js`).
- Refusals shown twice. Started: two listeners for one event; the one in `fx.js` was removed.
- Typesetting ran inside a rules file. Started: `ui.js` changed all words on load; now `main.js` calls `SN.typeset()` once.
