/* Every number of DESIGN 7 and 8. Seconds, cells, cells per second. */
(function(SN){'use strict';
SN.tune={
  /* the nanny. slip: a second tap this soon does nothing; wave: idle that long; tidy: idle that long before she takes the bag away;
     reach: how far from the middle of a thing on the floor she stops; near: the same for a person */
  speed:4.6, queue:14, slip:.28, wave:6, tidy:.5, reach:.62, near:1.15, bag:8, binSec:.4,
  /* she waits at a machine instead of shaking her head when it is this nearly done */
  patient:{washer:1.5,dryer:1.5,stove:1.5,table:1.5,coffee:1.5,warmer:4},
  walk:{mark:1.7,lina:1.7,theo:2.4,sonya:2},
  /* cells per cycle of two steps, as long as the legs */
  stride:{dasha:1.55,mark:1.65,lina:1.57,theo:1.12,sonya:.98},
  floor:{rubbish:{group:'rubbish',sec:.5,pts:20},puddle:{group:'mop',sec:1.5,pts:40},clothes:{group:'clothes',sec:.4,pts:20},toy:{group:'tidy',sec:1.2,pts:30}},
  chain:{step:10,max:50,at:[3,7,11],bonus:5,from:3,all:5,allPts:100},
  /* open: no new mess while that many are left, or as many as at the start less `room` for each one made so far, if that is more: there is
     mischief from the beginning, and yet the counter goes down; away: from the nanny; slow: speed of the dust once it was tapped; block: before two who meet pass through */
  family:{open:14,room:1,away:4,slow:.5,catchSec:.5,catchPts:75,good:12,sorry:1.4,hop:.35,block:.4,gap:48,
    stand:[3,8],sit:[10,24],look:[5,10],talk:[6,11],retry:1},
  fight:{t:9,sec:.8,pts:75,toys:2},
  laundry:{washer:.9,run:8,take:.7,dryer:.7,dresser:1.4,pts:120},
  /* call: they sit down to eat after that long even if somebody is still on his way */
  dinner:{fridge:.8,stove:1,cook:10,take:.5,table:.8,pts:150,eat:12,call:25,dishes:1.2,dishw:.8,pts2:80,rinse:8,smoke:12,penalty:5,ask:45},
  baby:{warmer:.6,warm:4,take:.4,bottle:2,nappy:2.2,cuddle:1.6,pts:60,extra:40,penalty:5,cry:2/3,joy:3,nap:20,gap:3},
  leak:{sec:3,pts:100,r:3.6},
  /* from: number of the first level with coffee */
  coffee:{from:2,first:30,again:28,sec:1,boost:12,boostUp:20,walk:1.5,work:1.35},
  easy:1.6, warn:20, timePts:5, starPts:500, coins:{base:30,per:40,star:40},
  shop:{shoes:80,mop:100,wash:100,coffee:120}, up:{shoes:1.2,mop:.7,wash:4}
};
})(globalThis.SN=globalThis.SN||{});
