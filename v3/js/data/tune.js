/* Every number of DESIGN 7 and 8. Seconds, cells, cells per second. */
(function(SN){'use strict';
SN.tune={
  /* the nanny. slip: a second tap this soon does nothing; wave: idle that long; tidy: idle that long before she takes the bag away;
     reach: how far from the middle of a thing on the floor she stops; near: the same for a person */
  speed:4.6, queue:14, slip:.28, wave:6, tidy:.5, reach:.62, near:1.15, binSec:.4,
  /* she waits at a machine instead of shaking her head when it is this nearly done */
  patient:{washer:1.5,dryer:1.5,stove:1.5,table:1.5,coffee:1.5,warmer:4},
  /* cells per cycle of two steps */
  stride:1.55,
  floor:{rubbish:{group:'rubbish',sec:.5,pts:20},puddle:{group:'mop',sec:1.5,pts:40},clothes:{group:'clothes',sec:.4,pts:20},toy:{group:'tidy',sec:1.2,pts:30},
    sand:{group:'vac',sec:1.6,pts:40},paws:{group:'mop',sec:.9,pts:30},drip:{group:null,sec:1.2,pts:100}},
  chain:{step:10,max:50,at:[3,7,11],bonus:5,from:3,all:5,allPts:100},
  /* open: no new mess while that many are left, or as many as at the start less `room` for each one made so far, if that is more: there is
     mischief from the beginning, and yet the counter goes down; away: from the nanny; slow: speed of the dust once it was tapped; block: before two who meet pass through */
  family:{open:14,room:1,away:4,slow:.5,catchSec:.5,catchPts:75,good:12,sorry:1.4,laugh:1.6,hop:.35,block:.4,gap:48,
    stand:[3,8],sit:[10,24],look:[5,10],talk:[6,11],retry:1},
  fight:{t:9,sec:.8,pts:75,toys:2},
  laundry:{washer:.9,take:.7,dryer:.7,dresser:1.4,pts:120},
  /* call: they sit down to eat after that long even if somebody is still on his way */
  dinner:{fridge:.8,stove:1,take:.5,table:.8,pts:150,eat:12,call:25,dishes:1.2,dishw:.8,pts2:80,rinse:8,smoke:12,penalty:5,ask:45,cakePts:100,cakeEat:8},
  baby:{warmer:.6,take:.4,bottle:2,nappy:2.2,cuddle:1.6,pts:60,extra:40,penalty:5,cry:2/3,joy:3,nap:20,gap:3},
  /* every: seconds between two puddles; max: lying at once; r: cells round the place in the house where it drips (drips) */
  leaks:{basin:{sec:3,pts:100,every:9,max:2,r:3.6},roof:{pts:100,every:9,max:2,r:3}},
  /* wait: seconds of patience, 0: for ever; sec, pts: what it takes and gives; front: goes to the front of the queue; penalty: seconds if she is late;
     shut: so long the blind stays down. All of them can be done with full hands. DESIGN 7.16 */
  calls:{dog:{icon:'paw',wait:24,sec:.8,pts:60,anim:'reach'},bell:{icon:'bell',wait:22,sec:1,pts:60,anim:'reach'},
    photo:{icon:'camera',wait:16,sec:.6,pts:75,anim:'pull',front:1,penalty:5,shut:20},tantrum:{icon:'tear',wait:14,sec:1.4,pts:75,anim:'hug',front:1,toys:2},seek:{icon:'question',wait:0,sec:.6,pts:75,anim:'talk'}},
  /* more points in the first half of the patience; seconds between two that begin; seconds the front door stands open */
  callExtra:40, callGap:3, door:1.8,
  /* the dog: seconds he rests, stays outside, shakes himself, is stroked; paw prints he brings when it rains */
  pet:{rest:[5,14],out:14,shake:1.2,pat:3.5,paws:2},
  help:{every:16,sec:2.5,kinds:['rubbish','toy','sand']},
  /* from: number of the first level with coffee */
  coffee:{from:2,first:30,again:28,sec:1,walk:1.5,work:1.35},
  easy:1.6, warn:20, timePts:5, starPts:500, coins:{base:30,per:40,star:40},
  /* each step: price, and the level the player must have reached */
  shop:{shoes:[[80,1],[320,7],[900,21]],mop:[[100,1],[340,7],[900,21]],wash:[[100,1],[300,7]],coffee:[[120,1],[300,11]],
    vac:[[140,4],[360,11]],hands:[[180,4],[420,11],[900,21]],cook:[[160,4]],warm:[[120,4]],bag:[[90,4]]},
  /* coins for a house that is finished; aprons with the house whose present they are, hairbands with the stars they need */
  gift:200, wear:{apron:[['white',0],['mimosa','villa'],['stars','penthouse'],['knit','chalet'],['garnet','court']],band:[['yellow',0],['sky',5],['dots',12],['leaf',20],['pearl',30],['gold',40]]},
  /* what a thing is worth at step 0, 1, 2, 3. shoes: speed; mop: seconds of mop, wipe, scrub; wash: seconds a machine runs; coffee: seconds it lasts;
     vac, hands: seconds of vacuuming, and of fluff, dust, tidy, water; cook, warm: seconds dinner and bottle take; bag: pieces it holds */
  up:{shoes:[1,1.2,1.3,1.4],mop:[1,.7,.6,.5],wash:[8,4,3],coffee:[12,20,30],vac:[1,.7,.55],hands:[1,.8,.7,.6],cook:[10,6],warm:[4,1.5],bag:[8,16]}
};
})(globalThis.SN=globalThis.SN||{});
