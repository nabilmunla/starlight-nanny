/* Balance numbers of the engine. Everything a day designer may want to turn is here and nowhere else.
   Seconds, units and coins. Levels ("per level") are the six tools, 0 to 3. */
(function(SN){'use strict';
SN.tune={
  /* Dasha */
  walk:180, shoes:10, ladder:.8, hall:1.5,  // units a second, per level; ladders are slower, stairs and halls quicker
  run:{k:1.5, far:60, queue:3, top:340},   // she runs when the way is longer than this, or so many things are waiting; never faster than top
  reach:[8,5],                              // she stops this much short of a mess, of a station
  near:{r:46, most:2, k:.7},                // one tap also does so many of the same kind this close by, each in this share of its time
  sweep:20,                                 // and what lies this close to her feet on the way
  coffee:{sec:9, beans:3, k:1.45, refill:22},
  mop:.15, wash:.2, cook:.2,                // shorter by this share per level
  cap:{clothes:[6,2], trash:[5,1], food:[3,1]}, // in one go, more per basket level
  queue:10, doubleTap:.28,                  // a second tap this soon is a slip of the thumb, not "cancel"
  waitFor:1.5,                              // a machine that needs less than this is worth standing at

  /* rewards */
  wage:.34,                                 // the price list of DESIGN 7 is for half as many jobs a day; everything a chore pays is halved, never below 1
  chain:{gap:2.2, garland:1, keep:1.4, at:{8:2,16:4,33:10}, spring:10, springK:1.1, hush:8}, // keep: a pick-up or a loaded machine leaves at least this much of the gap
  shine:{need:5, again:12, max:2, calm:10, geran:2}, // jobs done in the room before it lights up: the first time, and since the last time
  day:15, star:20, heart:10,

  /* trouble */
  flow:{keep:3, soon:.7, last:6, tail:.3},  // fewer open messes than this: the next one is on its way. The last six are kept back while a pot, a machine or a visit is still to come;
                                            // with nothing left to wait for they arrive together, in one room: the day ends with a sweep, not with a drip
  lull:.6,                                  // nothing to do for this long: the next trouble comes now
  fast:6,                                   // and if there is none: machines and eaters hurry up, nobody watches a dryer
  mess:14, needs:[2,3],                     // open at once; needs in chapter 1 and later
  busy:{rooms:3, share:.85, close:.8},      // so many rooms get most of the mess; and it is mostly made by whoever is near Dasha
  lateWash:5,                               // the last so many messes of a day are not clothes
  soon:5,                                   // the cuckoo clock calls so long before something begins
  slow:2,                                   // without the clock, moments of reflex last this much longer

  /* machines */
  washer:9, dryer:8, warmer:4,

  /* Coco */
  coco:{first:7, every:[17,23], ring:25, knock:9, kinds:['cuddle','bottle','nappy','bottle','cuddle','nappy']},
  /* Rex */
  feet:{first:11, away:[17,24], stay:[8,12], ring:5},
  /* Max and Ruby */
  bored:{first:15, every:[24,32], ring:14, books:4, play:30, toy:8, toys:3},
  /* Biscuit and Oscar */
  pets:{first:9, every:[20,28], repeat:60},
  /* kitchen */
  meal:{smoke:20, burn:28, eat:9, foam:8},
  /* evening */
  bed:{dusk:2.5, still:2, hint:4.5},

  bark:{gap:9, idle:15, show:2.6, tell:5, blame:25}, // tell: gossip is twice as long as small talk, the event says so (sec)

  /* people: steps a second; heights are only for tests without a screen, on screen SN.cast.H is asked */
  sp:{dasha:180,gloria:32,rex:36,max:44,ruby:46,coco:17,biscuit:62,baron:30,cameraman:28,editor:30,robot:30,arkasha:30},
  H:{dasha:58,gloria:62,rex:66,max:44,ruby:40,coco:24,tim:68,violetta:66,zoya:50,captain:60,raisa:62,cameraman:60,editor:60,biscuit:26,baron:22,oscar:18,bosun:20,robot:10,arkasha:10},
  /* who leaves what behind: trouble comes from somebody, not from the ceiling */
  makes:{toys:['max','ruby'],ball:['max','biscuit'],clothes:['gloria','ruby','max'],puddle:['max','biscuit'],mud:['rex','biscuit'],trash:['rex','cameraman'],cable:['cameraman'],sand:['max','biscuit','ruby'],vanity:['gloria'],tub:['gloria']}
};
})(globalThis.SN=globalThis.SN||{});
