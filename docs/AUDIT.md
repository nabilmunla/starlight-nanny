# Audit of version 1

What is weak, with evidence. Line numbers are `index.html` at commit 411b8d9. "Measured" means it was run in headless Chrome or with `tests/bot-v1.js` on 2026-12-26.

## Verdict

Version 1 is a sound prototype: the queue, the one-pair-of-hands rule and the jokes work. It is also one house, one tune, one light and one joke format, stretched over twelve days. Three things matter most:

1. It looks like an icon set. Nothing has light, material or depth.
2. Nothing happens to anyone. There is no story, only a caption before each day.
3. Half of play is watching Dasha walk, and a quarter is waiting. Few choices matter.

## Bugs (fix all; each becomes a test)

| # | Where | What happens | Proof |
|---|---|---|---|
| B1 | 477-480, with 403, 407, 408, 411 | Tapping the speech bubble over the washer, dryer, stove, fridge or parrot does nothing. The bubble is the loudest thing on screen and it is not part of the hit area | Measured: 5 of 7 bubble taps left the queue empty |
| B2 | 482 (compare 511) | Cancelling the first chore clears the job but not the path. Dasha still walks all the way there | Measured: queue empty, she walked another 451 units |
| B3 | 280 | The day's time limit still runs during bedtime. A perfectly clean house can be "Out of time" while a child walks to bed | Measured: phase `bed`, day lost |
| B4 | 274 | Evening starts as soon as the house is momentarily clean, even if trouble is still scheduled. Fast players skip part of the day; day 1 ended early in 25 to 50% of runs, and in every run with upgrades | Measured: 1 to 2 of 3 spawns never appeared |
| B5 | 252 | Walking to a tapped spot ignores the trainers upgrade (fixed 98, line 250 uses the upgrade) | Read |
| B6 | 166, 169, 507 | Only broken JSON is handled. `{"st":null}` crashes the map; `{"up":null}` throws in the game loop; `{"coins":"abc"}` shows "Coins: abc" and then joins text to it | Measured for `st` and `coins`; read for `up` |
| B7 | 482 | Tapping a queued station adds it again instead of cancelling it. The only undo is "Clear list", which throws away everything | Measured: washer, wardrobe, washer |
| B8 | 506, 491 | The coin counter shows coins that a lost day then halves, so the number on screen was never true | Read |
| B9 | 433, 355-389 | The garden is redrawn at random on every resize, so the grass jumps when Safari's bar hides | Read |
| B10 | 257 | Food burns 26 s after it is ready with a colour change of the steam as the only warning | Read |

## Fun and depth

- **Walking is 50% of the day, work 17 to 25%, waiting 25 to 29%** (measured on days 1, 5, 12). The interesting part, choosing an order, takes under a second per chore.
- **Every chore is the same verb.** Toys, spills, prints, dust, cables, beds, bath and dressing table are all "stand here for about a second" (line 215). Eight names, one mechanic.
- **There is no reason to plan by place.** Nearest-first is almost always right; the test player is nearest-first and wins every run of every day.
- **Family members are mess dispensers.** Max, Ruby, Gloria and Rex differ only by a list of mess names (line 268). They never react, help, remember or speak during a day.
- **No surprises.** Nothing starts mid-day except repeats of baby, tantrum, pet and photographer on fixed timers (lines 269-273).
- **No choice of how to play.** One clock, one difficulty. A tired adult who wants to potter has no such mode.

## Repetition and pacing

- One background for all twelve days and for endless mode (line 355). This is the complaint reviewers made about the whole genre.
- The last new verb arrives on day 11. Day 12 is "everything at once"; day 13 onward is day 12 plus one spawn.
- Headlines repeat every 12 days (`NEWS[i%12]`, line 508). A bad day always gets the same headline.
- Days grow from 45 s to 4.5 min with no rise and fall. The longest days are not the most eventful ones.
- **The gold star is out of reach early, then free.** With a human-like 1.5 s between decisions and no upgrades the test player misses it on 12 of 13 days. With all upgrades it earns it on all 13. The star measures shopping, not skill.
- The number on the mess counter goes up and down. It never tells the player how much of the day is left.

## Visuals: why it looks flat

Look at day 12. In order of damage:

1. **No light.** Six rooms, six windows, no light from any of them. Evening is one flat orange rectangle at 12% at most and night one flat blue one at 32% (lines 437, 452). No lamp exists in the house.
2. **One line for everything.** `OL` plum at 1.3 units is the default on a cloud of dust, a skirting board, a sofa and a face (line 284). When everything is outlined equally, nothing is in front.
3. **Flat fills.** 804 fills and strokes per frame and not one gradient in the house. Wood is a brown rectangle with grey-brown rules; a blanket and a fridge have the same surface.
4. **No value plan.** Walls, floors, furniture and messes are all light and fully saturated. A mess has to shout over a checkerboard floor. The pink-white and mint-white tiles are the busiest pattern on screen and carry no information.
5. **Wall and floor do not meet.** A 5-unit strip at 12% separates them (line 366). Floors are not in perspective, so rooms read as wallpaper samples.
6. **Empty middles.** Walls are 54 of 184 units, so 70% of each room is bare floor with a rug.
7. **The same window six times**, curtains included, with the same pink hills (line 377).
8. **Contact shadows are one flat ellipse** at 20% (line 288), so furniture floats.
9. **Characters are small and stiff.** Dasha is 48 px tall on an iPhone in Safari. The whole performance is a leg swing; arms go to one "up" pose; three expressions exist (line 290). Adults share one body. People stand on top of each other with no separation (Rex, Dasha and Coco overlap in the day 12 screenshot).
10. **The frame around the picture is unfinished.** A plain teal band above the roof, slab-dark bars top and bottom, side margins of 23 px on an iPhone in Safari and 50 px on an SE.

Speed: all of it is redrawn as vectors with 122 new `Path2D` objects each frame (line 286), 19.9 ms a frame here, for a picture that barely moves.

## Audio

- One 8-bar tune, 19 seconds with its rest, on two bare oscillators into the speaker (lines 177-178): title, every day, bedtime, shop. No bass, no room, no ending. It only speeds up with coffee.
- Bedtime, the emotional end of each day, sounds like the start of it.
- Effects are single beeps. A baby crying is a sawtooth. The dryer, the stove and the bottle ring the same bell, so sound carries no information.

## Story and humour

- There is no story. Gloria speaks one caption a day; no other character ever says a word. Nobody wants anything, nothing changes, day 12 has no ending.
- The jokes are good and all the same shape: Gloria says something vain, once, before the day. Nothing is ever funny *during* play, no joke comes back, and nothing pays off.
- Dasha has no lines, no home, no wish and no opinion. The player is nobody.
- The Russian is mostly native. Weak spots: «Ежедневная вспышка» is a calque (a Russian paper would be «Вечерняя вспышка»); headlines are translated headlines.

## Onboarding

- One sentence shown for 7 s (line 201), then gone for good. Help cannot be reopened.
- Only day 1 has a pointing hand, for 9 s, at one toy. Laundry, the hardest idea in the game, gets a sentence and an arrow that always points to the washer even with clothes left to collect.
- Errors float for 1.3 s beside Dasha, often far from where the player is looking.

## Touch ergonomics

| Screen | House width | Dasha | Step between messes | Pick radius |
|---|---|---|---|---|
| 375x553 (SE, Safari) | 276 of 375 px | 39 px | 26x23 px | 23 px |
| 390x664 (Safari) | 344 of 390 px | 48 px | 33x29 px | 28 px |
| 393x759 (Home Screen) | 393 px | 55 px | 37x33 px | 32 px |

- Messes stand closer than a fingertip. That is survivable only with forgiving picking and an easy undo; there is no undo (B7).
- Pause is top right, out of thumb reach, and the bottom bar, the best place on the phone, holds a label and a mostly disabled button.
- One tap per chore only. Nine toys are nine taps.
- The plan is shown as small numbers scattered over the house, never as a list.

## Code

- One 68 KB file in one block. Rules, drawing, words and screens share about 60 short names (`c`, `R`, `T`, `S`, `F`, `M`). `act()` mixes rule, payment, sound and floating text (lines 211-239), so the rules cannot run without the page, and two people cannot work on it at once.
- House geometry is hard-wired in `roomOf`, `doorY` and `route` (lines 182-184) as magic numbers. A second house is impossible without a rewrite.
- Good and worth keeping: the `act()` contract (returns seconds, effect and tool, or the reason why not); the message-key pattern; the day list as data; canvas text with outline; `prefers-reduced-motion`; no libraries.

## Save safety

- No version number, no validation (B6), no backup copy. One bad write loses everything.
- Saved only at the end of a day, which is right.
- The key is `starlight-nanny` and must be read for ever: version 2 writes elsewhere and leaves it intact.

## What must survive the rewrite

One portrait picture of a whole home, cut open. Tap to queue. One pair of hands. The laundry, dinner and baby overlaps. Bedtime as the last act. The gold star. The hedge and the hose. The dry voice.
