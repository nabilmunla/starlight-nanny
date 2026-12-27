/* The three levels: DESIGN 9. Places are cells; floor messes lie in the middle of theirs. Some of them were moved by a cell or two:
   where DESIGN had put them, they lay behind furniture (tests/house.js).
   Times, pace of the family and baby tuned with tests/bot.js, for a first game on a phone: the star of level 1 comes easily, levels
   2 and 3 are made for somebody who thinks two and a half seconds before a tap (a bot at 1.2 s is not a person). The limits are far off on purpose. In levels 2 and 3 ideas, needs, leak and
   quarrel come one after the other: each lesson alone, and never so many at once that the counter stands still.
   ideas: what each member of the family likes to do: a piece of furniture, or {k} something dropped on the floor. */
(function(SN){'use strict';
const k=k=>({k});
SN.levels={
l1:{id:'l1',n:1,cast:['mark','lina'],cam:[12.5,4.5],start:[11,5],perfect:90,limit:240,first:7,every:[8,11],tell:6,made:5,
  floor:{rubbish:[[9,2],[9,7],[6,7],[13,6],[20,7],[21,4],[25,3]],puddle:[[2,3],[4,7],[10,5]],clothes:[],toy:[]},
  dirty:['sofa','arm','ctable','tv','kplant'],
  ideas:{mark:['arm','sofa','ctable',k('rubbish')],lina:['kplant','console','tv',k('puddle')]},
  needs:[],patience:40,leak:null,fights:[],dinner:0},

l2:{id:'l2',n:2,cast:['mark','lina','theo'],cam:[10,11],start:[12,11],perfect:240,limit:480,first:8,every:[13,17],tell:5.5,made:6,
  floor:{rubbish:[[9,2],[2,6],[13,6],[21,4],[24,9],[10,11]],puddle:[[2,10],[4,12],[3,16],[5,15]],toy:[[10,17],[16,16]],
    clothes:[[7,12],[12,11],[10,19],[17,19],[21,19],[26,17]]},
  dirty:['sofa','tv','bed1','bed3','toys','basin','kplant'],
  ideas:{mark:['arm','desk','sofa',k('rubbish')],lina:['basin','console','bed3'],theo:['tv','bed1','toys',k('puddle'),k('toy')]},
  needs:[{at:45,kind:'bottle'},{at:100,kind:'nappy'}],patience:35,leak:null,fights:[],dinner:0},

l3:{id:'l3',n:3,cast:['mark','lina','theo','sonya'],cam:[14,9],start:[14,11],perfect:315,limit:660,first:15,every:[20,25],tell:5,made:6,
  floor:{rubbish:[[9,2],[2,5],[9,7],[13,6],[21,4],[24,9],[16,11]],puddle:[[2,10],[4,12],[4,7]],toy:[[10,17],[16,16]],
    clothes:[[7,12],[12,11],[17,19],[26,17],[13,8]]},
  dirty:['sofa','arm','ctable','tv','aqua','desk','bed1','bed2','bed3','toys','basin','tub','lplant','piano','console'],
  ideas:{mark:['desk','arm','sofa','ctable',k('rubbish')],lina:['basin','tub','piano','bed3'],theo:['tv','bed1',k('puddle'),k('rubbish')],sonya:['bed2','toys','aqua',k('toy')]},
  needs:[{at:80,kind:'bottle'},{at:130,kind:'nappy'},{at:175,kind:'cuddle'}],patience:34,leak:{at:115,every:9,max:2,near:[2,11]},fights:[150],dinner:1}
};
SN.levels.order=['l1','l2','l3'];
Object.defineProperty(SN.levels,'order',{enumerable:false});
})(globalThis.SN=globalThis.SN||{});
