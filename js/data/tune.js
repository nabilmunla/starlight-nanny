/* Balance numbers of the engine. Everything a day designer may want to turn is here and nowhere else.
   Seconds, units and coins. Levels ("per level") are the six tools, 0 to 3. */
(function(SN){'use strict';
SN.tune={
  /* Dasha */
  walk:112, shoes:12, ladder:.7,            // units a second, per level; ladders are slower
  coffee:{sec:9, beans:3, k:1.45, refill:22},
  mop:.15, wash:.2, cook:.2,                // shorter by this share per level
  cap:{clothes:[4,2], trash:[3,1], food:[3,1]}, // in one go, more per basket level
  queue:10, doubleTap:.28,                  // a second tap this soon is a slip of the thumb, not "cancel"
  waitFor:1.5,                              // a machine that needs less than this is worth standing at

  /* rewards */
  chain:{gap:6, garland:1, keep:3, at:{8:3,16:6,33:15}, spring:10, springK:1.1, hush:8}, // keep: a pick-up or a loaded machine leaves at least this much of the gap
  shine:{need:3, again:3, max:5, calm:10, geran:2}, // jobs done in the room before it lights up: the first time, and since the last time
  day:15, star:20, heart:10,

  /* trouble */
  lull:1,                                   // nothing to do for this long: the next trouble comes now
  fast:2.5,                                 // and if there is none: machines and eaters hurry up, nobody watches a dryer
  mess:14, needs:[2,3],                     // open at once; needs in chapter 1 and later
  busy:{rooms:3, share:.75, close:.6},      // so many rooms get most of the mess; and it is mostly made by whoever is near Dasha
  lateWash:2,                               // the last so many messes of a day are not clothes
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
  bed:{dusk:2.5, still:2, hint:8},

  bark:{gap:9, idle:15, show:2.6},

  /* people: steps a second; heights are only for tests without a screen, on screen SN.cast.H is asked */
  sp:{dasha:112,gloria:32,rex:36,max:44,ruby:46,coco:17,biscuit:62,baron:30,cameraman:28,editor:30,robot:30},
  H:{dasha:58,gloria:62,rex:66,max:44,ruby:40,coco:24,tim:68,violetta:66,zoya:50,captain:60,raisa:62,cameraman:60,editor:60,biscuit:26,baron:22,oscar:18,bosun:20,robot:10},
  /* who leaves what behind: trouble comes from somebody, not from the ceiling */
  makes:{toys:['max','ruby'],ball:['max','biscuit'],clothes:['gloria','ruby','max'],puddle:['max','biscuit'],mud:['rex','biscuit'],trash:['rex','cameraman'],cable:['cameraman'],sand:['max','biscuit','ruby'],vanity:['gloria'],tub:['gloria']}
};
})(globalThis.SN=globalThis.SN||{});
