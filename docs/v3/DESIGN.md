# Version 3: design

One house, three levels, polished. The goal: within ten seconds it is clear what to do, and that it is fun.
Everything here is decided. File names and calls: ARCHITECTURE.md.

Pictures, rooms, characters, logo, dial and words are our own, drawn and written for this game. From the genre come only its usual means: angled view, glow round chores, queue, clock, counter, order gauge, combos.

---

## 1. Decisions in one line each

| Question | Decision | Why |
|---|---|---|
| Orientation | Both. Portrait is laid out first, landscape shows more house; the game never asks to turn the phone | Everybody holds the phone as they like; a "turn me" screen is a wall in front of the game |
| Scale | One zoom rule for all screens (3.2): adults 59 to 63 css px on phones, about 85 on tablet and desktop | About 1/8 of the picture height: faces are readable and there is room for many chores |
| Scrolling | One finger drags the house, a tap is a finger that moved less than 10 px; two fingers zoom .62 to 1.5; mouse drag, wheel zooms | What every phone map does |
| Camera follow | Only when the nanny is off screen, her target too, and the finger has rested 4 s | The player owns the camera; fighting over it is the worst feeling |
| House size | 28 x 21 cells = 1176 x 588 units plus walls: about 2.5 phone widths, one phone height | In portrait you scroll sideways only, in landscape mostly up and down |
| Drawing | Canvas 2D. Floor, walls, garden: one big picture. Furniture: sprites painted once. People: live vector, about .3 ms each on the test machine | Tried first; no assets needed, sharp at every density |
| Depth | Fixed furniture is ordered once by true box comparison; people are drawn over it and whatever stands in front is drawn again inside their small rectangle | Always right, no sorting tricks, very cheap |
| Interior walls | Low white kerbs, 11 units high. Tall walls only at the two back edges | You see every room at once, nobody is ever hidden |
| Grid | One grid for walking and for furniture, 1 cell = 48 x 24 units (about 70 cm) | One truth; no half-tiles |
| Interface | DOM and CSS over the canvas | Sharp text, screen readers, easy to change |
| Failing | Time runs out: a friendly card, "again" or "no rush". Nothing is lost | Nobody should leave the game with a bad feeling |
| Scope left out | Pets, photographers, doorbell, time-out corner, several houses | Three good levels beat nine thin ones |
| Dedication | Last card after level 3, read from version 2's save (12) | A personal ending |

---

## 2. People and place

**Villa Mimosa**, a modern white villa by a warm sea. Terrace and pool behind the living room, beach behind the kitchen, lawn in front.

| Who | ru / en | Look | Height, units |
|---|---|---|---|
| `dasha` the nanny | Даша / Dasha | auburn ponytail, yellow hairband, pink T-shirt, white apron with a bow at the back, blue jeans, white sneakers | 70 |
| `mark` father | Марк / Mark | short dark hair, blue shirt, sand trousers | 75 |
| `lina` mother | Лина / Lina | long blond hair, white blouse, green skirt, red shoes | 71 |
| `theo` son, 9 | Тёма / Theo | ginger, green T-shirt, dark shorts, red trainers | 50 |
| `sonya` daughter, 5 | Соня / Sonya | brown bunches, yellow dress | 44 |
| `button` baby | Кнопка / Button | in the crib: round head, one curl, pink sleepsuit; sits, waves, cries, sleeps | 20 above the mattress |

Colours are in `LOOK` in `v3/js/art/people.js`. Nobody else wears pink with white, so the nanny is found at a glance; under her feet lies a white ring on a turquoise one `#19A7BE`, the colour of her arrow at the edge (ellipse 15 x 7), pulsing gently.

---

## 3. Camera, coordinates, touch

### 3.1 Coordinates
Cell coordinates `gx` (to the lower right) and `gy` (to the lower left), origin at the back corner. Screen units: `X=(gx-gy)*24`, `Y=(gx+gy)*12-z`, `z` = height in units. 1 m = 41 units of height; adult 70 to 75, table 30, seat 18 to 21, counter 36, bed 23, wall 108, low wall 11. **Nothing in the middle of the house is taller than 58** except plants; taller things stand at the back walls.

### 3.2 Zoom
`play` = canvas height minus the bottom bar. `k = clamp(sqrt(vw*play)/660, .84, 1.2)` css px per unit, but never so small that the world picture (1460 x 930 units) does not fill the view: at least `max(vw/1460, play/930)`. Pinch and wheel change it between .62 (same lower bound) and 1.5. The zoom is kept per session, not saved.

| Screen | k | adult | what is seen |
|---|---|---|---|
| 390x664 Safari portrait | .84 | 59 to 63 px | one third of the width, full height |
| 375x553 | .84 | 59 to 63 | same, a little less high |
| 844x340 Safari landscape | .84 | 59 to 63 | 85% of the width, half the height |
| 768x1024 | 1.2 | 84 to 90 | half the width, full height |
| 1280x800 | 1.2 | 84 to 90 | nearly all |

The limits follow the house, so that it never slides out of the picture (`hw`, `hh` = half the view, units; `left`, `right` = safe area; middle of the view x, y):
`x` between `min(-540-left/k+hw, 84)` and `max(705+right/k-hw, 84)`; `top=|x|/2-178`, `bot=(x<168 ? x/2+504 : 672-x/2)+60`, `mid=(top+bot)/2`; `y` between `min(top+hh, mid-40)` and `max(bot-hh, mid+40)`.
Outside of them lies the world picture, X -640..820, Y -230..700: if a side of the view would leave it, the camera stops there. Start of a level: camera on `cam` (section 9), then no movement of its own.

### 3.3 Fingers
- Tap: pointer moved < 10 css px, any duration. Drag: pans 1:1 with inertia (decay .92 per 16 ms, stops under 12 px/s). Second finger: pinch round the middle of the two; no tap comes out of a pinch.
- Every touch gets an answer in the same frame: ring at the finger; tick appears on the thing.
- **What was meant** (`SN.render.pick`), first hit wins, distances in css px so that they do not shrink with zoom:
  1. badge above a person or a thing: 24 px round its middle;
  2. somebody in a dust cloud, a fight, or a baby with a need: 26 px round the middle of the body;
  3. floor messes: nearest within 24 px;
  4. furniture that can be used now: the box outline (footprint and height) plus 8 px, front one first;
  5. any useful thing whose outline or centre is nearest within 28 px;
  6. nothing: a small ring, no sound of refusal.
- Floor messes of a level lie at least 40 css px apart at k .84, and every furniture outline is at least 40 px wide; the rest is caught by rule 5. Checked by `tests/house.js`.
- Tap on a queued thing takes it out of the queue; a second tap within .28 s is a slip and does nothing. The round button "clear queue" stands left above the bar as soon as two things are queued.

### 3.4 Follow and arrows
- The camera glides to the nanny (critically damped, at most 520 units/s) only if: no touch for 4 s, she is outside the middle 70% of the view, and her current target is not on screen.
- Arrow at the edge of the play area, 34 px round, with an icon: (a) the nanny when off screen: her face, turquoise; tap = camera goes to her; (b) for each side the nearest thing off screen that needs somebody: needs and dust clouds first (violet or grey), then the next yellow step (never the coffee: it is an extra), then messes (red, with their number on that side). At most 4 arrows, never over bar or menu pill. Tap = camera glides there in .5 s.

---

## 4. Style guide

**Feel:** clean, bright, midday. Cartoon furniture with volume, thin dark edges, glossy highlights, strong accent colours on warm floors. No paper grain, no vignettes, no plum shadows of version 2.

- **Light** from the upper left, in front. Top face = colour +30% white; left face (towards gy+) = the colour; right face (towards gx+) = colour +20% `#2A1A3A`. Each face has a small gradient (10% lighter at the top edge, 7 to 10% darker at the bottom).
- **Edges:** outline .9 units in the colour's own dark (`dk(c,.62)`), never pure black. Lit edge: white 65%, 1 unit, along both front top edges. Inner lines .6 to .8.
- **Rounding:** hard furniture 0 to 2, upholstery 4 to 7, ceramics 7. Soft pieces get the wide pale stroke along the top edge (`box` with r > 2).
- **Contact shadow:** the footprint grown by .12 cell to the right and front, three soft layers of `rgba(60,35,50,.28)`. **It belongs to the floor picture, never to the sprite** (it would glow, and get darker when redrawn).
- **Gloss:** glass and screens get two slanted white bands (alpha .28 to .55); ceramics one white spot.
- **Text on objects:** none.

| Use | Colours |
|---|---|
| Ink | `#3B2A33` people, own dark for things |
| Kitchen and living floor, tiles 1 cell, four tones | `#E3B978`, `#DDB47E` |
| Hall, planks half a cell | `#D2925A` |
| Bath tiles / laundry tiles | `#F3EBCB` / `#CFE6DF` |
| Nursery carpet, bold | `#38AEE0`, cloud rug `#FFF6E4` with `#CDBDF0` edge and dots `#FF8FB1` `#58C1D8` `#FFC93A` |
| Bedroom planks, bold | `#A98BD6`, rug `#F3EDE2` with `#7C5BC2` border |
| Back walls by room | kitchen `#F0D9B0`, living `#8CCBDD`, bath tiles `#8FD3C9` up to 60 and `#F3EADB` above, laundry `#F6D79A` |
| Wall tops, kerbs, skirting | `#FFFDF7`, `#EFE7DA`, shade `#D3C6B4` |
| Accents | teal `#2FA3BF`, orange `#E9702F`, red `#C2433C`, yellow `#F2B632`, green `#2F9E62`, blue `#2E6FD0`, violet `#7C5BC2`, cream `#F1E3BE` |
| Wood | `#D79A5B` light, `#A8683A` mid, `#8A5A3A` dark |
| Kitchen | fronts `#4A5563`, top `#F7F4EE`, steel `#DCE3E9` |
| Garden | lawn `#8CC75A`, sand `#F2DDA6`, sea `#38B4D4` to `#2BA5C6` with foam lines, pool `#4CCBE8` with white rim, terrace `#E9DCC4` |

Check for every picture: does it look bought or programmed? A plain box with a flat colour is not finished. Each piece needs at least: top, two faces, lit edge, one detail that says what it is, one accent.

---

## 5. Recipes

The code is in `v3/js/art/`. In words:

**Box** (`box(x,X,Y,Z,w,d,h,{c,r,top,left,right})`): fill the rounded six-corner outline, clip to it, fill left, right and top face with gradients, pale stroke on the rolled edge, white line on the lit edges, outline last. `onL`, `onR`, `onT` give flat drawing on the left, right and top face (33.94 units per cell on the sides, cells on top).

**Sofa:** feet; back 30 high, .55 deep, r 5; body 10 high, r 3; back cushions (one per 1.5 cells) 17 high, r 5, 12% lighter; seat cushions 7 high, r 4; two arms .5 wide, 20 high, r 5, drawn last; one orange cushion, turned. *Dirty:* two cushions lie askew (one on the floor in front), a plaid hangs over an arm, crumbs, a wrapper.

**Bed:** headboard 42 high; frame 10; mattress 8, white, r 4; pillows 7, r 5; blanket 12 high over the mattress with a lighter turned-down strip and thin seams. *Dirty:* blanket as one free soft shape: hump, one side hanging to the floor, three dark and two light fold lines, pillows turned.

**Person:** a skeleton in three dimensions `[forward, right, up]`, turned by the walking angle, projected, limbs drawn as tapered capsules sorted by depth. So all eight directions, walking, carrying, bending and sitting come out of one drawing. The head without hair goes a good 6 times into an adult and about 4 times into a child: this tells big from small at a glance. Walk: 1.55 cells per cycle at speed 4, foot swing 12, knee lift 5, body bob .8.
Poses: `idle walk carry work mop reach sit jump eat wave talk sorry` and, for the nanny, `drink cheer`. Tools in hand: cloth, mop, duster, watering can, rubbish bag, wash basket, bottle, plate, pot.

**Red glow:** take the sprite, make its silhouette in one colour (`source-in`), stamp it in 16 directions: radii 11, 9, 7, 5 at alpha .05, .06, .08, .12, then radius 2.3 solid. One cached picture per piece, drawn under the piece, alpha .82 to 1 in a 1.6 s sine. No `filter`, no `shadowBlur`, no `getImageData`.

| Meaning | Colour | Also different by |
|---|---|---|
| Dirty furniture | red `#F0141E` (setting "blue": `#1450FF`) | thick, pulses, the drawing itself is untidy |
| Rubbish | green `#0C8A28` | crumpled shape, 15 units |
| Puddle | cyan `#12C4F2` | flat, shiny, drops |
| Clothes | orange `#FF7A12` | shirt, trousers, sock, dress |
| Toys on the floor | red like furniture, thin | |
| The next step of a chain | yellow `#FFD21E` plus a bouncing arrow | arrow |
| Queued | the glow turns white-gold and a numbered disc appears | number |

Colour-blind players: every kind also has its own shape, badge and thickness; the blue setting helps where red on sand is weak.

**Dust cloud:** 14 light grey puffs (sprites 16 to 30 units, `#E9E6EE` to `#B9B4C4`, thin outline) circling round the person's middle, two feet and a hand look out; a ring round the badge runs down with it. When it settles: puffs fall and fade in .35 s.

**Badge:** disc 30 css px, violet `#7A4FD0` for needs, turquoise `#19A7BE` for "machine ready", grey-white for dust; white icon; ring 4 px runs from green over yellow to red. Small tail points down to the thing.

---

## 6. The house

28 x 21 cells, `v3/js/data/house.js` is the exact map (`rooms`, `low` = low walls inside, `front` = low walls at the front, `f` = furniture). Every free cell and every place to stand was reached by a script.

```
 gy  gx 0                       12                              27
 0  c c w s s c c c . k . b|. . s s s s l a a f f f d d d p    c counter  w warmer  s stove/sofa  k,p plants
 1  s . . . . . . . . . . .|t . s s s s . a a . . . . . . .    b bin  a armchair  f fireplace  d desk/dresser/dryer
 2  s . . . . . . . . . . .|t . . . . . . . . . . . . . . .    t tv, table, tub, toilet
 3  d . . . h h h h . . . .|t . . . . . . . . . . . . . . .    h chairs
 4  C . . . t t t t . . . .|. . o o o . . . . . . . S . . .    C coffee  o coffee table  S piano stool
 5  c . . . t t t t . . . . . . o o o . . . . . . P P P . .    P piano
 6  F . . . . . . . . . . . . . . . . . . . . . . P P P . .    F fridge
 7  F . . . . . . . . . . . . . . . . . . . . . . . . . . .
 8  . . . . . . . . . . . .|p . . . . . . . . . . . . . . .
    - - - - - - - -       -
 9  t t . . t . b|. . . . .|. . . . . . a a a . . . . . . .    a aquarium
                            - -       - - - - -       - - -
10  t t . . t . .|. . . . . . . n n . . . . . b . . . . x .    n console  x coat stand
11  t t . . . . . . . . . . . . . . . . . . . . . . . . . .    front door at the right end
12  B . . . . . . . . . . . . . . . . . . . . . . . . . . .    B washbasin
                          - - - - - - - -     - - - - - - -
13  B . . . . . .|. .|. . 1 1 l 2 2 y y|. . . l D D D D l .    1,2 children's beds  y toy shelf
    - - - - - - -                                              D double bed  l lamps
14  w . . i i . .|. .|g . 1 1 . 2 2 . .|. . . . D D D D . .    w washer  i ironing board  g changing table
15  d . . . . . .|. .|g . 1 1 . 2 2 . .|r . . . D D D D . .    d dryer  r dresser
16  e . . . . . . . .|. . 1 1 . 2 2 . .|r . . . D D D D . .    e linen shelf
17  e . . . . . . . .|. . . . . . . . .|r . . . D D D D . .
18  . . k . . . .|. . . . . B B B . . . . . . . . . . . . .    k basket  B crib
    - - - - - - -
19               |. . . . . B B B . . . . . . . . n n . . p    n bench
20               |. . p . . . . . . . .|. . . . . . . . . .
```

Rooms: kitchen with dining table (0-11, 0-8), living room (12-27, 0-9), hall (7-27, 9/10-12) with passage (7-8, 13-20), bathroom (0-6, 9-13), laundry (0-6, 14-18), nursery (9-17, 13-20), bedroom (18-27, 13-20). The corner below the laundry (0-6, 19-20) is outside: a small terrace with two sun chairs.

**Back walls.** Along gx=0, 19 cells, and gy=0, 28 cells, height 108, white top .35 thick. Openings show sky, sea, beach. Windows on the left wall over gy 1-3, 9-11, 16-17; on the right wall over gx 6-8 and 14-17 (wide, two parts). Round mirror over the washbasin (gy 12-13). Pictures over gx 19, 25; clock over gx 11; shelf with cups over gx 2-3; hood over the stove.
**Behind the walls** (it fills the upper corners of the screen, so it must be pretty): anything nearer than 4.5 cells behind a wall is hidden by it. Right: terrace of pale tiles gx -2..34, gy -22..0 with a pool gx 6-15, gy -13..-6, two loungers, parasol, palms. Left: lawn gx -6..0, sand -8..-6, sea beyond with foam and a sail. **In front:** lawn with mown stripes, flower beds and low hedges along the kerb, stone path from the front door (gx 28-40, gy 11-12), three palms whose crowns may reach in front of the kerb but never over a room.
**Rugs** (floor picture): dining 3-9 x 2.6-7.2 sand; living 13-18.6 x 2.6-6.6 blue; bedroom 20-28 x 14-19.4 cream; in the nursery a cream cloud of five overlapping rounds, middle 14,18.3, about 5 x 3.5 cells along the picture, soft lilac edge, pile like the bedroom rug, three small coloured dots; bath mat; door mat red at 25.6,10.9.

### Furniture

`use` = cells where somebody stands to use or clean it, taken from `v3/js/data/house.js` (the nanny takes the nearest). `face` S = towards gy+, E = towards gx+.

| id | kind | cell | w x d | high | face | dirty when | group | sec | points |
|---|---|---|---|---|---|---|---|---|---|
| `sofa` | sofa | 14,0 | 4x2 | 34 | S | cushions thrown, plaid, crumbs | fluff | 1.8 | 50 |
| `arm` | armchair, orange | 19,0 | 2x2 | 34 | S | cushion on the floor, newspaper | fluff | 1.6 | 50 |
| `bed1` | bed, light wood, blue with stars | 11,13 | 2x4 | 22 | S | blanket thrown | fluff | 2.2 | 60 |
| `bed2` | bed, light wood, orange with white stripes | 14,13 | 2x4 | 22 | S | same, other shape | fluff | 2.2 | 60 |
| `bed3` | double bed, violet | 22,13 | 4x5 | 24 | S | same | fluff | 2.6 | 80 |
| `tv` | TV on low board | 12,1 | 1x3 | 58 | E | hand prints and smears on the screen | wipe | 1.6 | 50 |
| `ctable` | coffee table | 14,4 | 3x2 | 16 | S | cups, magazines, pizza box | wipe | 1.4 | 40 |
| `desk` | desk, red top, computer | 24,0 | 3x1 | 30 | S | papers, cups, drawer open | wipe | 1.8 | 50 |
| `basin` | washbasin, mirror | 0,12 | 1x2 | 34 | E | mirror smeared, jars fallen, foam | wipe | 1.6 | 50 |
| `aqua` | aquarium | 18,9 | 3x1 | 46 | S | water green, fish grumpy | wipe | 2.4 | 70 |
| `piano` | grand piano | 23,5 | 3x2 | 34 | S | grey dust, finger marks, sheets | dust | 1.6 | 50 |
| `console` | hall console, vase | 14,10 | 2x1 | 30 | S | dust, letters, keys | dust | 1.4 | 40 |
| `toys` | toy shelf | 16,13 | 2x1 | 30 | S | everything hangs out | dust | 1.8 | 50 |
| `tub` | bathtub | 0,9 | 2x3 | 24 | E | grey rim, foam over the edge | scrub | 2.4 | 70 |
| `toilet` | toilet | 4,9 | 1x2 | 30 | S | roll unwound, lid up | scrub | 1.8 | 50 |
| `kplant` `lplant` | plants | 9,0 / 27,0 | 1x1 | 50/60 | S | yellow, hanging | water | 1.4 | 40 |
| `stove` | stove, oven | 3,0 | 2x1 | 36 | S | station | | | |
| `fridge` | fridge, two doors | 0,6 | 1x2 | 76 | E | station | | | |
| `table` | glass dining table, turquoise runner | 4,4 | 4x2 | 30 | S | station; dishes after dinner | | | |
| `dishw` | dishwasher | 0,3 | 1x1 | 36 | E | station | | | |
| `warmer` | bottle warmer | 2,0 | 1x1 | 36 | S | station | | | |
| `coffee` | coffee pot | 0,4 | 1x1 | 36 | E | station | | | |
| `washer` `dryer` | machines | 0,14 / 0,15 | 1x1 | 38 | E | station | | | |
| `dresser` | dresser | 18,15 | 1x3 | 36 | E | station (clean laundry) | | | |
| `crib` | crib with Button | 12,18 | 3x2 | 32 | S | station | | | |
| `kbin` `bbin` `hbin` | bins | 11,0 / 6,9 / 21,10 | 1x1 | 18 | S | station | | | |

Scenery, never tapped: `corner ctr2 ctr3 ctr4 sink` (counters), `ch1..ch4` (orange chairs 4..7,3), `lamp1` (18,0), `fire` (21,0, burning), `pstool`, `lshelf`, `iron`, `basket`, `change`, `night1 ns1 ns2`, `nplant palm bplant`, `bench`, `coats`. Sizes in `v3/js/data/house.js`.

**Seats** `[gx,gy], seat height, from cell`: sofa `15.2,1.25,21,[15,2]` and `16.8,1.25,21,[16,2]`; armchair `20,1.2,21,[20,2]`; chairs `4.5|5.5|6.5|7.5, 3.55, 19, [same x,2]`; piano stool `24.5,4.5,17,[24,3]`; bed1 `12,15.6,23,[13,15]`, bed2 `15,15.6,23,[16,15]` (children jump), bed3 `23.5,17.7,24,[23,18]`. All face S, so faces are seen. From the cell to the seat is a hop of .35 s.
**Places to stroll to:** 8,7; 10,3; 21,6; 13,8; 12,11; 19,11; 10,17; 15,19; 20,18; 3,12.

---

## 7. Rules

All times in seconds of play. `clock` = time shown = time played + penalties - bonuses, never below 0.

### 7.1 The nanny
- Speed 4.6 cells/s. A diagonal step costs 1.41. Stands at the nearest `use` cell, faces the thing.
- Queue of 14, done in order. A tap adds to the end; **a tap on somebody in a dust cloud, on a fight or on a crying baby goes to the front**, right after the present job.
- With something in the queue, whether a job is possible is decided when she arrives, not when it is tapped; so "six shirts, then the washer, then the sofa" can be tapped in one go. If it is impossible then: short "refuse" sound, a line over her head (`say.*`), next job.
- With nothing in the queue she says no at once and does not walk a step. With full hands she says what comes first (`say.hands.wash`, `.meal`, `.bottle`).
- Tapping a clean thing with nothing to do: small ring, nothing else.
- **Hands.** Carrying clothes, wet or dry laundry, food, a dish, dishes, a bottle: she may only do the next step of that chain (and pick up more of the same). Rubbish and a nappy do not block: before the next job that needs hands, or when the queue is empty, she takes them to the nearest bin by herself. A tap on a bin does it earlier.
- When nothing is queued she stands, looks round, blinks; after 6 s she waves and the nearest mess gets a second pulse.

### 7.2 Chores on the floor
| kind | group | sec | points | rule |
|---|---|---|---|---|
| `rubbish` | rubbish | .5 | 20 | up to 8 in the bag; bag to a bin .4 |
| `puddle` | mop | 1.5 | 40 | mop comes out by itself |
| `clothes` | clothes | .4 | 20 | into the basket |
| `toy` | tidy | 1.2 | 30 | |

### 7.3 The counter
`left` = dirty furniture + things on the floor + 1 for a bag or nappy in hand + 3 for laundry while clothes are on the floor or in her hands (2 while washing, 1 while drying and folding) + 3 for dinner (2 while it cooks and until it stands on the table, 1 until the dishes are in the machine) + 1 for a running leak + 1 for each open need. **When it is 0, the level is won at once**, whatever else was planned. Quick players win before the family has made all its mess: that is the reward for catching them.

### 7.4 Combos
- A chain counts jobs of the same `group` in a row. Bringing the bag to the bin, coffee, catching somebody and the baby do not break it. Another group, or clearing the queue, does.
- From the second on, each job of a chain pays 10 more than the one before it (at most +50).
- At 3 in a row, then at 7 and 11: "Chain!", **-5 s**.
- If a chain of 3 or more takes the last thing of its group: "All gone!", **-5 s** and 100 points, once per group and level.

### 7.5 The family
- One member at a time gets the idea to make a mess: first after `first` s, then every `every` s (random in the range), at most `made` times per level, never while `max(14, left at the start - 1 for each time so far)` or more messes are open (so the counter goes down from the first minute on), never during dinner.
- The idea: a random entry of the member's list that is clean, not queued, not in use and at least 4 cells from the nanny. Walk there (adults 1.7, Theo 2.4, Sonya 2.0 cells/s), use it: `tell` s in the dust cloud. Then the thing is dirty (or the floor mess lies there) and the culprit walks off whistling.
- **Catch:** tap the person or the thing. From that moment the dust falls at half speed. If the nanny arrives in time (.5 s): no mess, 75 points, "Caught in the act!", the culprit says sorry and is good for 12 s. The try still counts towards `made`.
- Otherwise they stroll, sit on **clean** seats, look out of the window, talk to each other. Nobody ever sits on something dirty.
- They walk with the same path search; a cell somebody stands on costs 4 more; two who meet pass through after .4 s. The nanny walks through everybody, everybody turns to her.
- **Fight** (level 3): Theo and Sonya meet in a cloud with stars, 9 s. Tap: .8 s, 75 points, "Peace!". Missed: 2 toys on the floor.

### 7.6 Laundry
All clothes from the floor (a chime at the last one) → washer .9 s, runs 8 → takes the wet things .7, dryer .7, runs 8 → takes the dry things .7 → dresser 1.4, 120 points. Washer with clothes still on the floor: "say.clothes". The next step glows yellow. While machines run her hands are free.

### 7.7 Dinner (level 3)
Fridge .8 (takes food) → stove 1.0, cooks 10, bell → takes the dish .5 → table .8, 150 points → the family comes, sits and eats 12 s: nobody makes a mess → dishes 1.2 → dishwasher .8, 80 points. A dish left on the stove more than 12 s after the bell: smoke, +5 s once, still good ("Extra crispy!"). Dinner may be started from second 0; from 45 s on the fridge asks with a badge.

### 7.8 The baby
Needs come at set times (section 9). Badge, patience ring, soft calling; under a third of the patience she cries.
- `bottle`: warmer .6 → warms 4 → takes it .4 → crib 2.0. A tap on a hungry baby without a bottle queues the warmer instead.
- `nappy`: crib 2.2 → nappy in hand → bin.
- `cuddle`: crib 1.6, hearts.
- In time: 60 points, +40 if half the patience was left. Patience gone: +5 s, once per need; the need stays.

### 7.9 Leak (level 3)
The bathroom tap drips from second 115: a new puddle near 2,11 every 9 s, at most 2 lying. Fix it at the washbasin: 3.0 s, 100 points. Badge with a drop.

### 7.10 Coffee
The pot is full at second 30 and again 28 s after each cup. Tap: 1.0 s, then for 12 s she walks 1.5 times and works 1.35 times as fast; steam and little lightning at her heels, music a touch busier. Optional, so the full pot does not glow yellow: it shows a turquoise cup.

### 7.11 Clock, failing, "no rush"
- Time over the limit: everything stops, friendly card, two buttons. Nothing is lost, nothing is counted.
- Setting "no rush": no limit (the bar shows no warning), `tell`, patience and burning 1.6 times as long. The gold star stays possible. Offered in the settings and on the time-out card.
- 20 s before the limit the clock pulses coral and ticks softly; music does not change to alarm.

### 7.12 Points, star, coins
- Time bonus: 5 points for each full second left to the limit (with "no rush": to the normal limit).
- **Gold star** if `clock` ≤ perfect time: +500.
- Coins: 30 + points/40 + 40 for the star. Every play pays; the best time and star are kept.

### 7.13 Order gauge
`order = 1 - clamp(left / max(8, left at the start), 0, 1)`, needle follows with a time constant of .4 s. Colours coral → yellow → mint. The nanny's portrait in the middle: worried under .33, smiling under .75, beaming above.

---

## 8. Shop, between levels

One level each, bought with coins, kept for good; all four are affordable after about four plays.

| key | price | effect |
|---|---|---|
| `shoes` | 80 | walks 20% faster |
| `mop` | 100 | groups mop, wipe, scrub 30% faster |
| `wash` | 100 | washer and dryer 4 instead of 8 s |
| `coffee` | 120 | coffee lasts 20 instead of 12 s |

---

## 9. The three levels

Times are tuned with `tests/bot.js` (a player who thinks 1.2 s earns the star in at least 60% of the runs, one who thinks 2.5 s never loses). In levels 2 and 3 ideas, needs, leak and quarrel come one after the other, so that each lesson comes alone and the counter goes down from the first minute on. `js/data/levels.js` is what counts.

**Level 1, "Good morning, chaos".** Mark, Lina; Button sleeps. Teaches: tap, queue, chain, catching, gauge.
`cam 12.5,4.5; nanny 11,5; perfect 90; limit 240; first 7; every 8-11; tell 6; made 5`
- rubbish 9,2 · 9,7 · 6,7 · 13,6 · 20,7 · 21,4 · 25,3; puddles 2,3 · 4,7 · 10,5
- dirty: sofa, arm, ctable, tv, kplant. **15 messes.**
- Mark: arm, sofa, ctable, rubbish. Lina: kplant, console, tv, puddle.

**Level 2, "The big wash".** Plus Theo. Teaches: laundry, bottle and nappy, coffee.
`cam 10,11; nanny 12,11; perfect 175; limit 360; first 8; every 13-17; tell 5.5; made 6; needs: bottle 45, nappy 100; patience 35`
- rubbish 9,2 · 2,6 · 13,6 · 21,4 · 24,9 · 10,11; puddles 2,10 · 4,12 · 3,16 · 5,15; toys 10,17 · 16,16; clothes 7,12 · 12,11 · 10,19 · 17,19 · 21,19 · 26,17
- dirty: sofa, tv, bed1, bed3, toys, basin, kplant. **25 messes, counter 28 at the start.**
- Mark: arm, desk, sofa, rubbish. Lina: basin, console, bed3. Theo: tv, bed1, toys, puddle, toy.

**Level 3, "Dinner for six".** Everybody. Teaches: dinner, fight, leak. Everything at once.
`cam 14,9; nanny 14,11; perfect 230; limit 540; first 15; every 20-25; tell 5; made 6; needs: bottle 80, nappy 130, cuddle 175; patience 34; leak at 115, every 9, max 2; fight 150; dinner`
- rubbish 9,2 · 2,5 · 9,7 · 13,6 · 21,4 · 24,9 · 16,11; puddles 2,10 · 4,12 · 4,7; toys 10,17 · 16,16; clothes 7,12 · 12,11 · 17,19 · 26,17 · 13,8
- dirty: sofa, arm, ctable, tv, aqua, desk, bed1, bed2, bed3, toys, basin, tub, lplant, piano, console. **32 messes, counter 38 at the start.**
- Mark: desk, arm, sofa, ctable, rubbish. Lina: basin, tub, piano, bed3. Theo: tv, bed1, puddle, rubbish. Sonya: bed2, toys, aqua, toy.

**Hints.** One line on a small plate at the top plus the bouncing arrow; never stops the game; gone once done or after 8 s; each shown once per save. Triggers: `h1` start of level 1, arrow on the sofa; `h2` after the first tap; `h3` when 2 of a group are done and a third is near; `h4` first dust cloud; `h5` start of level 2, arrow on a shirt; `h6` all clothes picked, arrow on the washer; `h7` first need; `h8` coffee full for the first time in level 2; `h9` start of level 3, arrow on the fridge; `h10` first fight; `h11` leak.

---

## 10. Interface

**Bar at the bottom**, glossy: gradient `#2BC0D2` to `#0E7F99`, white gloss line on the upper third, dark lower edge, rounded upper corners, over the safe area. 58 css px high in portrait, 46 in landscape. From left: four capsules (label 9 px capitals above the number, number 18 px Rubik 900 white with dark outline, tabular digits): **TIME** mint `#2E9E7A`, **PERFECT** gold `#C9961A`, **SCORE** violet `#6A4FC0`, **MESSES** coral `#D9553A`. At the right the gauge: half round, 92 px wide in portrait, rising 26 px above the bar, twelve segments from coral to mint, needle, portrait of the nanny, words `hud.chaos` and `hud.order` at the ends. In landscape 76 px. The number of messes hops when it changes; the clock flashes green at a bonus, coral at a penalty.
**Menu pill** top left, 88 x 36 px, 8 px from the edges, two bars before the word, white rim, same gloss; the place for the thumb is 48 px high. **Clear queue** (broom) 44 px, left above the bar, only when 2 or more are queued. Minimum width 360: labels shrink to 8 px, nothing wraps ("Беспорядок" fits 66 px at 9 px).
**Words in the house** (canvas): Rubik 900 italic, yellow to orange gradient, dark outline 4, slight tilt; -5 s in green with a clock; they rise 26 units in 1.1 s. "Chain!" hangs on a washing line that sags and swings a little: pink letters `#FF7FB0`, each a little askew, four wooden pegs, a sock at one end and a small shirt at the other. A full-screen sparkle only at the win.
**Cards** (white, 24 px corners, teal header, one picture painted by the game's own drawing: people sheet at 2.4 times size on a room detail): title, opening, before level 2, before level 3, result, time out, shop, settings and pause, dedication. A card needs one tap; a tap on "Skip" at the top right skips the story. Every button at least 48 px high.
**Win:** counter 0 → all lamps and windows sparkle in a wave from the nanny outwards (.9 s), family claps, she cheers → result card after 1.6 s: time against perfect, star flying in, score counting up in at most 1 s, coins, "Next".
**Title:** the real house in the background, slowly drifting, name in Rubik 900 with the gloss of the bar, "Play", levels, settings, language. The small link "The earlier game" to `../` stands at the foot of the settings.
**Level card:** one line about the level and `l.star` with the perfect time. **Result without the star:** up to 30 s missing `res.near`, more `res.far`.

Accessibility: `prefers-reduced-motion` stops drift, pulse and shake; contrast of all text at least 4.5; html `lang` follows the language.

---

## 11. Words

Order `[ru, en]`. Goes into `v3/js/text.js` as it is. The player is «вы» or not addressed by gender at all; the family speaks for itself. `{n}` is filled in.

```js
SN.text({
'ui.name':['Звёздная няня','Starlight Nanny'], 'ui.villa':['Вилла «Мимоза»','Villa Mimosa'],
'ui.play':['Играть','Play'], 'ui.next':['Дальше','Next'], 'ui.again':['Ещё раз','Once more'], 'ui.skip':['Пропустить','Skip'],
'ui.menu':['Меню','Menu'], 'ui.resume':['Продолжить','Resume'], 'ui.restart':['Начать уровень заново','Restart the level'], 'ui.levels':['Уровни','Levels'],
'ui.level':['Уровень {n}','Level {n}'], 'ui.shop':['Магазин','Shop'], 'ui.settings':['Настройки','Settings'], 'ui.back':['Назад','Back'], 'ui.home':['На главную','Title screen'],
'ui.sounds':['Звуки','Sounds'], 'ui.music':['Музыка','Music'], 'ui.on':['вкл.','on'], 'ui.off':['выкл.','off'],
'ui.easy':['Без спешки','No rush'], 'ui.easy.note':['Время не заканчивается, а семья шалит реже','Time never runs out and the family misbehaves more slowly'],
'ui.glow':['Цвет контура','Glow colour'], 'ui.glow.red':['красный','red'], 'ui.glow.blue':['синий','blue'],
'ui.old':['Прежняя игра','The earlier game'], 'ui.lang':['English','Русский'], 'ui.clear':['Очистить очередь','Clear the queue'], 'ui.loading':['Расставляем мебель…','Arranging the furniture…'],
'ui.aria.game':['Дом. Нажимайте на беспорядок','The house. Tap the messes'], 'ui.lost':['Игра загрузилась не вся: слабая связь','Part of the game did not arrive: the connection is weak'],

'hud.time':['Время','Time'], 'hud.perfect':['Идеально','Perfect'], 'hud.score':['Счёт','Score'], 'hud.mess':['Беспорядок','Messes'],
'hud.chaos':['Ой-ой','Uh-oh'], 'hud.order':['Красота','Lovely'],

'fx.bonus':['−{n} с','−{n} s'], 'fx.penalty':['+{n} с','+{n} s'], 'fx.chain':['Цепочка!','Chain!'], 'fx.all':['Всё подчистую!','All gone!'],
'fx.catch':['Ага, попались!','Caught in the act!'], 'fx.peace':['Мир!','Peace!'], 'fx.fold':['Всё собрано! Пора стирать','All picked up! Time to wash'],
'fx.coffee':['Кофе! Полный вперёд!','Coffee! Full speed!'], 'fx.yum':['Вкуснота!','Yum!'], 'fx.crisp':['С корочкой!','Extra crispy!'], 'fx.fixed':['Больше не капает!','No more drips!'],
'fx.ready':['Готово!','Ready!'], 'fx.mess':['Ой…','Oops…'], 'fx.clean':['Чистота!','All clean!'], 'fx.sorry':['Я нечаянно!','I didn’t mean to!'],

'say.hands':['Руки заняты!','My hands are full!'], 'say.hands.wash':['Сначала бельё!','Laundry first!'], 'say.hands.meal':['Сначала ужин!','Dinner first!'], 'say.hands.bottle':['Сначала бутылочка!','Bottle first!'], 'say.clothes':['На полу ещё осталась одежда','There are still clothes on the floor'], 'say.run':['Ещё крутится','It is still running'],
'say.bottle':['Сначала нужна тёплая бутылочка','A warm bottle first'], 'say.food':['Сначала продукты из холодильника','Food from the fridge first'], 'say.coffee':['Кофе ещё варится','The coffee is still brewing'],

'h1':['Красный контур — значит беспорядок. Нажмите на диван!','A red outline means a mess. Tap the sofa!'],
'h2':['Нажимайте сразу на несколько вещей: Даша всё запомнит','Tap several things at once: Dasha will remember them all'],
'h3':['Три одинаковых дела подряд — это цепочка: минус 5 секунд!','Three jobs of a kind in a row make a chain: 5 seconds off!'],
'h4':['Облако пыли! Нажмите на него, пока пыль не осела','A dust cloud! Tap it before the dust settles'],
'h5':['Соберите с пола всю одежду','Pick up all the clothes'],
'h6':['Жёлтый контур — следующий шаг: стиральная машина, сушилка, комод','Yellow shows the next step: washer, dryer, dresser'],
'h7':['Малышка Кнопка зовёт! Кружок показывает, сколько она подождёт','Baby Button is calling! The ring shows how long she will wait'],
'h8':['Кофе сварился: с ним всё получается быстрее','The coffee is ready: everything goes faster with it'],
'h9':['Ужин: холодильник, плита, стол. Пока все едят, никто не мусорит','Dinner: fridge, stove, table. While they eat, nobody makes a mess'],
'h10':['Ссора! Помирите их, пока не полетели игрушки','A quarrel! Make peace before the toys start flying'],
'h11':['Кран течёт! Почините его, и лужи кончатся','The tap is leaking! Fix it and the puddles will stop'],

'open.1':['Вилла «Мимоза». До моря — две минуты. До порядка — немного дальше.','Villa Mimosa. Two minutes to the sea. Rather more to a tidy room.'],
'open.2':['Марк и Лина весь вечер прибирались. Стало вот так.','Mark and Lina spent all evening tidying up. This is the result.'],
'open.3':['Даша завязывает фартук. «Ничего, — говорит она. — Бывало и хуже. Нет, не бывало».','Dasha ties her apron. “I have seen worse,” she says. “No. I haven’t.”'],
'l.star':['Успеете за {t} — золотая звезда','Finish within {t} for a gold star'],
'l1.title':['Доброе утро, хаос','Good morning, chaos'], 'l1.sub':['Кухня и гостиная ждут','The kitchen and the living room are waiting'],
'mid2.1':['Из лагеря вернулся Тёма. Привёз чемодан, полный футболок, и ни одной чистой.','Theo is back from camp with a suitcase full of T-shirts. Not one of them is clean.'],
'l2.title':['Большая стирка','The big wash'], 'l2.sub':['Одежда лежит по всему дому','There are clothes all over the house'],
'mid3.1':['Сегодня ужинают все вместе. Соня уже накрыла на стол. Фломастерами.','Dinner is for everyone tonight. Sonya has already set the table. In felt-tip pen.'],
'l3.title':['Ужин на шестерых','Dinner for six'], 'l3.sub':['Всё и сразу. Глубокий вдох!','Everything at once. Deep breath!'],
'end.1':['Дом сияет. Все сыты. Кнопка спит.','The house shines. Everyone has eaten. Button is asleep.'],
'end.2':['Даша садится на чистый диван. Впервые за день его никто не занял.','Dasha sits down on the clean sofa. For once, nobody got there first.'],
'ded.head':['Эта игра — для тебя','This game is for you'], 'ded.foot':['Тебе здесь всегда рады','You are always welcome here'],

'res.win':['Чисто!','Spotless!'], 'res.star':['Золотая звезда!','A gold star!'], 'res.fast':['Быстрее идеального на {n} с','{n} s faster than perfect'], 'res.near':['До звезды не хватило {n} с','{n} s short of the star'], 'res.far':['Звезда ждёт: {t}','The star is waiting: {t}'],
'res.best':['Лучшее время: {t}','Best time: {t}'], 'res.coins':['Монеты: +{n}','Coins: +{n}'], 'res.bonus':['Бонус за время: {n}','Time bonus: {n}'],
'over.title':['Время вышло','Time’s up'], 'over.1':['Ничего страшного. Диван подождёт: он привык.','Never mind. The sofa can wait: it is used to it.'], 'over.2':['Можно ещё раз или совсем без часов.','Try again, or play without the clock.'],

'shop.coins':['Монеты: {n}','Coins: {n}'], 'shop.have':['Куплено','Bought'], 'shop.few':['Не хватает {n}','{n} more needed'],
'shop.shoes':['Быстрые кеды','Quick sneakers'], 'shop.shoes.line':['Даша ходит на 20% быстрее','Dasha walks 20% faster'],
'shop.mop':['Чудо-швабра','Wonder mop'], 'shop.mop.line':['Мыть и вытирать на 30% быстрее','Mopping and wiping 30% faster'],
'shop.wash':['Турбостирка','Turbo laundry'], 'shop.wash.line':['Стирка и сушка вдвое быстрее','Washing and drying twice as fast'],
'shop.coffee':['Большой кофейник','Big coffee pot'], 'shop.coffee.line':['Бодрости хватает на 20 секунд','The boost lasts 20 seconds'],

'name.dasha':['Даша','Dasha'], 'name.mark':['Марк','Mark'], 'name.lina':['Лина','Lina'], 'name.theo':['Тёма','Theo'], 'name.sonya':['Соня','Sonya'], 'name.button':['Кнопка','Button']
});
```

---

## 12. Dedication

At the end of level 3 (first win, and again from the levels page): card "end", then the dedication card.
- Read `localStorage['starlight-nanny-2']` once, inside `try`; parse; take `ded` if it is a string with letters in it; cut to 60 characters. **Read only. Never write, copy, log or send it.** Put it on the page as text, never as HTML.
- Nothing there: the card shows only the villa, Dasha on the sofa and "ded.foot".
- Look: warm evening, Dasha on the sofa seen in the living room, the sea in the window, the text in Caveat 30 px, dark plum on cream; music `tender`; no counters, no buttons for the first 2 s, then "Next".
- The language of version 2 (`lang`) is used as the first choice of language, the same way.

---

## 13. Sound

Reused from version 2, copied: the instrument engine (`synth.js`) whole; the player and the piece `tender` of `score.js`; the effects and the iPhone wake-up code of `sfx.js`. Dropped: the other pieces, its voices, weather, train, animals.

**New music.** Sunny, light, late-2000s casual: marimba tune, pizzicato answers, bossa guitar, soft bass, shaker and wood block. No sadness, no hurry, no drum kit.
- New instrument `marimba` in `synth.js`: partials 1, 4, 10 with short tails (`ring` with .32, .09, .03 s), soft mallet noise.
- `sunny`: 116 bpm, 4/4, C major, swing .54, form A A2 B A3 V, 8 bars each (V 4). A: marimba over guitar and bass; A2: clarinet doubles in thirds; B moves to F and Am, vibes lead, pizzicato runs; V: only bass, block and pizzicato, room to breathe. `busy` (over 12 messes or coffee) adds shaker sixteenths and strings. At least 70 s before anything repeats note for note.
- `title`: the same tune at 92 bpm, guitar and vibes. `tender` for the end and the dedication.
- Jingles in the key of the piece: win (2 bars, brass and marimba), star, time out (4 gentle notes, a shrug, not a failure).

**Effects**, old name in brackets where it exists: tap, queue (n-th note of the scale), unqueue, refuse; steps on tile and wood (step_wood, step_deck); rubbish (paper), bag in bin (drop), mop, cloth (duster), scrub (water), cushions and beds (blanket, fabric), watering (pour), toys (pick); clothes (fabric), last garment (chime up), washer and dryer loops and bells; fridge (cup), stove (sizzle loop), stove bell (stoveready), plates (plate), dishwasher; bottle (bottle), baby hungry, crying, laughing (cryhungry, cry, babylaugh); **new:** dust cloud (rumble with three muffled bumps, .9 s, repeats), quarrel (same plus two squeaks), caught (whistle up and "tsk"), mess (small trombone fall), drip, coffee slurp with a sparkle, chain (three rising marimba notes, link clink), all gone (run of eight), gauge reaches order (soft shimmer), penalty (two low notes).
Steps at .5 of the loudness of version 2: there is much more walking.

---

## 14. What must be true at the end

1. First ten seconds: sunny angled villa, small people walking, red glowing sofa, first tap answered at once, she walks and cleans it.
2. Level 1 is won by a first-time player in under two minutes.
3. Any mess is reachable with a thumb on 375 px; nobody needs to zoom.
4. Level 3 at 800x600: adults about 1/8 of the picture height, over 20 messes in view, a bright and sunny picture.
5. Three levels from title to dedication without an error, in both languages, portrait and landscape.
