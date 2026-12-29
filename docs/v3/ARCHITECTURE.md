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
Every file: `(function(SN){'use strict'; ... })(globalThis.SN=globalThis.SN||{});` Load order = this table, `main.js` last. One `?v=N` on every tag. **Files of a house** lie in `js/houses/<id>/`; so houses are built side by side without touching each other's files.

| File | S | Contents |
|---|---|---|
| `index.html` | | skeleton of the page, all tags from the first hour |
| `icon-180.png` | | for the Home Screen, made by `tests/icon.py` |
| `css/style.css` `fonts/*` | | Rubik and Caveat copied, all interface styles |
| `js/boot.js` | | copy of version 2: a file did not arrive → reload once, then say so |
| `js/core.js` | S | maths, `rng`, events, language; copied and cut |
| `js/save.js` | S | load, check, write, copy (section 7) |
| `js/code.js` | S | the save as a code for another phone (section 7) |
| `js/need.js` | | fetches the pictures and music of a house when they are wanted (3.2) |
| `js/text.js` | S | the blocks 11 and 11.2 of DESIGN |
| `js/data/house.js` | S | the registry of the houses and the builder of a map: `SN.houses SN.at SN.build` (section 3) |
| `js/data/levels.js` | S | the registry `SN.levels` and levels 1 to 3 |
| `js/houses/<id>/words.js` | S | the words of the house (from the penthouse on). In `index.html`, after `text.js`, for every house that is out |
| `js/houses/<id>/data.js` | S | map, family, guests. In `index.html` for every house that is out |
| `js/houses/<id>/levels.js` | S | its levels. In `index.html` for every house that is out |
| `js/data/tune.js` | S | every number of DESIGN 7 and 8, nothing hard-coded elsewhere |
| `js/sim/nav.js` | S | grid, doors, A*, distances |
| `js/sim/engine.js` | S | state, step, queue, jobs, hands, chain, score, end |
| `js/sim/chains.js` | S | bins, laundry, dinner, baby, coffee, kettle, leak; the machines stand still in the dark |
| `js/sim/family.js` | S | ideas, dust, catching, strolling, fights, eating, the sleepwalker |
| `js/sim/calls.js` | S | the timetable: calls, wishes, runners, leaks, pets, the visitor, helper, the shop's robot, melting snow, plants that wilt in the heat (DESIGN 7.14 to 7.20) |
| `js/more/rules.js` | S | what the houses 5 to 8 add to the rules (4.1). Late: `need.js` fetches it before the first of them, never in `index.html` |
| `js/more/stage.js` | B | what they show beside furniture and people: fog, wave, gangways, the hare, the way to a place on the floor; their words and sparks (5.1). As above |
| `js/more/sound.js` | B | their instruments and effects. As above |
| `js/more/furn.js` `js/more/items.js` | | furniture, things on the floor and signs that several of these houses use. As above |
| `js/art/iso.js` | | projection, brushes, sprite cache, glow, registry of the furniture (`SN.furn`) |
| `js/art/kit.js` | | brushes `SN.kit`; building blocks for a world picture: floors by kind, rug, wall, window, picture, door, kerb, palm, tree, fence, sun, shadows; `SN.shell` |
| `js/houses/<id>/shell.js` | | the world picture of the house as a list of steps, its kerb, its weather and its hours of the day (`light`, section 5). The villa's stands in `index.html`, the others come through `need.js` |
| `js/houses/<id>/furn.js` | | its skins, its new furniture, its own things on the floor and signs (`SN.items.add`). As above; the villa needs none |
| `js/houses/<id>/cast.js` | | its people and animals. As above |
| `js/houses/<id>/scenes.js` | | the pictures of its stories: `SN.scenes[house]={'o2.1'(x,w,h){},...}`, and `over`, `ded` in place of the villa's. The court's also carries the finale, `SN.finale` (section 6). As above |
| `js/houses/<id>/music.js` | | its piece. As above |
| `js/art/furn-a.js` | | kitchen, bath, laundry, nursery, small things |
| `js/art/furn-b.js` | | living room, bedroom, plants, piano, aquarium, bins |
| `js/art/people.js` | | skeleton, poses, looks of the villa, the photographer, the courier, baby, tools in hand, `SN.people.add` |
| `js/art/faces.js` | | portraits of everybody and the heads of the large figures on the cards: one painter, a config for each person (villa and visitors here, the others in their `cast.js`) |
| `js/art/pets.js` | | the dogs, the robot of the shop (he comes along into every house); `SN.pets` |
| `js/art/items.js` | | floor messes, badges, icons, dust, arrows, tool icons |
| `js/fx.js` | | particles, words, win wave |
| `js/render.js` | | camera, order, frame, `pick`, edge arrows |
| `js/audio/synth.js score.js sfx.js` | | DESIGN 13 |
| `js/ui/hud.js` | | bar, gauge, menu pill, clear button, hint plate |
| `js/ui/screens.js` | | all cards but the two below |
| `js/ui/map.js` | | the page of the houses, postcards, travel card, present |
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

## 3. Houses and levels

### 3.1 The registry
```js
SN.houses.list=[{id:'villa',n:1,from:1,to:10,out:1},{id:'penthouse',n:2,from:11,to:20,out:1},{id:'chalet',n:3,from:21,to:30,out:1},{id:'court',n:4,from:31,to:40,out:1},{id:'steamer',n:5,from:41,to:50,out:1}]
                                                 // the only place that says which houses are released
SN.houses.later=[{id:'treetop',n:6,from:51,to:60,out:0},...]   // houses that are being built; one that is ready moves up into the list with out:1. Pages, shop and order know only the list
SN.houses.row(id) -> its row in list or later
SN.houses.add(def)                               // data.js: rows (id,kind,x,y,w,d,h,face,...use,{more}), rooms, low, front, stroll, views, mess, seats, table, family, guests, babies, pets, drips, song, dock, music, title. The first house added is the present one at once
                                                 // pets: {who:{home: cell | id of its piece, walk,run,stride, in: it wants in, not out}}; dock: cell of the shop's robot (else stroll[0])
SN.houses.byId
SN.houses.of('l12') -> 'penthouse'               // list and later
SN.at(id) -> H                                   // this house is SN.house from now on; runs all builders. Nothing if it is so already. SN.sim.begin(level) calls it
SN.at(id,lv)                                     // a level with off:[ids] or shut:[rooms] gets a map without them, made once and kept (H.variant); SN.at(id) brings the whole one back
SN.build(fn)                                     // fn(H,{same}) (same 1: the same house, only another variant: no picture need be thrown away): works out a module's tables; called at once if there is a house, and after every SN.at, in the order of the scripts
SN.levels.add('chalet',{l21:{...}})              // fills what is missing (SN.levels.fill): calls leaks fights help pets needs [], dinner 0, mood null, relax 0, patience 35, every kind of floor; id, n and house by the name. guests, wishes, runs, songs may be missing
SN.levels.order                                  // the levels of all houses in the list that are out, 1 upwards, also of those that need.js has still to bring: SN.levels[id] may be undefined. for(id in SN.levels) runs over every one that is loaded
SN.levels.stars(ids) -> n                        // old times of these levels that are good enough now get their star in SN.save.d. add() calls it and tells: event levels{house,given}; whoever hears it writes the save
SN.folk(who) -> {walk,stride,kid,beds,home}|null // family, guests and pets of the present house, else the family of another one (guests)
```
No module keeps `SN.house` or anything worked out from it in a `const` at the top: it stands in `let` and is filled in `SN.build`. A drawing or state of one house never meets another: `SN.at` frees all sprites and the world picture.

**A row's last entry may be an object**: `open:1` takes no cell and blocks nobody (door, window, picture; `w` or `d` may be 0), `z` its lower edge, `h` its upper one; `reach:1` she stands one cell off; `skin:{...}` colours. **Facing:** every kind is drawn for one side, `SN.furn.side[kind]='S'|'E'`; a row that faces the other way gets the drawing mirrored, `w` and `d` exchanged, and `box` takes the shades of the two sides the other way round (`SN.iso.flip`). Shapes tried with sofa, television, desk, fridge, sink, stove, bath, basin, dresser, changing table and coffee table: right at once; the exchange of the shades is still to be built.
The ids of what the rules know are the same in every house: `washer dryer dresser fridge stove table dishw warmer coffee basin rail iron wood hearth sack bowl kettle juicer decobox tree ward fuse phone door win1..3`. What a house does not have, the rules do without. Bins are all pieces of the kind `bin`; plants all of the group `water`.

### 3.2 Fetching
```js
SN.need(id,tell(0..1)) -> Promise<true|false>    // shell, furn, cast, music, scenes of the house, in this order, with the same ?v= as the page; false if one failed twice or was silent for 20 s twice. What has arrived is not fetched again by the next call
                                                 // houses 5 to 8: more/rules, more/furn, more/items, more/sound, more/stage (once for all of them), then words, data, levels, then the five above
```
**Guests from other houses** (level 40, the finale): `SN.need.cast([ids]) -> Promise` fetches only the `cast.js` of these houses; they stand alone, without their furniture. `main.js` asks for them from two levels before on (`hosts`), and waits at most 6 s for them behind the card that is there. Whoever does not come is not missed: `attended()` gives the rules a level without him, his ring at the door and his wish.
`index.html` carries everything of the villa and data and levels of what is out. The pictures of a house are asked for when it is entered, and quietly in advance once the last level but one of the house before has been won. The page starts in the house of `save.last`. If its files are not there after 12 s, it starts in the villa. Scripts of `need.js` carry `data-late`: `boot.js` does not take them for lost parts of the page. `travel(id,then)` in `main.js`: travel card, `need`, then `move()`: the last picture is kept at half size and stands still (`still()`), `SN.at` frees the old house, `R.prepare(tell)`, and the new house stands behind the card. She can turn back until the files are there; if they do not come, nothing has changed and the card says `way.lost`. The first time a button leads on, later it goes by itself. A page that begins in another house and gets no files begins in the villa.

### 3.3 A house
```js
SN.house={ W:28, D:21,
  rooms:[{id,x0,y0,x1,y1}],                       // cells, inclusive
  views:[{cell:[gx,gy],a}], drips:{basin:{near:[gx,gy],rooms:[id]}}, family:{who:{home,walk,stride,kid,beds}},
  low:[[axis,line,from,to]], front:[...],         // axis 'x': on the line gx=line, along gy from..to (to excluded). A fifth sign 'rope': a rail of rope, a wall for feet, not for eyes (hidden() leaves it out)
  f:[{id,kind,x,y,w,d,h,face:'S'|'E',use:[[gx,gy]],mess:null|{group,sec,pts},seats:[{x,y,z,from:[gx,gy],face,a}]}],
  byId:{}, stroll:[[gx,gy]], hidden(gx,gy)->0..1 }   // hidden: how much of a floor mess in this cell stands behind furniture or kerbs
```
All houses fill 28 x 21 cells, so camera limits, world rectangle and zoom are one for all. The left wall is `wall.L` cells long (villa 19, the others 21).
A level after `add`:
```js
{id,n,house,cast:[who],guests:[who],pets:[id],cam,start,perfect,limit,first,every,tell,made,
 floor:{rubbish,puddle,clothes,toy,sand,snow,case}, dirty:[id], ideas:{who:['sofa',{k:'sand'},{k:'song'}]},   // song: the high note, shakes the pieces H.song
 needs:[{at,kind,who:'tick'}],patience, calls:[[at,kind,place|who]], wishes:[[at,kind,who waits | the piece it is brought to]], runs:[[at,who]], leaks:[[at,'basin'|'roof'|'washer'|'fount']], fights:[[at,a,b]], songs:[[at,who]] (his high note at that hour, whatever is clean; it waits for another cloud and for dinner),
 dinner:0|1|2, help:[who], sleep:who (walks in his sleep, all others lie in bed), wilt:{every,max}, mood:null|'rain'|'eve'|'storm'|'night'|'lamps', relax:0|1, card:[who,pose,face],
  ring:1 (hide and seek is a search: nobody creeps in, the ring is found last), dance:[who] (they go to the room H.dance and dance) }
```
Cells are given by their corner; somebody "in" cell a,b stands at a+.5,b+.5. Floor messes lie at the middle of their cell.
**All `x,y` in the state (`n`, `ppl`, `items`, `seat`, `fight`) are points, cell corner + .5; `path`, `use`, `from`, `floor`, `stroll` are cells.** `SN.nav` takes both and rounds down. Whoever drops something on the floor (family, leak, fight) takes a cell with `hidden < .4`: a third of the free cells cannot be seen. Some floor messes of DESIGN 9 were moved for this reason; `data/levels.js` is what counts.

## 4. Simulation

```js
S={ id,lv,t,clock,limit,perfect,easy,up:{shoes,mop,...: step 0..3}, rnd, phase:'play'|'won'|'lost',
  n:{x,y,a,path:[[gx,gy]],mv,ph, job:null|{ref,sec,t,anim,tool,group}, hold:null|{k:'bag'|'nappy'|'clothes'|'wet'|'dry'|'food'|'dish'|'cake'|'dishes'|'bottle'|'log'|'kibble'|'tea'|'juice'|'bauble'|'case',n}, boost, idle},
  q:[ref], f:{sofa:{id,dirty:0|1,by:who|null,state:null|'run'|'ready'|'cook'|'full'|'eat'|'cake'|'dishes'|'warm'|'photo'|'shut'|'open'|'low'|'off'|'asleep'|'empty'|'t1'..'t5',t,sec,next:0|1,ask:null|icon}},   // next: glows yellow; ask: a violet badge with this icon (SN.items.ICONS), e.g. the fridge
  items:[{id,k,x,y,v,born}],                                  // k rubbish|puddle|clothes|toy|sand|paws|foam|snow|case|drip; v 0..3 looks (case 0..4: which suitcase); drip: here it drips from the roof (ask 'drop'); by: who dropped it; snow turns into a puddle after tune.floor.snow.melt
  ppl:[{who,x,y,a,path,mv,ph,anim,seat:null|{x,y,z},dust:null|{t,sec,for:ref,held:0|1,song:0|1},good,fight:0|1,ask,ring,hid:0|1,sleep:0|1}],  // sleep: walks in his sleep (anim 'sleepwalk'). hid: sits inside a piece that giggles: neither drawn nor hit. Grows when guests come by the bell; S.guests: those still to come
  baby:{need:null|{kind,t,sec,late:0|1},mood:'sleep'|'sit'|'call'|'cry'|'happy'},
  fight:null|{x,y,t,sec,who,pair:[a,b]},                      // drawn as a cloud
  chain:{group,n}, score, made, left, left0, order, stats:{caught,chains,...} }
ref={type:'f'|'item'|'who', id}                                // who: a baby, a member of the family, a guest, a pet, a runner
S.house  S.babies=[{id,crib,need,mood,joy,nap}]  (S.baby===S.babies[0], or one that never needs anything)
S.calls=[{id,kind,ref,t,sec}]   // sec 0: waits for ever
S.wishes=[{id,kind,ref,stage:'on'|'take'|'carry',t,sec,late}]   // ref: who waits (he stands still) or the piece it is brought to; sec 0: waits for ever (trim); take: the thing is in her hands, not ready (dress); carry: ready
                                             // what has to boil is the kettle's own state, as with the bottle: f.kettle null|'warm'|'ready'
S.runs=[{who,x,y,z,a,path,ph,mv,anim,ask,ring,n,t}]   // only while it is out; z its height. A pet whose home is a thing (the parrot's cage) is no S.pets entry
S.pets=[{who,x,y,a,path,ph,mv,anim,out}]     // out 1: outside, not drawn. In ppl's manner: whoever draws or aims at a person can do it with them
S.robot=null|{who:'beetle',x,y,a,path,ph,mv,anim:'idle'|'walk'|'eat'}   // the shop's, only if bought; drawn like a pet, not tapped
S.visitor=null|{who:'courier',x,y,a,path,ph,mv,anim,hold}     // outside of the front door      S.bucket=null|{x,y}      S.meal=null|{stage,course,...}
S.leaks={basin:1}  (S.leak = how many run)   S.dark:0|1 (the fuse is out)   S.trims:0..4 (things on the tree)   S.cases:0..5 (in the wardrobe: S.f.ward.state 't1'..'t5')   S.finds (looked at in a search)
S.f[id].ask icon|null   .ring 0..1|-1   .giggle 0|1    ppl[].ask .ring    items[].ask    // signs; render.js knows no kinds
SN.tune.calls  .leaks  .floor  .wishes  .runners               // one row per kind: icon, wait, sec, pts, front ... (DESIGN 7.15 to 7.19). What a call does: KINDS in calls.js: come(S,place) ok(S,c) late(S,c)->refs
// a wish row: {icon, from, take, via | to, give, hold, sec, wait, pts, penalty, boil, make, tool, wants}: take, make and give are the job names, hold what she carries, wants the state of the piece meanwhile.
// With boil the source runs that long after `make` (kettle, press: S.f[from].state 'warm'|'ready')
// a runner row: {icon, home, speed, stride, z, rest, keep, every, first, max, drop, sec, pts, go, stop, caught, anim}: go, stop, caught its poses, anim hers
// SN.tune.stow {sec,pts} (a suitcase into the wardrobe)   SN.tune.finds (what a search turns up, in order)
// jobs beyond the call kinds: gown iron give (the dress), wood stoke, sack fill, boil cup tea, press glass juice, box hang, case stow (a suitcase goes like the bag: she takes it away herself), bird peacock robot (runners, their own names), valve (a leak that is shut with full hands: tune.leaks[src].any), fix, drip
SN.tune.shop[k]=[[price,from level],...]   SN.tune.up[k]=[worth at step 0,1,...]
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
SN.family={begin(S),step(S,dt),...}   SN.chains={begin(S),step(S,dt),open}   SN.calls={begin(S),step(S,dt),hush(S)}   // called by engine.js in this order; begin before left is counted
SN.sim._.person(S,id) -> the person, guest or runner of that name|null
SN.calls.who(S,id) -> the job a tap on him means|'!why'      SN.calls.source(S,ref) -> where a tap on somebody who waits for a thing sends her first
SN.job(kind,{can(S,ref),sec,anim,tool,group,start(S,ref),done(S,ref)->points})      // table of all work; engine.js, chains.js, family.js and calls.js fill it
```

**Path search:** A* on cells, 8 directions; a diagonal only if both straight neighbours are free and no kerb lies between. After it, a straight-line pass removes needless corners. A target cell that is taken by the family is still valid.

**Events** (`SN.emit`, always with `S`): `begin queue{ref,n} unqueue{ref} clear refuse{why,ref,k} start{ref,sec,group} done{ref,group,pts,n} pick{k,n} drop{k} lastcloth chain{n,ref} all{group} bonus{sec} penalty{sec,why} dust{who,ref} settle{who,ref} catch{who,ref} fight{state:'on'|'peace'|'lost',at} need{kind,state:'on'|'cry'|'ok'|'late'} machine{id,state:'run'|'ready'|'empty'} meal{state:'cook'|'ready'|'smoke'|'serve'|'eat'|'dishes'|'end'} coffee{state:'full'|'drink'|'end'} leak{state:'on'|'drip'|'fixed'} hint{id,ref} left{n} over{won,result}`. Names are fixed; adding data is allowed, renaming is not.
From release 1: `need` and `chain` as before, `need` with `who`; `call{id,kind,ref,state:'on'|'ok'|'late'} wish{id,kind,ref,state:'on'|'take'|'ready'|'ok'|'late',pts,n} run{who,kind,state:'out'|'drop'|'home',ref} leak{state,src} pet{who,state:'out'|'in'|'shake'|'eat'} song{who,state:'on'|'stop'|'lost'} help{who,ref} melt{ref} sleep{who,state:'bed'|'up'} robot{ref} wilt{ref} stow{ref,n,left} guest{who}`; `call` 'ok' of a search carries `find`. Dark and light are the call `fuse`.

### 4.1 The houses 5 to 8: hooks, and `js/more/rules.js`
The files of `js/sim/` know nothing of parcels or fog. They ask and tell, and `js/more/rules.js` answers. **A hook nobody uses, or whose answer is null, changes not one number**: levels 1 to 40 are the same seed for seed with and without the late file (`bot.js --same`, `--same --bare`, table `golden40.json`). The late file may arrive in the middle of a level of the house before: its hooks answer only for games that began with it (`S.late`).
```js
SN.sim.hook(name,fn) -> off
  // told: begin(S) step(S,dt) over(S,won) job(S,j: work begins) useful(S,list).    added up: count(S) -> n
  // asked, the first answer that is not null or false counts:
  //   tap(S,ref) -> another ref              block(S,ref) -> why it cannot be used now      hide(S,ref) not seen yet         wants(S,ref)
  //   kind(S,ref) -> job, '!why', '~'        cells(S,ref) to work from                      away(S,n,ref) the way anew       any(S,group) is left
  //   rank(S,ref) in the queue               edge(S,n) -> the cell where she waits          spot(S,x,y,who) -> fn(cell)      shut(S,p,cell) he cannot get there now
  //   strip(S) -> the goal in pictures       nowhere(S) -> where to go if nothing can be tapped
SN.sim.carry(k,{first(S,d),to(S),idle(S)})       // a thing in her hands that she takes away by herself: before which job, where to, after how many idle seconds
SN.sim.guess(kind,fn(S,ref,way,v,group))         // what bot and idle wave think of a job: seconds, the smaller the sooner; null: not now. '*': every kind. EVERY NEW KIND BRINGS ITS LINE, else both are blind
SN.calls.add(kind,row,{come,ok,late})  .wish(kind,row)  .runner(who,row)      // the old kinds go through the same functions. Of a wish row: begin source meant paid; of a runner: step meant
SN.sim.why(S,ref) -> 'gate'|null    .hidden(S,ref)    .strip(S) -> null|[{icon,n,of,done:0|1|2,now}]      // for the page
SN.nav.gate(room,1|.5|0)            // open; whoever is in it may leave, nobody may enter; closed.    .lift(id) a piece is gone    .parts() .part(x,y) which cells hang together    .restore() at every begin
ref {type:'cell',id:'12,7'}         // "go there": only in levels with a veil, no job, no number, no events start and done, one at a time
```
A word of refusal is `say.<why>`; new: `gate cabbage mark arms`.

| Part | Field of the level | State | What it does (numbers in `SN.tune`) |
|---|---|---|---|
| haul `T.haul` | `floor.parcel` | `S.racks`, `S.n.hold {k:'parcel',n,l:[marks],who}`, `f[rack].state 't1'..'t4'` | mark v 0 sun, 1 anchor, 2 leaf. .4 s, 3 at once (`up.cart` 5); any other work waits until they are in their racks: .5 s and .15 for each further one of a mark, 30 points each. Counts 1 until it is there |
| letters `T.haul.letter` | `drift:{kind,n,speed,path}` | `items[].afloat s net`, hold `letters` | they go round on a closed line and come by again. The net reaches 3.3 cells; at a few places the river is wider, for less than 3 s: she waits where it will come near. 8 at once, desk .6 s, 30 each |
| tail `T.tail` | `floor.duck`, `runs [at,'goat']` | `S.tail`, `S.trail` her track, `S.n.bait` | ducklings .5 s, .7 cells apart, home 1 s, 30 each, all seven 5 s off. Goat: a tap means the cabbages (.5 s), she comes at 3.4, eats rubbish within 1.1 cells (20 each), shed 1 s, 75 |
| shove `T.shove` | `waves [at,side,cells]` | `S.waves S.wave S.sway`, `items[].slide` | sign 3 s before; .35 s and .12 a cell; stops at wall, rail, piece, thing, gangway; if hidden, back to where it was seen last |
| veil `T.veil` | `veil {kind,r,lamps,lit}`, `calls [at,'gong','bell']` | `S.veil` | she sees 4.2 cells (`up.lamp` 6), 5.5 round a lit lamp (.8 s, 40 points, not counted); the bell: 30 cells for 6 s. Unseen things count, but are not in `useful` |
| gates `T.gate` | `gates [at,room,sec]` | `S.gates S.locks S.apart`, `S.n.wait` | sign 8 s before, closes when nobody is on it (the shop's robot too), always opens again. What lies beyond waits behind the rest of the queue; then she stands at the edge |
| hunt `T.hunt` | `hunt {who,at,places,clues}` | `S.hunt`, `f[].kept` | a clue .8 s, 40 points, rules out 3, 3, 2; a look .6 s; found 150 points, `f[at].state 'open'` for good. Places do not get dirty and nobody sits on them |
| orders `T.orders` | `orders [group,n]`, `chest` | `S.aim`, `S.loot` | n of a group in a row: 100 points; too few left: "At ease!" (done 2). Then the chest: 1.2 s, 50 coins, 10 if `begin({again:1})`. Counts 1 until it is open |
| claim `T.wishes.claim` | `wishes [at,'claim',who,mark]` | `S.wishes[].v` | 60 s, .5 from the rack, .8 to him, 100 points, late 5 s once. If there is no such parcel anywhere, one lies in the rack |

`floor` things with `looks` get their `v` in turn. Nothing falls where the way is longer than twice the distance and two cells, nor on a gangway that closes.
**New events:** `haul{k,state:'in'|'out',ref,v,n,left} tail{k,state:'join'|'home',ref,n,left,all} munch{ref,who,pts,x,y} wave{state:'warn'|'roll'|'end',to,items} lamp{ref,n,left} veil{state:'back'} gate{id,state:'warn'|'up'|'down'} order{state:'new'|'step'|'ok'|'ease'|'glint'|'chest',i,n,of,group,coins} hunt{state:'clue'|'nobody'|'found',ref,gone} levels{house,given}`; `run` with `state:'bait'`.

## 5. Drawing

```js
SN.iso: INK mix lt dk al grad poly rr el path face box(x,X,Y,Z,w,d,h,o) onL onR onT floorShadow     // o: c,r,top,left,right,line,lw
                                         // path('M0 0L..Q..z') -> fn(x): prepared once, instead of Path2D
SN.spr(key,w,h,ax,ay,paint(x)) -> sprite    SN.spr.q  .free(prefix)  .bytes()     // painted when first needed, again by itself after a change of density
SN.put(x,s,X,Y,{a,sx,sy})                // under any transform
SN.blit(x,s,X,Y,alpha)                   // inside a frame: units of the house, laid on whole device px, no translate of your own. Replaces putIn
SN.glow(sprite,colour,thin) -> sprite    // the sprite needs 14 units of air round the drawing (thin: 7); a tight one (s.tight, all furniture) has 1 and the glow brings the rest
SN.shell.add(id,{steps:[fn(x),...],kerb:fn(x,k)|colours,live:fn(x,S,clock)|null,light:null|{tone,shine,paint,rim,bloom}})      // houses/<id>/shell.js
                                         // light: tone(S,d) -> colour of the rooms or null (broad day); shine(S,d) 0..1: how much what matters stands out; paint(L,S,clock,d,spot), rim(L,S,d): the snow outside, which the outlines do not light, bloom(x,S,clock,d,spot). d 0..1: the fuse is out
SN.shell.steps -> [fn(x),...]            // of the present house: the world picture in pieces under 30 ms each, units of the house: garden, floors, rugs, back walls, shadows
SN.shell.world(x)  .shadows(x)
SN.shell.kerb(x,k)                       // one kerb run k={x,y,w,d,h}, painted live in every frame: at most 4 flat paths, points kept on k.g
SN.furn[kind]=function(x,o,v){}          // origin = the piece's back cell corner; o = house entry; v={dirty,state,look 0..3}. Colours: const k=o.skin||{}, c=k.c||'#F3E6C6'
SN.furn.side[kind]='S'|'E'               // the side the drawing was made for (3.1)
SN.furn.states[kind]=['run',...]         // states of f[id].state with a picture of their own (v.state); all others show the clean one
SN.furn.late[kind]=1                     // its states belong to one or two levels: painted when first seen, not in prepare()
SN.furn.air[kind]=[left,top,right,bottom]   // units the drawing leaves its box w x d x h; default 6,10,6,6. `shots.py edges` lists what is cut off
SN.furn.live[kind]=(x,o,S,clock)         // optional small movement on top, same origin: fire, screen, bubbles, drum, steam; at most 6 paths, no SN.blit
SN.furn.inside[kind]=(x,o,S,clock)  SN.furn.front[kind]=(x,o,v)    // crib: the baby, then the rails in front of her
SN.furn.variants(o) -> ['clean','dirty',...states]    SN.furn.variant(o,f) -> which one    SN.furn.sprite(o,variant)
SN.people.draw(x,who,X,Y,{a,anim,ph,p,hold,tool,z,face,clock})    // X,Y the feet on the floor; ph radians; p 0..1 of the job; z height of the seat;
                                         // face 'smile'|'worried'|'cheeky'|'sad'. who 'button': anim = S.baby.mood, at:[gx,gy] inside the crib
SN.people.H[who]    SN.people.POSES    SN.people.portrait(canvas,who,face)    // face: smile worried beaming sad|sorry cheeky asleep talk howl
SN.people.picture(who,face,w,h) -> canvas     // the same, painted once and kept (faces.js, KEEP 6 MB, the oldest go; counted in SN.render.bytes); do not paint on it
SN.people.head(x,who,face,turn,part,unit,px)  // only the head, for a large figure: `big` in people.js, outside the running game and above 2.4 px a unit. Such a figure is also painted without hard edges: spot, fold, hand
SN.people.paint                               // the brushes of faces.js for the configs in cast.js: mass lock braid ringlets mop roots crew bare collar swept beard glasses tash brim ... A config may have state(): whatever changes him from level to level (patch, soot), part of the key under which his picture is kept
SN.people.add(who,look,face)                  // look: as LOOK in people.js; hair styles tail short long spiky tails, new: bun bob braid curls bald; extras beard moustache glasses shades cap hat phones; round 0..1 the waist
SN.people.outfit={apron,band}            // what Karina wears
SN.pets[kind]=(x,X,Y,{a,anim,ph,clock,z})  SN.pets.H[kind]
SN.items.mess(x,item,queued)  .prepare() -> [fn]  .dust(x,X,Y,u,clock)                                   // units
SN.items.badge(x,X,Y,icon,{ring 0..1 gone|-1,col,hop:clock|-1 gold and hopping: the next step}) .icon(x,name,X,Y,size) .tick(x,X,Y,n,size) .arrow(x,X,Y,angle,icon,col,n,size) .next(x,X,Y,clock) .ICONS   // css px
SN.items.add(house,{pic:{name:[4 x fn]},col:{name:colour},icon:{name:fn},look(item)->name|null})     // what a house brings along; brushes: SN.items.kit. Of the pictures only those of the present house are painted
SN.fx.add(kind,X,Y,opt) .word(text,X,Y,{col,big}) .win(X,Y) .step(dt) .draw(x) .words(x) .clear()     // positions in units; draw stands on units, words on css px
                                         // fx.js listens to the events itself; SN.render.at(S,ref) tells where
```

**Frame** (`SN.render.frame(x,S,clock)`), six steps:
1. world picture: one `drawImage` with a source rectangle;
2. floor messes (glow and picture are one sprite), then white ring of the nanny;
3. furniture and kerbs that touch the view, in the fixed order; glow under its piece (red, yellow or white-gold); doors and windows (`open`) stand in the same order and are only `live` drawings;
4. people, pets and runners from back to front (`gx+gy`); what flies is drawn last. After each one: everything in front of him is drawn again inside his rectangle (56 x 104 units: 28 to each side of the feet, 88 up, 16 down, plus the height of the seat; **snapped to whole device pixels**; a clip, so that live details and the baby come again too). What a tool or a pose shows outside of it is never covered, sprites only, no glow. Somebody on a seat is drawn like everybody else, only the piece he sits on is left out of what covers him. Whoever only stands, sits, eats or lies (`REST`) is painted twenty times a second into a small picture of his own (88 x 120 units, given back with each `begin`), and that is laid down in the frames between: a person costs about 1 ms, his picture a tenth; whoever walks, works, carries something, and always Karina, is painted in every frame;
5. dust clouds, tool sparks, `fx`; then the light of the level (DESIGN 7.21): one `multiply` over the canvas, over it at most 14 soft lamps (one sprite), rain or snow as one path. **A house with hours of its own** (`shell.light`; the chalet: storm, night, New Year's Eve, the fuse) gets a second way, `hours()` in `render.js`: all the light there is is painted into a small picture, a fifth of the canvas each way: colour of the hour outside and inside, panes, fire, lamps; then what has to be found throws its own light into it (every red, yellow and white-gold outline its own colour, things on the floor, people, most of all Karina). It is laid over the whole with one `multiply`. So it may be dark and nothing is lost;
6. badges, progress ring, ticks, edge arrows, words: in css px, so they do not change with the zoom.

One sign per thing: a next step (or a hint) that has a badge makes the badge hop in gold, only without one the yellow arrow comes; a queue number sits on the corner of the badge. A badge of a thing in view (or up to 34 px outside) stays in view and out from under the menu pill (`TABX TABY` in `render.js` = its size in `style.css`). Edge arrows are small (nanny .88, needs .84, messes .72) and only for what is more than 34 px outside. A piece that was cleaned snaps into place in .42 s (`render.js` listens to `done` and `settle`; only the picture, the rules know nothing of it).

**Limits of the camera** (`set()` in `render.js`, every way of moving goes through it; units, `hw` and `hh` half the view): `x` from `-540-left/k+hw` to `705+right/k-hw` (or 84 if the house is narrower than the view); `y` from `top+hh` to `bot-hh`, where `top=|x|/2-178` and `bot=(x<168 ? x/2+504 : 672-x/2)+60` follow the diamond of the house, and at least 40 to each side of their middle. The world picture is the outer limit. `fingers.py` checks that every piece, its sign and every free cell can still be brought clear of menu, gauge, broom and bar.

**Edges of the phone.** `#safe` carries the four safe areas as padding; `apply()` in `main.js` puts them into `SN.cam.top left right` (the bottom belongs to the bar). Signs, edge arrows and the pointer of the hints stay inside them. `tend()` also asks for them when they change without a change of size.

**What a tap means** (`pick`, instead of the strict order of DESIGN 3.3): badges (24 px), people in dust (26) and floor messes (24) compete by distance, a badge counts 10 px nearer, a person 8; furniture right under the finger beats a floor mess more than 13 px away and a badge more than 17 px away (its rim); the dog or the visitor at the door means the door; then the nearest outline within 8 px, then anything within 28. Checked by 60 aimed taps at 375x553 in `fingers.py`.

**Fixed order.** All furniture and all kerb runs are boxes. Box A stands behind B if `A.x+A.w <= B.x+.13` or `A.y+A.d <= B.y+.13`; only pairs whose screen rectangles meet are compared; depth-first sort, once at the start. A person is behind a box if `x <= box.x` or `y <= box.y`, unless he is also past its far side. A kerb run is one box.

```js
SN.cam={x,y,k,base,z,vw,vh,play,ch,top,left,right,dpr,ox,oy,K,OX,OY}    // x,y centre in units; k=base*z css px per unit; css px = (X-x)*k+ox; K,OX,OY the same in device px
SN.render.prepare(tell(0..1)) -> Promise // world picture, sprites, red glows of SN.house; in slices. Other glows are dyed when first needed. After SN.at: what belonged to the old house is freed first, then painted
SN.render.level(lv)                     // with each begin(): pieces the level never dirties give their dirty picture and red glow back, missing ones of the others are painted while the card is read
SN.render.frame(x,S,clock)
SN.render.pick(S,cssX,cssY) -> ref|null  // DESIGN 3.3        .arrow(cssX,cssY) -> [gx,gy]|null   an edge arrow lies there: glide to it
SN.render.settle()                       // camera back inside its limits; main.js calls it before each frame. The world may end behind the bar of the game, only while SN.hud.on
SN.render.busy                           // prepare is running: do not paint rooms on cards now
SN.render.fit() -> true: prepare again   .center(gx,gy,glide) .pan(dx,dy) .fling(vx,vy) .zoom(factor,cssX,cssY) .free() .camera(S,dt,secondsSinceTouch)
SN.render.at(S,ref) -> [X,Y]             // top middle of a thing, units. ref {type:'who',id:'dasha'} works here
SN.render.mark=ref|null                  // the bouncing yellow arrow of a hint     .bare=1: no signs     .card=1: one still picture for a card, set by screens.js only     .low: 0|1 no live|2 coarser from the next level on (then .coarse)     .red: colour of the setting
```

**Resolution.** World picture 1460 x 930 units (X -640..820, Y -230..700) at `q = min(k*dpr, 2.57, sqrt(9e6/(1460*930)))`. Sprites at `min(k*dpr, 2.6)`. Pinch zoom never repaints anything. Turning the phone repaints only if `k*dpr` changes by more than 8%, behind a card.

### 5.1 What only the houses 5 to 8 show
```js
SN.shell.add(id,{steps(stage),kerb,live,light,stages,ways})   // stages: the worlds a house has, the first is the usual one; ways(x,S,clock): what opens and shuts in the world, in every frame, also on a slow phone
SN.shell.stage                      // the world that is wanted; main.js sets it from lv.stage before the level card. SN.render.stale: the picture shows another one: prepare() paints the world and leaves the sprites
SN.render.add({lean(S,out),floor(x,S,clock),people(S,line,n)->n,air(x,S,clock),signs(x,S,clock)})   // asked only in games that have the late rules (S.late). lean: how far the picture leans, units
SN.render.box(S,id) .lay(x,item,queued,clock) .unseen(S,type,id) .barred(S,type,id) .cssX .cssY .units   // for these hooks
SN.hud.strips                       // css px from the edge to the end of the strip of orders; signs and arrows keep clear of it. The strip itself: SN.sim.strip(S)
SN.fx.CALM WISH TRAIL               // tables of words and sparks a late file may add rows to; SN.fx.at head on: its helpers
SN.audio.kit                        // tools and tables of sfx.js: P O (new effects), WORK RUN WISH CALL, hear, LOOPS, MORE: [(S,live,want)]; SN.synth.add(instruments)
```
- **Fog** is one small picture (a sixth of the size): white, thinner where she has been (28 x 21 points laid down as the floor lies), holes with soft edges round her and round lamps. What shines through is painted once more over it. 1 to 2 ms.
- **What is not seen** (`SN.sim.hidden`) is not drawn, has no rim and no arrow, and `pick` cannot give it. **What cannot be reached** (`SN.sim.why`) is pale; asked five times a second and kept.
- **What swims** has its place on the river, 36 units lower: `at()` knows it, so signs, fingers and arrows do too.
- **Another stage**: the last picture stands still behind the card, the button of the level card waits, then the new one melts in.

## 6. Interface and flow

```js
SN.hud.show(on) .on .update(S,dt) .hint(text|null) .height() -> css px of the bar with the safe area under it (asked at every change of size)
SN.screens.title({play,levels,settings,lang,star}) .write({text},done(text)) .story(ids,done) .level(id,go) .result(r,{next,again,shop}) .over({again,easy}) .shop(back,page) .map(back,go) .invite(id,go,back) .travel(id,{go|null,back,again})->{tell(0..1),packed(),ready(),lost()} .gift(id,done) .soon(done) .move({back,first}) .settings(back) .pause({resume,restart,home}) .dedication(text,done) .hide()
SN.flow={title,enter,story,start(id),pause,over(result),closing(id),finale,end}      // every way into a level goes through approach(id) in main.js: another house -> travel(); its first time -> the invitation before it
                                         // title → [opening of the house] → level card → play → result → shop → story → next level ... → closing cards → present → travel to the next house, or "to be continued" ... → finale → dedication → title
```
`SN.finale(words(),done)` (houses/court/scenes.js; DESIGN 12): a card `fin` with a canvas of its own and its own loop, which ends with the card. `words()` is called when the last picture begins, not before. Four pictures (`PICT`), each `make()` once for a size and `draw()` in every frame: the house is painted once into a plate, every person into a small picture of his own, a few of them anew in each frame. About 9 ms a frame at 3 px to the px.

`SN.flow` also has `mode` (`load title card play end pause still stopped`), `S`, `play`, `drift`, `end`. Two events of the interface: `setting{k}` after a change in `SN.save.d`, `buy{k}`. Elements main.js needs: `#stage #g #hud #screen #safe #load #wait`. Story cards find their words by name (`o<n>.*` opening of house n, `s<level>`, `c<n>.*` closing, `f.*` finale; levels 1 to 3 keep `open.* mid2.1 mid3.1`), their pictures in `SN.scenes[key]=(x,w,h)`, else painted from the level: its `cam`, its mess, the person of `card`.
Leaving the page pauses. The back button of the browser is not used. Links open without a new tab.

## 7. Save

`{v:1, lang, music:1, fx:1, easy:0, glow:'red'|'blue', ded:'', coins:0, up:{shoes:0..3,mop,wash,coffee,vac,hands,cook,warm,bag,cookies,robot}, lv:{l1:{t:best,star:0|1,n:plays}}, seen:{open:1,h1:1,...}, last:'l3', wear:{apron:'white',band:'sky'}}`
**The key and `v:1` never change, and every save since the first release opens:** what is missing gets its beginning, `up` of 1 is step 1. The check takes levels by their form (`/^l\d{1,2}$/`), things of the shop by theirs (`/^[a-z]{2,10}$/`, 0 to 9), so that an older page never throws away what a newer one has written. Before each write the last good text goes to `starlight-nanny-3b`; `load` takes it if the first one is broken. A yellow band without `seen['w-yellow']` or `seen['w-sky']` comes from before version 340, when it was the first one: `check` makes it the blue one. Aprons, hairbands and presents are not saved, they follow from levels and stars; only `seen['gift-<house>']` says that the coins have been paid.
`SN.save.load(storage)` never throws, checks field by field, `SN.save.d` is the live object, `SN.save.write()` after every result, purchase and setting. `SN.save.earlier(storage) -> 'ru'|'en'|null` reads the language out of version 2's save, read only. Private mode: everything works, nothing is kept.
`ded`: a dedication written by hand, one line, at most 60 characters, checked by `SN.save.words`, always shown as text. Written on a card that opens when a star beside the name on the title is held for 3 s (nothing on the title says so). `SN.save.last()` gives the last words of the game: `ded`, else the ones that lie scrambled in `save.js`; the words of the earlier game, which codes of versions 312 to 334 carried along, do not count as `ded` (known by a number made of their letters). They are private: never write them down anywhere, also not in a test, a log or a commit; `text.js` looks through game, papers and tests for them.

**The code** (`js/code.js`, the coder of version 2 copied, a format of its own):
```js
SN.code.make(d) -> 'text'                 // letters and digits without 0 O l I; first byte 4 (version 2 has 1; 3 = the same steps with the lists of forty levels: such codes are read for ever, `tests/codes.json` holds five of each release), 3 of checksum. Holds everything of the save but `last` and what is said about this very phone
SN.code.read(text) -> {d}|{why:'empty'|'bad'|'old'|'new'}      // finds the code among other words, forgives spaces and line breaks; old: a code of the earlier game
SN.save.bring(d) -> bool                  // the present game is put aside under 'starlight-nanny-3old'     SN.save.kept()  SN.save.undo()
```
Lists in the code are part of its format: what is new later is written by its name. A finished game takes about 120 characters.

## 8. Rules for speed and against flicker

1. Per frame no new arrays in loops, no `measureText`, no `getImageData`, no `filter`, no `shadowBlur`, no `Path2D`. Gradients only in people. A portrait is painted once for each face, expression and size, at most 25 ms, never in a frame of the game but the first that shows it.
2. Budgets on the test machine (2 cores, no graphics card, 390x664 at 3x, level 3 with 8 people): script at most 5 ms per frame, frame with drawing at most 34 ms; `prepare` at most 1.5 s; picture memory at most 90 MB (world 36, sprites and glows 45).
3. Over 37 ms on average for 3 s on the phone (a phone that saves power draws 30 pictures a second, 33 ms, and is not slow): first the `live` details stop, then at the next level the picture density falls to 2 (`begin()` sets `SN.render.coarse`, the only thing the density asks for). Never during play.
4. Setting `width` or `height` of the canvas empties it: only `apply()` in `main.js` does it, in the same task that paints the whole picture, at the head of the one animation frame there is.
5. The canvas has a size in css px and is `100lvh` high; the page crops it. The layout uses `100svh`. A sliding browser bar changes nothing; a height counts after standing still for 200 ms.
6. No transition, opacity or `will-change` on anything that covers the whole canvas during play. Pictures melt into each other inside the canvas. Card follows card in one frame.
7. `globalAlpha` is clamped to 0..1 before use (a negative value means "no change" and flashes).
8. A sideways drag must never go "back": `touch-action:none` on the canvas and `overscroll-behavior:none` on the page are not enough for Safari, only a cancelled `touchstart` is. `main.js` cancels it on the canvas, and within 24 px of the left and right edge everywhere but on `button`, `a` and `input`. Pointer events and the waking of the sound (`touchend`) go on as before.
9. **One house at a time:** budgets 2 hold for every house; `perf.py` measures the fullest level of each. Changing the house: old pictures freed before new ones are painted, at most 2.5 s on the test machine, behind the travel card. Files of a house that are fetched later: at most 220 KB together (the chalet is the largest: 216, packed 84). What `index.html` loads may grow to at most 330 KB packed; with four houses it is 310: what belongs to one house goes into that house's own files. The first page stays within 1.1 times its present time.
10. The light layer is one rectangle (or one small picture laid over the whole) and at most 14 sprites over it; if rule 3 finds the phone slow, lamps, rain and snow go with the live details, a paler tint stays. When the fuse goes the light blinks once, no more (no flashing).
11. At most 8 people, 1 pet and 1 runner in a level.
12. Sound starts inside the first tap; the wake-up code of version 2 stays as it is.

## 9. Tests and hooks

`SN.test` (always there, harmless):
```js
SN.test.level('l3',{seed,easy,up})          // straight into play. All that take a level fetch and enter its house first and return a Promise
SN.test.house('chalet')                     // enter it, also if it is not out
SN.test.sheet('people'|'furn'|'dirty') shows the present house
SN.test.still('l3',{t:40,seed:1,think:.5,cam:[14,9],z:1,lang,hud:1})  // steps to t with the bot, draws one frozen frame
SN.test.sim('l3',{seed,think,easy,up}) -> result       // plays headless to the end
SN.test.screen('title'|'open'|'level'|'result'|'over'|'shop'|'outfit'|'map'|'travel'|'gift'|'soon'|'move'|'story'|'settings'|'pause'|'ded'|'write'|'fin',{...})
SN.test.sheet('people'|'furn'|'dirty'|'items'|'icons') -> canvas      SN.test.view(cx,cy,k)      SN.test.errors
SN.test.ready                               // Promise: all pictures are there. Wait for it first
SN.test.edges() -> ['sofa dirty: top +3']    // sprites that are cut off      SN.test.calmly=true: never go coarser
```
In Node: `const SN=require('./load.js')()`, then `SN.sim` with refs. `?lang=en&level=l3&seed=1` work in the address; a level of a house that is not out opens only together with `&all=1`.

| File | Checks |
|---|---|
| `load.js` | (as a module: `load()` what the page has, `load.all()` with the late rules and all houses, `load.all(4)` without the houses 5 to 8) files, order (section 1; `houses/*` by `SN.houses.list`), wrapping, same `?v=`, forbidden words in `S` files, **no address outside `v3/`, none of version 2's keys written** |
| `house.js` | (`house.js all`: also houses that are not out) no overlap, every free cell and every `use` cell reached, distance of messes, none hidden, seats next to a free cell; `house.js map` prints the map, `-` = a mess there would be hidden. For every house; every place of every level; no useful piece more than 55% hidden; both sides of a kerb |
| `rules.js` | one case for every sentence of DESIGN 7 that has a number (levels 1 to 3 give the same results as before the rebuilding, seed for seed: `golden.json`), and for every number of 4.1 |
| `bot.js` | `--same`: levels 1 to 40 against `golden40.json`, `--bare` without the late rules; `--house steamer`: the whole check of one house; `--tune` from level 41 on also asks that four of five who think 3.5 s get the star. Plays all levels headless: `--think .5 --runs 20`; table of time, chains, caught, walking share; no level hangs. `--tune l4`: proposes perfect and limit by the rule of DESIGN 9. The full run asks for that rule in every level that is out. `--golden` prints `golden.json`, which is never written again |
| `text.js` | the blocks of DESIGN 11 letter for letter, both languages complete, no Latin in Russian, no Cyrillic in English (except `ui.lang`, which names the other language), lengths |
| `shots.py` | pictures to `/tmp/sn3/shots`: `shots.py l3 --t 40 --size 390x664,844x340 --lang ru`, any level, `--house chalet sheet:people`, `edges` |
| `fingers.py` | real touches: 20 drags = 0 taps, 20 trembling taps = 20, slip, inertia, pinch, arrow, turning the phone, 60 aimed taps at 375x553, a finger from the edge, signs clear of the camera at 844x340, reach of the camera of the house, whatever calls has a sign or an arrow from everywhere (five houses), the held star and the last words, once through all cards to the end of the finale in both languages |
| `play.py` | real taps and drags from the title through all levels, the finale after 40 and the last present after 50, four sizes, both languages, no error; parts `save moved moved2 moved3 moved4`: a save of each earlier release goes in and nothing is missing; from house to house, also with a line that breaks; the feast without the guests of one house |
| `code.js` | 2000 made-up saves there and back, broken, cut and old codes, and the frozen ones of `codes.json` |
| `flicker.py` `perf.py` | rules of section 8 |
| `icon.py` | B | no test: makes `icon-180.png` from the portrait of the nanny; again whenever she changes |

`bash v3/tests/all.sh`. One browser at a time on this machine: every browser test takes the lock `flock /tmp/sn3.lock`. Chrome: `/usr/bin/google-chrome` through Python Playwright.

