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
- A room that had just been finished could flash white for one frame, on 41 of 42 days. Showed: `render.js`, the glow. Started: a fade that went below zero, and a canvas reads a negative opacity as "no change". Clamped at the start; `tests/flicker.py steady`.
- The scene in the middle of day 29 never played. Started: `mid.at` on a string is the built-in method `at`. The kind is asked first now; `tests/unit.js`.
- A villa day that could never end. Started: one outline twice in the queue, two things handed out for one place. The list has no doubles now; `tests/chaos.js` plays 318 days with ten fingers.
- An old tab overwrote a newer save. Started: the save was read once and written whole for ever after. `SN.save.sync()` looks first; `tests/play.py tabs`.
- Light edges vanished in Low Power Mode. Started: 30 frames a second were taken for a slow phone. Quality now changes only between days.
- Children missing from their beds, for one evening of the clean-up. Started: a flag removed as unused that the renderer read.

- A slide of the finger to the right threw the player out of the page in Chrome. Started: the body allowed sideways panning, which Chrome reads as "back". `tests/swipe.py`.
- From the room to the album the screen showed neither page for some frames. Started: the old page was removed by a clock that ran while the new one was still being painted. It now goes when the new one has appeared. `tests/cover.py`.
- An error after the sound had been refused twice. Started: rebuilding asked for sounds without a kit. It uses the same way in as everything else.

## Review 1 and the clean-up

All 18 bugs fixed. Dead code out: see BLOAT.md; not done from its list: unused pictures and exports inside the painting files, about 5 KB, harmless. Kept on purpose: everything marked "keep" there.
