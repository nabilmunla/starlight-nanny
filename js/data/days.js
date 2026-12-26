/* Days. Samples 1 to 5 by B1, one plain day for every other place; D4 writes the rest.
   ARCHITECTURE 4 has the fields. Beside them:
     rooms:['nursery','living']   only these are in use today (trouble, walks)
     start:{clothes:[{n:5,room:'bedroom'},3], bedM:1}   a number, {n,room,v}, a list of them, or the id of a bed
     need:{coco:3 | ['cuddle','bottle'], feet:2, bored:4, pets:2}   feet = how often Rex comes home
     heart:{k,n,max}              k is a counter in S.stats; at least n, or with max (or n:0) at most n
   Counters so far: chain carry_clothes carry_trash cry feet tantrum burn meals foam stir golden shine coffee chores helped socks */
(function(SN){'use strict';
const day=o=>SN.day(Object.assign({ch:1,place:'mansion',tod:[0,.8],cast:['gloria','max'],start:{},spawn:null,need:{},meals:[],coffee:0,bed:{wishes:1,lullaby:0,scarf:0},lim:Math.round(o.star*2.3),scene:{},x:{}},o));

day({id:'d1',n:1,tod:[0,.75],rooms:['nursery','living'],
  start:{toys:[{n:3,room:'nursery'},{n:2,room:'living'}],puddle:[{n:1,room:'living'}],bedM:1},
  spawn:{n:12,every:4,kinds:['toys','puddle']},bed:{wishes:0},
  heart:{k:'chain',n:4},star:45,scene:{pre:'s01'}});

day({id:'d2',n:2,
  start:{clothes:[{n:6,room:'bedroom'},{n:2,room:'bath'}],toys:2,puddle:1,bedP:1},
  spawn:{n:7,every:12,kinds:['clothes','toys','puddle','clothes']},
  heart:{k:'carry_clothes',n:4},star:95});

day({id:'d3',n:3,tod:[0,.85],cast:['gloria','max','coco'],
  start:{toys:4,puddle:2,clothes:3,beds:2},need:{coco:['cuddle','bottle','nappy']},
  spawn:{n:9,every:11,kinds:['toys','puddle','clothes']},bed:{wishes:0,lullaby:1,scarf:1},
  heart:{k:'cry',n:20,max:1},star:105,scene:{post:'s02'}});

day({id:'d4',n:4,cast:['gloria','max','coco','rex'],coffee:1,
  start:{mud:6,trash:4,toys:2,beds:2,clothes:2},need:{coco:['nappy'],feet:3},
  spawn:{n:11,every:10,kinds:['trash','toys','mud','clothes']},bed:{wishes:1,scarf:1},
  heart:{k:'feet',n:2},star:120});

day({id:'d5',n:5,cast:['gloria','max','coco','rex'],coffee:1,
  start:{toys:3,puddle:2,mud:2,trash:2,beds:2,clothes:3},need:{coco:['bottle'],feet:1},
  meals:[{at:6,recipe:'soup'},{at:70,recipe:'soup'}],
  spawn:{n:10,every:13,kinds:['toys','clothes','trash','puddle']},bed:{wishes:1,scarf:1},
  heart:{k:'burn',n:0},star:145});

/* one plain day in every other place, until D4 */
for(const[id,place,n,ch]of[['d11','yacht',11,2],['d19','villa',19,3],['d25','train',25,4],['d30','granny',30,5]])
  day({id,n,ch,place,cast:['gloria','rex','max','ruby'],start:{toys:4,puddle:2,mud:1},spawn:{n:3,every:9,kinds:['toys','puddle']},bed:{wishes:0},star:90});
SN.day.endless=(place,n,rnd)=>Object.assign({},SN.day.get('d5'),{id:'e'+n,n:0,ch:6,place,cast:['gloria','max','ruby'],need:{bored:1},meals:[],heart:null,start:{toys:3+Math.floor(rnd()*3),puddle:2},spawn:{n:5+(n>>1),every:9,kinds:['toys','puddle']},scene:{}});
})(globalThis.SN=globalThis.SN||{});
