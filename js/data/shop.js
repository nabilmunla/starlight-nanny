/* What coins buy, and what is found (D4). DESIGN 12 has the prices; version 1 knew the same six tools, so they never change.
   Sum: tools 1560, home 2030, kerchiefs 360 = 3950. Forty days bring about 5100 to somebody who wins most stars, about
   4300 to somebody who wins few (tests/bot.js prints it), so everything can be had without playing a day twice.
   When things become affordable: the first level of every tool by day 5, the lamp by day 6 to 8, all of it by day 36. */
(function(SN){'use strict';
const T=[40,80,140];
SN.shop={
  tools:{shoes:T,mop:T,wash:T,cook:T,arms:T,beans:T},
  home:{lamp:90,geran:90,mug:60,quilt:120,rug:110,curtains:110,garland:140,books:140,wall:160,catbed:170,radio:190,cuckoo:190,rocker:220,sewing:240},
  kerchiefs:{dots:0,daisies:60,stripes:60,cherries:60,stars:60,sky:60,gold:60},
  /* [find, day]; a find that was walked past lies there again on the next day of the chapter that has none of its own (main.js) */
  finds:[['button','d2'],['programme','d5'],['script','d7'],['sock1','d9'],['shell','d11'],['plug','d13'],['compass','d15'],['sock2','d16'],
    ['crown','d19'],['leaf','d20'],['crumb','d22'],['sock3','d23'],['holder','d25'],['film','d26'],['glove','d27'],['novel','d28'],
    ['tooth','d30'],['bell','d31'],['cone','d32'],['sock5','d34'],['peel','d37'],['key','d38'],['sock6','d39'],['wish','d40']]};
})(globalThis.SN=globalThis.SN||{});
