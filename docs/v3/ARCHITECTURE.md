# Version 3: architecture

Plain files, classic scripts, one global `SN`, no build step, no libraries, no network. Lives in `v3/`, served at `/starlight-nanny/v3/`; must also run from `file://`. **Nothing outside `v3/` and `docs/v3/` is touched, and `v3/` loads nothing from outside itself** (what is reused is copied). Save key `starlight-nanny-3`; version 2's key is only read (DESIGN 12).

```
 data, text -> sim --events--> render, fx, audio, hud
                ^                                |
                +---- refs from render.pick <- input (main)
```
The simulation knows cells and things, never pixels, sound or page. Drawing reads the state and never changes it.

---

## 1. Files

`S` = loaded by Node too (`data-sim` on the script tag): no `document`, `window`, canvas, audio, timers, `Math.random`, `Date`.
Every file: `(function(SN){'use strict'; ... })(globalThis.SN=globalThis.SN||{});` Load order = this table, `main.js` last. One `?v=N` on every tag.

| File | S | Contents |
|---|---|---|
| `index.html` | | skeleton of the page, all tags from the first hour |
| `icon-180.png` | | for the Home Screen, made by `tests/icon.py` |
| `css/style.css` `fonts/*` | | Rubik and Caveat copied, all interface styles |
| `js/boot.js` | | copy of version 2: a file did not arrive → reload once, then say so |
| `js/core.js` | S | maths, `rng`, events, language; copied and cut |
| `js/save.js` | S | small: load, check, write (section 7) |
| `js/text.js` | S | the block of DESIGN 11 |
| `js/data/house.js` | S | `SN.house` (section 3) |
| `js/data/levels.js` | S | `SN.levels` (DESIGN 9) |
| `js/data/tune.js` | S | every number of DESIGN 7 and 8, nothing hard-coded elsewhere |
| `js/sim/nav.js` | S | grid, doors, A*, distances |
| `js/sim/engine.js` | S | state, step, queue, jobs, hands, chain, score, end |
| `js/sim/chains.js` | S | bins, laundry, dinner, baby, coffee, leak |
| `js/sim/family.js` | S | ideas, dust, catching, strolling, fights, eating |
| `js/art/iso.js` | | projection, brushes, sprite cache, glow, registry of the furniture (`SN.furn`) |
| `js/art/shell.js` | | floors, rugs, walls, windows, garden, kerbs |
| `js/art/furn-a.js` | | kitchen, bath, laundry, nursery, small things |
| `js/art/furn-b.js` | | living room, bedroom, plants, piano, aquarium, bins |
| `js/art/people.js` | | skeleton, poses, looks, baby, tools in hand |
| `js/art/items.js` | | floor messes, badges, icons, dust, arrows, tool icons, portraits |
| `js/fx.js` | | particles, words, win wave |
| `js/render.js` | | camera, order, frame, `pick`, edge arrows |
| `js/audio/synth.js score.js sfx.js` | | DESIGN 13 |
| `js/ui/hud.js` | | bar, gauge, menu pill, clear button, hint plate |
| `js/ui/screens.js` | | all cards |
| `js/main.js` | | loop, sizes, fingers, flow, test hooks |
| `tests/*` | | section 9 | as named there |


---

## 2. Core

```js
SN.clamp lerp ease.io|out|back  SN.rng(seed)->fn  SN.on(name,fn)->off  SN.emit(name,data)  SN.fail(e,where)  SN.errors  SN.strict
SN.lang 'ru'|'en'   SN.text({key:[ru,en]})   SN.t(key,{n})   SN.has(key)
SN.calm                       // less motion
SN.HW=24; SN.HH=12
SN.P(gx,gy,z=0) -> [X,Y]      // units.   SN.G(X,Y) -> [gx,gy] on the floor.   SN.hash(text) -> number
```

## 3. House

```js
SN.house={ W:28, D:21,
  rooms:[{id,x0,y0,x1,y1}],                       // cells, inclusive
  low:[[axis,line,from,to]], front:[...],         // axis 'x': on the line gx=line, along gy from..to (to excluded)
  f:[{id,kind,x,y,w,d,h,face:'S'|'E',use:[[gx,gy]],mess:null|{group,sec,pts},seats:[{x,y,z,from:[gx,gy],face}]}],
  byId:{}, stroll:[[gx,gy]], hidden(gx,gy)->0..1 }   // hidden: how much of a floor mess in this cell stands behind furniture or kerbs
SN.levels.l1={ id:'l1', n:1, cast:['mark','lina'], cam:[gx,gy], start:[gx,gy], perfect,limit, first,every:[a,b],tell,made,
  floor:{rubbish:[[gx,gy]],puddle,clothes,toy}, dirty:['sofa',...], ideas:{mark:['arm','sofa',{k:'rubbish'}],...},
  needs:[{at:24,kind:'bottle'}], patience:30, leak:null|{at,every,max,near:[gx,gy]}, fights:[60,120], dinner:0|1 }
```
Cells are given by their corner; somebody "in" cell a,b stands at a+.5,b+.5. Floor messes lie at the middle of their cell.
**All `x,y` in the state (`n`, `ppl`, `items`, `seat`, `fight`) are points, cell corner + .5; `path`, `use`, `from`, `floor`, `stroll` are cells.** `SN.nav` takes both and rounds down. Whoever drops something on the floor (family, leak, fight) takes a cell with `hidden < .4`: a third of the free cells cannot be seen. `SN.levels.order=['l1','l2','l3']`. Some floor messes of DESIGN 9 were moved for this reason; `data/levels.js` is what counts.

## 4. Simulation

```js
S={ id,lv,t,clock,limit,perfect,easy,up:{shoes,mop,wash,coffee}, rnd, phase:'play'|'won'|'lost',
  n:{x,y,a,path:[[gx,gy]],mv,ph, job:null|{ref,sec,t,anim,tool,group}, hold:null|{k:'bag'|'nappy'|'clothes'|'wet'|'dry'|'food'|'dish'|'dishes'|'bottle',n}, boost, idle},
  q:[ref], f:{sofa:{id,dirty:0|1,by:who|null,state:null|'run'|'ready'|'cook'|'full'|'eat'|'dishes'|'warm',t,sec,next:0|1,ask:null|icon}},   // next: glows yellow; ask: a violet badge with this icon (SN.items.ICONS), e.g. the fridge
  items:[{id,k,x,y,v,born}],                                  // k rubbish|puddle|clothes|toy; v 0..3 looks
  ppl:[{who,x,y,a,path,mv,ph,anim,seat:null|{x,y,z},dust:null|{t,sec,for:ref,held:0|1},good,fight:0|1}],
  baby:{need:null|{kind,t,sec,late:0|1},mood:'sleep'|'sit'|'call'|'cry'|'happy'},
  leak:0|1, fight:null|{x,y,t,sec,who},                       // drawn as badge over the basin and as a cloud
  chain:{group,n}, score, made, left, left0, order, stats:{caught,chains,...} }
ref={type:'f'|'item'|'who', id}                                // who: 'button' or a member of the family
```
The thing she walks to is `q[0]`; when the work starts its ref moves from `q` to `n.job.ref` (both glow white-gold, only `q` has numbers). Badges come from the state by themselves (`render.js`): `baby.need`, `ppl[].dust`, `fight`, `leak`, `f[].ask`; `f[].state` `ready full dishes` = turquoise with a picture, `run cook warm` = turquoise clock with `t/sec`.
`a` = angle on the grid (0 = towards gx+, PI/2 = towards gy+). `ph` grows with the way walked (2 PI per cycle).

```js
SN.sim.begin(level|id,{seed,easy,up}) -> S
SN.sim.step(S,dt)                       // dt <= .05; the page cuts longer frames into pieces
SN.sim.tap(S,ref) -> {ok:true,at:indexInQueue} | {ok:true,off:true} | {ok:false,why:'nothing'|'full'}
SN.sim.clear(S)
SN.sim.useful(S) -> [ref]               // everything somebody could tap now with a use; for pick, arrows, bot
SN.sim.hint(S) -> ref|null              // a sensible next tap (bot, idle wave)
SN.sim.result(S) -> {won,clock,perfect,star,score,bonus,coins,stats}
SN.nav.path(from,to,{others}) -> [[gx,gy]]|null   SN.nav.dist(from,to)   SN.nav.free(gx,gy)   SN.nav.near(from,cells) -> the cell reached first|null   SN.nav.room(gx,gy) -> id|null
                                        // path: cells after the start, [] if already there
SN.chains={begin(S),step(S,dt)}   SN.family={begin(S),step(S,dt)}   // called by engine.js; begin before left is counted
SN.job(kind,{can(S,ref),sec,anim,tool,group,done(S,ref)})      // table of all work; chains.js and engine.js fill it
```

**Path search:** A* on cells, 8 directions; a diagonal only if both straight neighbours are free and no kerb lies between. After it, a straight-line pass removes needless corners. A target cell that is taken by the family is still valid.

**Events** (`SN.emit`, always with `S`): `begin queue{ref,n} unqueue{ref} clear refuse{why,ref,k} start{ref,sec,group} done{ref,group,pts,n} pick{k,n} drop{k} lastcloth chain{n,ref} all{group} bonus{sec} penalty{sec,why} dust{who,ref} settle{who,ref} catch{who,ref} fight{state:'on'|'peace'|'lost',at} need{kind,state:'on'|'cry'|'ok'|'late'} machine{id,state:'run'|'ready'|'empty'} meal{state:'cook'|'ready'|'smoke'|'serve'|'eat'|'dishes'|'end'} coffee{state:'full'|'drink'|'end'} leak{state:'on'|'drip'|'fixed'} hint{id,ref} left{n} over{won,result}`. Names are fixed; adding data is allowed, renaming is not.

## 5. Drawing

```js
SN.iso: INK mix lt dk al grad poly rr el path face box(x,X,Y,Z,w,d,h,o) onL onR onT floorShadow     // o: c,r,top,left,right,line,lw
                                         // path('M0 0L..Q..z') -> fn(x): prepared once, instead of Path2D
SN.spr(key,w,h,ax,ay,paint(x)) -> sprite    SN.spr.q  .free(prefix)  .bytes()     // painted when first needed, again by itself after a change of density
SN.put(x,s,X,Y,{a,sx,sy})                // under any transform
SN.blit(x,s,X,Y,alpha)                   // inside a frame: units of the house, laid on whole device px, no translate of your own. Replaces putIn
SN.glow(sprite,colour,thin) -> sprite    // the sprite needs 14 units of air round the drawing (thin: 7); a tight one (s.tight, all furniture) has 1 and the glow brings the rest
SN.shell.steps=[fn(x),...]               // the world picture in pieces under 30 ms each, units of the house: garden, floors, rugs, back walls, shadows
SN.shell.world(x)  .shadows(x)
SN.shell.kerb(x,k)                       // one kerb run k={x,y,w,d,h}, painted live in every frame: at most 4 flat paths, points kept on k.g
SN.furn[kind]=function(x,o,v){}          // origin = the piece's back cell corner; o = house entry; v={dirty,state,look 0..3}
SN.furn.states[kind]=['run',...]         // states of f[id].state with a picture of their own (v.state); all others show the clean one
SN.furn.air[kind]=[left,top,right,bottom]   // units the drawing leaves its box w x d x h; default 6,10,6,6. `shots.py edges` lists what is cut off
SN.furn.live[kind]=(x,o,S,clock)         // optional small movement on top, same origin: fire, screen, bubbles, drum, steam; at most 6 paths, no SN.blit
SN.furn.inside[kind]=(x,o,S,clock)  SN.furn.front[kind]=(x,o,v)    // crib: the baby, then the rails in front of her
SN.furn.variants(o) -> ['clean','dirty',...states]    SN.furn.variant(o,f) -> which one    SN.furn.sprite(o,variant)
SN.people.draw(x,who,X,Y,{a,anim,ph,p,hold,tool,z,face,clock})    // X,Y the feet on the floor; ph radians; p 0..1 of the job; z height of the seat;
                                         // face 'smile'|'worried'|'cheeky'|'sad'. who 'button': anim = S.baby.mood, at:[gx,gy] inside the crib
SN.people.H[who]    SN.people.POSES    SN.people.portrait(canvas,who,face)
SN.items.mess(x,item,queued)  .prepare() -> [fn]  .dust(x,X,Y,u,clock)                                   // units
SN.items.badge(x,X,Y,icon,{ring 0..1 gone|-1,col,hop:clock|-1 gold and hopping: the next step}) .icon(x,name,X,Y,size) .tick(x,X,Y,n,size) .arrow(x,X,Y,angle,icon,col,n,size) .next(x,X,Y,clock) .ICONS   // css px
SN.fx.add(kind,X,Y,opt) .word(text,X,Y,{col,big}) .win(X,Y) .step(dt) .draw(x) .words(x) .clear()     // positions in units; draw stands on units, words on css px
                                         // fx.js listens to the events itself; SN.render.at(S,ref) tells where
```

**Frame** (`SN.render.frame(x,S,clock)`), six steps:
1. world picture: one `drawImage` with a source rectangle;
2. floor messes (glow and picture are one sprite), then white ring of the nanny;
3. furniture and kerbs that touch the view, in the fixed order; glow under its piece (red, yellow or white-gold);
4. people from back to front (`gx+gy`). After each one: everything in front of him is drawn again inside his rectangle (56 x 104 units: 28 to each side of the feet, 88 up, 16 down, plus the height of the seat; **snapped to whole device pixels**; a clip, so that live details and the baby come again too). What a tool or a pose shows outside of it is never covered, sprites only, no glow. Somebody on a seat is drawn like everybody else, only the piece he sits on is left out of what covers him;
5. dust clouds, tool sparks, `fx`;
6. badges, progress ring, ticks, edge arrows, words: in css px, so they do not change with the zoom.

One sign per thing: a next step (or a hint) that has a badge makes the badge hop in gold, only without one the yellow arrow comes; a queue number sits on the corner of the badge. A badge of a thing in view (or up to 34 px outside) stays in view and out from under the menu pill (`TABX TABY` in `render.js` = its size in `style.css`). Edge arrows are small (nanny .88, needs .84, messes .72) and only for what is more than 34 px outside. A piece that was cleaned snaps into place in .42 s (`render.js` listens to `done` and `settle`; only the picture, the rules know nothing of it).

**Limits of the camera** (`set()` in `render.js`, every way of moving goes through it; units, `hw` and `hh` half the view): `x` from `-540-left/k+hw` to `705+right/k-hw` (or 84 if the house is narrower than the view); `y` from `top+hh` to `bot-hh`, where `top=|x|/2-178` and `bot=(x<168 ? x/2+504 : 672-x/2)+60` follow the diamond of the house, and at least 40 to each side of their middle. The world picture is the outer limit. `fingers.py` checks that every piece, its sign and every free cell can still be brought clear of menu, gauge, broom and bar.

**Edges of the phone.** `#safe` carries the four safe areas as padding; `apply()` in `main.js` puts them into `SN.cam.top left right` (the bottom belongs to the bar). Signs, edge arrows and the pointer of the hints stay inside them. `tend()` also asks for them when they change without a change of size.

**What a tap means** (`pick`, instead of the strict order of DESIGN 3.3): badges (24 px), people in dust (26) and floor messes (24) compete by distance, a badge counts 10 px nearer, a person 8; furniture right under the finger beats a floor mess more than 13 px away; then the nearest outline within 8 px, then anything within 28. Checked by 60 aimed taps at 375x553 in `fingers.py`.

**Fixed order.** All furniture and all kerb runs are boxes. Box A stands behind B if `A.x+A.w <= B.x+.13` or `A.y+A.d <= B.y+.13`; only pairs whose screen rectangles meet are compared; depth-first sort, once at the start. A person is behind a box if `x <= box.x` or `y <= box.y`, unless he is also past its far side. A kerb run is one box.

```js
SN.cam={x,y,k,base,z,vw,vh,play,ch,top,left,right,dpr,ox,oy,K,OX,OY}    // x,y centre in units; k=base*z css px per unit; css px = (X-x)*k+ox; K,OX,OY the same in device px
SN.render.prepare(tell(0..1)) -> Promise // world picture, sprites, red glows; in slices. Other glows are dyed when first needed
SN.render.frame(x,S,clock)
SN.render.pick(S,cssX,cssY) -> ref|null  // DESIGN 3.3        .arrow(cssX,cssY) -> [gx,gy]|null   an edge arrow lies there: glide to it
SN.render.settle()                       // camera back inside its limits; main.js calls it before each frame. The world may end behind the bar of the game, only while SN.hud.on
SN.render.busy                           // prepare is running: do not paint rooms on cards now
SN.render.fit() -> true: prepare again   .center(gx,gy,glide) .pan(dx,dy) .fling(vx,vy) .zoom(factor,cssX,cssY) .free() .camera(S,dt,secondsSinceTouch)
SN.render.at(S,ref) -> [X,Y]             // top middle of a thing, units. ref {type:'who',id:'dasha'} works here
SN.render.mark=ref|null                  // the bouncing yellow arrow of a hint     .bare=1: no signs     .low: 0|1 no live|2 coarser from the next level on (then .coarse)     .red: colour of the setting
```

**Resolution.** World picture 1460 x 930 units (X -640..820, Y -230..700) at `q = min(k*dpr, 2.57, sqrt(9e6/(1460*930)))`. Sprites at `min(k*dpr, 2.6)`. Pinch zoom never repaints anything. Turning the phone repaints only if `k*dpr` changes by more than 8%, behind a card.

## 6. Interface and flow

```js
SN.hud.show(on) .on .update(S,dt) .hint(text|null) .height() -> css px of the bar with the safe area under it (asked at every change of size)
SN.screens.title({play,levels,settings,lang,star}) .write({text,earlier},done(text)) .story(ids,done) .level(id,go) .result(r,{next,again,shop}) .over({again,easy}) .shop(back) .levels(back,go) .settings(back) .pause({resume,restart,home}) .dedication(text,done) .hide()
SN.flow={title,enter,story,start(id),pause,over(result)}     // title → opening (once) → level card → play → result → shop → story → next level ... → end → dedication → title
```
`SN.flow` also has `mode` (`load title card play end pause still stopped`), `S`, `play`, `drift`, `end`. Two events of the interface: `setting{k}` after a change in `SN.save.d`, `buy{k}`. Elements main.js needs: `#stage #g #hud #screen #safe #load #wait`. `main.js` between the two FLOW marks is T5's.
Leaving the page pauses. The back button of the browser is not used. Links open without a new tab.

## 7. Save

`{v:1, lang, music:1, fx:1, easy:0, glow:'red'|'blue', ded:'', coins:0, up:{shoes:0,mop:0,wash:0,coffee:0}, lv:{l1:{t:best,star:0|1,n:plays}}, seen:{open:1,h1:1,...}}`
`SN.save.load(storage)` never throws, checks field by field, `SN.save.d` is the live object, `SN.save.write()` after every result, purchase and setting. `SN.save.gift(storage) -> {ded:string,lang:'ru'|'en'|null}` reads version 2's save, read only. Private mode: everything works, nothing is kept.
`ded`: a dedication of this game's own, one line, at most 60 characters, checked by `SN.save.words` like the one of version 2, always shown as text. Written on a card that opens when a star beside the name on the title is held for 3 s (nothing on the title says so). It wins over version 2's; empty: version 2's counts.

## 8. Rules for speed and against flicker

1. Per frame no new arrays in loops, no `measureText`, no `getImageData`, no `filter`, no `shadowBlur`, no `Path2D`. Gradients only in people.
2. Budgets on the test machine (2 cores, no graphics card, 390x664 at 3x, level 3 with 8 people): script at most 5 ms per frame, frame with drawing at most 34 ms; `prepare` at most 1.5 s; picture memory at most 90 MB (world 36, sprites and glows 45).
3. Over 37 ms on average for 3 s on the phone (a phone that saves power draws 30 pictures a second, 33 ms, and is not slow): first the `live` details stop, then at the next level the picture density falls to 2 (`begin()` sets `SN.render.coarse`, the only thing the density asks for). Never during play.
4. Setting `width` or `height` of the canvas empties it: only `apply()` in `main.js` does it, in the same task that paints the whole picture, at the head of the one animation frame there is.
5. The canvas has a size in css px and is `100lvh` high; the page crops it. The layout uses `100svh`. A sliding browser bar changes nothing; a height counts after standing still for 200 ms.
6. No transition, opacity or `will-change` on anything that covers the whole canvas during play. Pictures melt into each other inside the canvas. Card follows card in one frame.
7. `globalAlpha` is clamped to 0..1 before use (a negative value means "no change" and flashes).
8. A sideways drag must never go "back": `touch-action:none` on the canvas and `overscroll-behavior:none` on the page are not enough for Safari, only a cancelled `touchstart` is. `main.js` cancels it on the canvas, and within 24 px of the left and right edge everywhere but on `button`, `a` and `input`. Pointer events and the waking of the sound (`touchend`) go on as before.
9. Sound starts inside the first tap; the wake-up code of version 2 stays as it is.

## 9. Tests and hooks

`SN.test` (always there, harmless):
```js
SN.test.level('l3',{seed,easy,up})          // straight into play
SN.test.still('l3',{t:40,seed:1,think:.5,cam:[14,9],z:1,lang,hud:1})  // steps to t with the bot, draws one frozen frame
SN.test.sim('l3',{seed,think,easy,up}) -> result       // plays headless to the end
SN.test.screen('title'|'open'|'level'|'result'|'over'|'shop'|'levels'|'settings'|'pause'|'ded'|'write',{...})
SN.test.sheet('people'|'furn'|'dirty'|'items'|'icons') -> canvas      SN.test.view(cx,cy,k)      SN.test.errors
SN.test.ready                               // Promise: all pictures are there. Wait for it first
SN.test.edges() -> ['sofa dirty: top +3']    // sprites that are cut off      SN.test.calmly=true: never go coarser
```
In Node: `const SN=require('./load.js')()`, then `SN.sim` with refs. `?lang=en&level=l3&seed=1` work in the address.

| File | Checks |
|---|---|
| `load.js` | files, order, wrapping, same `?v=`, forbidden words in `S` files, **no address outside `v3/`, none of version 2's keys written** |
| `house.js` | no overlap, every free cell and every `use` cell reached, distance of messes, none hidden, seats next to a free cell; `house.js map` prints the map, `-` = a mess there would be hidden |
| `rules.js` | one case for every sentence of DESIGN 7 that has a number |
| `bot.js` | plays all levels headless: `--think .5 --runs 20`; table of time, chains, caught, walking share; no level hangs |
| `text.js` | both languages complete, no Latin in Russian, no Cyrillic in English (except `ui.lang`, which names the other language), lengths |
| `shots.py` | pictures to `/tmp/sn3/shots`: `shots.py l3 --t 40 --size 390x664,844x340 --lang ru`, `sheet:people`, `edges` |
| `fingers.py` | real touches: 20 drags = 0 taps, 20 trembling taps = 20, slip, inertia, pinch, arrow, turning the phone, 60 aimed taps at 375x553, a finger from the edge, signs clear of the camera at 844x340, reach of the camera of the house, the held star and the dedication, once through all cards in both languages |
| `play.py` | real taps and drags from the title to the dedication, three sizes, both languages, no error |
| `flicker.py` `perf.py` | rules of section 8 |
| `icon.py` | B | no test: makes `icon-180.png` from the portrait of the nanny |

`bash v3/tests/all.sh`. One browser at a time on this machine: every browser test takes the lock `flock /tmp/sn3.lock`. Chrome: `/usr/bin/google-chrome` through Python Playwright.
