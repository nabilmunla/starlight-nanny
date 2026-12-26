# Architecture

Plain files, no build step, no libraries. Classic scripts sharing one global, `SN`. The game must run from GitHub Pages in a subfolder, inside a page that allows only its own files plus Google Fonts, and from `file://`.

**Three layers, one direction.** The simulation knows nothing about drawing, sound or the page. Drawing and sound read the state and listen to events. The interface starts days and shows cards.

```
 text, data, places (layout)  ->  sim  --events-->  render, fx, audio
                                   ^                       |
                                   |                       v
                                 input  <-----------  ui, scenes, minis
```

---

## 1. Files

`S` = also loaded by Node for headless tests (marked `data-sim` in `index.html`); these files may not touch `document`, `window`, canvas or audio. One writer per file at any time; the owner is the task in `PLAN.md`.

| File | S | Contents | Owner |
|---|---|---|---|
| `index.html` | | Page skeleton, all script tags in order, `?v=` on each | A1, then C3 |
| `css/style.css` | | All interface styling | C3 |
| `js/boot.js` | | First script: when a file does not arrive, loads the page once more, then says so | C3 |
| `js/core.js` | S | `SN`, maths, random, events, language | A1 |
| `js/save.js` | S | Load, check, migrate, write | A1 |
| `js/data/tune.js` | S | Every balance number of the engine | B1, then D4 |
| `js/data/days.js` | S | 40 days, 2 half-days, endless generator | D4 (B1 writes days 1-5 as samples) |
| `js/data/shop.js` | S | Tools, home things, kerchiefs, finds list | D4 |
| `js/text/story.js` | S | Scenes, memories, day openings, day titles | A3 |
| `js/text/chatter.js` | S | Barks, headlines, elbow captions, complaints, tea lines, finds, help | A3 |
| `js/text/ui.js` | S | Interface strings | C3 |
| `js/sim/world.js` | S | Rooms, walking, free spots | B1 |
| `js/sim/engine.js` | S | State, step, queue, phases, chain, shining rooms, spawning, results | B1 |
| `js/sim/chores.js` | S | Base messes and stations | B1 |
| `js/sim/family.js` | S | Wandering, needs, boredom, tantrums, doormat, separation | B1 |
| `js/sim/cook.js` | S | Recipes, table, dishes | B1 |
| `js/sim/bedtime.js` | S | Evening, wishes, scarf | B1 |
| `js/sim/mech-a.js` | S | Photographers, disguises, vase, pets, inspection, on air, swell, gull, line and rain, helpers, dark, decorations | C1 |
| `js/sim/mech-b.js` | S | Cosiness, robot, Peace, tea and guests, stops, moustaches, quiet, yard, hens, water, fire, big table, hunt, tree, half-days, day 40 | C2 |
| `js/sim/mech-c.js` | S | Mutiny and hide and seek (day 15) | D4 |
| `js/places/<id>.js` | S | Layout of one place | B2, C4, C5, D1, D2 |
| `js/places/<id>.art.js` | | Its paintings | same |
| `js/places/winter.art.js` | | New Year version of the mansion | E2 |
| `js/art/kit.js` | | Brushes and materials, sprite cache | A1 |
| `js/art/light.js` | | Time of day, light map, shafts, glows | B2 |
| `js/art/cast.js` | | People: parts, poses, faces | B3 |
| `js/art/animals.js` | | Dog, cat, kittens, parrot, gull, hens, fish, robot | B3 |
| `js/art/stations.js` | | Shared furniture with states | B4 |
| `js/art/items.js` | | Messes, things in hands, tools, icons, bubbles | B4 |
| `js/art/home.js` | | Dasha's room, bought things, travelling things | E2 |
| `js/render.js` | | The frame | B2 |
| `js/fx.js` | | Particles, floating words | B4 |
| `js/audio/synth.js` | | Instruments, voices, mixer | A2 |
| `js/audio/score.js` | | Melodies, arrangements, adaptation | A2 |
| `js/audio/sfx.js` | | Effects, murmurs | A2 |
| `js/scene/player.js` | | Shows scenes and photographs | D3 |
| `js/scene/part1.js` | | Staging s01-s14, m1-m3, photos 1-6 | D3 |
| `js/scene/part2.js` | | Staging s15-s27, m4-m6, photos 7-12, credits | E1 |
| `js/minis.js` | | flip, lullaby, seek, photo | D3 |
| `js/ui/hud.js` | | Bars during play | C3 |
| `js/ui/screens.js` | | Title, choice of clock, day card, evening card, pause, map, shop, album, room | C3 |
| `js/main.js` | | Loop, sizes, input, flow, test hooks | C3 (A1 writes a small one) |
| `tests/*` | | see section 12 | A1 and as named |

A1 creates **every** file above as a working stand-in, so the game starts from the first hour and nobody else edits `index.html`. Load order is the order of this table with `text`, `data`, `sim`, `places` before `art`, and `main.js` last.

Every file starts and ends like this:

```js
(function(SN){'use strict';
/* ... */
})(globalThis.SN=globalThis.SN||{});
```

---

## 2. Core

```js
SN.W=400; SN.H=620;
SN.clamp(v,a,b)  SN.lerp(a,b,t)  SN.ease.io(t) .out(t) .back(t)
SN.rng(seed)            // -> function 0..1; the simulation uses only S.rnd, never Math.random
SN.on(name,fn)          // -> function that removes it
SN.emit(name,data)
SN.lang                 // 'ru' | 'en'
SN.text(obj)            // add strings: {'ui.play':['Играть','Play'], ...}   ALWAYS [ru, en]
SN.t(key,vars)          // 'Осталось {n}'; a missing key returns '<key>' and the text test fails
SN.tint                 // the colour of each speaker's name
SN.has(key)
```

Text keys: `ui.*`, `day.<id>.title|open|new`, `scene.<id>.<panel>` (value may be an array of `[who, ru, en]` lines), `bark.<trigger>.<who>` (array of `[ru,en]`), `news.<id>`, `elbow.<n>`, `complaint.<n>`, `tea.<id>`, `find.<id>.name|line`, `help.<id>`, `name.<who>`, `shop.<key>.name|line`, `say.<reason>` (why a chore is refused).

---

## 3. Places

```js
SN.place(def)           // register; SN.places[id]
{ id:'mansion',
  rooms:[{id:'nursery', x:4,y:56,w:174,h:166, floor:[134,216], out:false}],   // floor = feet may stand between these y
  nodes:{h1:[200,196], h2:[200,366]},          // corridor, ladder and stair points
  links:[['h1','h2']],                         // may carry a third value: 'ladder' (slower x.7, climb pose) 
  doors:[{room:'nursery', at:[174,196], node:'h1'}],
  stations:{ washer:{kind:'washer', room:'bath', x:112,y:300, stand:[0,9], hit:[0,-18,20], bub:[0,-58]} },
  spots:[[x,y,'room'],...],                    // where a mess may lie; at least 36 apart; at least 6 per room
  dust:[{x,y,sx,sy,room}],                     // sx,sy = where Dasha stands
  hedge:[{x,y,sx,sy}], seats:[{id,x,y,room,dir}], hides:[{id,x,y,room,tell:'feet'|'giggle'|'lid'|'curtain'}],
  disguise:{palm:{x,y,room}}, cosy:[{id:'rug',x,y,room}], vase:{x,y,room,cat:[x,y]},
  slots:{lamp:[x,y],geran:[x,y],mug:[x,y],garland:[x,y,w],catbed:[x,y],radio:[x,y],cuckoo:[x,y]},
  start:[200,560], entry:[200,600], rug:[x,y],  // entry = where people come in; rug = where Gloria faints
  windows:[{x,y,w,h,room}], lamps:[{x,y,room,floor:[x,y],r:96}] }
```

Walking (`sim/world.js`): straight inside a room; between rooms, door to node, shortest way through `links`, node to door.

```js
SN.world.room(P,x,y)          // id of the room or corridor 'hall'
SN.world.route(P,a,b)         // [{x,y,link?}]
SN.world.dist(P,a,b)
SN.world.spot(S,near,room)    // a free spot or null
```

`SN.place` art half, in `<id>.art.js`:

```js
SN.places.mansion.art={
  base(x,opt){},   // everything fixed, transparent window holes, bleed included; opt.variant, opt.rnd (seeded)
  front(x,opt){},  // what hangs or stands in front
  sky(x,S,L){},    // drawn every frame under the base, through the holes; also passing scenery
  live(x,S,clock){},             // up to 12 small moving details, drawn after the base
  station:{table(x,S,st,clock){}} // overrides of shared furniture
}
```

---

## 4. Simulation

### State

```js
S={ id, spec, P,                       // day id, day spec, place
  t, tod, phase:'day'|'evening'|'bed'|'over', held:0,          // held>0: clock and world paused (scene, mini-game)
  rnd, relaxed, tools:{shoes:0..3,...}, home:{lamp:1,...},
  n:{x,y,path,dir,mv,ph,carry:null|{k,n,list},job:null|{thing,sec,t,fn,anim},anim,boost}, who:'dasha',
  q:[thing], items:[thing], npc:[thing], st:{id:thing}, pops:[thing],
  left, total, coins, scan,            // left = everything still to do today, scheduled trouble included
  chain:{n,gap,best,full}, rooms:{id:{n,shineAt,warm}}, stats:{}, goal:{k,n,have,ok},
  dark:0..1, tilt:-1..1, rain:0..1, noise:null|0..100, cosy:null|{have,need}, vase:patches,
  m:{}                                 // each mechanic's own state under its name
}
thing={ id, type:'item'|'station'|'npc'|'pop', k, x,y, room, v, born, need, ring:0..1, bubble:'icon'|null }
```

`npc` adds `who, path, mv, ph, dir, anim, face, busy, asleep, sp`. Characters: `dasha gloria rex max ruby coco tim violetta zoya captain raisa cameraman editor guest1..guest7 biscuit baron oscar bosun hen1..hen5 robot`.

### Calls

```js
SN.sim.begin(spec,{seed,relaxed,tools,home,vase}) -> S
SN.sim.step(S,dt)                    // dt at most .05
SN.sim.tap(S,x,y,rad)                // rad = 24 css px in units; does the right thing, returns the thing or null
SN.sim.swipe(S,x,y)                  // adds messes only
SN.sim.at(S,x,y,rad)                 // what is there
SN.sim.unqueue(S,index)   SN.sim.clear(S)
SN.sim.act(S,who,thing)              // [seconds, effect, anim] | 'reason' | null   (as in version 1)
SN.sim.spawn(S,kind,{near,room,v})   // -> thing | null
SN.sim.pay(S,n,thing)   SN.sim.chore(S,thing)     // chore = finished: chain, room, coins, events
SN.sim.hold(S) / SN.sim.free(S)
SN.sim.result(S) -> {star,moon,heart,time,coins,bonus,scan,tree,disguise,find,stats}
```

**Who wins a tap.** For each thing: distance to its body circle and to its bubble (radius 16), minus the radius, take the smaller; within `rad` the smallest wins. Order on a tie: instant things, needs, messes, stations. Stations with nothing to do now stay tappable (they answer with a reason), except clean beds, tub, vanity, bowl.

### Kinds and mechanics

```js
SN.item('toys',{sec:.7,anim:'kneel',pay:2,noise:3,hands:0});
SN.item('clothes',{take:'clothes'});                       // picked up, not cleaned
SN.station('washer',{act(S,who,st){},step(S,st,dt){},init(S,st){}});
SN.mech('vase',{
  on(spec){return spec.vase>0},     // is it used today
  init(S){}, step(S,dt){},
  left(S){return n},                // its share of S.left, scheduled things included
  tap(S,thing){return true},        // instant actions; true = handled
  act(S,who,thing){},               // undefined = not mine
  ready(S){return true},            // false keeps the day open
  chore(S,thing){}, evening(S){} });
```

Rules: a mechanic keeps its state in `S.m.<name>`; it talks to others only through `S` fields named above and events; it never edits another file's table. It must work headless and with any subset of other mechanics.

### Trouble

`left` at the start = messes there + everything scheduled. It only falls (a tantrum's toys and a robot's spoils are the exceptions; count them when they appear). If nothing is open and something is scheduled, the next item starts within 1.5 s. At most 14 open messes and 3 waiting needs (2 in chapter 1); more wait their turn.

### Events (`SN.emit`, always with `S` first in data as `{S,...}`)

`begin, queue{thing}, unqueue, refuse{why,thing}, start{thing,sec}, chore{thing,coins,note}, pick{carry}, drop{carry}, chain{n}, chainfull, shine{room}, need{npc,kind}, soothed{npc}, tantrum{npc}, machine{st,state}, burn, serve, eat, vase{state:'warn|saved|broken'}, feet{ok}, pap{state}, disguise{id,state}, swell{dir}, gull{state}, rain{on}, dark{on}, stop{on}, inspect{room,ok}, robot{ate}, correct{ok}, cosy{have}, guest{state}, stir{level}, tree{state}, hen{home}, helper{who,state}, find{id}, bark{who,key}, soon{ev}, mini{id,opts,done}, scene{id,done}, faint, evening, wish{npc,kind}, asleep{npc,left}, over{result}`.

`mini` and `scene` hand over a `done(result)` function. When nobody listens (headless), the engine calls it itself with an average result.

### Day spec

```js
SN.day({ id:'d13', n:13, ch:2, place:'yacht', tod:[0,.8],
  cast:['gloria','rex','max','ruby','coco','biscuit','baron','captain'],
  start:{clothes:4,toys:2,puddle:1,beds:2},
  spawn:{n:7, every:10, kinds:['clothes','toys','sand']},
  need:{coco:1, bored:1, pets:1},
  meals:[{at:15,recipe:'macaroni'}],
  coffee:1, paps:0, vase:1, disguise:'sail', helpers:null,
  events:[{at:30,ev:'rain'},{at:70,ev:'rain'},{at:20,ev:'swell',every:28}],
  bed:{wishes:2, lullaby:0, scarf:1},          // bed:null = nobody to put to bed
  heart:{k:'drywash',n:0}, find:'sock2', star:140, lim:322, chapterTools:3,
  scene:{pre:null,mid:null,post:null}, mini:null, x:{}  // x = settings only this day's mechanic reads
})
SN.days                 // array in order; SN.day.get(id); half-days 'd8h','d20h'
SN.day.endless(place,n,rnd) -> spec
```

---

## 5. Save

```js
SN.save.load(storage)  -> data     // never throws; takes localStorage or a plain object with getItem/setItem
SN.save.d                          // the live data
SN.save.write()
SN.save.sync()          // another tab played on: take its save; true when it did
SN.save.check(obj) -> clean data   // wrong types fall back field by field
SN.save.fromV1(obj) -> data        // table in DESIGN 12
```

```js
{ v:2, done:12, half:{d8h:1}, days:{d1:{s:1,m:0,h:1,t:102,n:3}}, coins:0,
  tools:{shoes:0,mop:0,wash:0,cook:0,arms:0,beans:0}, home:{}, kerchief:'dots', kerchiefs:{},
  finds:{}, photos:{}, tricks:{}, papers:[], mem:{}, vase:0, best:{}, seen:{},
  relaxed:null, music:1, fx:1, lang:null, ded:'', flags:{end:0,frame:0,v1:0} }
```

Written after each day, purchase and setting. Before writing, the last good text goes to `starlight-nanny-2b`. A save that fails to parse is replaced by the copy, then by version 1's save, then by a new one. `starlight-nanny` is never written.

```js
SN.save.code() -> 'A4Ef...'        // the save for another phone, about 60 letters and digits; best times and tries stay behind
SN.save.read(text) -> {d} | {why:'empty'|'bad'|'new'}     SN.save.bring(d)   // d takes the place of the game, which is put aside
SN.save.kept() -> data | null      SN.save.undo()                            // the game put aside ('starlight-nanny-2old'), once
```

The lists in `save.js` that the code is built on are a format: changing or reordering them needs a new `VER`. New things in the save need no change there. `seen['x-...']` (what this phone was asked or told) never travels.

---

## 6. Drawing kit

```js
SN.mix(a,b,t) SN.dk(c,t) SN.lt(c,t) SN.alpha(c,a)
K=SN.kit:
 lin(x,x0,y0,x1,y1,...[stop,col])  rad(x,cx,cy,r,...[stop,col])
 path(x,d,fill,stroke,lw)  rr(x,X,Y,w,h,r,fill,stroke,lw)  el(x,cx,cy,a,b,fill,stroke,lw)
 soft(x,d,col,w,a)  contact(x,cx,cy,a,b,al)  grain(x,X,Y,w,h,a)  glow(r,col) -> sprite
 box  wall  panelling  boards  tiles  carpet  cloth  curtain  windowFrame  shelf  books  frame(picture)
 plant  leaf  lamp  metal  glass  knit  log  brick  snow  water
 // each: (x, X, Y, w, h, {col, col2, rnd, ...})
SN.spr(key,w,h,ax,ay,paint) -> sprite   // painted once at SN.view.q; ax,ay = anchor in units
SN.put(x,sprite,X,Y,{sx,sy,rot,a})
SN.spr.free(prefix)                     // when leaving a place
```

Sprite keys start with their owner: `cast/`, `item/`, `st/`, `mansion/`...

## 7. People, things, light

```js
SN.cast.draw(x,who,X,Y,{k:1,dir:1,anim:'idle',ph:0,p:0..1,face:'smile',look:[dx,dy],hold:carry|null,tool:'mop'|null,outfit:{kerchief,hat,moustache,coat},shadow:true})
SN.cast.H(who)                          // height in units, for bubbles
SN.cast.portrait(canvas,who,{face,k})
SN.animals.draw(x,who,X,Y,{anim,ph,p,dir,k,wear})
SN.items.mess(x,k,X,Y,{v,age,glint})  SN.items.held(x,carry,X,Y)  SN.items.icon(x,name,X,Y,size)
SN.items.bubble(x,X,Y,icon,{ring,col,shape})   SN.items.iconURL(name,px)  // for DOM
SN.stations.draw(x,S,st,clock)          // place override first, then shared; k = kind + state
SN.home.travel(x,S,clock)  SN.home.room(x,save,opt)
SN.light.at(tod) -> {amb,win,winA,sun,lamp,sky:[a,b,c]}
SN.light.build(S,P)  SN.light.multiply(x,S,P)  SN.light.glow(x,S,P,clock)
SN.fx.add(kind,X,Y,opt)  SN.fx.word(text,X,Y,col)  SN.fx.step(dt)  SN.fx.draw(x)
```

`ph` is an angle that grows with distance walked; `p` is progress of a one-off action. Drawing never changes `S`.

`SN.render.frame(x,S,clock)` follows the six steps of DESIGN 10.3. Sort key = y of the feet; things on walls use the y of the furniture below them plus .2.

Day 40 and helpers: the renderer draws whoever is in `S.npc` with their `anim`; there is nothing special about Dasha except the queue marks.

## 8. Sound

```js
SN.LULLABY=[['A4',1],['D5',1],...]      // 33 notes, in js/audio/score.js
SN.audio.unlock()                       // in the first tap
SN.audio.track(name,{fade})             // title mansion yacht villa train granny winter night tender comic sneaky triumph storm hush finale none
SN.audio.mood({busy,coffee,tod,dark,cosy,asleep})   // call freely; takes effect at the next bar
SN.audio.fx(name,{v,semi,pan})   SN.audio.loop(name,on)
SN.audio.chime(i)                       // note i of the lullaby
SN.audio.say(who,length)                // murmur
SN.audio.set({music,fx})   SN.audio.stats() // {voices,late}
```

`sfx.js` subscribes to the events itself. Before `unlock`, everything is silent and safe.

## 9. Scenes and mini-games

```js
SN.scene.play(id,done)   SN.scene.photo(x,id,w,h,{full:0..1})      // full: 0 official crop, 1 slid to Dasha
SN.scenes[id]=[ { back:{place:'mansion',room:'nursery',zoom:1.8,at:[91,130],variant} | {paint(x,clock){}},
   tod:.9, light:{lamps:1},
   cast:[{who:'dasha',x:180,y:400,k:2.2,dir:1,anim:'tea',face:'tired',hold:{k:'mug'},from:[x,y]}],
   props:[{draw(x,clock){},x,y,z}], move:{pan:[8,0],zoom:1.04}, fx:'rain', sfx:'page', music:'tender',
   text:'scene.s04.3', style:'letter'|'speech'|'telegram'|'none', wait:0 } ]
SN.mini.open(id,opts,done)              // done({score:0..1,...})
```

Scene pictures are 400 x 460 units on their own canvas.

## 10. Flow and test hooks

`SN.flow`: title → (first time) clock choice → room → day card → scene pre → play → evening card → scene post → room. Back button of the browser is not used. Leaving the page during play pauses.

`SN.test` (always present, harmless):

```js
SN.test.still(id,{t:45,seed:1,lang:'ru',tod,relaxed,think:.8})  // plays headless to t, then draws one frozen frame
SN.test.screen('title'|'room'|'map'|'shop'|'album'|'card'|'evening'|'pause',args)
SN.test.scene(id,panel)  SN.test.mini(id)  SN.test.unlockAll()  SN.test.errors // caught errors
```

`?lang=en&day=d13` also work. Further screens for tests: `settings tips old ded look tuesday week code move bring moved home`.

Day 40 ends in another order: s27, credits, evening card, room. A scene that is still owed because the page was closed after a day is shown at the next Play. `SN.env` {ios, icon, app, safari} says where the page is open.

---

## 11. Speed and memory rules

1. Per frame: no `Path2D`, no gradients, no `measureText`, no arrays of objects created in loops. Everything rich is a sprite.
2. Allowed live drawing: rings, faces (at most 6 strokes each), floating words from cached sprites, particles as sprites.
3. Two full-field blends at most (`multiply` light map, `screen` shafts); draw shafts per window, not full field.
4. Canvas pixels: `dpr = min(devicePixelRatio, sqrt(2.6e6/(vw*vh)))`. `SN.view.q = k*dpr`, at most 2.75. Repaint sprites only if `q` changes by more than 8%; Safari's bar sliding must not repaint anything.
5. Memory: main 10 MB, base 12, front 12, second villa base 12, sprites at most 45, scenes and photos 12. One place in memory at a time. Freed canvases get `width=0`.
6. Painting a place: at most 900 ms on the test machine, done behind the day card, in slices of at most 60 ms if a scene is playing.
7. First picture within a second: `core`, `kit`, `cast`, title painting only; other places are painted when needed.
8. If the average frame is over 20 ms for 2 s: first drop half the `live` details, then lower the pixel cap to 1.6e6. Never drop the light.
9. Total download about 2.1 MB (0.8 MB gzipped), fonts excluded.
10. **No flicker.** Setting a canvas's `width` or `height` empties it: do it only in the task that paints the whole picture right after. The main canvas is resized by `apply()` in `main.js` alone, at the head of the one animation frame. It has a size in px and is never stretched; the stage crops it. A height that slides (Safari's bar) moves nothing: the picture is laid out for `100svh`, the canvas is `100lvh` tall, and only a height that stood still for 200 ms counts. No CSS transition, opacity or `will-change` on anything that lies over the whole canvas while playing; one picture melts into the next inside the canvas. A page after a page and a card after a card replace each other in one frame.

Measured for reference on the test machine (software drawing, 1090x1690 px): base picture 0.7 ms, light map `multiply` 8 ms, a second full blend 8 ms, 60 sprites 0.8 ms, 150 rotated puppet parts 7 ms. Version 1's day 12 takes 19.9 ms. Budget for version 2: **script time per frame at most 4 ms, with drawing flushed at most 34 ms** on that machine. A phone's GPU does the blending almost for free.

---

## 12. Tests

Run everything with `bash tests/all.sh`; it stops at the first failure. Chrome: `/usr/bin/google-chrome` through Python Playwright, fonts blocked with `route('**/fonts.g*', abort)`, one browser at a time.

| File | Owner | Checks |
|---|---|---|
| `load.js` | A1 | Loads all `data-sim` files into Node in page order |
| `unit.js` | B1 | Walking, queue, carry, laundry, dinner, baby, bedtime, B1-B10 of the audit |
| `mech.js` | C1, C2 | One scripted case per mechanic: appears, handled, missed, day can always end |
| `save.js` | A1 | Every row of `docs/CORPUS.md`, 200 random damaged saves, migration table, version 1 key untouched |
| `text.js` | A3 | Every key used exists in both languages, no Latin letters in Russian or Cyrillic in English, lengths (bark 38, button 18, day title 30), no repeats |
| `place.js` | B2 | For each place: every station and spot reachable, spots 36 apart, no two hit areas nearer than 30 at their centres, all stations its days need exist |
| `bot.js` | B1, D4 | Automatic player: `node tests/bot.js [day] [--think 1.2] [--runs 6]`; table of times against par; every day finishes, with and without the clock |
| `shots.py` | A1 | Screens to `/tmp/starlight/shots`: `shots.py d5 --t 40 --tod .7 --size 390x664 --lang ru` |
| `play.py` | C3 | Real taps on a real page: day 1 and day 2 from the title to the evening card, no console errors |
| `flicker.py` | C3 | Looks at every frame of busy days, sliding browser bars and all screens: no empty canvas, no brightness that jumps for one frame; `--keep` saves the bad ones |
| `swipe.py` | C3 | A sideways slide never leaves the page; the lists scroll under a finger |
| `cover.py` | C3 | While pages change, one of them always covers the picture |
| `perf.py` | B2 | The budgets of section 11, busiest day of each place |

---

## 13. Reuse from version 1

Keep: the `act` contract, station logic for laundry, warmer, coffee, bin; the baby, pet and photographer timers; the day texts that are still true; `dvh` stage sizing, safe areas, tap handling, `prefers-reduced-motion`, the `visibilitychange` pause, gesture blocking; day 1-12 jokes and headlines where DESIGN does not replace them. Rewrite: all drawing, all sound, geometry, saving, screens. 
