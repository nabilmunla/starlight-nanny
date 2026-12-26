# Plan

22 tasks in 7 waves. At most 5 agents at once, 2 processor cores: one browser per agent, closed after use.

## Rules for every agent

1. Read this section, your task, the sections it names, and `ARCHITECTURE.md`. Decide the rest yourself.
2. Write only your files. If you need a change elsewhere, use the interface as written, put a guard in your own file and say so in your report.
3. Every file exists from the start as a stand-in. Replace yours; the game must start after every save.
4. **Look at your own pictures.** For anything visible: make the screenshots, open them, list what is wrong, fix, repeat, at least three rounds. "It draws" is not done.
5. Russian first, native, dry. No line may sound translated. No English word order, no participles in dialogue.
6. The repository is public. No names of real people, no hint of who the game is for, no brands, nothing from outside these documents.
7. No commits, no pushes; the coordinator does that after each gate.
8. Report in at most 150 words: what is done, what is not, numbers from the tests, paths of the best screenshots.

## Order

| Wave | Tasks | Gate before the next wave |
|---|---|---|
| A Groundwork | A1 skeleton and brushes, A2 sound, A3 words | Game starts with stand-ins; B needs only A1 |
| B Proof of the look | B1 simulation, B2 mansion and light, B3 people and animals, B4 things | **Gate 1: the look.** Nothing is mass-produced until it passes |
| C The game | C1 mechanics one, C2 mechanics two, C3 interface, C4 yacht, C5 villa | Days 1-10 playable by touch from title to scene s04 |
| D The world | D1 train, D2 Granny's house, D3 scenes one and mini-games, D4 all days | Test player finishes all 42 days |
| E The ending | E1 scenes two and finale, E2 New Year, room and half-days | The whole story runs from s01 to the credits |
| F Checking | F1 machines, F2 languages, F3 first fresh eyes | All tests green |
| G Release | G1 second fresh eyes, public documents | Coordinator publishes |

A2 and A3 may run on into wave B. D4 may start on chapters 1 to 3 as soon as C1 and C2 report.

---

## Wave A

### A1. Skeleton and brushes · opus
**Goal.** The whole file tree with working stand-ins, and the real painting kit.
**Files.** Everything listed in ARCHITECTURE 1 as a stand-in (people are coloured capsules with a name, stations are labelled boxes, sound is silent, a small `main.js` runs day 1). Final versions of `js/core.js`, `js/save.js`, `js/art/kit.js`, `tests/load.js`, `tests/save.js`, `tests/shots.py`, `tests/all.sh`.
**Uses.** DESIGN 10.1-10.4, Appendix A; the working sketch `/home/claude/t/eng/look.html` (port it, do not reinvent it); DESIGN 12 for saves; `docs/CORPUS.md`.
**Keep** version 1 as `docs/v1/index.html` for comparison and for old players' reference; the root `index.html` becomes version 2.
**Done when.** `bash tests/all.sh` passes; `shots.py kit` draws a sheet with every material at 4 px per unit on light and dark ground; the sheet has no surface without gradient, lit edge and texture; stand-in day 1 starts from `file://` and over http with no console error; all save cases pass.

### A2. Sound · opus
**Goal.** Warm music that adapts, and all effects.
**Files.** `js/audio/synth.js`, `score.js`, `sfx.js`, `tests/audio.html`, `tests/audio.py`.
**Uses.** DESIGN 11 in full; ARCHITECTURE 8 and the event list.
**Done when.** All 17 tracks and every effect named in DESIGN 11.4 exist; `audio.py` renders each track for 60 s through `OfflineAudioContext` and shows: no sample above .95, loudness of tracks within 3 dB of each other, no silence over 2.5 s except `none` and `hush`, energy above 8 kHz under 4% of the total (nothing shrill), no exact repeat within 100 s for place tunes, buffers rendered in under 400 ms, at most 28 voices. The lullaby's 33 pitches equal DESIGN 11.1. Pictures of the spectrograms are looked at. Pages with no permission to play stay silent without errors.

### A3. Words · opus
**Goal.** Everything anybody says, in both languages. This is the voice of the game.
**Files.** `js/text/story.js`, `js/text/chatter.js`, `tests/text.js`.
**Uses.** DESIGN 2-5, 8, 9; ARCHITECTURE 2 for keys.
**Contents.** The quantities in DESIGN 5. The script in DESIGN 4 is the text of the scenes: keep the marked lines unless yours is better, complete the panels that have none. Plant every gag where its table says. Barks: at least 5 per main character and at least one per trigger that fits them; 38 characters at most.
**Done when.** `text.js` passes; each day opening has a joke or a fact, never an instruction; no joke shape is used three days running; read aloud, no Russian line betrays an English original. Report ten lines you are proud of and five you doubt.

---

## Wave B

### B1. Simulation core · opus
**Goal.** The rules, without a screen.
**Files.** `js/sim/world.js`, `engine.js`, `chores.js`, `family.js`, `cook.js`, `bedtime.js`, `js/data/tune.js`, sample days 1-5 in `js/data/days.js`, `js/places/_test.js`, `tests/unit.js`, `tests/bot.js`.
**Uses.** DESIGN 7 opening, 7.1-7.6, 7.8, 7.10, 7.26-7.29; ARCHITECTURE 3-4; AUDIT bugs B1-B10.
**Done when.** `unit.js` has a case for each audit bug and for each rule in 7.1-7.8, all green; the test player finishes days 1-5 with and without the clock in 100 of 100 runs each; `left` never rises except as allowed; a day of 150 s simulates in under 150 ms; two runs with the same seed are identical; removing any optional mechanic does not break a day.

### B2. The mansion, light, and the frame · opus
**Goal.** The first place at final quality, and the light that all others use.
**Files.** `js/places/mansion.js` (**write this first**, B1 and B4 wait for it), `mansion.art.js`, `js/art/light.js`, `js/render.js`, `tests/place.js`, `tests/perf.py`.
**Uses.** DESIGN 6.1, 10.1-10.4, Appendix A; ARCHITECTURE 3, 6, 7, 11.
**Done when.** Gate 1 criteria for the place; `place.js` green; `perf.py` within budget with 14 messes and 9 people; the picture fills 375x553, 390x664, 393x852, 430x932 with no bare band or margin. Leave room for the New Year version: garlands, tree and snow are added by E2 without touching your file (`opt.variant` chooses which art object is used).

### B3. People and animals · opus
**Goal.** The cast as paper puppets that act.
**Files.** `js/art/cast.js`, `js/art/animals.js`.
**Uses.** DESIGN 3, 10.5, Appendix A; ARCHITECTURE 7. Order: Dasha, Gloria, Max, Coco, Rex, Ruby, the Baron, Biscuit; then Tim, Violetta (and her ten disguises), Granny, the Captain, Raisa Lvovna, cameraman, editor, seven guests; Oscar, Bosun, hens, kittens, fish, robot.
**Done when.** `shots.py cast` makes: a line-up at 3 px per unit; each person's animation strip, 6 frames per animation; all faces; everyone at game size on a real floor. Judged: known by silhouette alone (black shapes, a person who has read DESIGN 10.5 names 12 of 12); no detached or doubled limb in any frame; walking feet do not slide more than 2 units per step; each expression readable at 48 px body height; at most 0.25 ms script time per person per frame.

### B4. Things · opus
**Goal.** Messes, furniture with states, icons, things in hands, sparkles.
**Files.** `js/art/items.js`, `js/art/stations.js`, `js/fx.js`.
**Uses.** DESIGN 7 (every chore, carry and machine for all places), 10.1-10.4; ARCHITECTURE 6, 7.
**Done when.** `shots.py items` and `stations` show every kind and every state on light wood, dark wood and tile, by day and at night; each mess is recognised at game size in a grey-scale picture by someone who has not seen it (use a description from a fresh look, not memory); icons read at 24 px; washer and dryer are told apart without reading.

### Gate 1. The look
The coordinator joins B1-B4 and makes `shots.py d5` at `--tod 0`, `.7`, `1`, sizes 390x664 and 375x553, next to version 1's picture. A **fresh** opus agent who built none of it judges each yes or no, with a reason:

1. You can say where the light comes from in every room.
2. The three times of day feel different in the first second.
3. Messes are found within a second in every room, at night too.
4. Scenery stays behind people and messes; no pattern shouts.
5. Every piece of furniture stands on the floor.
6. The nanny is the first thing you see.
7. Wood looks like wood, cloth like cloth, tile like tile.
8. You would like to sit in at least four of the seven rooms.
9. No empty third, no cut-off object, no bare edge.
10. Next to version 1 it is a different class, and still obviously the same game.

Nine of ten, and 1, 3, 6 and 10 must be yes. Otherwise the owners get the list and repeat. **Do not start C4, C5 before this passes**; C1-C3 may start.

---

## Wave C

### C1. Mechanics one · opus
**Goal.** Chapters 1 and 2 come alive.
**Files.** `js/sim/mech-a.js`, its part of `tests/mech.js` (cases named `a.*`; create the file with two loaders, `mech.a.js` and `mech.b.js`, write only the first).
**Uses.** DESIGN 7.7, 7.9-7.16, 7.23, decorations of day 16, day 9 notes; ARCHITECTURE 4.
**Done when.** Each mechanic has three cases (handled, missed, ignored for the whole day) and the day can always end; all emit the events listed; with every one switched on at once 50 random days finish.

### C2. Mechanics two · opus
**Goal.** Chapters 3 to 6 come alive.
**Files.** `js/sim/mech-b.js`, `tests/mech.b.js`.
**Uses.** DESIGN 7.17-7.25, the three special days in 9; ARCHITECTURE 4.
**Done when.** As C1. Also: day 40 can be finished in any order of taps; the freeze never locks a person for good; the villa day ends only at its target and always can; 8½ and 20½ run from start to end.

### C3. Interface and flow · opus
**Goal.** Everything around and over the picture; the game as one thing.
**Files.** `js/ui/hud.js`, `js/ui/screens.js`, `js/text/ui.js`, `css/style.css`, `js/main.js`, `index.html`, `tests/play.py`.
**Uses.** DESIGN 7 opening (queue, swipe), 7.27-7.29, 10.6, 12; ARCHITECTURE 4 (tap rules), 10, 11.4.
**Done when.** `play.py` plays days 1 and 2 by real taps from the title, including one swipe over three messes, removing one from the bottom bar, pausing, changing the clock setting; every button at least 48 px (44 in the bars) at 375x553; nothing clipped in Russian or English at the five sizes of `CORPUS.md`; screenshots of every screen judged against 10.6; an old save shows the welcome card; help can be opened again from pause; the picture is reachable with the thumb: the only thing in the top bar that is tapped in play is pause.

### C4. The yacht · opus
### C5. Villa Veil · opus
**Goal.** One place each, at the quality of the mansion.
**Files.** `js/places/yacht.js`, `yacht.art.js` / `js/places/villa.js`, `villa.art.js`. Layout first.
**Uses.** DESIGN 6.2 or 6.3, 10; the finished mansion as the bar, not as a template.
**Done when.** `place.js` and `perf.py` green; the ten questions of Gate 1, asked by the author of the place about each room; plus, *yacht*: a stranger says "ship", and below the waterline looks wet, blue and alive; water moves; *villa*: cold and warm versions each look intended, a room can be half way without looking muddy, and at 0 it is beautiful but you would not leave your slippers there.

---

## Wave D

### D1. The night train · opus
### D2. Granny's house · opus
**Files.** `js/places/train.js`, `train.art.js` / `js/places/granny.js`, `granny.art.js`. Layout first, D4 waits for it.
**Uses.** DESIGN 6.4 or 6.5, 7.20 or 7.24, 10.
**Done when.** As C4, plus, *train*: three carriages read as one train; the night outside moves at three depths without hurting the eye; stops slide in and out in 1.2 s; light sweeps through the compartments. *Granny*: the yard is a third of the picture and as rich as the rooms; the carpet on the wall, the white oven, the lace napkin on the TV are recognised at a glance; the mountain has two peaks; first snow can fall and lie (parameter `snow` 0 to 1).

### D3. Scene player, scenes one, mini-games · opus
**Goal.** The story on screen up to the telegram.
**Files.** `js/scene/player.js`, `part1.js`, `js/minis.js`.
**Uses.** DESIGN 4 (s01-s14, m1-m3), 8, 10.7, 10.8; ARCHITECTURE 9; the words from A3.
**Done when.** Every panel photographed at 390x664 and 375x553: one clear centre, faces match the line, no text over a face, light and hour right; s04 and s09 work with the text covered up (a fresh agent says what happens from pictures alone); skipping works at any point; photos 1-6 are good in both crops; each mini-game is finished by a scripted thumb in both languages and can be skipped; reduced motion is respected.

### D4. Forty days · opus
**Goal.** All days as data, tuned.
**Files.** `js/data/days.js`, `shop.js`, `tune.js`, `tests/bot.js` (from B1).
**Uses.** DESIGN 9, 7, 12; ARCHITECTURE 4 day spec.
**Done when.** `bot.js` table over all 42 days, 6 runs each, think time 1.2 s, chapter tools: median within 15% of par; at 0.8 s it earns the star on at least 90% of days, at 2 s with the clock every day still finishes before the limit; without the clock everything finishes; walking is at most 42% and waiting at most 12% of a day; median longest chain between 7 and 14; coins over the story between 4,300 and 5,100; no two neighbouring days have the same set of flags; endless 30 days in each place finish. Print the table into `docs/BASELINE.md` beside version 1's.

---

## Wave E

### E1. Scenes two and the finale · opus
**Goal.** The second half of the story and the ending everything was built for.
**Files.** `js/scene/part2.js`.
**Uses.** DESIGN 2 (payoffs), 4 (s15-s27, m4-m6, credits, dedication), 10.7, 10.8.
**Done when.** As D3; s18 and s27 work with the text covered; the ending is played ten times by the author and trimmed until nothing is explained twice; the photo frames slide; the dedication shows once when set and leaves no trace when not. A fresh agent reads the scenes in order and answers: what does Dasha want, why does she leave, why can she not leave at the end.

### E2. New Year, Dasha's room, the half-days · opus
**Files.** `js/places/winter.art.js`, `js/art/home.js`.
**Uses.** DESIGN 6.1 winter, 6.6, 7.25, the special days in 9, 12 Home.
**Goal.** The mansion in December; the attic from bare bulb to home, piece by piece; the travelling things in all five places; the look of 8½ (moonlight, cat's height), 20½ and 40 (wreckage, sleeping Dasha, frozen poses).
**Done when.** The attic is photographed with nothing, with half, with everything, in each season; each bought thing is seen at game size in all five places without hiding a station; the winter mansion passes the ten questions; `perf.py` green.

---

## Wave F

### F1. Machines · sonnet
**Goal.** It works everywhere, for everyone, with any save.
**Files.** `tests/*` only; fixes in other files as a list to the coordinator, small ones (up to 5 lines) made directly and reported.
**Do.** `all.sh`; five sizes, both languages, every day started, every screen, every scene; perf on the busiest day of each place; memory by counting canvas bytes; the whole save corpus through the real page; 60 days played by the test player on the real page watching for errors; inside a frame with a strict content policy (own files and Google Fonts only); fonts blocked; sound refused; reduced motion; rotation; the tab hidden for a minute; double taps and two fingers.
**Done when.** A table of all checks with numbers, everything green or on the list.

### F2. Languages · opus, wrote none of it
**Goal.** Russian that a witty Russian writer would sign. English likewise.
**Files.** `js/text/*.js`.
**Do.** Read all Russian without the English, aloud, in story order; rewrite whatever sounds translated, explained or cute. Check facts and gags against DESIGN 2 (numbers, order, who knows what when). Then the English without the Russian. Then both on screen: line breaks, lone words, clipped bubbles.
**Done when.** `text.js` green, a list of changed lines with reasons, no line over its length.

### F3. First fresh eyes · opus, built none of it
**Goal.** Play as a person who loved such games as a child.
**Do.** Days 1-10 fully by touch script plus screenshots every 5 s; then days 13, 17, 19, 24, 27, 29, 34, 39, 40. Write down every moment of confusion, boredom, ugliness, and every smile. Sort by damage. Fix the top fifteen yourself, whoever's file it is (nobody else is writing now except F2 in `js/text`).
**Done when.** Before and after pictures for each fix; tests green; the list of what remains.

---

## Wave G

### G1. Second fresh eyes, public documents, release · opus, new again
**Goal.** Ready to give away.
**Files.** Any; `README.md`, `GAME.md`, `manifest.json`, `icon-180.png`, `icon-512.png`, `docs/BASELINE.md`.
**Do.** Another play-through with F3's leftovers, twelve fixes at most. A new icon made from the new Dasha. README: what it is, how to install on a phone, files, saves, the hidden dedication, how to test. GAME.md: the general idea, chapters, mechanics, no spoilers after chapter 2. Search the repository for anything private. Raise `?v=`.
**Done when.** `all.sh` green; a clean start on 390x664 shows a finished title within a second; no name of a real person anywhere; the coordinator can push without reading code.

---

## If time runs short

Cut whole things, in this order, and keep the rest at full quality: DESIGN 13's cut list first; then E2's travelling things (keep them in the room only); then the train's day 28 and Granny's day 33. The story still closes. Gate 1, F2 and at least one fresh-eyes pass are never cut.

## Risks

| Risk | Early sign | Answer |
|---|---|---|
| Rich pictures, unreadable game | Gate 1 questions 3, 4 | Value plan before detail; outline only what can be tapped |
| Puppets look like cut-outs with joints | B3 strips | Overlap parts by 3 units, hide joints under sleeves and hems, add a 2-frame squash |
| Five places of falling quality | C4-D2 judged by their authors | Gate questions repeated by the coordinator on every place |
| Mechanics pile up into noise | D4 waiting and needs numbers; F3 | One new idea a day, at most 3 needs, cut events before cutting messes |
| Jokes explained, ending syrupy | F2, E1 with text covered | Remove the last sentence of the scene |
| Canvas memory on older iPhones | F1 byte count | One place at a time, pixel cap, free on leave |
| Interfaces drift between agents | `all.sh` after every wave | The document wins; the coordinator settles disputes in it |
| No real iPhone in the loop | | Pixel cap, no filters, GPU-friendly blends; the first real test happens after publishing, so keep `docs/v1` playable as a way back |
