/* Chalet: levels 21 to 30. The fields are explained in js/data/levels.js; here also guests, wishes [second,kind,who or what waits] and sleep (who
   walks in his sleep). Places were picked so that everything on the floor is seen, reached and hit (tests/house.js); times by tests/bot.js, see DESIGN 9. */
(function(SN){'use strict';
const k=k=>({k});
SN.levels.add('chalet',{
l21:{cast:['vera','micky','ricky','vicky'],pets:['snowdrift'],cam:[7,5],start:[8,3],perfect:225,limit:450,first:12,every:[13,17],tell:5.5,made:6,
  floor:{rubbish:[[13,2],[7,11],[16,9],[8,2],[10,10],[2,5]],toy:[[7,19],[9,7],[2,19],[13,5],[4,19]],snow:[[5,2],[16,2],[2,12],[2,2],[18,6],[5,12],[11,5],[5,5],[13,11],[16,11]]},
  dirty:['boots','sofa','bed1','bed2','bed4','rack','kplant','gram','scope','gplant','bed5','rocker','toys'],
  ideas:{vera:['boots','rack'],micky:[k('snow'),'bed1'],ricky:[k('snow'),'bed2','toys'],vicky:[k('toy'),'bed4','ctable']},
  card:['micky','jump','cheeky']},

l22:{cast:['zakhar','zoya','micky','vicky'],pets:['snowdrift'],cam:[13,6],start:[10,8],perfect:270,limit:540,first:12,every:[14,18],tell:5.5,made:6,
  floor:{rubbish:[[7,3],[5,12],[16,2],[3,5],[2,11],[8,7]],puddle:[[0,1],[8,10]],toy:[[2,19],[6,19]],sand:[[21,19],[12,11],[13,19],[25,16],[16,10],[10,14],[17,17],[23,18],[13,5]]},
  dirty:['wbench','ctable','arm','books','rocker','hplant','scope','bed1','bed3','basin','desk','rack'],
  ideas:{zakhar:['wbench',k('sand'),'arm'],zoya:['rocker','kplant'],micky:['bed1',k('toy')],vicky:['toys','bed4',k('rubbish')]},
  wishes:[[18,'log','hearth'],[80,'log','hearth'],[140,'log','hearth']],card:['zakhar','work','smile']},

l23:{cast:['vera','kostya','vicky'],pets:['snowdrift'],cam:[6,4],start:[8,3],perfect:315,limit:630,first:20,every:[20,26],tell:5,made:6,
  floor:{rubbish:[[8,7],[11,5],[4,12],[15,11],[16,9],[11,10]],puddle:[[25,2],[4,5],[8,10]],clothes:[[3,19],[20,9],[7,3],[17,16],[14,3],[12,19]],snow:[[0,1],[16,2],[3,1],[10,2]]},
  dirty:['dogbed','boots','bed3','tub','toys','sofa','cabinet','bed4','rack','bed2','gplant'],
  ideas:{vera:['boots','bed3'],kostya:['ctable','sofa',k('rubbish')],vicky:['bed4','toys',k('snow')]},
  calls:[[25,'dog','door'],[140,'dog','door']],wishes:[[80,'bowl','bowl'],[195,'bowl','bowl']],card:['snowdrift','sit','']},

l24:{cast:['vera','zakhar','zoya'],pets:['snowdrift'],cam:[13,8],start:[13,11],perfect:210,limit:420,first:18,every:[17,22],tell:5.5,made:5,
  floor:{rubbish:[[8,3],[7,11],[16,2]],puddle:[[2,11],[23,3]],toy:[[14,3],[17,9],[16,18],[12,11],[12,19]]},
  dirty:['rocker','gram','gplant','bplant','books','desk'],
  ideas:{vera:['basin','rack'],zakhar:['gram',k('sand')],zoya:['rocker',k('toy')]},
  wishes:[[14,'tea','zoya'],[70,'tea','zakhar'],[100,'log','hearth'],[125,'tea','zoya']],relax:1,card:['zoya','idle','smile']},

l25:{cast:['kostya','micky','ricky','vicky'],pets:['snowdrift'],cam:[8,14],start:[9,12],perfect:285,limit:570,first:14,every:[15,20],tell:5,made:7,
  floor:{rubbish:[[5,11],[8,2],[8,10],[13,2],[16,2]],clothes:[[3,18],[9,8],[21,13],[7,19],[15,10],[19,8],[26,12]],toy:[[10,6],[17,18],[13,11],[12,19],[13,5],[10,14],[16,8]]},
  dirty:['bed1','bed2','bed4','toys','sofa','ctable','hplant','bplant','books','gram','scope'],
  ideas:{kostya:['arm','books'],micky:['bed1',k('toy')],ricky:['bed2',k('rubbish')],vicky:['bed4','toys']},
  calls:[[55,'seek','tree'],[55,'seek','wbench'],[55,'seek','tub']],fights:[[30,'micky','ricky'],[85,'ricky','vicky'],[140,'micky','vicky']],card:['vicky','cheer','cheeky']},

l26:{cast:['vera','kostya','zakhar','zoya','ricky'],pets:['snowdrift'],cam:[7,6],start:[10,8],perfect:330,limit:660,first:18,every:[18,23],tell:5,made:7,
  floor:{rubbish:[[5,11],[16,2],[16,11],[2,11],[9,8],[8,10]],puddle:[[5,5],[22,3],[25,2]],sand:[[23,18],[18,6],[25,17],[13,11],[19,17],[16,8]],snow:[[2,2],[8,3],[14,3],[4,1],[10,2]]},
  dirty:['boots','wbench','rack','books','bed3','bed5','toilet','sofa','dogbed','ctable','scope','bed4','cabinet','basin'],
  ideas:{vera:['boots','basin'],kostya:['ctable',k('rubbish')],zakhar:['wbench',k('sand')],zoya:['rocker'],ricky:['bed2',k('snow')]},
  calls:[[35,'fuse','fuse'],[140,'fuse','fuse']],wishes:[[75,'log','hearth'],[165,'log','hearth']],dinner:1,mood:'storm',card:['kostya','talk','worried']},

l27:{cast:['vera','zoya','micky','vicky'],pets:['snowdrift'],cam:[14,4],start:[14,3],perfect:195,limit:390,first:18,every:[17,22],tell:5.5,made:5,
  floor:{rubbish:[[13,2],[11,10],[5,5],[8,3],[2,11]],toy:[[16,2],[2,19],[6,19]],sand:[[16,8],[16,11],[13,5],[18,6],[10,2],[14,11],[18,2],[9,7]]},
  dirty:['sofa','arm','gram','cabinet','scope','bed5','desk'],
  ideas:{vera:['ctable'],zoya:['rocker'],micky:[k('sand'),k('toy'),'bed1'],vicky:['toys']},
  wishes:[[12,'trim','tree'],[45,'trim','tree'],[80,'trim','tree'],[115,'trim','tree']],help:['vicky'],relax:1,card:['zoya','wave','smile']},

l28:{cast:['zakhar'],pets:['snowdrift'],cam:[13,14],start:[13,11],perfect:270,limit:540,first:8,every:[11,15],tell:6,made:7,
  floor:{rubbish:[[7,11],[7,2],[12,10],[2,11],[13,2]],puddle:[[8,7],[19,2],[2,5],[24,2]],clothes:[[20,9],[5,19],[17,17],[26,12],[16,19]],toy:[[2,19],[18,6],[11,18],[10,6],[10,14],[16,10]]},
  dirty:['ctable','rack','toys','dogbed','desk','wbench','sofa','books','gplant','cabinet'],
  ideas:{zakhar:['wbench','gram','books','sofa',k('sand'),k('rubbish'),'cabinet']},
  wishes:[[60,'log','hearth']],mood:'night',sleep:'zakhar',card:['zakhar','sleepwalk','asleep']},

l29:{cast:['vera','kostya','zoya','micky','ricky'],guests:['mark','lina'],pets:['snowdrift'],cam:[7,5],start:[8,3],perfect:360,limit:720,first:16,every:[18,23],tell:5,made:7,
  floor:{rubbish:[[3,5],[14,3],[9,8],[2,12],[7,3]],clothes:[[2,19],[20,9],[17,18],[26,12]],toy:[[6,19],[8,18]],snow:[[0,1],[6,12],[6,5],[16,2],[8,10],[1,6]]},
  dirty:['boots','bed1','bed2','bed5','sofa','arm','ctable','basin','bplant','gplant'],
  ideas:{vera:['tub','boots'],kostya:['arm',k('rubbish')],zoya:['rocker','kplant'],micky:['bed1',k('snow')],ricky:['toys','bed2']},
  calls:[[20,'bell','door'],[75,'bell','door'],[130,'dog','door']],wishes:[[170,'tea','zoya']],fights:[[150,'micky','ricky']],dinner:1,card:['vera','wave','smile']},

l30:{cast:['vera','kostya','zakhar','zoya','micky','ricky','vicky'],pets:['snowdrift'],cam:[12,5],start:[14,3],perfect:375,limit:750,first:20,every:[20,25],tell:5,made:7,
  floor:{rubbish:[[2,11],[8,2],[14,11],[2,5],[16,2],[10,9]],puddle:[[25,3],[5,11],[22,3]],toy:[[5,19],[13,5],[18,6]],sand:[[13,2],[20,17],[16,9],[25,17],[10,6]],snow:[[4,2],[0,1],[18,2],[10,2]]},
  dirty:['sofa','arm','rocker','ctable','books','gram','bed1','bed4','toys','tub','hplant','boots','bed2','dogbed','basin'],
  ideas:{vera:['basin'],kostya:['ctable',k('rubbish')],zakhar:['wbench',k('sand')],zoya:['rocker'],micky:['bed1',k('snow')],ricky:['bed2',k('toy')],vicky:['bed4','toys']},
  calls:[[60,'photo','win1'],[150,'photo','win1']],wishes:[[25,'trim','tree'],[95,'log','hearth'],[180,'trim','tree']],fights:[[125,'ricky','vicky']],dinner:2,mood:'eve',card:['ricky','cheer','smile']}
});
})(globalThis.SN=globalThis.SN||{});
