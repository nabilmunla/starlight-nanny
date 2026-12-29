# Version 3: design

Five houses, fifty levels, released house by house. The goal: within ten seconds it is clear what to do, and that it is fun.
Everything here is decided. File names and calls: ARCHITECTURE.md. **Look, controls, pace and difficulty of the first three levels were right and stay; the rest grows out of them.** Levels 1 to 3 do not change, except for their times (9).

| House | Levels | Where | Chapter |
|---|---|---|---|
| Villa Mimosa | 1 to 10 | warm sea, midday | 2, 6 |
| Cloud Nine Penthouse | 11 to 20 | fortieth floor, late afternoon | 15 |
| Bullfinch Lodge | 21 to 30 | snow, low sun, fire | 16 |
| Pomegranate Court | 31 to 40 | old warm town, gold, evening lanterns | 17 |
| Mail steamer "Slow Ahead" | 41 to 50 | a wide river, clean and cool morning; fog; evening at the pier | 18 |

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
| Houses | Five, each with its own plan, light, colours and family; all fill the same 28 x 21 cells | Camera, zoom, fingers and speed stay as they are; one can look into five rich and peculiar homes |
| New things | Nearly every level brings one; five small engines carry them all (7.14), each is one tap | New to see, nothing new to learn |
| Perfect time | Made for a calm player, not for a quick one (9) | A star is praise, not an exam |
| Turning furniture | A piece may face S or E: mirrored drawing with the shades of the two sides exchanged | Every house looks different with the same furniture |
| Locked houses | Shown pale with "coming soon" | Something to look forward to |
| Dedication | After level 40; whoever has seen it already keeps it (12) | A personal ending |

---

## 2. People and place

**Villa Mimosa**, a modern white villa by a warm sea. Terrace and pool behind the living room, beach behind the kitchen, lawn in front.

| Who | ru / en | Look | Height, units |
|---|---|---|---|
| `dasha` the nanny | Карина / Karina | about 27; long blond ponytail, blue hairband, green eyes, pearl studs, pink T-shirt, white apron with a bow at the back, blue jeans, white sneakers | 70 |
| `mark` father | Марк / Mark | short dark hair, blue shirt, sand trousers | 75 |
| `lina` mother | Лина / Lina | long blond hair, white blouse, green skirt, red shoes | 71 |
| `theo` son, 9 | Тёма / Theo | ginger, green T-shirt, dark shorts, red trainers | 50 |
| `sonya` daughter, 5 | Соня / Sonya | brown bunches, yellow dress | 44 |
| `button` baby | Кнопка / Button | in the crib: round head, one curl, pink sleepsuit; sits, waves, cries, sleeps | 20 above the mattress |
| `bagel` dog (from 5) | Бублик / Bagel | small shaggy terrier, white with one ginger ear and a ginger ring on the back, blue collar; walks, runs, sits, lies, looks up, shakes | 18 |
| `photo` (from 7) | Фотограф / the photographer | brown cap, moustache, beige waistcoat with pockets, large camera | 73 |
| `courier` | Курьер / the courier | red cap and jacket, parcel under the arm | 73 |

Mark builds boats, Lina hosts a morning show called "Always Tidy". The families of the other houses: 15 to 17.

Colours are in `LOOK` in `v3/js/art/people.js`, faces in `v3/js/art/faces.js`. Nobody else wears pink with white, so the nanny is found at a glance; under her feet lies a white ring on a turquoise one `#19A7BE`, the colour of her arrow at the edge (ellipse 15 x 7), pulsing gently.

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

**Feel:** clean, bright, midday. Cartoon furniture with volume, thin dark edges, people with natural faces, glossy highlights, strong accent colours on warm floors. No paper grain, no vignettes, no plum shadows of version 2.

- **Light** from the upper left, in front. Top face = colour +30% white; left face (towards gy+) = the colour; right face (towards gx+) = colour +20% `#2A1A3A`. Each face has a small gradient (10% lighter at the top edge, 7 to 10% darker at the bottom).
- **Edges:** outline .9 units in the colour's own dark (`dk(c,.62)`), never pure black. Lit edge: white 65%, 1 unit, along both front top edges. Inner lines .6 to .8.
- **Rounding:** hard furniture 0 to 2, upholstery 4 to 7, ceramics 7. Soft pieces get the wide pale stroke along the top edge (`box` with r > 2).
- **Contact shadow:** the footprint grown by .12 cell to the right and front, three soft layers of `rgba(60,35,50,.28)`. **It belongs to the floor picture, never to the sprite** (it would glow, and get darker when redrawn).
- **Gloss:** glass and screens get two slanted white bands (alpha .28 to .55); ceramics one white spot.
- **Text on objects:** none.

| Use | Colours |
|---|---|
| Ink | everybody and everything in its own dark; lids and lashes `#3A2622` |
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
Poses: `idle walk carry work mop reach sit jump eat wave talk sorry` and, for the nanny, `drink cheer`. Tools in hand: cloth, mop, duster, watering can, rubbish bag, wash basket, bottle, plate, pot; new: vacuum cleaner (red, round, hose and nozzle, follows on the floor), bucket, dress on a hanger, log, cup, glass, bauble, suitcase, cake.
**Small faces:** a slim head with cheek and jaw, eyes with white, iris and lid, edges 1 to 1.35 units in the colour's own dark, a touch of shade on skin and clothes.

**Portrait:** no outlines. An oval with cheekbones and jaw, light from the upper left, shade in the eye sockets, under nose, lip and chin; eyes a little larger than in life, the upper lid cuts the iris; hair as strands between two edges, light in the middle of each mass. Grown-ups long and calm, children rounder, a baby all cheek. Men have a jaw, brows, stubble or beard, old people kind wrinkles. Expressions come from brows, lids, cheeks and mouth together and must be told apart at 60 px: smile, beaming (teeth, narrow eyes), worried (wide eyes, a drop), sad, cheeky (one brow), asleep, talk, howl. Warm and funny, never stern, never a doll. All faces are invented. The large figures on the cards wear the same heads, turned a little with the body, and are painted like them: hardly an edge, light from the upper left, soft folds, fingers.
**Animals** are drawn like people: live, eight directions, one skeleton for the two dogs in different sizes; at most 30 paths each.

**Red glow:** take the sprite, make its silhouette in one colour (`source-in`), stamp it in 16 directions: radii 11, 9, 7, 5 at alpha .05, .06, .08, .12, then radius 2.3 solid. One cached picture per piece, drawn under the piece, alpha .82 to 1 in a 1.6 s sine. No `filter`, no `shadowBlur`, no `getImageData`.

| Meaning | Colour | Also different by |
|---|---|---|
| Dirty furniture | red `#F0141E` (setting "blue": `#1450FF`) | thick, pulses, the drawing itself is untidy |
| Rubbish | green `#0C8A28` | crumpled shape, 15 units |
| Puddle | cyan `#12C4F2` | flat, shiny, drops |
| Clothes | orange `#FF7A12` | shirt, trousers, sock, dress |
| Toys on the floor | red like furniture, thin | |
| Sand and whatever else the vacuum takes (7.15) | magenta `#D62FA0` | flat fan of crumbs with two larger pieces in it |
| Snow, paw prints, foam | cyan, thin | white heap; three paws; bubbles |
| Suitcase | orange | a suitcase |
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
**Added in release 1** (they take no cell): front door 27,11 (the mat, 1x2), windows `win1` over 14-16,0 (stand at 13,0), `win2` over 7,0 (8,0), `win3` left at 0,16 (1,16, she reaches over the shelf). The dog's place: 25,8.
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
- **Fight** (from level 3): two children, there Theo and Sonya, meet in a cloud with stars, 9 s. Tap: .8 s, 75 points, "Peace!". Missed: 2 toys on the floor.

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
- Coins: 30 + points/40 + 40 for the star. Every play pays; the best time and star are kept. A best time within the perfect time is a star, also when the perfect time has been changed later.

### 7.13 Order gauge
`order = 1 - clamp(left / max(8, left at the start), 0, 1)`, needle follows with a time constant of .4 s. Colours coral → yellow → mint. The nanny's portrait in the middle: worried under .33, smiling under .75, beaming above.

### 7.14 The new things and their five small engines
Everything after level 3 is one tap, like everything before it. Five engines carry all new things; a new kind is a row in a table (`js/data/tune.js`) and a picture, not new code.

| Engine | What it is | Kinds |
|---|---|---|
| **floor** | one more thing that can lie on the floor | sand, snow, paws, foam, case |
| **call** | somebody or something wants her at one place, with a ring that runs down | dog, bell, photo, phone, tantrum, seek, fuse |
| **wish** | take it here, bring it there; the same as the baby's bottle | dress, log, bowl, tea, trim, juice, case |
| **runner** | something runs about and drops things until it is caught | bird, peacock, robot |
| **leak** | water comes until its source is shut | basin, roof, washer, fountain |

- Each open call, wish and runner counts 1 in the counter. None of them breaks a chain or belongs to one. A call can be answered with full hands.
- A call that was missed is over: whoever wanted something goes away.
- In time: the points of the table, and 40 more in the first half of the patience. Late, once: what the table says.
- To the front of the queue go, as before, everything that will not wait: tantrum, photographer, runner. The rest waits its turn.
- "No rush": patience 1.6 times as long.
- The first time each kind appears there is one hint (`h-<kind>`), once per save.
- Two of these never begin within 3 s of each other, except where a level says so.

### 7.15 On the floor
| kind | outline | group | sec | points | rule |
|---|---|---|---|---|---|
| `sand` | magenta `#D62FA0` | `vac` | 1.6 | 40 | the vacuum comes out by itself. Its look belongs to the house: sand and shells; feathers and popcorn; wood shavings and needles; petals and dust |
| `snow` | cyan, thin | `mop` | .8 | 30 | after 25 s it has melted into a puddle (1.5 s, 40): being quick pays. From half of that time on it lies in its own water, so that one sees it coming |
| `paws` | cyan, thin | `mop` | .9 | 30 | three paw prints |
| `foam` | cyan | `mop` | 1.2 | 40 | |
| `case` | orange | - | .6 | 0 | a suitcase, hands full, one at a time; into the wardrobe 1.2 s, 60 points. Like the bag: when idle, and before any other work, she takes it there herself |

### 7.16 Calls
| kind | place | sign | waits | sec | points | missed |
|---|---|---|---|---|---|---|
| `dog` | front door | paw | 24 | .8 | 60 | a puddle at the door (Bagel); 5 s and he pushes the door open himself (Snowdrift) |
| `bell` | front door | bell | 22 | 1.0 | 60 | two boxes of rubbish on the mat; guests come in all the same |
| `photo` | a window | camera | 16 | .6 | 75 | flash, "Click!", 5 s |
| `phone` | telephone | receiver | 15 | 1.2 | 60 | Margo answers: one more piece of rubbish beside it |
| `tantrum` | a small child, sitting on the floor | tear | 14 | 1.4 | 75 | two toys fly |
| `seek` | any clean piece, which shakes and giggles | question mark | - | .6 | 75 | - |
| `fuse` | fuse box | bolt | - | 2.5 | 100 | while it is dark, washer, dryer, stove, warmer, kettle and coffee pot stand still |

- **Dog.** Bagel (from level 5) and Snowdrift (from level 21) are always about: they stroll, sleep, get stroked by the family. For a call the dog goes to the door, sits down and looks at it. Bagel runs out into the garden for 14 s; when it rains (level 9) he brings two `paws` back. Snowdrift comes in and shakes himself: 2 `snow` within 3 cells, 4 if he had to wait.
- **Photographer.** The same man all through the game, each time better hidden: in the bushes (1), in a window cleaner's cradle (2), as a snowman (3), as a potted palm (4). He rises behind the pane, lifts the camera, the ring runs. She closes the blind (it stays down for 20 s). In level 40 he is a guest.
- **Bell.** With `guests` in the level each ring lets the next one or two in; without them it is the courier, who hands her a parcel and goes.
- **Seek.** The child that is nearest and has time creeps into the piece and is not to be seen until it is found; if none has time, the piece giggles all the same. Several at once are fine. In level 37 five pieces glint instead and nobody hides: what she finds, in the order she looks, is a sock, a spoon, a button, a marble, and always last the ring.

### 7.17 Wishes
Take it, bring it: a tap on the one who waits sends her to the source first, as with the bottle. Hands are full on the way. Late: 5 s, once, and the wish stays.

| kind | way | sec | waits | points |
|---|---|---|---|---|
| `dress` | clothes rail, ironing board, Stella | .6, 2.0, 1.0 | 45 | 100 |
| `log` | woodpile, hearth | .6, 1.2 | 40 | 60 |
| `bowl` | sack, bowl | .6, .8 | 40 | 60 |
| `tea` | kettle (boils 5), whoever waits | .6, .4, 1.0 | 45 | 60 |
| `juice` | press (runs 4), whoever waits | .6, .4, 1.0 | 45 | 60 |
| `trim` | box, tree | .5, 1.4 | - | 60 |

Whoever waits for tea or lemonade sits down or stands still for it. Four times `trim` and the tree is dressed: the star is lit at the last one.

### 7.18 Runners
| kind | from | speed | drops | every | at most | sec | points |
|---|---|---|---|---|---|---|---|
| `bird` | cage | 3.2, flies | `sand` (feathers) | 7 | 3 | .6 | 75 |
| `peacock` | fountain | 1.6 | `sand` (petals and feathers) | 9, the first after 3 | 3 | 1.0 | 75 |
| `robot` | toy shelf | 2.0 | `sand` (dust) | 6, the first after 2 | 4 | .6 | 75 |

They walk from place to place of the house's strolling list, never within 3 cells of her on purpose; she aims at where they are. Caught: they go home and stay there. After the last drop they still run, but harmlessly.

### 7.19 Leaks
`basin` as in 7.9. `roof` (level 9): drops fall on one spot of the living room; there stands a drop with a badge, a bucket ends it (1.2 s); until then a new puddle near it every 9 s, at most 2 lying. `washer` (level 18): `foam` every 7 s, at most 3 lying; shut it 2.0 s. `fountain` (33, 39): a puddle every 7 s, at most 3; 2.5 s. 100 points each.

### 7.20 The family again
- **Song** (Victor): notes come out of the cloud, 7 s. It comes by the timetable of the level (15: at 14, 95 and 180; 20: at 150), as soon as he is free and nobody else is up to something. Missed: every clean picture and the awards hang askew and dusty, three things at once. Stopped: 75 points and "Bravo. Enough!".
- **Quarrel** `[second, who, with whom]`: any two children.
- **Helper** (`help`): every 16 s this child goes to the nearest thing on the floor (rubbish, toy, sand) and clears it in 2.5 s, with a proud face. Never the last one of its kind, no points. In relaxed levels only.
- **Sleepwalker** (level 28): only Grandpa is up, eyes closed, arms out. His ideas come faster than usual; to catch him means to lead him to bed. The others lie in their beds (`bed` has the state `asleep`).
- **Heat** (level 38, `wilt`): every 40 s one watered plant hangs its leaves again, four times in all.
- **Two courses** (`dinner:2`): when the dishes are in the machine, the cake waits in the fridge: fridge .8, table .8 (100 points), they eat 8 s, dishes 1.2, dishwasher .8. The counter adds 2 for it.
- **Dance class** (levels 36 and 39): the pupils, and whoever else the level names, keep going to the studio to dance; they make mischief like everybody.
- At most eight people besides her are in the house.

### 7.21 Light and weather
One coloured layer over the house, under all signs, so that outlines and badges stay as bright as ever: `rain` cool grey `#C9D6E6`, thin strokes outside the house, drops on the windows; `eve` warm `#FFE0C2`, lamps glow; `storm` blue `#C4D2EE`, snow across the windows; `night` blue `#A9B4E6`, moonlight in the windows' shape on the floor, lamps on; `lamps` rose gold `#FFD3B0`, strings of lanterns; dark (fuse): `#7F88BE`. Never darker than that: everything must be seen. In the chalet light is painted, not only a tint: the snow outside stays blue while the rooms are warm on New Year's Eve; fire and lamps throw pools; and what has to be found shines by itself, each outline in its own colour, Karina brightest of all. The storm takes the mountains away and drives snow past every pane; at night there are a moon and stars; on New Year's Eve now and then a rocket goes up over the valley. The fuse lets the light blink once, then it is dark.

---

## 8. Shop, outfit, presents

Bought with coins, kept for good. A thing has up to three steps; the next one appears when the one before it is owned and the player has reached the level in brackets.

| key | step 1 | step 2 | step 3 |
|---|---|---|---|
| `shoes` walks faster | 80: 20% | 320: 30% (7) | 900: 40% (21) |
| `mop` mop, wipe, scrub faster | 100: 30% | 340: 40% (7) | 900: 50% (21) |
| `wash` washer and dryer, instead of 8 s | 100: 4 s | 300: 3 s (7) | |
| `coffee` lasts, instead of 12 s | 120: 20 s | 300: 30 s (11) | |
| `vac` vacuum faster (4) | 140: 30% | 360: 45% (11) | |
| `hands` fluff, dust, tidy, water faster (4) | 180: 20% | 420: 30% (11) | 900: 40% (21) |
| `cook` dinner cooks, instead of 10 s (4) | 160: 6 s | | |
| `warm` bottle, tea, press: 1.5 s (4) | 120 | | |
| `bag` 16 pieces instead of 8 (4) | 90 | | |
| `cookies` ideas come 20% later (11) | 450 | | |
| `robot` Beetle: a small robot that clears one sand or rubbish every 30 s, never the last of its kind (21) | 700 | | |
| `cart` five parcels at once instead of three (41) | 420 | | |
| `lamp` in fog she sees 6 cells instead of 4.2 (41) | 300 | | |

Income (bot, calm): about 110 to 200 coins a level, 40 more with the star, presents 5 x 200: some 6000 to 8500 over the game; everything together costs 7700. So there is something new to buy after every second level until the last house, and replaying for stars is worth it. Levels are balanced for a careful buyer (9), so the shop makes things easier than right and is never needed.

**House-warming.** The first time a house is finished: 200 coins and an apron: mimosa (house 1: white with yellow sprigs), stars (2: midnight hem, gold stars), knitted (3: red and green border), pomegranate (4: garnet embroidery), sailor (5: navy hem, small anchors). The apron stays light with a white bib, so that Karina is found at a glance.
The first hairband is sky blue. **Stars** open the others: yellow 5, polka dots 12, emerald 20, pearl 30, gold with a small star 40, navy with an anchor 48. Nothing else depends on stars.
Both are chosen under "Outfit", the second page of the shop: she turns this way and that in it. Only what is worn is saved; what is owned follows from houses and stars.

---

## 9. The levels

Times are tuned with `tests/bot.js`, see the rule below. In levels 2 and 3 ideas, needs, leak and quarrel come one after the other, so that each lesson comes alone and the counter goes down from the first minute on. `js/data/levels.js` is what counts.

**Level 1, "Good morning, chaos".** Mark, Lina; Button sleeps. Teaches: tap, queue, chain, catching, gauge.
`cam 12.5,4.5; nanny 11,5; perfect 90; limit 240; first 7; every 8-11; tell 6; made 5`
- rubbish 9,2 · 9,7 · 6,7 · 13,6 · 20,7 · 21,4 · 25,3; puddles 2,3 · 4,7 · 10,5
- dirty: sofa, arm, ctable, tv, kplant. **15 messes.**
- Mark: arm, sofa, ctable, rubbish. Lina: kplant, console, tv, puddle.

**Level 2, "The big wash".** Plus Theo. Teaches: laundry, bottle and nappy, coffee.
`cam 10,11; nanny 12,11; perfect 240; limit 480; first 8; every 13-17; tell 5.5; made 6; needs: bottle 45, nappy 100; patience 35`
- rubbish 9,2 · 2,6 · 13,6 · 21,4 · 24,9 · 10,11; puddles 2,10 · 4,12 · 3,16 · 5,15; toys 10,17 · 16,16; clothes 7,12 · 12,11 · 10,19 · 17,19 · 21,19 · 26,17
- dirty: sofa, tv, bed1, bed3, toys, basin, kplant. **25 messes, counter 28 at the start.**
- Mark: arm, desk, sofa, rubbish. Lina: basin, console, bed3. Theo: tv, bed1, toys, puddle, toy.

**Level 3, "Dinner for six".** Everybody. Teaches: dinner, fight, leak. Everything at once.
`cam 14,9; nanny 14,11; perfect 315; limit 660; first 15; every 20-25; tell 5; made 6; needs: bottle 80, nappy 130, cuddle 175; patience 34; leak at 115, every 9, max 2; fight 150; dinner`
- rubbish 9,2 · 2,5 · 9,7 · 13,6 · 21,4 · 24,9 · 16,11; puddles 2,10 · 4,12 · 4,7; toys 10,17 · 16,16; clothes 7,12 · 12,11 · 17,19 · 26,17 · 13,8
- dirty: sofa, arm, ctable, tv, aqua, desk, bed1, bed2, bed3, toys, basin, tub, lplant, piano, console. **32 messes, counter 38 at the start.**
- Mark: desk, arm, sofa, ctable, rubbish. Lina: basin, tub, piano, bed3. Theo: tv, bed1, puddle, rubbish. Sonya: bed2, toys, aqua, toy.

### The times
**Rule.** A calm player shall get the star. The bot stands in for one: it thinks **2.5 s** before every tap, has bought only quick sneakers and wonder mop in house 1 and the four first things of the shop afterwards, and gets the star in **at least 80 of 100 games**, in the relaxed levels nearly always. So the perfect time is the time within which nine of ten calm games end, a twentieth more, rounded up to ten seconds, ten more in a relaxed level (`bot.js --tune`); when in doubt, longer. The limit is **twice the perfect time**, rounded up to half a minute, and nobody loses who thinks 3.5 s and has bought nothing. Perfect times first seemed fine with a bot that thinks 1.2 s; that was wrong by more than a minute: real fingers scroll, look and enjoy.
Levels 2 and 3 follow the same rule: perfect 4:00 and 5:15, limit 8:00 and 11:00. Level 1 stays at 1:30 and 4:00. A best time that lies within a new perfect time gets its star.
From level 11 on the times are more generous: the calm player gets the star in at least 95 of 100 games; perfect is the time within which nineteen of twenty of them end, a sixth more, up to the next quarter minute.

**Pace.** `~` marks the relaxed levels: 4, 8, 14, 16, 19, 24, 27, 34, 37, never two hard ones without one of these near. A house begins gently and ends with a feast. Playing time of the calm player 2:15 to 5:00.

**Levels 4 to 40.** `js/houses/<id>/levels.js` is what counts: every place on the floor was picked so that it can be seen, reached and hit. Guests have a star `*`. Numbers after a kind: the second at which it begins.

| Level | New | At home | At the start | Timetable | Perfect / limit |
|---|---|---|---|---|---|
| 4 ~ | sand and vacuum | mark theo sonya | 4 rubbish, 3 puddle, 2 toy, 9 sand; 7 pieces | - | 2:40 / 5:30 |
| 5 | dog at the door | mark lina theo | 5 rubbish, 2 puddle, 4 clothes, 3 sand; 6 pieces | dog 18 · dog 70 · bottle 95 · dog 125 | 3:30 / 7:00 |
| 6 | hide and seek | lina theo sonya | 6 rubbish, 3 puddle, 5 toy, 4 sand; 12 pieces | seek 24 · seek 24 · nappy 55 · seek 90 · cuddle 120 · quarrel 145 | 3:50 / 8:00 |
| 7 | photographer at the window | mark lina theo sonya | 5 rubbish, 3 puddle, 5 clothes, 3 sand; 9 pieces | photo 22 · photo 66 · bottle 92 · photo 116 · photo 160 | 4:10 / 8:30 |
| 8 ~ | tantrum; Theo helps | lina theo sonya | 5 rubbish, 2 puddle, 5 toy, 3 sand; 6 pieces | tantrum 30 · cuddle 60 · tantrum 95 | 2:40 / 5:30 |
| 9 | rain: paw prints, two leaks | mark lina theo sonya | 4 rubbish, 4 puddle, 4 clothes, 2 toy; 8 pieces | dog 19 · leak basin 69 · bottle 113 · leak roof 148 · dog 182 | 4:40 / 9:30 |
| 10 | two courses, doorbell | mark lina theo sonya | 6 rubbish, 2 puddle, 4 clothes, 2 toy, 3 sand; 11 pieces | dinner and cake · bell 20 · bell 70 · bottle 95 · photo 130 · cuddle 160 · quarrel 185 | 5:20 / 11:00 |
| 11 | twins | stella margo | 6 rubbish, 3 puddle, 3 toy; 9 pieces | bottle 28 · bottle 62 · nappy 105 | 3:30 / 7:00 |
| 12 | parrot out of the cage | victor stella margo | 6 rubbish, 2 puddle, 3 toy, 6 sand; 13 pieces | bird 15 · cuddle 52 · bird 75 · bottle 115 · bird 130 | 4:15 / 8:30 |
| 13 | ironing a dress | victor stella margo | 6 rubbish, 2 puddle, 11 clothes; 15 pieces | dress 20 · photo 62 · nappy 88 · dress 115 · photo 150 | 5:00 / 10:00 |
| 14 ~ | telephone | victor margo | 6 rubbish, 2 puddle, 2 toy; 8 pieces | phone 14 · phone 50 · nappy 70 · phone 90 · phone 130 | 3:00 / 6:00 |
| 15 | aria: crooked pictures; guest | victor stella margo critic* | 5 rubbish, 4 puddle, 4 clothes, 4 toy; 12 pieces | dinner · song 14 · bottle 60 · song 95 · bottle 95 · song 180 | 5:30 / 11:00 |
| 16 ~ | friends with wet feet | stella margo pal* pal2* | 8 rubbish, 8 puddle, 1 sand; 8 pieces | bell 18 · bell 75 · cuddle 100 | 3:15 / 6:30 |
| 17 | photographer in a cradle, two windows at once | victor stella margo | 7 rubbish, 3 puddle, 5 clothes, 2 toy; 13 pieces | photo 18 · photo 18 · nappy 48 · photo 70 · dress 90 · photo 125 · photo 130 · bottle 150 | 5:15 / 10:30 |
| 18 | foam | victor stella margo | 7 rubbish, 4 puddle, 8 clothes; 13 pieces | leak washer 25 · cuddle 60 · phone 80 · leak washer 125 · nappy 155 | 4:45 / 9:30 |
| 19 ~ | popcorn: one long chain | victor stella margo pal* | 11 rubbish, 9 sand; 6 pieces | bird 60 · bottle 90 | 3:15 / 6:30 |
| 20 | gala: everything of the house | victor stella margo critic* pal* | 3 rubbish, 3 puddle, 3 clothes, 2 toy, 3 sand; 10 pieces | dinner and cake · dress 35 · bottle 80 · photo 105 · song 150 · bird 170 · photo 200 · cuddle 220 | 6:00 / 12:00 |
| 21 | snow that melts | vera micky ricky vicky | 6 rubbish, 5 toy, 10 snow; 13 pieces | - | 3:45 / 7:30 |
| 22 | fire needs logs | zakhar zoya micky vicky | 6 rubbish, 2 puddle, 2 toy, 9 sand; 12 pieces | log 18 · log 80 · log 140 | 4:30 / 9:00 |
| 23 | dog shakes off snow; bowl | vera kostya vicky | 6 rubbish, 3 puddle, 6 clothes, 4 snow; 11 pieces | dog 25 · bowl 80 · dog 140 · bowl 195 | 5:15 / 10:30 |
| 24 ~ | tea for somebody | vera zakhar zoya | 3 rubbish, 2 puddle, 5 toy; 6 pieces | tea 14 · tea 70 · log 100 · tea 125 | 3:30 / 7:00 |
| 25 | three quarrels in a circle | kostya micky ricky vicky | 5 rubbish, 7 clothes, 7 toy; 11 pieces | quarrel 30 · seek 55 · seek 55 · seek 55 · quarrel 85 · quarrel 140 | 4:45 / 9:30 |
| 26 | power cut | vera kostya zakhar zoya ricky | 6 rubbish, 3 puddle, 6 sand, 5 snow; 14 pieces | dinner · fuse 35 · log 75 · fuse 140 · log 165 | 5:30 / 11:00 |
| 27 ~ | trimming the tree; Vicky helps | vera zoya micky vicky | 5 rubbish, 3 toy, 8 sand; 7 pieces | trim 12 · trim 45 · trim 80 · trim 115 | 3:15 / 6:30 |
| 28 | sleepwalker | zakhar | 5 rubbish, 4 puddle, 5 clothes, 6 toy; 10 pieces | log 60 | 4:30 / 9:00 |
| 29 | doorbell, snow and quarrel together | vera kostya zoya micky ricky mark* lina* | 5 rubbish, 4 clothes, 2 toy, 6 snow; 10 pieces | dinner · bell 20 · bell 75 · dog 130 · quarrel 150 · tea 170 | 6:00 / 12:00 |
| 30 | New Year: seven at home | vera kostya zakhar zoya micky ricky vicky | 6 rubbish, 3 puddle, 3 toy, 5 sand, 4 snow; 15 pieces | dinner and cake · trim 25 · photo 60 · log 95 · quarrel 125 · photo 150 · trim 180 | 6:15 / 12:30 |
| 31 | toddler | jasmine rafi zuzu | 8 rubbish, 5 toy, 6 sand; 12 pieces | tantrum 25 · tantrum 90 | 3:45 / 7:30 |
| 32 | peacock | amir jasmine leila | 6 rubbish, 3 puddle, 7 clothes, 3 sand; 12 pieces | peacock 15 · peacock 78 · peacock 140 | 4:15 / 8:30 |
| 33 | fountain runs over | amir rafi zuzu rosa | 4 rubbish, 5 puddle, 5 clothes, 3 toy; 9 pieces | leak fount 20 · tantrum 75 · leak fount 115 | 4:15 / 8:30 |
| 34 ~ | robot in reverse | jasmine leila rafi | 5 rubbish, 2 toy, 8 sand; 9 pieces | robot 14 · robot 62 · robot 115 | 3:30 / 7:00 |
| 35 | suitcases; juice | amir leila zuzu rosa | 6 rubbish, 4 puddle, 4 sand, 5 case; 13 pieces | juice 62 · juice 140 | 4:45 / 9:30 |
| 36 | dance pupils; photographer as a palm | jasmine leila pupil* pupil2* pupil3* | 7 rubbish, 4 puddle, 12 clothes; 16 pieces | bell 16 · photo 58 · bell 75 · juice 90 · photo 120 | 5:30 / 11:00 |
| 37 ~ | search for the ring | amir jasmine rosa | 6 rubbish, 2 puddle, 5 sand; 9 pieces | seek 12 · seek 12 · seek 12 · seek 12 · seek 12 | 3:15 / 6:30 |
| 38 | heat: plants wilt again | amir jasmine leila rafi zuzu | 8 rubbish, 3 puddle, 6 clothes; 15 pieces | juice 25 · juice 85 · tantrum 115 · juice 150 | 5:45 / 11:30 |
| 39 | everything of the house | amir jasmine leila rafi zuzu rosa pupil* pupil2* | 5 rubbish, 2 puddle, 5 clothes, 3 toy, 5 sand; 12 pieces | peacock 20 · bell 50 · leak fount 75 · bell 105 · robot 125 · quarrel 160 | 5:00 / 10:00 |
| 40 | guests from all houses | amir jasmine leila zuzu mark* lina* stella* zoya* | 6 rubbish, 3 puddle, 3 toy, 6 sand; 12 pieces | dinner and cake · bell 18 · bell 60 · juice 85 · bell 105 · peacock 130 · juice 150 · tantrum 200 | 6:00 / 12:00 |
| 41 | **sort**: parcels with three marks, three in her hands at most, each to its rack | glasha pasha tolik | 7 rubbish, 4 puddle, 3 toy, 9 parcel; 14 pieces | - | 4:00 / 8:00 |
| 42 | **lure**: a goat that eats letters; cabbage makes her follow, and she eats the rubbish along the way | pasha dusya matvey | 9 rubbish, 4 puddle, 5 clothes, 3 sand; 9 pieces | goat 14 · goat 82 · goat 150 | 4:45 / 9:30 |
| 43 | **wait for it**: the ship leans, everything loose slides to one rail | glasha dusya tolik matvey | 11 rubbish, 5 puddle, 6 toy, 4 parcel; 16 pieces | wave S 22 · wave E 66 · wave N 112 · wave S 158 | 4:15 / 8:30 |
| 44 ~ | **lead**: seven ducklings waddle in a row behind her to their mother | tolik matvey | 7 rubbish, 5 puddle, 7 duck; 14 pieces | - | 3:15 / 6:30 |
| 45 | **feel your way**: fog, five lamps, and a bell that drives it back for 6 s | glasha pasha | 8 rubbish, 4 puddle, 3 toy, 4 parcel; 8 pieces | gong 34 · gong 92 · gong 150 | 4:30 / 9:00 |
| 46 | **fish**: twelve letters drift round ship and barge | pasha dusya tolik | 12 letters afloat, 4 rubbish, 4 puddle, 3 toy, 2 sand; 20 pieces | - | 5:30 / 11:00 |
| 47 | **choose a side**: the gangways go up for 35 s, twice | glasha matvey dusya tolik | 8 rubbish, 5 puddle, 2 toy, 6 clothes; 15 pieces | dinner · gangways 45 · gangways 125 | 5:15 / 10:30 |
| 48 ~ | **obey**: five orders, three of a kind in a row each; then a treasure | dusya tolik matvey | 8 rubbish, 4 puddle, 6 toy, 5 sand; 8 pieces | - | 3:15 / 6:30 |
| 49 | **deduce**: nine places, three clues, one hare | glasha pasha dusya matvey | 6 rubbish, 4 puddle, 3 clothes, 4 sand, 4 parcel; 14 pieces | - | 4:30 / 9:00 |
| 50 | **hand over**: three guests, to each the parcel with their mark; wave and goat | glasha pasha dusya tolik matvey lady* angler* photo* | 5 rubbish, 2 puddle, 4 toy, 2 sand, 6 parcel; 15 pieces | dinner and cake · bell 25 · claim lady 45 · bell 80 · claim angler 100 · wave S 120 · bell 140 · claim photo 165 · goat 190 | 6:15 / 12:30 |

The counter stands at 16 to 42 at the start. For the calm player it may stand still for a while when wishes and mischief come as fast as she works: 75 s at most (`bot.js` checks it), otherwise the timetable is spread.

**Story.** Three running jokes hold the houses together: the photographer (7.16); the green sock without a partner; Karina, who has only come "for a week". Each house has three opening cards, a card before each level (none before its first), two closing cards. In the end the photographer takes the one good picture, the sock is found, and Karina gets the best seat on the sofa.

**Hints.** One line on a small plate at the top plus the bouncing arrow; never stops the game; gone once done or after 8 s; each shown once per save. Triggers: `h1` start of level 1, arrow on the sofa; `h2` after the first tap; `h3` when 2 of a group are done and a third is near; `h4` first dust cloud; `h5` start of level 2, arrow on a shirt; `h6` all clothes picked, arrow on the washer; `h7` first need; `h8` coffee full for the first time in level 2; `h9` start of level 3, arrow on the fridge; `h10` first fight; `h11` leak. From level 4 on one rule for all: the first time a kind of 7.14 begins and there are words `h-<kind>`, they are shown with the arrow on it.

---

## 10. Interface

**Bar at the bottom**, glossy: gradient `#2BC0D2` to `#0E7F99`, white gloss line on the upper third, dark lower edge, rounded upper corners, over the safe area. 58 css px high in portrait, 46 in landscape. From left: four capsules (label 9 px capitals above the number, number 18 px Rubik 900 white with dark outline, tabular digits): **TIME** mint `#2E9E7A`, **PERFECT** gold `#C9961A`, **SCORE** violet `#6A4FC0`, **MESSES** coral `#D9553A`. At the right the gauge: half round, 92 px wide in portrait, rising 26 px above the bar, twelve segments from coral to mint, needle, portrait of the nanny, words `hud.chaos` and `hud.order` at the ends. In landscape 76 px. The number of messes hops when it changes; the clock flashes green at a bonus, coral at a penalty.
**Menu pill** top left, 88 x 36 px, 8 px from the edges, two bars before the word, white rim, same gloss; the place for the thumb is 48 px high. **Clear queue** (broom) 44 px, left above the bar, only when 2 or more are queued. Minimum width 360: labels shrink to 8 px, nothing wraps ("Беспорядок" fits 66 px at 9 px).
**Words in the house** (canvas): Rubik 900 italic, yellow to orange gradient, dark outline 4, slight tilt; -5 s in green with a clock; they rise 26 units in 1.1 s. "Chain!" hangs on a washing line that sags and swings a little: pink letters `#FF7FB0`, each a little askew, four wooden pegs, a sock at one end and a small shirt at the other. A full-screen sparkle only at the win.
**Cards** (white, 24 px corners, teal header, one picture painted by the game's own drawing: people sheet at 2.4 times size on a room detail): title, opening, before a level, level, result, time out, shop, houses, travel, present, settings and pause, code, dedication. A card needs one tap; a tap on "Skip" at the top right skips the story. Every button at least 48 px high.
**Win:** counter 0 → all lamps and windows sparkle in a wave from the nanny outwards (.9 s), family claps, she cheers → result card after 1.6 s: time against perfect, star flying in, score counting up in at most 1 s, coins, "Next".
**Title:** the real house in the background, slowly drifting, name in Rubik 900 with the gloss of the bar, "Play", levels, settings, language. The small link "The earlier game" to `../` stands at the foot of the settings.
**Level card:** one line about the level and `l.star` with the perfect time. **Result without the star:** up to 30 s missing `res.near`, more `res.far`.

**The houses** (`map`, instead of the list of levels): a postcard for each, 342 x 150, one under the other upright, two by two lying: a painted view (villa and sea, tower at sunset, chalet in the snow, gate with pomegranates), a scalloped white edge, a stamp with the number, the name in Rubik 900, the place in small type, and "7 of 10" beside a star. Below the card ten round buttons, 5 x 2, each 52 px with the number and its star (gold, grey, none); the next one to play pulses gently; levels ahead are pale. A house that is not out yet: the postcard under tracing paper (white .62, slightly blurred drawing: painted at a fifth of the size and enlarged), a ribbon "coming soon" across the corner, no buttons. A house that is out but not reached: in colour, with the buttons pale. The page opens at the house one is in. At its foot, for whoever has seen it before: "This game is for you".
**Moving house.** "Pack the suitcase" → travel card: Karina with her suitcase before the postcard of the next house, a bar that fills while its pictures are painted, then "Off we go!" becomes tappable.
**End of what is there.** After the last level of a house: two closing cards, the present, then either the travel card or "To be continued" with the pale postcard of the next house and a button to the houses.
**Before a level:** the story card the first time, afterwards only the level card. Level cards are painted from the level itself: its own mess at its own place (`cam`), and the person named in `card` large in front.
**Shop:** two pages, "Shop" and "Outfit", as tabs under the header; steps as small dots under the name; at most seven things in view, things for later levels are not shown.
**Move your game** (settings; on the title only as long as nothing has been played): the code in a field of its own with "Copy"; below it a field to paste one. What comes is shown first ("12 levels, 9 stars") and then confirmed; the game that was there is put aside and can be fetched back once.

Accessibility: `prefers-reduced-motion` stops drift, pulse and shake; contrast of all text at least 4.5; html `lang` follows the language.

---

## 11. Words

Order `[ru, en]`. The first block goes into `v3/js/text.js` as it is, the second too; the blocks of the later houses go into `js/houses/<id>/words.js`. `tests/text.js` compares them letter for letter. The player is «вы» or not addressed by gender at all; the family speaks for itself. `{n}` is filled in.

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
'h2':['Нажимайте сразу на несколько вещей: Карина всё запомнит','Tap several things at once: Karina will remember them all'],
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
'open.3':['Карина завязывает фартук. «Ничего, — говорит она. — Бывало и хуже. Нет, не бывало».','Karina ties her apron. “I have seen worse,” she says. “No. I haven’t.”'],
'l.star':['Успеете за {t} — золотая звезда','Finish within {t} for a gold star'],
'l1.title':['Доброе утро, хаос','Good morning, chaos'], 'l1.sub':['Кухня и гостиная ждут','The kitchen and the living room are waiting'],
'mid2.1':['Из лагеря вернулся Тёма. Привёз чемодан, полный футболок, и ни одной чистой.','Theo is back from camp with a suitcase full of T-shirts. Not one of them is clean.'],
'l2.title':['Большая стирка','The big wash'], 'l2.sub':['Одежда лежит по всему дому','There are clothes all over the house'],
'mid3.1':['Сегодня ужинают все вместе. Соня уже накрыла на стол. Фломастерами.','Dinner is for everyone tonight. Sonya has already set the table. In felt-tip pen.'],
'l3.title':['Ужин на шестерых','Dinner for six'], 'l3.sub':['Всё и сразу. Глубокий вдох!','Everything at once. Deep breath!'],
'end.1':['Дом сияет. Все сыты. Кнопка спит.','The house shines. Everyone has eaten. Button is asleep.'],
'end.2':['Карина садится на чистый диван. Впервые за день его никто не занял.','Karina sits down on the clean sofa. For once, nobody got there first.'],
'ded.head':['Эта игра — для тебя','This game is for you'], 'ded.foot':['Тебе здесь всегда рады','You are always welcome here'],

'res.win':['Чисто!','Spotless!'], 'res.star':['Золотая звезда!','A gold star!'], 'res.fast':['Быстрее идеального на {n} с','{n} s faster than perfect'], 'res.near':['До звезды не хватило {n} с','{n} s short of the star'], 'res.far':['Звезда ждёт: {t}','The star is waiting: {t}'],
'res.best':['Лучшее время: {t}','Best time: {t}'], 'res.coins':['Монеты: +{n}','Coins: +{n}'], 'res.bonus':['Бонус за время: {n}','Time bonus: {n}'],
'over.title':['Время вышло','Time’s up'], 'over.1':['Ничего страшного. Диван подождёт: он привык.','Never mind. The sofa can wait: it is used to it.'], 'over.2':['Можно ещё раз или совсем без часов.','Try again, or play without the clock.'],

'shop.coins':['Монеты: {n}','Coins: {n}'], 'shop.have':['Куплено','Bought'], 'shop.few':['Не хватает {n}','{n} more needed'],
'shop.shoes':['Быстрые кеды','Quick sneakers'], 'shop.shoes.line':['Карина ходит на 20% быстрее','Karina walks 20% faster'],
'shop.mop':['Чудо-швабра','Wonder mop'], 'shop.mop.line':['Мыть и вытирать на 30% быстрее','Mopping and wiping 30% faster'],
'shop.wash':['Турбостирка','Turbo laundry'], 'shop.wash.line':['Стирка и сушка вдвое быстрее','Washing and drying twice as fast'],
'shop.coffee':['Большой кофейник','Big coffee pot'], 'shop.coffee.line':['Бодрости хватает на 20 секунд','The boost lasts 20 seconds'],

'name.dasha':['Карина','Karina'], 'name.mark':['Марк','Mark'], 'name.lina':['Лина','Lina'], 'name.theo':['Тёма','Theo'], 'name.sonya':['Соня','Sonya'], 'name.button':['Кнопка','Button']
});
```

### 11.2 Release 1: levels 4 to 10, houses, shop, code
```js
SN.text({
'ui.map':['Карта домов','The houses'], 'ui.house':['Дом {n}','House {n}'], 'ui.soon':['скоро','coming soon'], 'ui.stars':['{n} из {m}','{n} of {m}'], 'ui.look':['Наряд','Outfit'], 'ui.wear':['Надеть','Wear'], 'ui.worn':['Надето','Wearing'],
'ui.step':['Ступень {n}','Step {n}'], 'ui.gift':['Подарок на память','A parting gift'], 'ui.pack':['Собрать чемодан','Pack the suitcase'], 'ui.go':['Едем!','Off we go!'], 'ui.goto':['Сюда','Go here'],
'ui.move':['Перенести игру','Move your game'], 'ui.move.have':['У меня есть код','I have a code'], 'ui.copy':['Скопировать','Copy'], 'ui.copied':['Скопировано','Copied'], 'ui.bring':['Перенести сюда','Bring it here'], 'ui.undo':['Вернуть прежнюю','Undo'],
'move.1':['Этот код — вся ваша игра. Отправьте его себе и вставьте на новом телефоне.','This code is your whole game. Send it to yourself and paste it on the new phone.'],
'move.2':['Есть код с другого телефона? Вставьте его сюда.','Do you have a code from another phone? Paste it here.'],
'move.there':['В этой игре: пройдено {n}, звёзд {m}','In this game: {n} levels, {m} stars'], 'move.done':['Готово! Игра переехала','Done! Your game has moved in'],
'move.bad':['Код не подошёл. Проверьте, весь ли он','That code does not work. Is all of it there?'], 'move.empty':['Сначала вставьте код','Paste the code first'], 'move.old':['Это код от прежней игры','This code belongs to the earlier game'], 'move.new':['Код новее игры. Обновите страницу','A newer code than the game. Reload the page'], 'move.same':['Эта игра уже здесь','This game is here already'],

'h2.villa':['Вилла «Мимоза»','Villa Mimosa'], 'h2.penthouse':['Пентхаус «Седьмое небо»','Cloud Nine Penthouse'], 'h2.chalet':['Шале «Снегирь»','Bullfinch Lodge'], 'h2.court':['Гранатовый двор','Pomegranate Court'],
'place.villa':['у тёплого моря','by a warm sea'], 'place.penthouse':['сороковой этаж','fortieth floor'], 'place.chalet':['высоко в горах','high in the mountains'], 'place.court':['за высокой стеной','behind a high wall'],

'l4.title':['Песок повсюду','Sand everywhere'], 'l4.sub':['Пылесос Карина достанет сама','Karina will fetch the vacuum herself'],
's4':['Семья ходила на пляж. Судя по ковру, пляж пошёл их провожать.','The family went to the beach. Judging by the rug, the beach walked them home.'],
'l5.title':['Знакомьтесь: Бублик','Meet Bagel'], 'l5.sub':['Просится гулять? Откройте ему дверь','If he asks to go out, open the door'],
's5':['Тёма просил ещё одну рыбку. Марк просил тишины. В итоге у них собака.','Theo asked for one more fish. Mark asked for some quiet. So now they have a dog.'],
'l6.title':['Прятки','Hide and seek'], 'l6.sub':['Где хихикает мебель, там кто-то сидит','If the furniture giggles, someone is in it'],
's6':['Дети играют в прятки третий час. Кто ищет, договориться забыли.','The children have been playing hide and seek for three hours. They forgot to decide who seeks.'],
'l7.title':['Улыбочку!','Say cheese!'], 'l7.sub':['Фотограф у окна? Закройте жалюзи!','A photographer at the window? Blinds down!'],
's7':['Лина ведёт утреннее шоу «Всегда порядок». В кустах уже ждёт фотограф.','Lina hosts a morning show called “Always Tidy”. A photographer is waiting in the bushes.'],
'l8.title':['Тёма помогает','Theo helps out'], 'l8.sub':['Он убирает сам. Медленно, но гордо','He tidies by himself. Slowly, but proudly'],
's8':['Тёме за помощь обещали велосипед. Соня считает, что это нечестно. Громко считает.','Theo was promised a bicycle for helping. Sonya thinks this is unfair. She thinks it loudly.'],
'l9.title':['Дождливый день','A rainy day'], 'l9.sub':['Бублик погулял. Теперь гуляет по дому','Bagel has had his walk. Now he walks indoors'],
's9':['Дождь идёт второй день. Крыша решила, что ей тоже можно.','It has been raining for two days. The roof has decided to join in.'],
'l10.title':['Кнопке один год!','Button turns one!'], 'l10.sub':['Ужин, торт и звонки в дверь','Dinner, cake and a ringing doorbell'],
's10':['Кнопке сегодня год. Торт на двадцать человек, свечка одна, именинница спит.','Button is one today. A cake for twenty, a single candle, and the birthday girl is asleep.'],
'c1.1':['Дом сияет. Торта нет. Свечку задула Соня. Три раза.','The house shines. The cake is gone. Sonya blew out the candle. Three times.'],
'c1.2':['Карина собирает чемодан. В нём один зелёный носок. Второго нигде нет.','Karina packs her suitcase. There is one green sock in it. The other one is nowhere.'],
'soon.1':['Продолжение следует','To be continued'], 'soon.2':['В новом доме уже ждут Карину. И на всякий случай прячут вазы.','They are waiting for Karina at the next house. And hiding the vases, just in case.'],

'h-sand':['Песок убирают пылесосом. Несколько куч подряд — это цепочка','Sand goes into the vacuum. Several spots in a row make a chain'],
'h-dog':['Бублик ждёт у двери! Выпустите его, пока не поздно','Bagel is waiting at the door! Let him out before it is too late'],
'h-seek':['Кто-то хихикает. Нажмите и найдите!','Somebody is giggling. Tap and find them!'],
'h-photo':['Фотограф! Закройте окно, пока он не снял этот беспорядок','A photographer! Close the window before he snaps this mess'],
'h-tantrum':['Соня обиделась. Обнимите её, пока не полетели игрушки','Sonya is upset. Give her a hug before the toys start flying'],
'h-roof':['С потолка капает! Подставьте ведро','The ceiling is dripping! Put a bucket under it'],
'h-bell':['Звонят в дверь! Откройте, пока курьер не ушёл','The doorbell! Open up before the courier leaves'],
'h-cake':['После ужина торт: он ждёт в холодильнике','Cake after dinner: it is waiting in the fridge'],
'h-help':['Тёма убирает сам. Ему можно не мешать','Theo is tidying by himself. Just let him'],

'fx.photo':['Никаких фото!','No photos!'], 'fx.flash':['Щёлк!','Click!'], 'fx.found':['Вот ты где!','There you are!'], 'fx.calm':['Ну-ну, всё хорошо','There, there'], 'fx.walk':['Гулять!','Walkies!'], 'fx.bell':['Открываю!','Coming!'], 'fx.cake':['Торт!','Cake!'], 'fx.help':['Я сам!','I did it!'], 'fx.thanks':['Спасибо!','Thank you!'], 'fx.bucket':['Кап в ведро!','Got it!'],

'shop.shoes.2':['Ещё быстрее: 30%','Even faster: 30%'], 'shop.shoes.3':['Как ветер: 40%','Like the wind: 40%'], 'shop.mop.2':['Мыть и вытирать на 40% быстрее','Mopping and wiping 40% faster'], 'shop.mop.3':['Мыть и вытирать вдвое быстрее','Mopping and wiping twice as fast'],
'shop.wash.2':['Машинам хватает трёх секунд','The machines need three seconds'], 'shop.coffee.2':['Бодрости хватает на 30 секунд','The boost lasts 30 seconds'],
'shop.vac':['Тихий пылесос','Quiet vacuum'], 'shop.vac.line':['Пылесосить на 30% быстрее','Vacuuming 30% faster'], 'shop.vac.2':['Пылесосить на 45% быстрее','Vacuuming 45% faster'],
'shop.hands':['Ловкие перчатки','Nimble gloves'], 'shop.hands.line':['Кровати, пыль, цветы: на 20% быстрее','Beds, dust and plants 20% faster'], 'shop.hands.2':['Кровати, пыль, цветы: на 30% быстрее','Beds, dust and plants 30% faster'], 'shop.hands.3':['Кровати, пыль, цветы: на 40% быстрее','Beds, dust and plants 40% faster'],
'shop.cook':['Волшебная плита','Magic stove'], 'shop.cook.line':['Ужин готов за 6 секунд','Dinner is ready in 6 seconds'], 'shop.warm':['Быстрый чайник','Quick kettle'], 'shop.warm.line':['Бутылочки и чай греются мигом','Bottles and tea warm up at once'], 'shop.bag':['Мешок побольше','Bigger bag'], 'shop.bag.line':['Входит 16 вещей, а не 8','Holds 16 things, not 8'],

'wear.white':['Белый фартук','White apron'], 'wear.mimosa':['Фартук с мимозами','Mimosa apron'], 'wear.stars':['Звёздный фартук','Starry apron'], 'wear.knit':['Вязаный фартук','Knitted apron'], 'wear.garnet':['Гранатовый фартук','Pomegranate apron'],
'band.yellow':['Жёлтый ободок','Yellow band'], 'band.sky':['Небесный ободок','Sky band'], 'band.dots':['Ободок в горошек','Polka-dot band'], 'band.leaf':['Изумрудный ободок','Emerald band'], 'band.pearl':['Жемчужный ободок','Pearl band'], 'band.gold':['Золотой ободок','Golden band'],
'wear.need':['Подарок за дом {n}','A gift from house {n}'], 'band.need':['Нужно звёзд: {n}','Stars needed: {n}'], 'wear.new':['Новый ободок!','A new hairband!'],

'name.bagel':['Бублик','Bagel'], 'name.photo':['Фотограф','The photographer'], 'name.courier':['Курьер','The courier']
});
```
### 11.3 Penthouse
```js
SN.text({
'o2.1':['Пентхаус «Седьмое небо». Сороковой этаж, лифт и ни одной лужайки.','The Cloud Nine Penthouse. Fortieth floor, one lift and no lawn at all.'],
'o2.2':['Виктор поёт в опере. Стелла снимается в кино. Дома оба делают и то и другое.','Victor sings at the opera. Stella is a film star. At home they both do both.'],
'o2.3':['«Я на недельку», — говорит Карина и ставит чемодан. Попугай смеётся.','“Just for a week,” says Karina and puts down her suitcase. The parrot laughs.'],
'l11.title':['Тик и Так','Tick and Tock'], 'l11.sub':['Близнецы. Спят строго по очереди','Twins. They sleep strictly in turns'],
'l12.title':['Маэстро на свободе','Maestro is out'], 'l12.sub':['Поймайте попугая, пока перья не везде','Catch the parrot before it snows feathers'],
's12':['Попугай Маэстро сам открывает клетку. Закрывать её он считает ниже своего достоинства.','Maestro the parrot opens his cage by himself. Closing it is beneath him.'],
'l13.title':['Платье для Стеллы','A dress for Stella'], 'l13.sub':['Вешалка, утюг, Стелла','Rail, iron, Stella'],
's13':['Стелле нечего надеть. Это подтвердят все сорок два её платья.','Stella has nothing to wear. All forty-two of her dresses can confirm it.'],
'l14.title':['Вас к телефону','It’s for you'], 'l14.sub':['Звонит телефон. Или попугай','The phone is ringing. Or the parrot is'],
's14':['Марго ждёт очень важного звонка. Поэтому звонят все, кроме того, кого она ждёт.','Margo is expecting a very important call. So everybody rings, except the one she is waiting for.'],
'l15.title':['Верхняя нота','The high note'], 'l15.sub':['Виктор поёт, и картины косятся','Victor sings and the pictures go crooked'],
's15':['На ужин придёт критик. Виктор распевается. Картины держатся за стены.','A critic is coming to dinner. Victor is warming up. The pictures are holding on to the walls.'],
'l16.title':['Вечеринка у воды','Pool party'], 'l16.sub':['Мокрые следы ведут прямо в столовую','Wet footprints lead to the dining room'],
's16':['Марго позвала «пару друзей». Лифт ездит уже целый час.','Margo invited “a couple of friends”. The lift has not stopped for an hour.'],
'l17.title':['Фотограф на 40-м этаже','Forty floors up'], 'l17.sub':['Мойщик окон с фотоаппаратом. Странно','The window cleaner has a camera. How odd'],
's17':['Мойщик окон третий раз моет одно и то же окно. У него отклеились усы.','The window cleaner is doing the same window for the third time. His moustache has come off.'],
'l18.title':['Пенная симфония','Foam symphony'], 'l18.sub':['Остановите пену, пока она не вызвала лифт','Stop the foam before it calls the lift'],
's18':['Виктор решил постирать сам. Порошка насыпал от души. Душа у него большая.','Victor decided to do the washing himself. He put in a heartfelt amount of powder. He has a big heart.'],
'l19.title':['Кино на дом','Movie night'], 'l19.sub':['Попкорн на полу: длинные цепочки!','Popcorn on the floor: long chains!'],
's19':['Вечер кино. На экране Стелла. На диване тоже Стелла: она всё объясняет.','Movie night. Stella is on the screen. Stella is also on the sofa, explaining everything.'],
'l20.title':['Большая премьера','Opening night'], 'l20.sub':['Платье, гости и тишина в детской','A dress, guests and a quiet nursery'],
's20':['Сегодня премьера, а после неё все едут сюда. Даже те, кто не понял фильм.','Tonight is the premiere, and then everybody comes here. Even those who did not get the film.'],
'c2.1':['Гости уехали. Тик спит. Так спит. Одновременно! И никто этого не видел.','The guests have gone. Tick is asleep. Tock is asleep. At the same time! And nobody saw it.'],
'c2.2':['Маэстро принёс Карине зелёный носок. Нет, это снова тот же самый.','Maestro has brought Karina a green sock. No, it is the same one again.'],
'h-twins':['Близнецы! У каждого свой кружок и своё терпение','Twins! Each has a ring and a patience of their own'], 'h-bird':['Маэстро улетел! Нажмите на него, пока не насыпал перьев','Maestro is out! Tap him before he drops his feathers'],
'h-dress':['Стелла ждёт платье: вешалка, утюг, Стелла','Stella wants a dress: rail, iron, Stella'], 'h-phone':['Телефон! Возьмите трубку, пока не взяла Марго','The phone! Answer it before Margo does'],
'h-song':['Виктор берёт верхнюю ноту! Остановите его, пока висят картины','Victor is going for the high note! Stop him while the pictures hang'], 'h-foam':['Из машины лезет пена! Сначала машина, потом пена','Foam is coming out of the washer! First the washer, then the foam'],
'fx.bird':['Поймали!','Got you!'], 'fx.phone':['Алло!','Hello?'], 'fx.dress':['Ах!','Oh, my!'], 'fx.song':['Браво. Хватит!','Bravo. Enough!'], 'fx.foam':['Пена кончилась!','No more foam!'],
'shop.cookies':['Банка печенья','Cookie jar'], 'shop.cookies.line':['Семья шалит на 20% реже','The family misbehaves 20% less'],
'name.victor':['Виктор','Victor'], 'name.stella':['Стелла','Stella'], 'name.margo':['Марго','Margo'], 'name.tick':['Тик','Tick'], 'name.tock':['Так','Tock'], 'name.bird':['Маэстро','Maestro'], 'name.critic':['Критик','The critic']
});
```
### 11.4 Chalet
```js
SN.text({
'o3.1':['Шале «Снегирь». Воздух здесь чистый. Всё остальное пока нет.','Bullfinch Lodge. The air is clean. The rest of it, not yet.'],
'o3.2':['Три поколения, тройняшки и пёс Сугроб. Телевизора нет: есть дедушка.','Three generations, triplets and a dog called Snowdrift. No television: there is Grandpa.'],
'o3.3':['«Я только до праздников», — говорит Карина. Бабушка уже вяжет ей свитер.','“Only until the holidays,” says Karina. Granny is already knitting her a sweater.'],
'l21.title':['Снег в доме','Indoor snow'], 'l21.sub':['Уберите снег, пока он не стал лужей','Sweep up the snow before it melts'],
'l22.title':['Поближе к огню','Close to the fire'], 'l22.sub':['Дрова у двери, очаг посередине','Logs by the door, the hearth in the middle'],
's22':['Дедушка Захар вырезает снегиря. Пока готовы сорок стружек и один клюв.','Grandpa Zach is carving a bullfinch. So far: forty shavings and one beak.'],
'l23.title':['Сугроб вернулся','Snowdrift is back'], 'l23.sub':['Впустить, вытереть, накормить','Let him in, mop up, feed him'],
's23':['Сугроб весит как диван, ест как два дивана и спит на диване.','Snowdrift weighs as much as a sofa, eats as much as two, and sleeps on one.'],
'l24.title':['Чай для бабушки','Tea for Granny'], 'l24.sub':['Чайник, чашка, кресло','Kettle, cup, armchair'],
's24':['Бабушка Зоя довязывает шарф. Начала она его в прошлом веке. Шарф многое видел.','Granny Zoe is finishing a scarf. She began it last century. The scarf has seen things.'],
'l25.title':['Война подушек','Pillow war'], 'l25.sub':['Тройняшки ссорятся по кругу','The triplets quarrel in a circle'],
's25':['Миша обидел Гришу, Гриша — Аришу, Ариша — Мишу. Удобно: мириться можно тоже по кругу.','Micky upset Ricky, Ricky upset Vicky, Vicky upset Micky. Handy: they can make up in a circle, too.'],
'l26.title':['Метель','The blizzard'], 'l26.sub':['Погас свет? Щиток у входной двери','Lights out? The fuse box is by the door'],
's26':['За окном метель, провода гудят. Папа Костя говорит, что всё под контролем. В темноте.','A blizzard outside, the wires are humming. Connor says it is all under control. In the dark.'],
'l27.title':['Наряжаем ёлку','Trimming the tree'], 'l27.sub':['Коробка, ёлка. И так четыре раза','The box, the tree. Four times over'],
's27':['В прошлом году ёлку нарядили, а Сугроб её разрядил. С тех пор он подрос.','Last year they trimmed the tree and Snowdrift untrimmed it. He has grown since then.'],
'l28.title':['Лунатик','The sleepwalker'], 'l28.sub':['Дедушка спит. Но не лежит','Grandpa is asleep. Just not in bed'],
's28':['Полночь. Все спят. Дедушка Захар тоже спит: на кухне, в мастерской и немного в сенях.','Midnight. Everyone is asleep. So is Grandpa Zach: in the kitchen, the workshop and the hall.'],
'l29.title':['Гости из города','Guests from town'], 'l29.sub':['Снег, сапоги и снова снег','Snow, boots and more snow'],
's29':['Едут двое гостей. Бабушка напекла на двадцать. Сугроб спокоен: он умеет считать.','Two guests are on their way. Granny has baked for twenty. Snowdrift is calm: he can count.'],
'l30.title':['С Новым годом!','Happy New Year!'], 'l30.sub':['Всё успеть до полуночи','Everything before midnight'],
's30':['До полуночи совсем немного. У снеговика во дворе почему-то фотоаппарат.','It is almost midnight. For some reason the snowman in the yard has a camera.'],
'c3.1':['Полночь. Все загадали желание. Дедушка загадал вслух: «Выспаться».','Midnight. Everyone has made a wish. Grandpa made his out loud: “A good night’s sleep.”'],
'c3.2':['Бабушка связала пару к зелёному носку. Красную. «Зато тёплая», — говорит бабушка.','Granny has knitted a partner for the green sock. A red one. “But warm,” says Granny.'],
'h-snow':['Снег! Через полминуты он растает, а лужу вытирать дольше','Snow! In half a minute it melts, and a puddle takes longer to mop'], 'h-log':['Огонь гаснет! Полено у двери, очаг посередине','The fire is dying! A log by the door, the hearth in the middle'],
'h-shake':['Сугроб просится домой. Сейчас он отряхнётся','Snowdrift wants to come in. He is about to shake himself'], 'h-bowl':['Сугроб голодный: мешок с кормом, миска','Snowdrift is hungry: the sack, then the bowl'],
'h-tea':['Чай: чайник, потом тот, кто ждёт','Tea: the kettle, then whoever is waiting'], 'h-fuse':['Свет погас, и техника встала. Щиток у входной двери','Lights out, machines stopped! The fuse box is by the door'],
'h-trim':['Возьмите игрушку из коробки и повесьте на ёлку','Take a bauble from the box and hang it on the tree'], 'h-sleep':['Дедушка ходит во сне. Нажмите, и Карина уложит его','Grandpa is sleepwalking. Tap him and Karina will take him to bed'],
'fx.log':['Тепло!','Cosy!'], 'fx.tea':['Какой чай!','Lovely tea!'], 'fx.bowl':['Хрум!','Crunch!'], 'fx.light':['Есть свет!','Lights on!'], 'fx.dark':['Ой, темно!','Oh, it’s dark!'], 'fx.trim':['Красота!','Beautiful!'], 'fx.sleep':['Баю-бай','Back to bed'], 'fx.home':['Дома!','Home again!'], 'fx.help.vicky':['Я сама!','I did it!'],
'say.dark':['Без света не включить','It won’t start in the dark'], 'say.log':['Сначала полено из дровника','A log from the woodpile first'], 'say.kibble':['Сначала корм из мешка','The food from the sack first'],
'say.kettle':['Чайник ещё греется','The kettle is still warming up'], 'say.tea':['Сначала чай из чайника','Tea from the kettle first'], 'say.bauble':['Сначала игрушка из коробки','A bauble from the box first'],
'shop.robot':['Робот «Жук»','Beetle the robot'], 'shop.robot.line':['Сам убирает одну вещь в полминуты','Clears one thing every half minute'],
'name.vera':['Вера','Vera'], 'name.kostya':['Костя','Connor'], 'name.zakhar':['Захар','Zach'], 'name.zoya':['Зоя','Zoe'], 'name.micky':['Миша','Micky'], 'name.ricky':['Гриша','Ricky'], 'name.vicky':['Ариша','Vicky'], 'name.snowdrift':['Сугроб','Snowdrift']
});
```
### 11.5 Court and finale
```js
SN.text({
'o4.1':['Гранатовый двор. Снаружи стена и дверь. Внутри фонтан, деревья и шум.','Pomegranate Court. Outside, a wall and a door. Inside, a fountain, trees and noise.'],
'o4.2':['Амир делает кольца, Жасмин танцует, а павлин Павлиныч следит, чтобы смотрели на него.','Amir makes rings, Jasmine dances, and Lord Plume the peacock makes sure people look at him.'],
'o4.3':['«Я на пять минут», — говорит Карина. Ей уже несут лимонад.','“I’m only here for five minutes,” says Karina. Somebody is already bringing lemonade.'],
'l31.title':['Зузу идёт','Here comes Zuzu'], 'l31.sub':['Ей два года, и она всё может сама','She is two and does it all by herself'],
'l32.title':['Павлин Павлиныч','Lord Plume'], 'l32.sub':['Проводите павлина к фонтану','Show the peacock back to his fountain'],
's32':['Павлиныч нашёл зеркала в танцевальном зале. Теперь павлинов двое, и второй ужасно дерзкий.','Lord Plume has found the mirrors in the studio. Now there are two of him, and the other one is rude.'],
'l33.title':['Большая вода','High water'], 'l33.sub':['Сначала фонтан, потом лужи','Shut off the fountain, then mop up'],
's33':['Рафи улучшил фонтан. Раньше вода била вверх. Теперь во все стороны.','Rafi has improved the fountain. The water used to go up. Now it goes everywhere.'],
'l34.title':['Робот Рафи','Rafi’s robot'], 'l34.sub':['Пылесос наоборот. Ловите!','A vacuum in reverse. Catch it!'],
's34':['Рафи собрал робот-пылесос. Осталась одна лишняя деталь. Видимо, важная.','Rafi has built a robot vacuum. One part was left over. An important one, it seems.'],
'l35.title':['Тётушка Роза','Aunt Rosa'], 'l35.sub':['Пять чемоданов, и каждый в шкаф','Five suitcases, all for the wardrobe'],
's35':['Тётушка Роза приехала на выходные. С ней пять чемоданов и шляпа с отдельным билетом.','Aunt Rosa has come for the weekend, with five suitcases and a hat that had its own ticket.'],
'l36.title':['Урок танцев','Dance class'], 'l36.sub':['Три ученицы, и кофты повсюду','Three pupils, and cardigans everywhere'],
's36':['Жасмин ведёт урок. Пальма в углу кланяется не в такт. Вчера её здесь не было.','Jasmine is teaching. The palm in the corner is out of step. It was not there yesterday.'],
'l37.title':['Пропало кольцо','The lost ring'], 'l37.sub':['Проверьте всё, что блестит','Check everything that glitters'],
's37':['Амир убрал кольцо в надёжное место. Такое надёжное, что и сам не найдёт.','Amir put the ring somewhere safe. So safe that even he cannot find it.'],
'l38.title':['Жара','The heatwave'], 'l38.sub':['Лимонад людям, воду деревьям','Lemonade for people, water for trees'],
's38':['Сорок градусов в тени. Тень попросила лимонада.','Forty degrees in the shade. The shade has asked for lemonade.'],
'l39.title':['Завтра праздник','The day before'], 'l39.sub':['Всё и сразу. Уже привычно!','Everything at once. You know the drill!'],
's39':['Завтра во дворе праздник. Приглашены все, за кем Карина когда-либо убирала.','Tomorrow there is a feast in the court. Everyone Karina ever cleaned up after is invited.'],
'l40.title':['Праздник во дворе','The feast'], 'l40.sub':['Все дома за одним столом','All the houses at one table'],
's40':['Вечер, фонари, длинный стол. У ворот фотограф. На этот раз с приглашением.','Evening, lanterns, a long table. The photographer is at the gate. This time he has an invitation.'],
'f.1':['«Внимание, снимаю!» Впервые никто не закрыл перед ним окно.','“Ready? Smile!” For the first time, nobody has shut the window on him.'],
'f.2':['Нашёлся и второй зелёный носок. Павлиныч хранил в нём сокровища.','The other green sock has turned up, too. Lord Plume kept his treasures in it.'],
'f.3':['Карина садится на диван. Все двигаются и уступают ей лучшее место.','Karina sits down on the sofa. Everybody moves over and gives her the best seat.'],
'h-zuzu':['Зузу обиделась на стул. Обнимите её','Zuzu is cross with a chair. Give her a hug'], 'h-peacock':['Павлиныч гуляет и теряет перья. Проводите его к фонтану','Lord Plume is out, losing feathers. Show him back to the fountain'],
'h-fount':['Фонтан переполнен! Перекройте воду','The fountain is running over! Shut it off'], 'h-robot':['Робот рассыпает пыль! Поймайте его','The robot is spreading dust! Catch it'],
'h-case':['Чемоданы носят по одному: взять и в шкаф','Suitcases go one at a time: pick up, then the wardrobe'], 'h-juice':['Лимонад: пресс, стакан, тот, кто ждёт','Lemonade: the press, a glass, whoever is waiting'],
'h-ring':['Что-то блестит! Проверьте все пять мест','Something glitters! Check all five places'], 'h-wilt':['Жарко! Политые растения снова захотят пить','It is hot! The plants will get thirsty again'],
'fx.peacock':['Прошу к фонтану!','This way, my lord!'], 'fx.robot':['Выключили!','Switched off!'], 'fx.juice':['Освежает!','Refreshing!'], 'fx.case':['Готово, осталось {n}','Done, {n} to go'], 'fx.fount':['Тише, вода!','Easy, water!'], 'fx.not':['Не то…','Not this one…'], 'fx.sock':['Носок!','A sock!'], 'fx.ring':['Кольцо!','The ring!'],
'say.case':['Сначала чемодан с пола','A suitcase off the floor first'], 'say.juice':['Сначала стакан лимонада','A glass of lemonade first'], 'say.juicer':['Пресс ещё работает','The press is still working'],
'name.amir':['Амир','Amir'], 'name.jasmine':['Жасмин','Jasmine'], 'name.leila':['Лейла','Leila'], 'name.rafi':['Рафи','Rafi'], 'name.zuzu':['Зузу','Zuzu'], 'name.rosa':['Роза','Rosa'], 'name.peacock':['Павлин Павлиныч','Lord Plume'], 'name.pupil':['Ученица','Pupil']
});
```

### 11.6 Mail steamer
The first four lines stand in `js/text.js`, because the page of the houses and the shop need them before the house has been fetched; the rest is `js/houses/steamer/words.js`.
```js
SN.text({
'h2.steamer':['Пароход «Тихий ход»','The Slow Ahead'], 'place.steamer':['на большой реке','on a wide river'],
'shop.cart':['Тележка','Trolley'], 'shop.cart.line':['Карина несёт пять посылок, а не три','She carries five parcels, not three'],
'shop.lamp':['Яркий фонарь','Bright lantern'], 'shop.lamp.line':['В тумане видно дальше','See further in the fog'],
'wear.sailor':['Морской фартук','Sailor apron'], 'band.anchor':['Ободок с якорем','Anchor band'],
'o5.1':['Почтовый пароход «Тихий ход» третий год везёт Карине письмо. Она всё время только что уехала.','The mail steamer Slow Ahead has carried a letter for Karina for three years. She had always just left.'],
'o5.2':['Капитан Глаша командует всем, даже чайником. Почтальона Пашу укачивает. У причала.','Captain Grace commands everything, even the kettle. Percy the postman gets seasick. At the pier.'],
'o5.3':['На конверте написано: «Карине. Вскрыть дома». «Дома?» — переспросила Карина и взялась за тряпку.','The envelope says: “For Karina. Open at home.” “At home?” said Karina, and picked up a cloth.'],

'l41.title':['Отдать швартовы!','Cast off!'], 'l41.sub':['Солнце к солнцу, якорь к якорю','Sun to sun, anchor to anchor'],
'l42.title':['Коза Бандероль','A goat called Parcel'], 'l42.sub':['Идёт за капустой. Ест всё, что по дороге','Follows cabbage. Eats what is on the way'],
's42':['Козу сдали на почту, и никто за ней не пришёл. Теперь она работает с письмами. Ест их.','Somebody posted a goat, and nobody ever collected her. Now she works with the letters. She eats them.'],
'l43.title':['Волна!','Here comes a wave'], 'l43.sub':['Всё поедет. Посмотрите, где остановится','Everything slides. See where it stops'],
's43':['Мимо прошёл большой теплоход и вежливо погудел. Вся посуда на борту ответила.','A big liner went by and hooted politely. Every cup on board answered.'],
'l44.title':['Семь утят','Seven ducklings'], 'l44.sub':['Соберите всех и отведите к маме','Gather them all and lead them to Mum'],
's44':['На борт зашли семь утят. Дед Матвей уступил им тапок. Левый: правый занят.','Seven ducklings have come aboard. Grandpa Matt gave them his slipper. The left one. The right one is taken.'],
'l45.title':['Туман','Fog'], 'l45.sub':['Зажигайте фонари и звоните в колокол','Light the lamps and ring the bell'],
's45':['Туман такой, что чай наливают на слух.','The fog is so thick that tea is poured by ear.'],
'l46.title':['Почта за бортом','Mail overboard'], 'l46.sub':['Двенадцать писем уплыли. Ловите сачком!','Twelve letters are afloat. Fetch the net!'],
's46':['Паша открыл окно, чтобы проветрить письма. Письма давно мечтали искупаться.','Percy opened a window to air the letters. The letters had been longing for a swim.'],
'l47.title':['Шлюз','The lock'], 'l47.sub':['Мостики поднимут. На какой вы стороне?','The gangways go up. Which side are you on?'],
's47':['В шлюзе пароход и баржу поднимают по очереди. Кто вышел за солью, вернётся не скоро.','In the lock, ship and barge go up one at a time. Whoever popped over for salt will be a while.'],
'l48.title':['Капитан Дуся','Captain Daisy'], 'l48.sub':['Выполняйте приказы: по три подряд!','Follow the orders: three in a row!'],
's48':['Глаша спит после вахты, командует Дуся. Повязка сегодня на левом глазу. Вчера была на правом.','Grace is asleep after her watch, so Daisy is in command. Today the eye patch is on the left. Yesterday it was not.'],
'l49.title':['Заяц на борту','Stowaway'], 'l49.sub':['Три улики, и ясно, где он сидит','Three clues will tell you where he is'],
's49':['Пропали пирожки с морковкой. «У\u00a0нас заяц!» — сказала Глаша. Она даже не знала, насколько права.','All the carrot pies are gone. “A\u00a0stowaway!” said Grace. She had no idea how long his ears were.'],
'l50.title':['Большая пристань','The big landing'], 'l50.sub':['Каждому свою посылку. И чаю','To each their own parcel. And some tea'],
's50':['Конечная! На берегу оркестр, самовар и все, кто с весны ждёт посылку.','End of the line! On shore: a band, a samovar and everybody who has been waiting for a parcel since spring.'],
'c5.1':['Все письма розданы. Кроме одного. Оно теперь едет в Каринином чемодане.','Every letter has been delivered but one. That one now travels in Karina’s suitcase.'],
'c5.2':['На берегу стоял пустой кривой домик. Карина ему помахала. Сама не поняла зачем.','On the bank stood a crooked little empty house. Karina waved to it. She had no idea why.'],

'h-parcel':['Посылки: несколько сразу. Значок подскажет, на какую полку','Parcels: several at once. The sign tells you which rack'],
'h-goat':['Бандероль жуёт письма! Нажмите на капусту: коза пойдёт за ней','Parcel is eating the mail! Tap the cabbages and she will follow'],
'h-munch':['Она идёт следом и подъедает мусор. Потом отведите её в домик','She follows you and eats the rubbish on the way. Then to her shed'],
'h-wave':['Колокол! Сейчас качнёт, и всё поедет к борту','The bell! A wave is coming, and everything will slide to the side'],
'h-duck':['Утята идут следом. Всех собрали? Ведите к лесенке на барже','The ducklings follow you. Got them all? To the ramp on the barge'],
'h-fog':['В тумане видно только рядом. Зажгите фонари!','In fog you only see what is near. Light the lamps!'],
'h-gong':['Звоните в колокол: туман ненадолго отступит','Ring the bell, and the fog steps back for a while'],
'h-letter':['Письма плывут по кругу. Нажмите: Карина выловит сачком','The letters drift round and round. Tap one: Karina will net it'],
'h-gate':['Сейчас поднимут мостики! Выберите, где остаться','The gangways are about to go up! Choose your side'],
'h-orders':['Приказ вверху: три одинаковых дела подряд','The order is at the top: three jobs of one kind in a row'],
'h-hunt':['Знак вопроса: здесь может сидеть заяц. Улики подскажут, где','A question mark: he may be in here. The clues will tell you'],
'h-claim':['Гость ждёт посылку. Возьмите её с полки с таким же значком','A guest wants a parcel: take it from the rack with the same sign'],

'fx.stow':['На месте!','Stowed!'], 'fx.goat':['Ме-е!','Meh-eh!'], 'fx.munch':['Хрум!','Crunch!'], 'fx.wave':['Держитесь!','Hold on!'], 'fx.duck':['Кря!','Quack!'], 'fx.ducks':['Все семь!','All seven!'],
'fx.gong':['Бом-м!','Bonggg!'], 'fx.lamp':['Светло!','Lit!'], 'fx.letter':['Поймали!','Got it!'], 'fx.gateup':['Мостики подняты','Gangways up'], 'fx.gatedown':['Мостики на месте','Gangways down'],
'fx.order':['Есть, капитан!','Aye aye, captain!'], 'fx.ease':['Вольно!','At ease!'], 'fx.chest':['Сокровище!','Treasure!'], 'fx.nobody':['Тут никого','Nobody here'], 'fx.clue':['Улика!','A clue!'], 'fx.hare':['Заяц! Настоящий!','A hare! A real one!'], 'fx.claim':['Моя!','That’s mine!'],
'say.gate':['Мостик поднят. Подождём','The gangway is up. Let’s wait'], 'say.cabbage':['Сначала капусту','Cabbage first'], 'say.arms':['Больше не унести','My arms are full'], 'say.mark':['Это не та полка','Wrong rack'],


'name.glasha':['Глаша','Grace'], 'name.pasha':['Паша','Percy'], 'name.dusya':['Дуся','Daisy'], 'name.tolik':['Толик','Toby'], 'name.matvey':['Дед Матвей','Grandpa Matt'], 'name.goat':['Бандероль','Parcel'], 'name.hare':['Заяц','The hare'],
'name.duck':['Утёнок','Duckling'], 'name.lady':['Дама с зонтом','Lady with umbrella'], 'name.angler':['Рыбак','The angler'],
'env.to':['Карине.','For Karina.'], 'env.home':['Вскрыть дома','Open at home']
});
```

---

## 12. Finale and dedication

They belong to the end of the first forty levels. After level 40: result, shop, the present (she wears the garnet apron from here on), the finale, then the invitation of the next house (18); as long as there is none, "to be continued" and the houses. From then on a button at the foot of the houses plays the finale again.

**The finale** is one picture over the whole screen, painted live; the words lie on a plate at the bottom, the button comes only when there has been time to look. It is made for a phone held upright and has a layout of its own for one that lies on its side. With less motion everything stands where it ends.
1. **The photograph** (`f.1`). Night, lanterns, and everybody from all four houses in rows, waving, Karina in the middle, pets and babies in front; seen through the finder with its red light. "Next": the photographer runs past us to the others, the red light hurries, everybody throws up his arms, flash. The picture comes out so large that every face can be found, then it goes up to the line. Whoever's files have not come leaves no gap.
2. **The line** (`f.2`). It hangs between the two green socks; the second one jumps up last. Below stands Lord Plume with what he kept in it: spoon, marble, ring, button.
3. **The best seat** (`f.3`). The lounge, everybody round the brass table. Two move apart, Karina comes through the middle and sits down between them. From here on `tender` plays.
4. **The words.** The camera rises to the sky, the lights in the house go down a little, from behind the wall a lantern goes up for each of them; between them the words, one line after the other, in Caveat, light on the night. Lanterns that pass behind the words turn pale. Below, last: "ded.foot".

**The words.** Those written by hand win: a star beside the name on the title, held for 3 s, opens the field; they stay in the save and in the transfer code. Without them come the words that lie in the game. They are somebody's private words: `save.js` carries them only scrambled, unrolls them at the moment they are shown and writes them nowhere, neither into the save nor into the code. No paper, comment or test says them; tests know how long they are and a number made of them.
- **Until then.** Level 3 no longer ends the game. Whoever has seen the old end after level 3 (`seen.end`) keeps its button at the foot of the houses: `end.1`, `end.2` and a card with the line written by hand, or, without one, only "ded.foot". Nothing on it tells of the finale. After the finale (`seen.fin`) the button plays the finale.
- Ends of the houses 1 to 3: two closing cards, present, invitation to the next house.
- "To be continued" stands behind the last level there is, today 50. It shows the postcard of the next house under tracing paper; if none has a name yet, a road by night with one lit window at its end.
- Whoever leaves between level 40 and the end of the finale finds what is missing behind "Play".
- Of the earlier game only the language is read (`localStorage['starlight-nanny-2']`, inside `try`), as the first choice of language; nothing is ever written there.

---

## 13. Sound

Reused from version 2, copied: the instrument engine (`synth.js`) whole; the player and the piece `tender` of `score.js`; the effects and the iPhone wake-up code of `sfx.js`. Dropped: the other pieces, its voices, weather, train, animals.

**New music.** Sunny, light, late-2000s casual: marimba tune, pizzicato answers, bossa guitar, soft bass, shaker and wood block. No sadness, no hurry, no drum kit.
- New instrument `marimba` in `synth.js`: partials 1, 4, 10 with short tails (`ring` with .32, .09, .03 s), soft mallet noise.
- `sunny`: 116 bpm, 4/4, C major, swing .54, form A A2 B A3 V, 8 bars each (V 4). A: marimba over guitar and bass; A2: clarinet doubles in thirds; B moves to F and Am, vibes lead, pizzicato runs; V: only bass, block and pizzicato, room to breathe. `busy` (over 12 messes or coffee) adds shaker sixteenths and strings. At least 70 s before anything repeats note for note.
- `title`: the same tune at 92 bpm, guitar and vibes. `tender` for the end and the dedication.
- Jingles in the key of the piece: win (2 bars, brass and marimba), star, time out (4 gentle notes, a shrug, not a failure).

**One piece for each further house**, same instruments, same soft family, no drum kit, each with its `busy` layer and at least 70 s before anything repeats note for note; together at most 9 KB:
- `city` (penthouse): 104 bpm, 4/4, F major, swing .6, a lounge in slippers: vibraphone tune over upright bass and brushed shaker, clarinet answers, strings hold in B; the hook climbs like a lift, floor by floor, and gets out one too early.
- `snow` (chalet): 132 bpm, 3/4, G major: music box and pizzicato waltz, clarinet in the middle part, soft bells on one, guitar on two and three; the hook is a turning skate.
- `court` (court): 112 bpm, 4/4 in groups of 3+3+2, D major with a lowered seventh now and then: guitar tune, marimba answers, bass, finger cymbal and wood block; warm, never exotic for its own sake. In level 40 and the finale strings join.
- The title plays the piece of the house in its background at .8 of the tempo without the busy layer.

**New effects:** vacuum (loop), sand into the hose, bark, paws, shake; doorbell (two notes), parcel; shutter with flash, blind; giggle, found; sob, hug; drops into a bucket. Penthouse: telephone, parrot (squawk, wings, imitates the telephone), iron steam, the high note (rises, a glass sings, stops with a cough), foam. Chalet: wind, crackle, log, kettle whistle, crunch, lever and hum, bauble. Court: fountain, peacock call, robot (whirr and hiccup), press, suitcase, ring.

**Effects**, old name in brackets where it exists: tap, queue (n-th note of the scale), unqueue, refuse; steps on tile and wood (step_wood, step_deck); rubbish (paper), bag in bin (drop), mop, cloth (duster), scrub (water), cushions and beds (blanket, fabric), watering (pour), toys (pick); clothes (fabric), last garment (chime up), washer and dryer loops and bells; fridge (cup), stove (sizzle loop), stove bell (stoveready), plates (plate), dishwasher; bottle (bottle), baby hungry, crying, laughing (cryhungry, cry, babylaugh); **new:** dust cloud (rumble with three muffled bumps, .9 s, repeats), quarrel (same plus two squeaks), caught (whistle up and "tsk"), mess (small trombone fall), drip, coffee slurp with a sparkle, chain (three rising marimba notes, link clink), all gone (run of eight), gauge reaches order (soft shimmer), penalty (two low notes).
Steps at .5 of the loudness of version 2: there is much more walking.

---

## 14. What must be true at the end

1. First ten seconds: sunny angled villa, small people walking, red glowing sofa, first tap answered at once, she walks and cleans it.
2. Level 1 is won by a first-time player in under two minutes.
3. Any mess is reachable with a thumb on 375 px; nobody needs to zoom.
4. Level 3 at 800x600: adults about 1/8 of the picture height, over 20 messes in view, a bright and sunny picture.
5. Every released house from its opening to its present without an error, in both languages, portrait and landscape.
6. A save of any earlier release opens with every level, star, coin, purchase, setting and dedication it had.
7. Each house is recognised from any corner of it, at a glance, and Karina in it.
8. The first page is there as fast as with one house.

---

## 15. House 2: Penthouse "Cloud Nine" (levels 11 to 20)

**In one line:** an opera singer and a film star live on the fortieth floor, where nobody can look in; except the window cleaner, who has a camera.

**Place and light.** Top floor of a white tower, late afternoon: sky `#8FC9F0` down to a peach band `#FFD9B8` at the horizon, hazy blue skyline `#A9BEDD` in three depths, a river with one bridge, two small clouds *below* the house. Behind the right wall only sky and roofs; left a neighbouring tower with a roof garden. In front the floor ends at the kerb and the tower goes down: two glass faces (left `#7FB4D6`, right `#5C93BE`) with floors every 26 units, a balcony, the tops of street trees far below, a yellow taxi. The kerb runs of the terrace are glass (`rgba(200,232,245,.55)`, chrome rail).
**Colours:** ivory `#F4EFE6`, champagne wood `#D9BE97` (herringbone, salon and dining), black and white marble `#2E2F3A` `#F7F4EE` (gallery, chequered), emerald `#1F7A5C`, coral `#F2706B`, brass `#D9A441`, lilac `#C9B7D9` (bedroom carpet), rose `#F0D8DC` (dressing room), night blue `#4A5AA8` (Margo), mint `#BFE3C4` (nursery), pale slate `#CFE3E0` (bath), terrace planks `#C7A988`.
**Walls:** right: floor-to-ceiling glass from gx 8 to 17 with brass posts every 3 cells, solid ivory with a portrait strip 17 to 19, white kitchen tiles 19 to 28. Left: lilac damask 0 to 8, rose 8 to 11, marble round the lift 11 to 13, mint-white bath tiles 13 to 21; windows over gy 2-5, 6, 14-15.

```
    0 1 2 3 4 5 6 7 8 9 0 1 2 3 4 5 6 7 8 9 0 1 2 3 4 5 6 7
 0  . a b b b b c .|i i . k k . m m m . .|w w x y y z A B B
 1  . . b b b b . .|i i . k k . . . . . n|. . . . . . . . .
 2  . . b b b b . .|i i . . . . . . . . .|. . . . . . . . .
 3  d . b b b b . .|i i . l l . . . . . . . . . C C D E E .
 4  d . b b b b . .|j . . l l . . o . . . . . . . . . . . .
 5  . . . . . . . . . . . l l . p p p . . . . . . . . . . G
 6  . . . . . . . . . . . . . . p p p . .|. . . . . . . . .
 7  . . . . . . . e|. . . . . . . . . . r|F . . . . . . . .
    - - - - -     -
 8  f f f g g . . .|q . . . . . . . . . . . . . H I J K . .
 9  . . . . . . . .|q . . . . . . . . . . . . L N N N N . .
10  . . . . . . . .|. . . . . s . . . . . . . M N N N N . .
    - -     - - - - - - - - - -       - -
11  . . . . t t t . . u u v . . . . . . . . . . . . . . . .
12  . . . . . . . . . . . . . . . . . . . . . . . . . . . .
    - -     - -     - - - - - - - - -     - - -       - - -
13  O O . . Q .|. . . . W W|Y Y Y Z Z . .|. . . . . . . . .
14  O O . . Q .|V . . . W W|Y Y Y . . . .|. 4 . . . . . . .
15  O O . . . .|V . . . W W|0 . . . . . .|. 4 . . 5 5 5 . .
16  P . . . . .|V . . . W W|0 . . . . . 2|. 4 . . 5 5 5 . .
17  P . . . . R|. . . . . .|1 1 1 . . . .|. . . . 5 5 5 . .
    - -     - -
18  S . . . . . . . . . . .|1 1 1 . . . .|. . . . . . . . .
19  T . . h h . . . . . X X|. . . . . . .|. . . . . . . . .
20  U . . . . .|. . . . X X|. . . . . . 3|7 . . 6 6 6 . . 8
a ns1, b bed3, c ns2, d vanity, e bplant, f rail, g shoes, h iron, i sofa, j lamp1, k arm, l ctable, m tv, n cage, o pstool, p piano, q awards, r lplant, s hbin, t dresser, u console, v phone, w fridge, x ctr1, y stove, z warmer, A coffee, B sink, C isl1, D dishw, E isl2, F kbin, G kplant, H ch1, I ch2, J ch3, K ch4, L ch5, M ch6, N table, O tub, P basin, Q toilet, R bbin, S washer, T dryer, U basket, V desk, W bed1, X bean, Y crib, Z change, 0 toys, 1 crib2, 2 bear, 3 nplant, 4 lounge, 5 jac, 6 flower, 7 olive, 8 tbin
```
Rooms: bedroom (0-7, 0-7), dressing room (0-7, 8-10), salon (8-18, 0-10), kitchen (19-27, 0-7), dining room (19-27, 8-12), gallery with the lift (0-18, 11-12), bath (0-5, 13-17), laundry (0-5, 18-20), Margo's room (6-11, 13-20), nursery (12-18, 13-20), roof terrace (19-27, 13-20). On the walls: lift `door` 0,11; `win1` over 13,0; `win2` left at 0,6; pictures `pic1` left at 0,1-2, `pic2` over 17,0.
Rugs: round emerald under the piano (r 2.6), ivory with a brass line under the sofa group, runner in the gallery coral, a pale yellow moon in the nursery.

| Who | ru / en | Look | Height | Mischief |
|---|---|---|---|---|
| `victor` | Виктор / Victor, baritone | large, black hair with grey temples, full beard, burgundy velvet jacket `#7E2438` with cream lapels, dark trousers, slippers | 78 | practises everywhere: piano, armchair, console; the high note |
| `stella` | Стелла / Stella, film star | platinum bob, emerald satin dress `#1F8A66`, coral lips, sunglasses pushed up, gold sandals | 72 | vanity, clothes rail, shoes, bath |
| `margo` | Марго / Margo, 13 | dark bob with a violet strand, grey headphones, black hoodie `#34344A` with a yellow star, ripped jeans | 62 | beanbag, desk, bed, crisps on the floor |
| `tick` `tock` | Тик, Так / Tick, Tock | twin babies: mint `#A8E0C8` and lilac `#CDBDF0` sleepsuits, one curl to the left, one to the right | crib | when one falls asleep the other wakes |
| `bird` | Маэстро / Maestro | parrot: crimson body, blue and yellow wings, white cheek; sits, waddles, flies | 16 | opens his cage |
| `critic` `pal` `pal2` | guests | grey bun, round glasses, mustard suit; two teenagers: orange cap and teal shirt, pigtails and red dungarees | 72, 60, 58 | |

**Colours for pieces that are already there** (`skin`): sofa emerald, brass feet, cushions coral and ivory; armchair coral; bed walnut frame `#6B4630`, quilt ivory with gold diamonds; Margo's bed white frame, quilt night blue with moons; kitchen fronts ivory `#F1EBDD`, top black marble, brass handles; dining chairs velvet emerald, table white marble; piano white; cribs white with mint and lilac; dresser and console ivory with brass; tv board black; bins brass.

| New piece | Recipe | Dirty |
|---|---|---|
| `vanity` 1x2x44, E | ivory table with two drawers, half-round mirror with nine bulbs, perfume bottles, powder brush | mirror kissed with lipstick, powder cloud, jars open, one bulb dark |
| `rail` 3x1x44 | brass rail on two feet, seven dresses in coral, emerald, black, gold; hat on top | half of the hangers empty, dresses over the rail and on the floor, a boa |
| `shoerack` 2x1x28 | two slanted boards with six pairs, one box | pairs mixed, one shoe upside down, tissue paper |
| `lounger` 1x3x18 | teak, white cushion, rolled towel, small table with a glass | towel hanging down, magazine open, spilt drink |
| `jacuzzi` 3x3x20 | round white tub in a teak square, turquoise water, two steps; live: bubbles | grey ring, leaves, foam on the wood, a duck |
| `planter` 3x1x24 | white box with lavender, box balls, grass | brown and hanging, earth on the floor |
| `beanbag` 2x2x20 | violet bag, soft, seam cross, a comic | flat, stuffing beads on the floor, crisps |
| `awards` 1x2x46, E | black glass shelf, three levels, five golden statuettes and a clapper board | dust, one lies, one wears a sock |
| `cage` 1x1x56 | brass dome on a foot, swing, bowl; state `empty`: door open, swing moves | |
| `phone` 1x1x36 | small round table, red telephone with a cord; live: jumps while it rings | |
| `bear` 1x1x40 | giant plush bear with a bow; scenery | |
| `lift` (wall) | brass doors with a sunburst, floor dial above; live: pointer moves, doors open for a guest | |
| `picture` (wall) | gold frame: Stella as Cleopatra (`pic1`), Victor in a helmet (`pic2`) | hangs askew by 14 degrees, face sooty |
| `window` (wall) | live: see 7.16; the photographer sits in the cradle of a window cleaner with a false moustache | |

**Joke that runs:** everybody spares the twins' sleep by whispering, except the parrot.

---

## 16. House 3: Chalet "Bullfinch Lodge" (levels 21 to 30)

**In one line:** three generations, triplets and a dog the size of a sofa share one fire; there is no television, there is Grandpa.

**Place and light.** Deep snow, blue shadows, sun low: snow `#F2F7FC`, shade `#C9DCF0`, sky `#BFE0F6`. Behind the right wall a wide white mountain with two round summits, dark firs `#2F6B52`, a chair lift with red seats, ski tracks in curves. Left: the yard with a snowman (hat, carrot; he will have a camera), sledge run, woodshed. In front: a cleared path, fence with snow caps, frozen pond with skates, bird table with three bullfinches. Smoke from the hearth pipe. Snow lies on the wall tops and on the front kerbs (white, soft edge). Flakes: 24 slow ones as `live`, none when motion is reduced.
**Colours:** honey pine `#C98F55` (planks 1/2 cell, hall), dark beam `#7A4B30`, bottle green `#2F6B52`, berry red `#C2383C`, cream `#F6ECD9`, tartan (red, green, cream), slate `#8E8A86` (mud room), brick tiles `#B9785A` (kitchen), moss carpet `#7E9C6E` (parents), red carpet `#D9694F` (children), straw `#C9A878` (grandparents), ice blue tiles `#D6E6E4` (bath).
**Walls:** round logs in 9 rows with light ends; stone base 14 high. Windows with green shutters: large one over gx 9 to 16 (mountain), one over 25, left ones over gy 7-9 and 18. Carved shelf with plates over the kitchen, skis crossed, cow bell, family photographs in a row.

```
    0 1 2 3 4 5 6 7 8 9 0 1 2 3 4 5 6 7 8 9 0 1 2 3 4 5 6 7
 0  . a b b c c d|i . j j j j . k k . l l|. J J J K K . L .
 1  . . . . . . .|i . j j j j . k k . l l|. J J J . . . L .
 2  . . . . . . . . . . . . . . . . . . . . . . . . . . . .
 3  e e . . . . . . . . m m m . . . . . . . . . . . . . . .
 4  e e . f . g h|. . . m m m . . . . . n|. . . . . . . . M
    - - - - - - - - -                     - - - - - - - - -
 5  u . . . . . . . A|t . . . . . q p p . . N O . P P P . Q
 6  u . . . . . . . .|. . . . . . . p p . . . . . . . . . .
 7  v . . C D E F G . . . . o o o . . . .|. . . . . . . . .
                                          - - - - - - - - -
 8  v . . H H H H H . . . . o o o . . . r|. . R S S S S T .
 9  w . . H H H H H . . . . o o o . . . . . . . S S S S . .
10  x . . I I I I . . . . . . . . . . . . . . . S S S S . .
11  y . . . . . . . .|. . . . . . . . . .|U . . S S S S . .
12  y . . . . . . . .|. s . . . . . . . .|U . . S S S S . .
                        - - - - - - -
13  z . . . . . . . B|.|. 1 2 2 2 2 3 . .|U . . . . . . . .
    - - - - - - - - -
14  . W W . X X . Y Y .|. . 2 2 2 2 . . .|. . . . . . . . V
                                          - - - - - - - - -
15  . W W . X X . Y Y .|. . 2 2 2 2 . . .|6 . . 7 7 7 . 8 8
16  . W W . X X . Y Y .|. . 2 2 2 2 . . .|6 . . . . . . . .
17  . W W . X X . Y Y .|4 . 2 2 2 2 . . . . . . . . . . . .
18  . . . . . . . . . .|4 . . . . . . . . . . . . . . . . .
19  Z . . . . . . . . .|4 . . . . . . . .|. . . . . . . . .
20  Z . . . . . . . . 0|. . . . . . . . 5|# . . . . . . . 9
a coats, b boots, c wood, d skis, e dogbed, f bowl, g sack, h mbin, i books, j sofa, k arm, l tree, m ctable, n decobox, o hearth, p rocker, q yarn, r gram, s hplant, t hbin, u fridge, v sink, w dishw, x coffee, y stove, z kettle, A kbin, B kplant, C ch1, D ch2, E ch3, F ch4, G ch5, H table, I tbench, J tub, K basin, L toilet, M bbin, N washer, O dryer, P rack, Q basket, R ns1, S bed3, T ns2, U dresser, V bplant, W bed1, X bed2, Y bed4, Z toys, 0 nplant, 1 ns3, 2 bed5, 3 ns4, 4 desk, 5 gplant, 6 cabinet, 7 wbench, 8 sled, 9 scope, # sbin
```
Rooms: mud room with the front door (0-6, 0-4), great hall (7-18, 0-4 and 9-18, 5-12), farmhouse kitchen (0-8, 5-13), bath (19-27, 0-4), laundry (19-27, 5-7), parents (19-27, 8-14), children (0-9, 14-20), grandparents (10-18, 13-20), Grandpa's workshop (19-27, 15-20). On the walls: `door` 0,1-2; fuse box `fuse` left at 0,0; `win1` over 13,0; `win3` over 25,0; `win2` left at 0,18.
Rugs: round braided one under the hearth (r 3), tartan under the sofa group, three bath mats in the children's room in red, blue, yellow.

| Who | ru / en | Look | Height | Mischief |
|---|---|---|---|---|
| `vera` | Вера / Vera, ski champion | long chestnut braid, red ski sweater with a white band, navy leggings, thick socks | 72 | wet boots, drying rack, bath |
| `kostya` | Костя / Connor | ginger beard, short hair, green checked shirt, jeans, felt slippers | 77 | coffee table, sofa, half-finished repairs |
| `zakhar` | Захар / Zach, grandfather | bald with a white wreath, moustache, checked shirt, blue braces | 69, slow | shavings, armchair; walks in his sleep |
| `zoya` | Зоя / Zoe, grandmother | white bun with needles, round glasses, lilac cardigan, long skirt | 64, slow | rocking chair, wool |
| `micky` `ricky` `vicky` | Миша, Гриша, Ариша / Micky, Ricky, Vicky, 7 | triplets, red cheeks; bobble hat and sweater red `#D8403F`, blue `#2E6FD0`, yellow `#F2B632`; Vicky has two short plaits | 47 | beds, toys, snow, quarrels in a circle |
| `snowdrift` | Сугроб / Snowdrift | St Bernard: white, rust patches, little barrel, drool; walks, sits, lies, shakes | 30 | brings the snow in |

**Skins:** sofa bottle green with tartan cushions; armchair berry red; beds dark pine, quilts patchwork (`bed5`), moss with white stripes (`bed3`), red, blue, yellow (children); kitchen fronts cream with green knobs, top wood, red stove; table and chairs pine with carved hearts; tub copper; dresser painted with flowers; bins woven baskets; fridge red.

| New piece | Recipe | Dirty / states |
|---|---|---|
| `hearth` 3x3x26 | round stone ring, iron bowl, logs, thin black pipe upwards from 58 with a copper hood (alpha .9, drawn by `live`, never hides a face); live: fire, glow on the floor | states `low` (embers, smoke) |
| `woodpile` 2x1x34 | split logs in a frame, axe, snow on top | |
| `xtree` 2x2x104 | fir in four layers, snow tips, pot in tartan; states `t1` to `t4`: garland, balls, candles, star | |
| `decobox` 1x1x20 | open box, tissue, balls | |
| `rocker` 2x2x36 | curved runners, slat back, knitted throw | wool everywhere, throw on the floor |
| `bookcase` 1x2x56 E, 3x1x56 S | three shelves, books, globe, radio | books lie across, dust, a cup |
| `gramophone` 1x1x42 | wooden box, brass horn; live: turns | dust, records out of their sleeves |
| `dogbed` 2x2x8 | red cushion with a bone pattern, rim | hair, chewed slipper |
| `bowl` 1x1x8, `sack` 1x1x26 | blue bowl with a paw; paper sack with a scoop | bowl state `full` |
| `skis` 1x1x72 | two pairs and poles against the wall | |
| `kettle` 1x1x36 | red kettle on a counter; states `warm`, `ready` with steam | |
| `longbench` 4x1x18 | pine board on two feet, two cushions | |
| `rack` 3x1x44 | wooden drying rack with mittens and socks in pairs | everything on the floor and dripping |
| `workbench` 3x1x30 | vice, tools on a board, half a bullfinch | shavings, glue, saw across |
| `telescope` 1x1x54, `sled` 2x1x24, `yarn` 1x1x20 | brass on three legs; wooden with red runners; basket with three balls | finger marks; scenery; scenery |
| `fusebox` (wall) | grey box, one red lever; state `off`: lever down, spark | |

**Joke that runs:** everyone asks Grandpa what is on tonight.

---

## 17. House 4: "Pomegranate Court" (levels 31 to 40)

**In one line:** a plain wall and a small door on the street, and behind them a garden, a fountain, a jeweller, a dancer and a peacock with a title.

**Place and light.** An old warm town, afternoon gold: sky `#F7D9A8` to `#9FD0E8`, flat roofs in ochre, rose and white with washing lines, awnings and domes of tile, palms and cypresses between them, storks on a chimney, blue hills. The world in front: a lane with worn stones, a fruit cart with pomegranates, two cats asleep, a bicycle. The court itself is open to the sky: sun lies on it, the rooms round it are a little deeper in tone.
**Colours:** sand plaster `#EBCB98`, star tiles turquoise `#2FA3A0` and white (court, in an eight-pointed pattern 1 cell wide), terracotta `#D98C5F` (lounge, kitchen `#E0A05A`), pomegranate `#A8243F`, plum `#6A4C8C` (parents), rose `#D9788C` (guest room), deep blue `#2C5AA0`, brass `#D9A23A`, honey wood `#E3B27A` (studio), hammam green `#58B8B0`.
**Walls:** right and left plaster with a tile band 40 high (blue, white, ochre) and a cut-out frieze at the top; niches with lamps; windows with wooden lattice over gx 13, gy 5 and gx 23-25. The gate over gx 7-9: carved walnut, brass studs. Kerbs of the court: white with a turquoise line and small pots on the corners. Two slim columns with an arch between arcade and court are painted into the floor picture as shadow only, so that nobody is hidden.

```
    0 1 2 3 4 5 6 7 8 9 0 1 2 3 4 5 6 7 8 9 0 1 2 3 4 5 6 7
 0  . . . b b b b . .|. e e e . f f f . g|j . l m m m m n .
 1  a a . b b b b . .|. . . . . . . . . .|j . . m m m m . .
 2  a a . . . . . . . . . . . . . . . . .|k . . m m m m . .
 3  a a . c c c . . . . . . . . h h h . .|k . . m m m m . .
 4  a a . c c c . . .|i . . . . . . . . .|k . . m m m m . .
                      - - -     - - - - -
 5  . . . . . . . . . . . . . . . . . . . . . . . . . . . .
 6  d . . . . . . . . . x . . . . . . . . . . . . . . . . .
    - - - - - -     -
 7  p p p . . r|t . . . . . w w w . . y .|. . . . . . . . o
                                          - - - - - - - - -
 8  p p p . . r|t . . . . . w w w . . . .|J J J K K K . . L
 9  p p p . . . . . . . . . w w w . . . . . . . . . . . . .
10  . . . . . . . . . . . . . . . . . . . . . . . . . M . .
11  q . . . . .|u . . . z A B C D E . . . . . . . . N N N .
12  q . . . . s|v . . F H H H H H H . . .|. . . . . N N N .
    - - - - - -
13  O . . . . . . . . G H H H H H H . . I|. . . . . . . . .
                                          - - - - - - - - -
14  O . . . . . . . . . . . . . . . . . . . 1 2 2 2 2 3 4 4
                    - - -     - - - - - -
15  P . . . . . . . .|X X . . . Y Y . Z Z|. . 2 2 2 2 . . .
16  P . . T . . . . .|X X . . . Y Y . Z Z|. . 2 2 2 2 . . .
17  Q . . T . . . . .|X X . . . Y Y . Z Z|. . 2 2 2 2 . . .
18  R . . U . . . . .|. . . . . Y Y . Z Z|. . 2 2 2 2 . . .
19  S . . . . . . . .|0 . . . . . . . . .|. . . . . . . . .
20  S . . . . W . . V|0 . . . . . . . . .|6 . . . . . . . 5
a sofa, b sofa2, c ctable, d lplant, e desk, f books, g safe, h showcase, i abin, j vanity, k dresser, l ns1, m bed3, n ns2, o bplant, p tub, q basin, r toilet, s bbin, t lshelf, u washer, v dryer, w fount, x tree1, y tree2, z ch1, A ch2, B ch3, C ch4, D ch5, E ch6, F ch7, G ch8, H table, I hbin, J rail, K mirrors, L gram, M pstool, N piano, O fridge, P sink, Q dishw, R coffee, S stove, T isl1, U juicer, V kbin, W kplant, X cot, Y bed1, Z bed2, 0 toys, 1 ns3, 2 bed5, 3 ns4, 4 ward, 5 rplant, 6 rbin
```
Rooms: lounge with the gate (0-8, 0-6), jeweller's workshop (9-18, 0-4), parents (19-27, 0-7), hammam (0-5, 7-12), arcade with the washing machines (6-8, 7-14), court with the long table (9-18, 5-14), dance studio (19-27, 8-13), kitchen (0-5, 13-20 and 6-8, 15-20), children (9-18, 15-20), guest room of Aunt Rosa (19-27, 14-20). On the walls: `door` over 7-8,0; `win1` over 13,0; `win2` left at 0,5.
Rugs: carpet in the lounge pomegranate with a cream medallion, two runners in blue, round one in the children's room, long one in the guest room.

| Who | ru / en | Look | Height | Mischief |
|---|---|---|---|---|
| `amir` | Амир / Amir, jeweller | black curls, short beard, white shirt with rolled sleeves, petrol waistcoat, loupe on a cord | 76 | desk, showcase, books |
| `jasmine` | Жасмин / Jasmine, dancer | black bun, long neck, coral wrap dress, turquoise leg warmers | 72, light step | mirrors, rail, vanity |
| `leila` | Лейла / Leila, 11 | long black braid, plum leotard, mint tulle skirt | 56 | gramophone, bed |
| `rafi` | Рафи / Rafi, 7, inventor | curls, round glasses, orange T-shirt, tool belt | 47 | desk, puddles, robots |
| `zuzu` | Зузу / Zuzu, 2 | one tuft with a bow, yellow romper, bare feet; waddles | 33 | empties the toy shelf; tantrums |
| `rosa` | Роза / Rosa, aunt | red curls under a straw hat with a poppy, violet dress with white dots, generous | 66 | bed, sofa, sweets on the floor |
| `peacock` | Павлин Павлиныч / Lord Plume | blue neck, green back, tail as a train; state `show`: the wheel | 34 | admires himself, loses feathers |
| `robot` | робот / the robot | grey tin disc, one red eye, a sock on the aerial | 12 | spreads dust |
| `pupil` `pupil2` `pupil3` | guests | three small dancers in rose, sky and lemon | 50 | |

**Skins:** both sofas low, pomegranate with brass and blue cushions; beds carved walnut, quilts plum, turquoise, rose; kitchen fronts deep blue, top terracotta tiles; chairs blue with rush seats, table long and white with a tile runner; desk walnut; dresser with mother-of-pearl dots; piano walnut; tub: see `plunge`; bins glazed pots; `tree1` `tree2` = plant kinds `orange` and `garnet` with fruit, in blue pots.

| New piece | Recipe | Dirty / states |
|---|---|---|
| `fountain` 3x3x30 | eight-sided basin with star tiles, column, bowl, water; live: jets and rings | green water, petals, a toy boat; state `over`: water runs over the rim |
| `tray` 3x2x16 | round brass table on folding legs, teapot, glasses, dates | sticky rings, glasses fallen, sugar |
| `showcase` 3x1x34 | glass case, velvet, rings and a small crown; live: one glint in 3 s | finger marks, nose print |
| `safe` 1x1x40 | round door, brass wheel; scenery | |
| `mirrors` 3x1x56 | three tall mirrors in gold frames, a barre in front | hand prints, "Л" drawn with a finger |
| `plunge` 3x3x12 | sunken pool in green tiles, steps, steam | grey rim, foam, towels on the floor |
| `juicer` 1x1x36 | brass lever press on a counter, lemons, jug; states `warm`, `ready` | |
| `wardrobe` 2x1x56 | plum doors with stars; states `t1` to `t5`: suitcases on top | |
| `gate` (wall) | live: opens for a guest | |
| floor `case` | suitcases in five colours with stickers of the earlier houses | |

**Joke that runs:** Aunt Rosa has come for the weekend. Nobody asks which one.
**Evening of level 40:** lanterns in the trees and on strings over the court, stars, windows of the town lit; the light layer is 7.21.

---

## 18. House 5: mail steamer "Slow Ahead" (levels 41 to 50)

**In one line:** a paddle steamer that is never late because nobody dares to ask, a barge with a vegetable garden at her side, a postman who gets seasick at the pier, and a goat that was once posted and never collected.

**One verb a level.** Here she does something for the first time in every level: sort, lure, wait, lead, feel, fish, choose, obey, deduce, hand over. It is always one tap on the thing itself and is told by sign and picture; nothing asks for quick fingers, nothing is lost by bad luck, nothing can become impossible.

**Place and light.** A wide slow river, a clean cool morning, birch woods, meadows, storks, a village; far away on a hill a small crooked house with boarded windows, which nobody explains. Three stages of the world: `river` (the far bank slides by, the wheel turns), `pier` (planks, the village behind the bow; 41 and 50), `lock` (wet walls right and left; 47). Another stage is painted behind the level card, and the button waits for it (1 to 1.5 s). 45 lies in fog, 49 and 50 in the evening, lamps lit.
**Colours:** deck planks `#D8B483`, hull white, bottle green `#2C6B57`, signal red `#D2453B`, brass `#D9A441`, navy `#27466B`.
**Way of getting about:** two gangways between ship and barge, so that every way to the garden and the washing machine is a choice of left or right. Rails are ropes: a wall for the feet, not for the eyes.

```
    0 1 2 3 4 5 6 7 8 9 0 1 2 3 4 5 6 7 8 9 0 1 2 3 4 5 6 7
 0  a b b c d e e|k l l l l m|n n n o o|q q r r t|
 1  f . . . . . .|. l l l l .|. . . o o|. . . . .|. .|
                                                      - -
 2  f . . . . . .|. l l l l .|. . . o o|s . . . .|. . . L|
 3  g . . i i . h|. l l l l .|p p . o o|s . . . .|. . . .|
                                                          -
 4  . . . . . . .|. l l l l .|. . . . . . . . . . . . K . .|
 5  . . . . . . j|. . . . . .|. . . . . . . . . . . . K . .|
    - - - - -     - - -     -   - - - -
 6  w w w . . . . . . . . . . .|G G H H|. . u u u|N . . . .|
 7  w w w . . . . . y z A B . .|G G . .|. . u u u|N . M M O|
                                                          -
 8  w w w . . . .|C E E E E . F|G G . J|v . . . .|. . M M|
 9  x . . . . . .|D E E E E . .|I I . .|v . . . .|. . . .|
    - -     - - -               - -     -     - -     - -
10  . . . . . . . . . . . . . . . . . . . . . . . . .|
                                                  - -
11  Q . . . . . . . . . . . . . . . . . . . . . P|
    - - - -     - - - - - - - - -     - - - - - -
12         |. .|                 |. .|
13         |. .|                 |. .|
      - - -     - - - - - - - - -     - - -
14   |. . . . . W Z . . . . . 0 . . . 2 2 2|
15   |R . . . . . . X X X . . . . . . 2 2 2|
16   |S . . . . . . X X X . . . . . . 2 2 2|
17   |T . . . . . . . . . . . . 3 . . . . .|
18   |. U U U U . . Y Y Y . . . 3 . . . . 5|
19   |. . . . . . . Y Y Y 1 1 1 . . . . . .|
20   |V . . . . . . . . . 1 1 1 6 . . . . 4|
      - - - - - - - - - - - - - - - - - - -
a ctr1, b stove, c ctr2, d coffee, e fridge, f sink, g dishw, h kplant, i isl1, j kbin, k ns1, l bed3, m ns2, n dresser, o bunk, p toys, q racka, r rackb, s rackc, t pbin, u mdesk, v sacks, w boiler, x coal, y ch1, z ch2, A ch3, B ch4, C ch5, D ch6, E table, F splant, G tub, H basin, I toilet, J bbin, K helm, L bell, M anchor, N dc1, O lamp1, P lamp2, Q lamp3, R washer, S dryer, T basket, U lines, V wbin, W lamp4, X patch1, Y patch2, Z cab, 0 tree1, 1 ham, 2 pen, 3 dc2, 4 lamp5, 5 ramp, 6 ybin
```

| Who | ru / en | Look | Mischief, quirk |
|---|---|---|---|
| `glasha` | Глаша / Grace, captain | tall and broad, blond plaits, white cap, navy jacket, felt boots | helm, bell; commands the kettle |
| `pasha` | Паша / Percy, postman | thin, round glasses, big moustache, bag | drops parcels; seasick at the pier |
| `dusya` | Дуся / Daisy, 10 | black hair, striped shirt, wooden sword, an eye patch that changes sides from level to level | hammock, bunk; pirate orders |
| `tolik` | Толик / Toby, 6 | life jacket over everything, bucket hat | toys, puddles |
| `matvey` | Дед Матвей / Grandpa Matt, stoker | white beard with soot that gets less every level, slippers | boiler, naps in the hammock |
| `goat` | Бандероль / Parcel | white, one brown ear, a postage stamp on her side | eats letters |
| guests | the lady with an umbrella, the angler, the photographer with a ticket | | each wants a parcel |

### What is new, and how it tells of itself

| What | Rule | Sign |
|---|---|---|
| Parcels | three marks: sun, anchor, leaf. .4 s to pick up, three at most (five with the trolley); .5 s at the rack and .15 for each further one of the same mark, 30 points each, a chain of their own. With parcels in her hands they come first; when idle she takes them away by herself | the right racks glow yellow and carry the mark large on top; a mark has a shape of its own, not only a colour |
| Goat | runs about, scraps of paper every 8 s, three at most. A tap on her or on the cabbages: Karina fetches cabbage, the goat comes and follows; rubbish within 1.1 cells of her way is eaten, 20 points each; into the shed 1 s, 75 points | goat over her head; the cabbages, later the shed, glow |
| Wave | 3 s of warning, then everything loose slides up to so many cells, until a wall, a rail or another thing stops it. It makes no mess. Who stands sways, work goes on | the bell, a round sign with a wave at the top, white arrows at each thing that will slide, the way it will go; then the picture leans and water splashes over that rail |
| Ducklings | .5 s each, they follow in her track; at the ramp 1 s for all, 30 points each, "All seven!" takes 5 s off the clock | the ramp glows when none is left outside; then they swim with their mother |
| Fog | she sees 4.2 cells round herself (6 with the bright lantern) and 5.5 round a burning lamp. Unseen things are not drawn and cannot be tapped, the counter counts them. What she knows of stays, pale. A tap on the bare floor sends her there | white and friendly; dark lamps, clouds of dust and whoever calls shine through; an arrow bounces over each dark lamp |
| Ship's bell | calls 30 s; .8 s, 60 points; for 6 s all of the fog is gone. Missed: nothing happens | horn sign, rings of light |
| Letters in the water | drift round on a closed line, once in 155 s, so none is ever lost. She goes to the nearest place at the rail and nets it from up to 3.3 cells away; eight in the bag, then to the mail desk, 30 points each | gold rim, rings in the water, a net that dips |
| Gangways | 8 s of warning, up for 35 s, both at once. Nobody is caught on them; what cannot be reached is pale, has no arrow and answers a tap with a word; what is queued waits; laundry goes on | both ends blink red and white, a round sign with the time over each of them |
| Orders | one after the other, three of a kind in a row; 100 points each. When there is not enough left of a kind: "At ease!", it counts as done. After the fifth the capstan glitters: a chest with 50 coins, 10 when the level is played again | six small pictures beside the menu, with three dots each: the present one larger, a tick on what is done |
| Stowaway | nine places with a question mark; each of three clues (40 points) takes three, three and two wrong ones away with a puff. Looking: .6 s; wrong costs only the way; right: 150 points. He really is a hare, and comes out with a ticket | question marks; carrot, tuft of fur, paw prints in flour |
| Claims | a guest shows a mark, waits 60 s, late costs 5 s once; from that rack to him, 100 points. One of each mark is always there | the mark over his head, the rack glows |

**Story.** The steamer has carried a letter for Karina for three years; she had always just left. On the envelope: "Open at home." "At home?" says Karina, and picks up a cloth. After level 50 all letters are delivered but this one: it travels on in her suitcase. On the bank stands the crooked little house, and she waves to it without knowing why.

**Music:** a barcarole in F for accordion. In the fog only bass, bell and a far horn; a voice comes back with each lamp.
