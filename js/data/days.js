/* Forty days, two half-days and the endless Tuesdays (D4). ARCHITECTURE 4 has the fields. Beside them:
     rooms:['nursery','living']   only these are in use today (trouble, walks)
     start:{clothes:[{n:5,room:'bedroom'},3], bedM:1}   a number, {n,room,v}, a list of them, or the id of a bed
     need:{coco:3 | ['cuddle','bottle'], feet:2, bored:4, pets:2}   feet = how often Rex comes home
     heart:{k,n,max}              k is a counter in S.stats; at least n, or with max (or n:0) at most n
     photo:3                      this day's picture in the album
     x:{...}                      what only this day's mechanics read: the heads of js/sim/mech-b.js and mech-c.js
   Counters: chain carry_clothes carry_trash carry_basket cry feet tantrum burn meals foam stir golden shine coffee chores
   helped socks sung (the lullaby, at least half of it) seek1, and those listed in mech-a.js and mech-b.js.

   HOW A DAY IS MADE
   star    is what an unhurried player needs with the tools of that chapter (tests/bot.js measures it). A day that
           drifts away from it gets more or fewer messes, not another star. lim = 2.3 x star.
           Days 1 to 3 have a good deal more: whoever is still reading the slips of paper deserves a star too.
   A kind named twice in spawn.kinds comes twice as often. The engine hands out the next mess as soon as fewer than
   three lie about, so `every` only says how fast trouble piles up on somebody slow.
   Each chapter goes easy - rising - big - breather, and every day has one thing of its own: rooms, a rhythm, somebody. */
(function(SN){'use strict';
const CH=[null,{place:'mansion',tod:[0,.8]},{place:'yacht',tod:[0,.8]},{place:'villa',tod:[0,.8],bed:null},{place:'train',tod:[.8,1]},{place:'granny',tod:[0,.8]},{place:'mansion-winter',tod:[0,.85]}];
const day=(id,ch,o)=>SN.day(Object.assign({id,n:+id.slice(1).replace('h','.5'),ch,cast:[],start:{},spawn:null,need:{},meals:[],coffee:1,bed:{wishes:1},lim:o.star?Math.round(o.star*2.3):0,scene:{},x:{}},CH[ch],o));
const HOUSE=['gloria','rex','max','ruby','coco','biscuit'];

/* ================= 1. The mansion, spring ================= */
/* two rooms, two kinds of things, no hurry at all */
day('d1',1,{tod:[0,.75],rooms:['nursery','living'],cast:['gloria','max'],coffee:0,star:80,heart:{k:'chain',n:4},scene:{pre:'s01'},
  start:{toys:[{n:3,room:'nursery'},{n:2,room:'living'}],puddle:[{n:1,room:'living'}],bedM:1},spawn:{n:29,every:4,kinds:['toys','puddle']},bed:{wishes:0}});
/* the bedroom is buried in dresses, the rest of the house is nearly clean */
day('d2',1,{cast:['gloria','max'],coffee:0,star:115,heart:{k:'carry_clothes',n:4},find:'button',
  start:{clothes:[{n:7,room:'bedroom'},{n:2,room:'bath'}],bedP:1,vanity:1,toys:[{n:3,room:'nursery'}],puddle:[{n:2,room:'bath'}]},spawn:{n:27,every:6,kinds:['clothes','toys','puddle','toys','puddle']}});
/* few messes; Coco keeps interrupting */
day('d3',1,{tod:[0,.85],cast:['gloria','max','coco'],coffee:0,star:120,heart:{k:'cry',n:20,max:1},scene:{post:'s02'},
  start:{toys:[{n:4,room:'nursery'}],puddle:2,beds:2,clothes:2},need:{coco:['cuddle','bottle','nappy','cuddle']},spawn:{n:27,every:6,kinds:['toys','puddle','toys','puddle','clothes']},bed:{wishes:0,lullaby:1,scarf:1}});
/* prints from the front door through the whole house */
day('d4',1,{cast:['gloria','max','coco','rex'],star:120,heart:{k:'feet',n:2},photo:1,
  start:{mud:[{n:3,room:'dining'},{n:2,room:'living'},{n:2,room:'bedroom'}],trash:[{n:3,room:'kitchen'},2],toys:2,beds:1},need:{coco:['nappy'],feet:3},spawn:{n:35,every:6,kinds:['trash','mud','toys','trash','mud']},bed:{wishes:1,scarf:1}});
/* the cook has left: lunch and dinner */
day('d5',1,{cast:['gloria','max','coco','rex'],star:145,heart:{k:'burn',n:0},find:'programme',
  start:{toys:4,puddle:[{n:2,room:'dining'},{n:2,room:'kitchen'}],trash:2,clothes:3,beds:1},need:{coco:['bottle'],feet:1},meals:[{at:5,recipe:'soup'},{at:62,recipe:'soup'}],spawn:{n:33,every:6,kinds:['toys','puddle','clothes','trash','puddle']},bed:{wishes:1,scarf:1}});
/* everything happens downstairs, because the hedge is there. A breather */
day('d6',1,{cast:['gloria','max','coco','rex','ruby'],rooms:['living','kitchen','dining','garden'],star:110,heart:{k:'photo',n:0},paps:4,scene:{post:'s03'},
  start:{toys:[{n:3,room:'living'},{n:2,room:'garden'}],puddle:[{n:2,room:'kitchen'}],ball:[{n:2,room:'garden'}],trash:3},need:{coco:['cuddle','bottle']},spawn:{n:49,every:6,kinds:['toys','ball','trash','puddle','toys']},bed:{wishes:1,scarf:1}});
/* toys come only from tantrums */
day('d7',1,{cast:['gloria','max','ruby','coco','rex'],star:150,heart:{k:'tantrum',n:0},find:'script',
  start:{clothes:5,puddle:3,trash:3,beds:2},need:{bored:5,coco:['nappy']},meals:[{at:35,recipe:'soup'}],spawn:{n:33,every:7,kinds:['puddle','trash','clothes','puddle','mud']},bed:{wishes:2,scarf:1}});
/* a wet dog, a proud cat, one vase */
day('d8',1,{cast:['gloria','max','ruby','coco','biscuit','baron'],star:140,heart:{k:'vase',n:0},vase:3,paps:1,
  start:{mud:[{n:3,room:'living'},{n:2,room:'dining'}],puddle:4,ball:3,bowl:1,beds:1},need:{pets:4,coco:['cuddle'],bored:1},spawn:{n:52,every:6,kinds:['mud','puddle','ball','toys','mud']},bed:{wishes:2,scarf:1}});
/* you are the cat */
day('d8h',1,{tod:[1,1],who:'baron',walk:170,coffee:0,star:35,heart:{k:'knocked',n:10},x:{cat:true},bed:null});
/* a magazine tours three rooms; one of the plants is not a plant */
day('d9',1,{cast:['gloria','max','ruby','coco','biscuit','oscar','editor'],star:165,heart:{k:'disguise',n:1},find:'sock1',disguise:'palm',inspect:3,vase:1,
  start:{dust:4,vanity:1,tub:1,perch:1,beds:2,puddle:2,toys:2},need:{pets:2,bored:1,coco:['bottle']},meals:[{at:60,recipe:'soup'}],spawn:{n:42,every:7,kinds:['dust','toys','puddle','vanity','tub','clothes']},bed:{wishes:2,scarf:1}});
/* evening from the start, a red lamp that wanders, everything at once */
day('d10',1,{tod:[.55,.95],cast:['gloria','rex','max','ruby','coco','baron','oscar','cameraman'],star:200,heart:{k:'air',n:5},photo:2,scene:{post:'s04'},onair:1,paps:2,vase:1,disguise:'light',
  start:{cable:5,trash:3,vanity:1,clothes:4,toys:2},need:{coco:['cuddle','nappy'],bored:1},meals:[{at:40,recipe:'soup'}],spawn:{n:57,every:6,kinds:['cable','trash','toys','clothes','puddle','cable','dust']},bed:{lullaby:1,scarf:1}});

/* ================= 2. The yacht, summer ================= */
/* everything rolls */
day('d11',2,{cast:['captain','gloria','max','coco','biscuit'],star:100,heart:{k:'shine',n:3},find:'shell',disguise:'figurehead',scene:{pre:'s05'},events:[{at:16,ev:'swell',every:28}],
  start:{toys:4,ball:3,sand:[{n:3,room:'deck'}],puddle:2,beds:1},need:{coco:['cuddle']},spawn:{n:57,every:6,kinds:['toys','ball','sand','toys','puddle']},bed:{wishes:1,scarf:1}});
/* both meals on deck, with a guest */
day('d12',2,{cast:['captain','gloria','rex','max','ruby','bosun'],star:145,heart:{k:'gull',n:0},photo:3,gull:2,
  start:{sand:[{n:4,room:'deck'}],trash:3,puddle:2,toys:2,beds:1},meals:[{at:5,recipe:'macaroni'},{at:62,recipe:'macaroni'}],spawn:{n:58,every:6,kinds:['sand','trash','puddle','toys','sand']}});
/* ten things on the line and three showers */
day('d13',2,{cast:['captain','gloria','max','ruby','coco'],star:140,heart:{k:'wet',n:0},find:'plug',disguise:'sail',events:[{at:26,ev:'rain'},{at:68,ev:'rain'},{at:108,ev:'rain'}],
  start:{clothes:[{n:5,room:'star'},{n:3,room:'kids'},2],puddle:2,toys:2},need:{bored:1,coco:['bottle']},spawn:{n:43,every:7,kinds:['puddle','toys','puddle','sand','clothes']},bed:{wishes:2,scarf:1}});
/* sixteen at once: too many for one */
day('d14',2,{cast:['captain','gloria','max','ruby','coco'],star:150,heart:{k:'asked',n:4},scene:{pre:'s06'},helpers:['max','ruby'],
  start:{toys:6,clothes:4,beds:2,ball:2,puddle:3},need:{coco:['nappy']},meals:[{at:45,recipe:'macaroni'}],spawn:{n:48,every:4,kinds:['toys','clothes','toys','puddle','ball','bed']},bed:{wishes:2,scarf:1}});
/* the children have taken the ship */
day('d15',2,{cast:['captain','gloria','max','ruby','coco','biscuit'],star:120,heart:{k:'seek1',n:1},find:'compass',helpers:['max','ruby'],paps:2,disguise:'buoy',events:[{at:50,ev:'swell',every:40}],x:{mutiny:true},
  start:{ball:[{n:3,room:'deck'},{n:3,room:'saloon'}],trash:3,toys:2,sand:2},spawn:{n:62,every:5,kinds:['ball','ball','sand','toys','trash']},bed:{wishes:1,scarf:1}});
/* a cake, garlands, and one boy who must not see them */
day('d16',2,{cast:['captain','gloria','rex','max','ruby'],star:170,heart:{k:'peek',n:1,max:1},find:'sock2',scene:{post:'s07'},deco:6,
  start:{toys:3,puddle:[{n:2,room:'galley'}],dust:3,trash:2},need:{bored:2},meals:[{at:30,recipe:'cake'}],spawn:{n:47,every:6,kinds:['toys','puddle','dust','trash','clothes']}});
/* the ship really sails. Swell after swell, and the lights go out twice */
day('d17',2,{tod:[.8,1],cast:['captain','gloria','max','ruby','coco','tim'],star:165,heart:{k:'lanterns',n:4},scene:{post:'s08'},helpers:['max','ruby'],disguise:'wave',events:[{at:8,ev:'swell',every:15},{at:24,ev:'dark'},{at:96,ev:'dark'}],
  start:{puddle:5,ball:3,toys:3,clothes:2},need:{coco:['cuddle','bottle']},spawn:{n:49,every:5,kinds:['puddle','ball','puddle','toys','clothes']},bed:{wishes:2,scarf:1}});
/* the kindest day: gold, a farewell dinner, everybody on deck. A breather */
day('d18',2,{tod:[.6,.9],cast:['captain','gloria','rex','max','ruby','coco','biscuit'],star:110,heart:{k:'chain',n:12},photo:4,scene:{post:'s09'},mini:'photo',helpers:['max','ruby'],
  start:{sand:[{n:3,room:'deck'}],toys:3,trash:2},meals:[{at:30,recipe:'macaroni'}],spawn:{n:55,every:8,kinds:['toys','sand','toys','ball','trash']},bed:{lullaby:1,scarf:1}});

/* ================= 3. Villa Veil, September ================= the counter goes up. Nobody to put to bed */
day('d19',3,{cast:['violetta','robot'],star:100,heart:{k:'ate',n:1,max:1},find:'crown',scene:{pre:'s10',post:'s11'},
  start:{puddle:3,toys:1,dust:2},spawn:{n:28,every:9,kinds:['puddle','toys','dust','mud']},x:{cosy:{n:14}}});
/* the house objects */
day('d20',3,{cast:['violetta','robot','baron'],star:115,heart:{k:'corrected',n:0},find:'leaf',
  start:{puddle:3,mud:2},spawn:{n:39,every:9,kinds:['puddle','mud','dust','toys']},x:{cosy:{n:20,before:3,peace:26}}});
/* you are Gloria */
day('d20h',3,{place:'mansion',who:'gloria',walk:125,rooms:['nursery','bath','kitchen'],tod:[.75,1],coffee:0,cast:['max','ruby','coco'],star:80,scene:{post:'s12'},
  start:{toys:2,puddle:1,beds:1,trash:1},spawn:{n:8,every:9,kinds:['toys','puddle']},need:{coco:['bottle','nappy','cuddle']},meals:[{at:5,recipe:'porridge'}],x:{heels:true}});
/* children in secret: their toys stay where they fall */
day('d21',3,{cast:['violetta','robot','max','ruby','baron'],star:115,heart:{k:'seen',n:0},mini:'seek',
  start:{toys:3,puddle:3},spawn:{n:56,every:7,kinds:['puddle','ball','puddle','mud','toys']},x:{cosy:{n:26,before:3},secret:{every:22}}});
/* pancakes, and Violetta with a ruler */
day('d22',3,{cast:['violetta','robot','max','ruby'],star:140,heart:{k:'golden',n:3},photo:5,find:'crumb',
  start:{puddle:3,toys:1,dust:2},meals:[{at:12,recipe:'pancakes'}],spawn:{n:32,every:8,kinds:['puddle','dust','puddle','trash']},x:{cosy:{n:28,before:4,crooked:1}}});
/* the house rebels: dark, four fuses, a vacuum cleaner that has lost its manners, candles */
day('d23',3,{tod:[.85,1],cast:['violetta','robot','max','ruby'],star:150,heart:{k:'fuse',n:0},find:'sock3',scene:{post:'s13'},events:[{at:0,ev:'dark',fuses:4}],
  start:{puddle:5,trash:3},spawn:{n:51,every:6,kinds:['puddle','trash','puddle','mud','toys']},x:{cosy:{n:20,before:6,things:['candle','candle','candle','candle','candle','candle']},robot:{wild:1}}});
/* house-warming: the whole villa warm, everybody there */
day('d24',3,{tod:[.5,.9],cast:['violetta','robot','captain','tim','max','ruby'],star:155,heart:{k:'warm',n:5},photo:6,scene:{post:'s14'},mini:'photo',helpers:['violetta','max'],
  start:{puddle:2,trash:3,dust:3},meals:[{at:25,recipe:'pancakes'}],spawn:{n:48,every:7,kinds:['puddle','trash','dust','toys']},x:{cosy:{n:40,before:3,crooked:1}}});

/* ================= 4. The night train, October ================= */
/* seven travellers and one kettle */
day('d25',4,{tod:[.85,1],cast:['raisa'],bed:null,star:140,heart:{k:'teas',n:6},find:'holder',scene:{pre:'s15'},
  start:{trash:3,suitcase:3,puddle:1},spawn:{n:33,every:8,kinds:['trash','suitcase','puddle']},x:{tea:{n:9,every:7},stops:true}});
/* moustaches */
day('d26',4,{tod:[.6,1],cast:['raisa','cat','gloria','max','ruby','coco','rex'],star:145,heart:{k:'moustaches',n:8},photo:7,find:'film',scene:{pre:'s16'},
  start:{suitcase:5,toys:2,trash:2},need:{coco:['cuddle']},spawn:{n:43,every:7,kinds:['suitcase','toys','suitcase','puddle','trash']},x:{moustaches:8,stops:{first:14,run:28}}});
/* after ten. Nothing here is quick */
day('d27',4,{tod:[1,1],cast:['raisa','gloria','rex','oscar','biscuit'],bed:null,coffee:0,star:120,heart:{k:'woke',n:0},find:'glove',
  start:{plates:[{n:3,room:'diner'}],suitcase:3,toys:4,puddle:2},spawn:{n:27,every:9,kinds:['toys','puddle','suitcase']},x:{quiet:{asleep:['gloria','rex']},tea:{n:3,who:['guest6','guest2']}}});
/* twenty seconds on a platform */
day('d28',4,{tod:[.1,.8],cast:['raisa','rex','max','ruby'],star:150,heart:{k:'errandstops',n:2,max:1},photo:8,find:'novel',scene:{post:'s17'},helpers:['max','ruby'],
  start:{toys:4,puddle:3,trash:3,beds:2},spawn:{n:46,every:5,kinds:['toys','trash','puddle','suitcase','bed']},x:{stops:{run:35,stay:20,first:18},errands:true},bed:{wishes:1}});
/* three people, two glasses of tea, one kettle. Short on purpose */
day('d29',4,{tod:[1,1],cast:['raisa','gloria','coco'],coffee:0,star:65,heart:{k:'sung',n:1},scene:{mid:'s18'},
  start:{toys:3,plates:[{n:1,room:'diner'}],puddle:2},need:{coco:['cuddle','cuddle']},spawn:{n:25,every:9,kinds:['toys','puddle']},x:{quiet:true,gloriaScarf:true},bed:{scarf:1,lullaby:1}});

/* ================= 5. Granny's house, November ================= */
/* three jars. Rex takes his shoes off without being asked */
day('d30',5,{cast:['zoya','tim','violetta',...HOUSE],star:140,heart:{k:'foam',n:0},find:'tooth',scene:{pre:'s19'},
  start:{trash:[{n:3,room:'yard'}],mud:2},meals:[{at:4,recipe:'jam'},{at:30,recipe:'jam'},{at:60,recipe:'jam'}],need:{feet:2},spawn:{n:37,every:9,kinds:['mud','trash','toys']},x:{apples:17}});
/* five hens inside the house */
day('d31',5,{cast:['zoya',...HOUSE],star:125,heart:{k:'hens60',n:5},find:'bell',scene:{post:'s20'},
  start:{mud:4,puddle:2,beds:2},meals:[{at:45,recipe:'eggs'}],need:{coco:['cuddle','bottle'],pets:2},spawn:{n:37,every:7,kinds:['mud','puddle','toys','dust']},x:{hens:5},bed:{wishes:2}});
/* no machines: well, washtub, frost, and a stove that wants feeding */
day('d32',5,{cast:['zoya','gloria','max','ruby','rex'],star:155,heart:{k:'carry_basket',n:6},find:'cone',disguise:'scarecrow',frost:1,helpers:['gloria'],
  start:{clothes:[{n:6,room:'attic'},{n:4,room:'parlour'},2],mud:2},spawn:{n:32,every:7,kinds:['mud','puddle','dust','toys','clothes']},x:{fire:{sec:60}},bed:{wishes:2}});
/* five neighbours who came to look at a film star */
day('d33',5,{cast:['zoya','gloria','rex','max','ruby'],star:145,heart:{k:'gossip',n:5},disguise:'hatstand',scene:{post:'s21'},
  start:{mud:3,trash:2,toys:2},meals:[{at:50,recipe:'jam'}],spawn:{n:41,every:8,kinds:['mud','trash','toys']},x:{guests:{n:5,every:20},apples:5}});
/* everybody at one table */
day('d34',5,{cast:['zoya','tim','violetta','gloria','rex','max','ruby'],star:140,heart:{k:'dumplings',n:60},photo:9,find:'sock5',scene:{post:'s22'},helpers:['zoya'],
  start:{puddle:3,toys:3,trash:2},spawn:{n:57,every:6,kinds:['puddle','trash','toys','dust','mud']},x:{dumplings:28}});
/* six things in plain sight. A breather with a list */
day('d35',5,{cast:['zoya','violetta','gloria','rex','max','ruby'],star:125,heart:{k:'hinted',n:0},scene:{post:'s23'},helpers:['max','violetta'],
  start:{toys:5,dust:3,clothes:3,beds:2},need:{bored:1},spawn:{n:52,every:6,kinds:['toys','dust','mud','toys','bed']},x:{hunt:6}});
/* bags to pack, a fire to feed, snow half way through */
day('d36',5,{tod:[.3,1],cast:['zoya','tim','violetta','gloria','rex','max','ruby','coco'],star:135,heart:{k:'fireout',n:0},photo:10,scene:{post:'s24'},mini:'photo',helpers:['rex','max'],
  start:{toys:2,trash:2},spawn:{n:42,every:8,kinds:['toys','mud','trash']},x:{pack:true,fire:true,snow:true},bed:{lullaby:1}});

/* ================= 6. The mansion, New Year ================= */
/* twelve ornaments, one cat */
day('d37',6,{cast:['arkasha','baron',...HOUSE],star:135,heart:{k:'treefall',n:1,max:1},photo:11,find:'peel',scene:{pre:'s25'},vase:1,helpers:['arkasha','max'],disguise:'snowman',
  start:{confetti:4,puddle:2,toys:3,trash:2},need:{coco:['cuddle'],feet:1},spawn:{n:50,every:6,kinds:['confetti','toys','trash','puddle','ornament']},x:{tree:12},bed:{wishes:2}});
/* thirteen jars, and Granny looks into three rooms */
day('d38',6,{cast:['zoya',...HOUSE],star:160,heart:{k:'shine',n:4},find:'key',inspect:{n:3,who:'zoya',every:38},helpers:['ruby','gloria'],
  start:{dust:4,beds:3,vanity:1,tub:1,puddle:3},meals:[{at:40,recipe:'salad'}],need:{bored:1,pets:1},spawn:{n:49,every:6,kinds:['dust','puddle','clothes','toys','bed']},x:{jars:13},bed:{wishes:2}});
/* the big one: all of them, three dishes, a power cut, a clock that really goes to twelve */
day('d39',6,{tod:[.8,1],cast:['zoya','tim','violetta','captain','raisa','baron',...HOUSE],star:220,heart:{k:'midnight',n:1},photo:12,find:'sock6',scene:{post:'s26'},mini:'photo',vase:1,disguise:'floorlamp',events:[{at:95,ev:'dark'}],
  helpers:['max','ruby','rex','gloria','zoya','tim'],start:{toys:4,confetti:4,trash:3,puddle:2},meals:[{at:5,recipe:'salad'},{at:70,recipe:'macaroni'},{at:135,recipe:'cake'}],need:{coco:['cuddle']},
  spawn:{n:75,every:5,kinds:['confetti','toys','trash','puddle','clothes','dust']},x:{midnight:true},bed:{wishes:0}});
/* you are everyone. No clock */
day('d40',6,{tod:[.05,.3],coffee:0,cast:['zoya','tim','violetta',...HOUSE],star:0,heart:{k:'chores',n:1},find:'wish',scene:{post:'s27'},bed:null,
  start:{confetti:[{n:2,room:'living'},{n:2,room:'dining'}],plates:[{n:2,room:'dining'}],glass:[{n:1,room:'dining'},{n:1,room:'bedroom'}],trash:3,toys:2,ornament:2,puddle:1,beds:1,vanity:1},x:{hour:true}});

/* ================= An Ordinary Tuesday =================
   Any place already visited, and two things that make this Tuesday different from the last one. */
const WHO={mansion:['gloria','rex','max','ruby','coco','biscuit'],yacht:['captain','gloria','max','ruby','coco','biscuit'],villa:['violetta','robot','max','ruby'],train:['raisa','gloria','max','ruby','coco'],granny:['zoya','gloria','rex','max','ruby','coco','biscuit']};
const MESSY={mansion:['toys','puddle','clothes','trash','dust','mud'],yacht:['toys','sand','ball','puddle','trash','clothes'],villa:['puddle','mud','dust','trash'],train:['suitcase','toys','trash','puddle'],granny:['mud','toys','trash','puddle','dust']};
const FOOD={mansion:'soup',yacht:'macaroni',villa:'pancakes',train:'macaroni',granny:'eggs'};
const add=(o,k,v)=>{o[k]=Object.assign({},o[k],v)}, cast=(o,...l)=>{for(const w of l)if(!o.cast.includes(w))o.cast=o.cast.concat(w)};
/* name: [places or null for all, what it does] */
const MOD=SN.day.mods={
  rain:[['yacht','granny'],o=>{o.events.push({at:22,ev:'rain'},{at:66,ev:'rain'},{at:108,ev:'rain'});o.start.clothes=6}],
  tired:[null,o=>{o.coffee=0;o.less=.9}],
  coffee:[null,o=>{o.spawn.every*=.8;o.less=1.12}],                                   // two cups' worth of trouble
  guests:[['granny','mansion'],o=>{if(o.place==='granny')o.x.guests=4;else o.inspect=3;o.less=.8}],
  cats:[['mansion'],o=>{o.vase=4;cast(o,'baron')}],
  dark:[null,o=>{o.events.push({at:30,ev:'dark'})}],
  hands:[null,o=>{o.helpers=o.cast.filter(w=>['max','ruby','rex','gloria','violetta','captain','zoya'].includes(w)).slice(0,4);o.less=1.2}],
  hush:[['train','villa'],o=>{o.x.quiet=true;o.less=.75}],
  hens:[['granny'],o=>{o.x.hens=5;o.less=.75}],
  air:[['mansion','yacht'],o=>{o.onair=1;cast(o,'cameraman')}],
  paps:[['mansion','yacht','villa'],o=>{o.paps=4}],
  cake:[null,o=>{o.meals=[{at:20,recipe:'cake'}]}],
  swell:[['yacht'],o=>{o.events.push({at:12,ev:'swell',every:20})}],
  tea:[['train'],o=>{o.x.tea=5;o.less=.8}],
  seek:[null,o=>{o.x.seek=1}],
  fire:[['granny'],o=>{o.x.fire=true}]};
SN.day.endless=(place,n,rnd)=>{const all=Object.keys(MOD).filter(k=>!MOD[k][0]||MOD[k][0].includes(place)),jobs=Math.min(26,14+(n>>1)),K=MESSY[place].slice();
  const o={id:'e'+n,n:0,ch:6,place,tod:n%4===3?[.55,1]:[0,.8],cast:WHO[place].slice(),start:{},need:{},meals:[],events:[],coffee:1,heart:{k:'shine',n:3},scene:{},x:{},bed:place==='villa'?null:{wishes:1+(rnd()<.5?1:0),scarf:0},less:1};
  for(let i=K.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[K[i],K[j]]=[K[j],K[i]]}
  o.spawn={n:0,every:6,kinds:K.slice(0,4).concat(K[0])};o.start[K[0]]=4;o.start[K[1]]=3;o.start[K[2]]=2;
  if(place!=='villa'){if(rnd()<.6&&o.cast.includes('coco'))o.need.coco=1+Math.floor(rnd()*2);if(place!=='train'&&rnd()<.5)o.need.bored=1;if((place==='mansion'||place==='granny')&&rnd()<.5)o.need.pets=2}
  else o.x.cosy={n:16+Math.min(12,n>>1),before:3};
  if(place==='train')o.x.stops=true;if(rnd()<.6)o.meals=[{at:15+Math.floor(rnd()*30),recipe:FOOD[place]}];
  const mods=[];while(mods.length<2){const k=all[Math.floor(rnd()*all.length)];if(!mods.includes(k)&&!(k==='dark'&&mods.includes('hush'))&&!(k==='tired'&&mods.includes('coffee'))&&!(k==='coffee'&&mods.includes('tired'))){mods.push(k);MOD[k][1](o)}}
  o.mods=mods;o.spawn.n=Math.round((jobs*1.7-9)*o.less);
  o.star=Math.round((SN.day.par(o)*1.06+3)/5)*5;o.lim=Math.round(o.star*2.3);return o};
/* a rough price of a day in seconds, for days nobody has measured */
SN.day.par=o=>{let s=8;const x=o.x||{},n=o.need||{},c=k=>{let v=0;for(const i of Object.keys(o.start))if(i!=='beds'&&(!k||k===i))v+=typeof o.start[i]==='number'?o.start[i]:1;return v};
  s+=(o.spawn?o.spawn.n:0)*1.7+c()*1.6+o.meals.length*15+(typeof n.coco==='number'?n.coco:0)*6+(n.bored||0)*3+(n.pets||0)*2+(x.cosy?(x.cosy.n-(x.cosy.before||0)*2)*1.6:0)+(x.tea||0)*5+(x.guests||0)*14+(x.hens||0)*8+(o.paps||0)*3+(x.quiet?30:0);return s};
})(globalThis.SN=globalThis.SN||{});
