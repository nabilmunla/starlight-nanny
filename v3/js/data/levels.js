/* The registry of the levels, and the first three: DESIGN 9. The others stand in js/houses/<id>/levels.js. Places are cells; floor messes lie in the middle of theirs. Some of them were moved by a cell or two:
   where DESIGN had put them, they lay behind furniture (tests/house.js).
   Times, pace of the family and baby tuned with tests/bot.js, for a first game on a phone: the star of level 1 comes easily, levels
   2 and 3 are made for somebody who thinks two and a half seconds before a tap (a bot at 1.2 s is not a person). The limits are far off on purpose. In levels 2 and 3 ideas, needs, leak and
   quarrel come one after the other: each lesson alone, and never so many at once that the counter stands still.
   ideas: what each member of the family likes to do: a piece of furniture, or {k} something dropped on the floor. */
(function(SN){'use strict';
const L=SN.levels={},hide=(k,v)=>Object.defineProperty(L,k,{value:v});
/* what every level has. leaks [at,source], fights [at,a,b], calls [at,kind,place or person]; needs without a name are for the first baby */
const fill=l=>Object.assign({pets:[],needs:[],patience:35,calls:[],leaks:[],fights:[],help:[],dinner:0,mood:null,relax:0},l,{floor:Object.assign({rubbish:[],puddle:[],toy:[],clothes:[],sand:[]},l.floor)});
hide('fill',fill);
/* levels that come late (houses 5 to 8) find the save open already: an old time that is good enough now gets its star here */
hide('add',(house,def)=>{for(const id in def)L[id]=fill(Object.assign({id,n:+id.slice(1),house},def[id]));SN.emit('levels',{house,given:L.stars(def)})});
hide('stars',ids=>{const d=SN.save&&SN.save.d;let n=0;if(d&&d.lv)for(const id in ids){const l=d.lv[id],v=L[id];if(v&&l&&l.n&&!l.star&&Math.floor(l.t+1e-6)<=v.perfect)l.star=++n&&1}return n});
/* the levels of all houses that are out, 1 upwards: also those that need.js has still to bring */
Object.defineProperty(L,'order',{get:()=>SN.houses.list.filter(h=>h.out).flatMap(h=>Array.from({length:h.to-h.from+1},(_,i)=>'l'+(h.from+i)))});

const k=k=>({k});
L.add('villa',{
l1:{cast:['mark','lina'],cam:[12.5,4.5],start:[11,5],perfect:90,limit:240,first:7,every:[8,11],tell:6,made:5,
  floor:{rubbish:[[9,2],[9,7],[6,7],[13,6],[20,7],[21,4],[25,3]],puddle:[[2,3],[4,7],[10,5]]},
  dirty:['sofa','arm','ctable','tv','kplant'],
  ideas:{mark:['arm','sofa','ctable',k('rubbish')],lina:['kplant','console','tv',k('puddle')]},
  patience:40},

l2:{cast:['mark','lina','theo'],cam:[10,11],start:[12,11],perfect:240,limit:480,first:8,every:[13,17],tell:5.5,made:6,
  floor:{rubbish:[[9,2],[2,6],[13,6],[21,4],[24,9],[10,11]],puddle:[[2,10],[4,12],[3,16],[5,15]],toy:[[10,17],[16,16]],
    clothes:[[7,12],[12,11],[10,19],[17,19],[21,19],[26,17]]},
  dirty:['sofa','tv','bed1','bed3','toys','basin','kplant'],
  ideas:{mark:['arm','desk','sofa',k('rubbish')],lina:['basin','console','bed3'],theo:['tv','bed1','toys',k('puddle'),k('toy')]},
  needs:[{at:45,kind:'bottle'},{at:100,kind:'nappy'}],patience:35},

l3:{cast:['mark','lina','theo','sonya'],cam:[14,9],start:[14,11],perfect:315,limit:660,first:15,every:[20,25],tell:5,made:6,
  floor:{rubbish:[[9,2],[2,5],[9,7],[13,6],[21,4],[24,9],[16,11]],puddle:[[2,10],[4,12],[4,7]],toy:[[10,17],[16,16]],
    clothes:[[7,12],[12,11],[17,19],[26,17],[13,8]]},
  dirty:['sofa','arm','ctable','tv','aqua','desk','bed1','bed2','bed3','toys','basin','tub','lplant','piano','console'],
  ideas:{mark:['desk','arm','sofa','ctable',k('rubbish')],lina:['basin','tub','piano','bed3'],theo:['tv','bed1',k('puddle'),k('rubbish')],sonya:['bed2','toys','aqua',k('toy')]},
  needs:[{at:80,kind:'bottle'},{at:130,kind:'nappy'},{at:175,kind:'cuddle'}],patience:34,leaks:[[115,'basin']],fights:[[150,'theo','sonya']],dinner:1}
});
})(globalThis.SN=globalThis.SN||{});
