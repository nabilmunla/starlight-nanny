/* Steamer: levels 41 to 50. Places were picked so that everything on the floor is seen, reached and hit (tests/house.js); times by tests/bot.js with the rules of js/more/rules.js, see DESIGN 9.
   As in the other houses: runs [at,who]; fights [at,a,b]; what is missing is none. New: stage: which picture of the world; waves [at,to which side,cells]; tail {kind: where they are led};
   veil {r: cells she sees, lamps, lit at the start}; calls gong: the ship's bell; drift: things on the water that go round (the line is that of shell.js); gates [at,gangway,seconds it is up]; orders [group,how many in a row], chest: where the
   treasure lies; hunt {who, at, places, clues}: a search with clues; wishes claim [at,'claim',who,mark: 0 sun 1 anchor 2 leaf]. */
(function(SN){'use strict';
const k=k=>({k});
SN.levels.add('steamer',{
l41:{cast:['glasha','pasha','tolik'],pets:['goat'],cam:[16.5,4.5],start:[19,8],perfect:240,limit:480,first:14,every:[15,19],tell:5.5,made:5,
  floor:{parcel:[[19,4],[5,10],[24,2],[4,6],[22,4],[14,11],[12,6],[24,9],[20,9]],rubbish:[[11,11],[8,20],[17,11],[11,14],[3,11],[11,17],[5,1]],puddle:[[3,20],[3,16],[5,15],[5,19]],toy:[[15,4],[8,11],[13,1]]},
  dirty:['mdesk','helm','bell','kplant','toys','dc1','bed3','tub','bunk','splant','patch2','basin','toilet','dc2'],
  ideas:{glasha:['helm','bell',k('rubbish')],pasha:[k('parcel'),'mdesk'],tolik:['toys',k('toy')]},
  stage:'pier',card:['pasha','carry','worried']},

l42:{cast:['pasha','dusya','matvey'],pets:['goat'],cam:[12,14],start:[12,16],perfect:285,limit:570,first:16,every:[16,21],tell:5,made:6,
  floor:{clothes:[[4,11],[23,10],[16,19],[9,11],[23,3]],rubbish:[[12,15],[14,14],[4,15],[14,10],[12,6],[8,20],[3,20],[20,11],[11,17]],puddle:[[2,16],[11,10],[1,11],[5,19]],sand:[[18,6],[19,4],[18,17]]},
  dirty:['patch1','lines','dc2','ham','boiler','tree1','mdesk','bunk','toilet'],
  ideas:{pasha:['mdesk',k('rubbish')],dusya:['bunk','ham',k('rubbish')],matvey:['boiler','ham']},
  stage:'river',runs:[[14,'goat'],[82,'goat'],[150,'goat']],card:['goat','eat','']},

l43:{cast:['glasha','dusya','tolik','matvey'],pets:['goat'],cam:[12,9],start:[12,10],perfect:255,limit:510,first:14,every:[16,21],tell:5,made:6,
  floor:{parcel:[[21,4],[6,11],[18,4],[20,11]],rubbish:[[3,11],[12,6],[23,10],[15,16],[9,10],[2,4],[23,3],[17,20],[4,1],[19,17],[1,1]],puddle:[[13,11],[4,16],[16,11],[5,20],[2,20]],toy:[[15,4],[11,17],[8,20],[11,14],[13,1],[7,17]]},
  dirty:['helm','dc1','bunk','ham','anchor','basin','toys','splant','bell','kplant','boiler','tub','bed3','tree1','mdesk','toilet'],
  ideas:{glasha:['helm',k('puddle')],dusya:['bunk',k('toy')],tolik:['toys',k('toy')],matvey:['boiler','ham',k('rubbish')]},
  stage:'river',waves:[[22,'S',6],[66,'E',7],[112,'N',6],[158,'S',6]],card:['tolik','jump','cheeky']},

l44:{cast:['tolik','matvey'],pets:['goat'],cam:[16,14],start:[14,16],perfect:195,limit:390,first:22,every:[19,24],tell:5.5,made:4,
  floor:{duck:[[15,4],[21,3],[5,8],[24,9],[6,20],[12,16],[18,4]],rubbish:[[1,10],[7,17],[16,19],[10,11],[18,18],[12,10],[9,20]],puddle:[[18,11],[14,15],[15,11],[20,10],[5,11]]},
  dirty:['patch2','tree1','splant','dc2','tub','helm','basin','pen','toys','kplant','anchor','bed3','patch1','mdesk'],
  ideas:{tolik:[k('puddle'),k('toy')],matvey:['ham','boiler']},
  stage:'river',tail:{duck:'ramp'},relax:1,card:['tolik','mop','smile']},

l45:{cast:['glasha','pasha'],pets:['goat'],cam:[21,6],start:[22,9],perfect:270,limit:540,first:20,every:[19,24],tell:5.5,made:5,
  floor:{parcel:[[20,2],[11,11],[24,9],[18,5]],rubbish:[[18,11],[12,6],[12,15],[2,10],[8,20],[15,19],[14,14],[11,17]],puddle:[[6,10],[24,2],[3,20],[13,10]],toy:[[20,10],[13,4],[13,1]]},
  dirty:['anchor','helm','lines','dc1','boiler','kplant','basin','patch1'],
  ideas:{glasha:['helm',k('puddle')],pasha:[k('parcel'),'mdesk']},
  stage:'river',calls:[[34,'gong','bell'],[92,'gong','bell'],[150,'gong','bell']],veil:{kind:'fog',r:4.2,lamps:['lamp1','lamp2','lamp3','lamp4','lamp5'],lit:['lamp1']},mood:'fog',card:['glasha','talk','worried']},

l46:{cast:['pasha','dusya','tolik'],pets:['goat'],cam:[15,12],start:[16,11],perfect:330,limit:660,first:16,every:[17,22],tell:5,made:6,
  floor:{rubbish:[[3,11],[11,17],[12,6],[14,10]],puddle:[[20,10],[23,4],[24,2],[16,17]],toy:[[15,4],[7,17],[13,1]],sand:[[18,4],[20,1]]},
  dirty:['lines','ham','dc2','patch1','anchor','kplant','bunk','bed3','tree1','toys','pen','dc1','boiler','patch2','splant','bell','tub','basin','toilet','helm'],
  ideas:{pasha:[k('sand'),k('rubbish')],dusya:['bunk',k('puddle')],tolik:['toys',k('toy')]},
  stage:'river',drift:{kind:'letter',n:12,speed:.57,path:[[-.2,22.3],[20.2,22.3],[21.3,21],[21.3,13.3],[24.4,13],[27.6,11.7],[29.8,9.2],[30.2,6.4],[30.4,5.2],[30.68,6.4],[30.1,9.2],[28.1,12.3],[24.6,13.65],[22.2,14.3],[22.2,21.2],[20.6,23.2],[-.1,23.2]]},card:['pasha','sorry','sad']},

l47:{cast:['glasha','matvey','dusya','tolik'],pets:['goat'],cam:[9,11],start:[9,10],perfect:315,limit:630,first:18,every:[19,24],tell:5,made:6,
  floor:{clothes:[[10,11],[15,4],[23,10],[14,15],[17,11],[24,2]],rubbish:[[2,4],[12,6],[16,19],[12,16],[7,17],[4,1],[18,18],[1,1]],puddle:[[4,10],[2,14],[13,10],[20,10],[1,10]],toy:[[7,20],[13,1]]},
  dirty:['lines','patch2','pen','ham','basin','bed3','helm','dc2','mdesk','boiler','toilet','kplant','anchor','tree1','bell'],
  ideas:{glasha:['helm','bed3'],matvey:['boiler',k('rubbish')],dusya:['bunk','ham'],tolik:['toys',k('puddle')]},
  stage:'lock',dinner:1,gates:[[45,'gang',35],[45,'gang2',35],[125,'gang',35],[125,'gang2',35]],card:['matvey','talk','worried']},

l48:{cast:['dusya','tolik','matvey'],pets:['goat'],cam:[13,11],start:[13,10],perfect:195,limit:390,first:20,every:[18,23],tell:5.5,made:5,
  floor:{rubbish:[[9,11],[12,6],[13,16],[16,19],[18,11],[11,17],[2,4],[5,1]],puddle:[[2,10],[23,9],[5,16],[5,10]],toy:[[13,11],[15,4],[7,20],[20,10],[13,1],[15,10]],sand:[[21,4],[18,4],[18,17],[21,1],[14,14]]},
  dirty:['kplant','splant','patch1','patch2','dc1','tub','bell','mdesk'],
  ideas:{dusya:['helm','bunk'],tolik:['toys',k('rubbish')],matvey:['ham',k('puddle')]},
  stage:'river',orders:[['rubbish',3],['mop',3],['vac',3],['tidy',3],['water',3]],chest:'anchor',relax:1,card:['dusya','cheer','cheeky']},

l49:{cast:['glasha','pasha','dusya','matvey'],pets:['goat'],cam:[11,8],start:[12,9],perfect:270,limit:540,first:16,every:[18,23],tell:5,made:6,
  floor:{parcel:[[21,4],[13,11],[23,9],[20,9]],clothes:[[2,10],[16,17],[18,10]],rubbish:[[6,10],[11,17],[12,6],[16,11],[7,17],[9,20]],puddle:[[4,20],[6,19],[9,10],[4,14]],sand:[[18,4],[21,1],[5,1],[1,1]]},
  dirty:['bed3','mdesk','patch1','basin','tub','ham','dc2','helm','kplant','patch2','splant','bell','toilet','tree1'],
  ideas:{glasha:['helm','bed3'],pasha:[k('parcel'),k('sand')],dusya:['ham',k('rubbish')],matvey:[k('sand')]},
  stage:'river',hunt:{who:'hare',at:'sacks',places:['bunk','lines','sacks','boiler','pen','dc1','toys','cab','anchor'],clues:[[4,4],[15,4],[11,14]]},mood:'eve',card:['glasha','talk','worried']},

l50:{cast:['glasha','pasha','dusya','tolik','matvey'],guests:['lady','angler','photo'],pets:['goat'],cam:[16,5.5],start:[17,10],perfect:375,limit:750,first:20,every:[21,26],tell:5.5,made:7,
  floor:{parcel:[[21,4],[15,11],[23,10],[12,6],[18,6],[20,10]],rubbish:[[7,10],[12,17],[16,19],[4,11],[8,20]],puddle:[[11,11],[18,11]],toy:[[13,4],[13,15],[13,1],[7,17]],sand:[[18,18],[21,1]]},
  dirty:['mdesk','helm','bell','dc1','ham','lines','boiler','kplant','splant','bed3','patch1','anchor','bunk','toys','dc2'],
  ideas:{glasha:['bell'],pasha:['mdesk',k('parcel')],dusya:['bunk'],tolik:['toys',k('toy')],matvey:['boiler',k('rubbish')],lady:['dc1'],angler:[k('puddle')],photo:[k('rubbish')]},
  stage:'pier',calls:[[25,'bell','door'],[80,'bell','door'],[140,'bell','door']],wishes:[[45,'claim','lady',0],[100,'claim','angler',1],[165,'claim','photo',2]],runs:[[190,'goat']],dinner:2,waves:[[120,'S',5]],mood:'eve',card:['glasha','wave','smile']}
});
})(globalThis.SN=globalThis.SN||{});
