/* Every number of DESIGN 7 and 8. Seconds, cells, cells per second. */
(function(SN){'use strict';
SN.tune={
  /* the nanny. slip: a second tap this soon does nothing; wave: idle that long; tidy: idle that long before she takes the bag away;
     reach: how far from the middle of a thing on the floor she stops; near: the same for a person */
  speed:4.6, queue:14, slip:.28, wave:6, tidy:.5, reach:.62, near:1.15, binSec:.4,
  /* she waits at a machine instead of shaking her head when it is this nearly done */
  patient:{washer:1.5,dryer:1.5,stove:1.5,table:1.5,coffee:1.5,warmer:4,kettle:5,juicer:4},
  /* cells per cycle of two steps */
  stride:1.55,
  floor:{rubbish:{group:'rubbish',sec:.5,pts:20},puddle:{group:'mop',sec:1.5,pts:40},clothes:{group:'clothes',sec:.4,pts:20},toy:{group:'tidy',sec:1.2,pts:30},
    sand:{group:'vac',sec:1.6,pts:40},paws:{group:'mop',sec:.9,pts:30},drip:{group:null,sec:1.2,pts:100},foam:{group:'mop',sec:1.2,pts:40},
    /* melt: seconds until it is a puddle */
    snow:{group:'mop',sec:.8,pts:30,melt:25},
    /* a suitcase: picked up with both hands, one at a time; the points come at the wardrobe (stow) */
    case:{group:null,sec:.6,pts:0,looks:5}},
  stow:{sec:1.2,pts:60},
  /* what the five glints of a search turn out to be, in the order they are looked at (a level with ring:1) */
  finds:['sock','spoon','button','marble','ring'],
  chain:{step:10,max:50,at:[3,7,11],bonus:5,from:3,all:5,allPts:100},
  /* open: no new mess while that many are left, or as many as at the start less `room` for each one made so far, if that is more: there is
     mischief from the beginning, and yet the counter goes down; away: from the nanny; slow: speed of the dust once it was tapped; block: before two who meet pass through */
  family:{open:14,room:1,away:4,slow:.5,catchSec:.5,catchPts:75,good:12,sorry:1.4,laugh:1.6,song:7,hop:.35,block:.4,gap:48,
    dance:[8,14],stand:[3,8],sit:[10,24],look:[5,10],talk:[6,11],retry:1},
  fight:{t:9,sec:.8,pts:75,toys:2},
  laundry:{washer:.9,take:.7,dryer:.7,dresser:1.4,pts:120},
  /* call: they sit down to eat after that long even if somebody is still on his way */
  dinner:{fridge:.8,stove:1,take:.5,table:.8,pts:150,eat:12,call:25,dishes:1.2,dishw:.8,pts2:80,rinse:8,smoke:12,penalty:5,ask:45,cakePts:100,cakeEat:8},
  baby:{warmer:.6,take:.4,bottle:2,nappy:2.2,cuddle:1.6,pts:60,extra:40,penalty:5,cry:2/3,joy:3,nap:20,gap:3},
  /* every: seconds between two puddles (or drop); max: lying at once; r: cells round the place in the house where it drips (drips); any: she shuts it with full hands */
  leaks:{basin:{sec:3,pts:100,every:9,max:2,r:3.6},roof:{pts:100,every:9,max:2,r:3},washer:{sec:2,pts:100,every:7,max:3,r:5,drop:'foam',any:1},fount:{sec:2.5,pts:100,every:7,max:3,r:4,any:1}},
  /* wait: seconds of patience, 0: for ever; sec, pts: what it takes and gives; front: goes to the front of the queue; penalty: seconds if she is late;
     shut: so long the blind stays down. All of them can be done with full hands. DESIGN 7.16 */
  calls:{dog:{icon:'paw',wait:24,sec:.8,pts:60,anim:'reach'},bell:{icon:'bell',wait:22,sec:1,pts:60,anim:'reach'},
    photo:{icon:'camera',wait:16,sec:.6,pts:75,anim:'pull',front:1,penalty:5,shut:20},tantrum:{icon:'tear',wait:14,sec:1.4,pts:75,anim:'hug',front:1,toys:2},seek:{icon:'question',wait:0,sec:.6,pts:75,anim:'talk'},phone:{icon:'phone',wait:15,sec:1.2,pts:60,anim:'work',tool:'phone'},fuse:{icon:'bolt',wait:0,sec:2.5,pts:100,anim:'pull'}},
  /* from: where the thing is taken (job take); via: where it is made ready. Without via she holds `hold` and brings it to who waits, or to the piece `to`
     (job give). sec: at each of the places; boil: seconds the kettle or the press takes (job make) before it can be taken; wants: the look of the piece while it waits. DESIGN 7.17 */
  wishes:{dress:{icon:'dress',from:'rail',take:'gown',via:'iron',sec:[.6,2,1],wait:45,pts:100,penalty:5},
    log:{icon:'log',from:'wood',take:'wood',to:'hearth',give:'stoke',hold:'log',sec:[.6,1.2],wait:40,pts:60,penalty:5,wants:'low'},
    bowl:{icon:'bowl',from:'sack',take:'sack',to:'bowl',give:'fill',hold:'kibble',sec:[.6,.8],wait:40,pts:60,penalty:5,wants:null},
    tea:{icon:'tea',from:'kettle',make:'boil',tool:'kettle',take:'cup',give:'tea',hold:'tea',sec:[.6,.4,1],boil:5,wait:45,pts:60,penalty:5},
    juice:{icon:'juice',from:'juicer',make:'press',tool:'press',take:'glass',give:'juice',hold:'juice',sec:[.6,.4,1],boil:4,wait:45,pts:60,penalty:5},
    trim:{icon:'bauble',from:'decobox',take:'box',to:'tree',give:'hang',hold:'bauble',sec:[.5,1.4],wait:0,pts:60}},
  /* home: the piece it gets out of; speed: cells a second; every: seconds between two of the things it drops, max of them; rest: seconds it sits;
     first: the first thing falls that soon after it got out; keep: not nearer to her than that on purpose; z: height in flight; go, stop, caught: what it does on the way, while it rests and in her hands;
     anim: what she does to catch it. DESIGN 7.18 */
  runners:{bird:{icon:'bird',home:'cage',speed:3.2,stride:1.2,z:30,rest:[1,2.5],keep:3,every:7,max:3,drop:'sand',sec:.6,pts:75},
    peacock:{icon:'peacock',home:'fount',speed:1.6,stride:.9,z:0,rest:[2,4],keep:3,every:9,first:3,max:3,drop:'sand',sec:1,pts:75,go:'walk',stop:'show',caught:'sorry',anim:'bow'},
    robot:{icon:'robot',home:'toys',speed:2,stride:.8,z:0,rest:[.5,1.5],keep:3,every:6,first:2,max:4,drop:'sand',sec:.6,pts:75,go:'walk',stop:'sit',caught:'shake'}},
  /* more points in the first half of the patience; seconds between two that begin; seconds the front door stands open */
  callExtra:40, callGap:3, door:1.8,
  /* the dog: seconds he rests, stays outside, shakes himself, is stroked; paw prints he brings when it rains */
  /* of the dog that wants in: he goes out lead seconds before he is due; snow he shakes off when she was quick, when she was slow or late; push: seconds
     lost when he has to open the door himself; eat: seconds at his bowl */
  pet:{rest:[5,14],out:14,shake:1.2,pat:3.5,paws:2,lead:15,snow:[2,4],push:5,eat:3.5},
  /* the robot of the shop: cells a second, seconds it takes to suck a thing in, what it takes */
  robot:{speed:1.8,sec:1,kinds:['sand','rubbish']},
  help:{every:16,sec:2.5,kinds:['rubbish','toy','sand']},
  /* from: number of the first level with coffee */
  coffee:{from:2,first:30,again:28,sec:1,walk:1.5,work:1.35},
  easy:1.6, warn:20, timePts:5, starPts:500, coins:{base:30,per:40,star:40},
  /* each step: price, and the level the player must have reached */
  shop:{shoes:[[80,1],[320,7],[900,21]],mop:[[100,1],[340,7],[900,21]],wash:[[100,1],[300,7]],coffee:[[120,1],[300,11]],
    vac:[[140,4],[360,11]],hands:[[180,4],[420,11],[900,21]],cook:[[160,4]],warm:[[120,4]],bag:[[90,4]],cookies:[[450,11]],robot:[[700,21]],
    /* of the houses 5 to 8: the trolley, the bright lantern */
    cart:[[420,41]],lamp:[[300,41]]},
  /* coins for a house that is finished; aprons with the house whose present they are, hairbands with the stars they need */
  gift:200, wear:{apron:[['white',0],['mimosa','villa'],['stars','penthouse'],['knit','chalet'],['garnet','court'],['sailor','steamer']],band:[['sky',0],['yellow',5],['dots',12],['leaf',20],['pearl',30],['gold',40],['anchor',48]]},
  /* what a thing is worth at step 0, 1, 2, 3. shoes: speed; mop: seconds of mop, wipe, scrub; wash: seconds a machine runs; coffee: seconds it lasts;
     vac, hands: seconds of vacuuming, and of fluff, dust, tidy, water; cook, warm: seconds dinner and bottle (and tea, lemonade) take; bag: pieces it holds; robot: seconds between two things Beetle clears, 0: there is none;
     cookies: the time between two pieces of mischief; cart: parcels she carries at once; lamp: how much farther she sees in fog */
  up:{shoes:[1,1.2,1.3,1.4],mop:[1,.7,.6,.5],wash:[8,4,3],coffee:[12,20,30],vac:[1,.7,.55],hands:[1,.8,.7,.6],cook:[10,6],warm:[4,1.5],bag:[8,16],cookies:[1,1.2],robot:[0,30],cart:[3,5],lamp:[1,6/4.2]}
};
})(globalThis.SN=globalThis.SN||{});
