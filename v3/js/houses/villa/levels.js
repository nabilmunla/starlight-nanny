/* Villa: levels 4 to 10. Levels 1 to 3 stand in js/data/levels.js, where the fields are explained. Places were picked so that everything on the floor is seen,
   reached and hit (tests/house.js); times by tests/bot.js --tune, see DESIGN 9. */
(function(SN){'use strict';
const k=k=>({k});
SN.levels.add('villa',{
l4:{cast:['mark','theo','sonya'],cam:[20,8],start:[22,8],perfect:160,limit:330,first:10,every:[13,17],tell:5.5,made:5,
  floor:{rubbish:[[2,6],[14,3],[8,2],[25,8]],puddle:[[2,12],[6,7],[5,12]],toy:[[16,19],[7,11]],sand:[[26,4],[20,11],[8,6],[18,3],[16,10],[2,3],[20,7],[12,11],[12,5]]},
  dirty:['sofa','tub','toilet','lplant','console','bed2','piano'],
  ideas:{mark:['arm','ctable',k('rubbish')],theo:['tv',k('sand'),k('puddle')],sonya:['toys','bed2',k('sand')]},
  relax:1,card:['sonya','cheer','cheeky']},

l5:{cast:['mark','lina','theo'],pets:['bagel'],cam:[20,8],start:[22,8],perfect:210,limit:420,first:12,every:[13,17],tell:5.5,made:6,
  floor:{rubbish:[[10,6],[15,7],[22,10],[2,4],[22,7]],puddle:[[3,11],[6,17]],clothes:[[13,11],[16,18],[20,18],[19,11]],sand:[[8,10],[18,4],[24,10]]},
  dirty:['sofa','arm','tv','kplant','desk','toys'],
  ideas:{mark:['desk','sofa',k('rubbish')],lina:['basin','piano','bed3'],theo:['tv','bed1',k('toy'),k('sand')]},
  needs:[{at:95,kind:'bottle'}],patience:35,calls:[[18,'dog','door'],[70,'dog','door'],[125,'dog','door']],card:['bagel','sit','']},

l6:{cast:['lina','theo','sonya'],pets:['bagel'],cam:[14,12],start:[13,11],perfect:230,limit:480,first:14,every:[14,18],tell:5,made:6,
  floor:{rubbish:[[10,3],[21,5],[17,10],[2,4],[23,2],[17,3]],puddle:[[2,12],[9,6],[6,6]],toy:[[9,17],[10,11],[13,7],[17,19],[24,11]],sand:[[26,11],[21,8],[12,10],[7,12]]},
  dirty:['bed1','bed2','toys','ctable','aqua','tub','lplant','sofa','basin','bed3','desk','tv'],
  ideas:{lina:['bed3','console','basin'],theo:['bed1','tv',k('puddle')],sonya:['bed2','toys',k('toy'),k('rubbish')]},
  needs:[{at:55,kind:'nappy'},{at:120,kind:'cuddle'}],patience:35,calls:[[24,'seek','piano'],[24,'seek','palm'],[90,'seek','arm']],fights:[[145,'theo','sonya']],card:['theo','talk','cheeky']},

l7:{cast:['mark','lina','theo','sonya'],pets:['bagel'],cam:[15,5],start:[14,7],perfect:250,limit:510,first:12,every:[17,22],tell:5,made:7,
  floor:{rubbish:[[10,6],[20,6],[11,11],[1,5],[26,5]],puddle:[[5,12],[4,16],[2,3]],clothes:[[23,10],[17,19],[25,19],[21,2],[8,11]],sand:[[15,8],[19,12],[17,6]]},
  dirty:['sofa','arm','ctable','tv','piano','console','desk','bed3','basin'],
  ideas:{mark:['arm','desk',k('rubbish')],lina:['basin','piano','sofa'],theo:['tv','bed1',k('sand')],sonya:['bed2','toys',k('toy')]},
  needs:[{at:92,kind:'bottle'}],patience:35,calls:[[22,'photo','win1'],[66,'photo','win2'],[116,'photo','win1'],[160,'photo','win3']],card:['photo','photo','cheeky']},

l8:{cast:['lina','theo','sonya'],pets:['bagel'],cam:[14,10],start:[13,11],perfect:160,limit:330,first:16,every:[16,20],tell:5.5,made:5,
  floor:{rubbish:[[9,7],[18,6],[16,10],[5,1],[22,3]],puddle:[[5,12],[2,12]],toy:[[16,17],[12,10],[18,3],[9,18],[22,10]],sand:[[7,10],[26,8],[19,10]]},
  dirty:['sofa','toys','bed2','kplant','lplant','piano'],
  ideas:{lina:['basin','console'],theo:[k('rubbish'),'tv'],sonya:['toys','bed2',k('toy')]},
  needs:[{at:60,kind:'cuddle'}],patience:35,calls:[[30,'tantrum','sonya'],[95,'tantrum','sonya']],help:['theo'],relax:1,card:['theo','mop','smile']},

l9:{cast:['mark','lina','theo','sonya'],pets:['bagel'],cam:[14,9],start:[14,11],perfect:280,limit:570,first:19,every:[22,28],tell:5,made:5,
  floor:{rubbish:[[2,6],[12,5],[26,11],[8,2]],puddle:[[8,10],[2,12],[9,7],[16,10]],clothes:[[20,12],[17,18],[20,18],[23,10]],toy:[[15,19],[10,19]]},
  dirty:['sofa','tv','aqua','desk','bed1','bed3','tub','toys'],
  ideas:{mark:['arm','desk',k('puddle')],lina:['piano','bed3'],theo:['bed1','tv',k('puddle')],sonya:['toys',k('toy')]},
  needs:[{at:113,kind:'bottle'}],patience:35,calls:[[19,'dog','door'],[182,'dog','door']],leaks:[[69,'basin'],[148,'roof']],mood:'rain',card:['bagel','shake','']},

l10:{cast:['mark','lina','theo','sonya'],pets:['bagel'],cam:[10,6],start:[13,7],perfect:320,limit:660,first:14,every:[18,23],tell:5,made:7,
  floor:{rubbish:[[9,4],[20,3],[9,12],[6,1],[21,7],[16,10]],puddle:[[2,12],[5,7]],clothes:[[20,11],[10,18],[19,19],[11,11]],toy:[[16,19],[16,17]],sand:[[24,2],[25,11],[26,6]]},
  dirty:['sofa','arm','ctable','tv','piano','aqua','console','toys','basin','kplant','bed2'],
  ideas:{mark:['desk','arm',k('rubbish')],lina:['basin','tub'],theo:['tv','bed1',k('sand')],sonya:['toys',k('toy'),k('rubbish')]},
  needs:[{at:95,kind:'bottle'},{at:160,kind:'cuddle'}],patience:35,calls:[[20,'bell','door'],[70,'bell','door'],[130,'photo','win2']],fights:[[185,'theo','sonya']],dinner:2,card:['lina','carry','smile']}
});
})(globalThis.SN=globalThis.SN||{});
