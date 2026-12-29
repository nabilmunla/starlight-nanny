/* Court: levels 31 to 40. The fields are explained in js/data/levels.js and houses/chalet/levels.js; here also ring (what glints is searched, the
   ring is found last), wilt {every,max} (watered plants hang again) and dance [who]. Places were picked so that everything on the floor is seen,
   reached and hit (tests/house.js); times by tests/bot.js, see DESIGN 9. */
(function(SN){'use strict';
const k=k=>({k});
SN.levels.add('court',{
l31:{cast:['jasmine','rafi','zuzu'],pets:['peacock'],cam:[12,9],start:[11,9],perfect:225,limit:450,first:14,every:[14,18],tell:5.5,made:6,
  floor:{rubbish:[[11,5],[5,14],[7,2],[18,10],[8,5],[2,13],[2,19],[4,17]],toy:[[11,17],[17,5],[7,13],[12,15],[16,19]],sand:[[9,9],[6,9],[14,5],[1,5],[4,5],[16,11]]},
  dirty:['fount','sofa','cot','toys','tree1','kplant','books','rail','tub','showcase','piano','mirrors'],
  ideas:{jasmine:['mirrors','gram'],rafi:['bed2','desk',k('rubbish')],zuzu:['toys','ctable',k('toy'),k('rubbish')]},
  calls:[[25,'tantrum','zuzu'],[90,'tantrum','zuzu']],card:['zuzu','walk','cheeky']},

l32:{cast:['amir','jasmine','leila'],pets:['peacock'],cam:[18,8],start:[16,9],perfect:255,limit:510,first:14,every:[15,20],tell:5,made:6,
  floor:{rubbish:[[6,5],[12,3],[18,5],[7,3],[7,0],[2,5]],puddle:[[4,9],[4,15],[2,11]],clothes:[[20,10],[26,5],[11,15],[17,10],[26,9],[16,19],[11,18]],sand:[[9,9],[11,5],[15,6]]},
  dirty:['mirrors','rail','sofa2','desk','showcase','basin','bed1','piano','rplant','toys','books','vanity'],
  ideas:{amir:['desk','showcase','books'],jasmine:['rail','vanity'],leila:['gram','bed1',k('rubbish')]},
  runs:[[15,'peacock'],[78,'peacock'],[140,'peacock']],card:['peacock','show','']},

l33:{cast:['amir','rafi','zuzu','rosa'],pets:['peacock'],cam:[13,9],start:[11,9],perfect:255,limit:510,first:14,every:[16,21],tell:5,made:7,
  floor:{rubbish:[[2,5],[18,10],[5,17],[7,4]],puddle:[[15,5],[7,13],[3,10],[9,8],[7,9]],clothes:[[19,17],[12,16],[19,6],[25,19],[24,6]],toy:[[11,18],[16,19],[7,11]]},
  dirty:['tub','toilet','tree2','books','bed2','bed5','ctable','rplant','desk'],
  ideas:{amir:['desk','sofa2'],rafi:['bed2',k('puddle')],zuzu:['toys',k('toy')],rosa:['bed5','sofa']},
  calls:[[75,'tantrum','zuzu']],leaks:[[20,'fount'],[115,'fount']],card:['rafi','sorry','sad']},

l34:{cast:['jasmine','leila','rafi'],pets:['peacock','robot'],cam:[12,14],start:[12,10],perfect:210,limit:420,first:18,every:[17,22],tell:5.5,made:5,
  floor:{rubbish:[[18,9],[7,5],[18,6],[8,2],[1,5]],toy:[[11,18],[12,15]],sand:[[16,19],[12,5],[8,9],[22,10],[16,11],[7,14],[10,8],[25,8]]},
  dirty:['toys','bed2','gram','piano','lplant','sofa','books','rail','vanity'],
  ideas:{jasmine:['mirrors'],leila:['bed1','rail'],rafi:[k('sand'),'desk']},
  runs:[[14,'robot'],[62,'robot'],[115,'robot']],relax:1,card:['rafi','talk','cheeky']},

l35:{cast:['amir','leila','zuzu','rosa'],pets:['peacock'],cam:[8,5],start:[8,8],perfect:285,limit:570,first:16,every:[16,21],tell:5,made:6,
  floor:{rubbish:[[7,5],[18,5],[4,17],[7,1],[10,9],[16,11]],puddle:[[4,13],[2,19],[4,9],[2,13]],sand:[[17,9],[14,5],[11,5],[16,5]],case:[[1,5],[8,10],[12,14],[4,5],[7,13]]},
  dirty:['bed5','sofa','vanity','rplant','fount','showcase','ctable','kplant','bed2','tree2','sofa2','desk','tub'],
  ideas:{amir:['desk','sofa2'],leila:['rail','bed1'],zuzu:['ctable',k('toy')],rosa:['bed5',k('rubbish'),'basin']},
  wishes:[[62,'juice','rosa'],[140,'juice','rosa']],card:['rosa','wave','smile']},

l36:{cast:['jasmine','leila'],guests:['pupil','pupil2','pupil3'],pets:['peacock'],cam:[18,10],start:[17,10],perfect:330,limit:660,first:16,every:[16,21],tell:5,made:7,
  floor:{rubbish:[[18,10],[22,11],[7,2],[9,9],[2,5],[6,5],[4,5]],puddle:[[4,9],[17,5],[2,11],[12,5]],clothes:[[15,6],[26,4],[19,18],[12,16],[16,11],[21,5],[26,18],[26,9],[13,19],[16,19],[19,15],[12,14]]},
  dirty:['mirrors','rail','gram','piano','tree1','toilet','basin','bed3','bplant','sofa2','vanity','bed1','tree2','toys','bed2','ctable'],
  ideas:{jasmine:['vanity'],leila:['rail','gram'],pupil:['mirrors',k('rubbish')],pupil2:['piano',k('puddle')],pupil3:['sofa2',k('rubbish')]},
  calls:[[16,'bell','door'],[58,'photo','win1'],[75,'bell','door'],[120,'photo','win2']],wishes:[[90,'juice','pupil']],dance:['jasmine','leila','pupil','pupil2','pupil3'],card:['jasmine','cheer','smile']},

l37:{cast:['amir','jasmine','rosa'],pets:['peacock'],cam:[13,5],start:[12,3],perfect:195,limit:390,first:20,every:[18,23],tell:5.5,made:5,
  floor:{rubbish:[[8,5],[14,5],[8,2],[10,9],[11,14],[1,5]],puddle:[[3,10],[5,16]],sand:[[16,9],[7,10],[18,5],[6,14],[11,5]]},
  dirty:['showcase','desk','books','lplant','tree1','sofa2','tree2','bed2','basin'],
  ideas:{amir:['showcase','desk'],jasmine:['vanity'],rosa:['bed5','ctable']},
  calls:[[12,'seek','sofa'],[12,'seek','gram'],[12,'seek','isl1'],[12,'seek','bed5'],[12,'seek','ward']],ring:1,relax:1,card:['amir','talk','worried']},

l38:{cast:['amir','jasmine','leila','rafi','zuzu'],pets:['peacock'],cam:[13,9],start:[11,9],perfect:345,limit:690,first:14,every:[17,22],tell:5,made:7,
  floor:{rubbish:[[18,11],[7,2],[5,13],[13,5],[4,5],[1,5],[2,13],[8,5]],puddle:[[4,9],[9,8],[17,5]],clothes:[[12,16],[24,6],[20,10],[11,18],[26,4],[20,5]]},
  dirty:['lplant','bplant','kplant','rplant','tree1','tree2','fount','tub','cot','bed1','ctable','piano','gram','sofa2','bed2'],
  ideas:{amir:['showcase','sofa'],jasmine:['mirrors'],leila:['bed1','gram'],rafi:['desk',k('puddle')],zuzu:['toys',k('toy')]},
  calls:[[115,'tantrum','zuzu']],wishes:[[25,'juice','jasmine'],[85,'juice','amir'],[150,'juice','leila']],wilt:{every:40,max:4},card:['zuzu','eat','smile']},

l39:{cast:['amir','jasmine','leila','rafi','zuzu','rosa'],guests:['pupil','pupil2'],pets:['peacock','robot'],cam:[13,9],start:[11,9],perfect:300,limit:600,first:16,every:[18,23],tell:5,made:7,
  floor:{rubbish:[[17,11],[7,1],[11,1],[5,14],[13,5]],puddle:[[2,11],[4,9]],clothes:[[11,19],[26,4],[20,10],[26,18],[12,15]],toy:[[10,9],[18,5],[16,19]],sand:[[7,13],[8,10],[16,13],[15,5],[16,8]]},
  dirty:['sofa','sofa2','desk','mirrors','rail','bed2','bed3','bed5','piano','toilet','tree2','lplant'],
  ideas:{amir:['showcase'],jasmine:['vanity'],leila:['gram'],rafi:['toys',k('sand')],zuzu:['ctable',k('toy')],rosa:['basin',k('rubbish')]},
  calls:[[50,'bell','door'],[105,'bell','door']],runs:[[20,'peacock'],[125,'robot']],leaks:[[75,'fount']],fights:[[160,'leila','rafi']],dance:['leila','pupil','pupil2'],card:['leila','jump','smile']},

l40:{cast:['amir','jasmine','leila','zuzu'],guests:['mark','lina','stella','zoya'],pets:['peacock'],cam:[12,10],start:[11,9],perfect:360,limit:720,first:22,every:[21,26],tell:5.5,made:7,
  floor:{rubbish:[[17,10],[2,5],[12,3],[12,14],[7,1],[13,1]],puddle:[[3,10],[18,5],[2,19]],toy:[[13,19],[10,8],[15,6]],sand:[[11,5],[7,14],[8,10],[16,13],[7,7],[7,12]]},
  dirty:['sofa','sofa2','ctable','showcase','mirrors','gram','piano','fount','tree1','tree2','vanity','bed1'],
  ideas:{amir:['desk'],jasmine:['rail'],leila:['bed1',k('sand')],zuzu:['toys',k('toy')],mark:['sofa',k('rubbish')],lina:['vanity'],stella:['mirrors'],zoya:['sofa2']},
  calls:[[18,'bell','door'],[60,'bell','door'],[105,'bell','door'],[200,'tantrum','zuzu']],wishes:[[85,'juice','stella'],[150,'juice','zoya']],runs:[[130,'peacock']],dinner:2,mood:'lamps',card:['jasmine','wave','smile']}
});
})(globalThis.SN=globalThis.SN||{});
