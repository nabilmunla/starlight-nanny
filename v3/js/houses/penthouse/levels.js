/* Penthouse: levels 11 to 20. The fields are explained in js/data/levels.js; here also guests (who come by the doorbell, where there is one), wishes
   [second,kind,who waits], runs [second,who] and songs [second,who] (the high note, at that hour). Places were picked so that everything on the floor is seen, reached and hit (tests/house.js);
   times by tests/bot.js, see DESIGN 9. */
(function(SN){'use strict';
const k=k=>({k});
SN.levels.add('penthouse',{
l11:{cast:['stella','margo'],pets:['bird'],cam:[13,8],start:[13,8],perfect:210,limit:420,first:12,every:[14,18],tell:5.5,made:5,
  floor:{rubbish:[[14,9],[22,12],[8,15],[10,5],[26,8],[8,19]],puddle:[[2,16],[25,4],[19,4]],toy:[[16,19],[17,17],[12,19]]},
  dirty:['sofa','ctable','rail','toys','pic1','pic2','lplant','shoes','arm'],
  ideas:{stella:['vanity','rail','shoes'],margo:['bean','desk',k('rubbish')]},
  needs:[{at:28,kind:'bottle',who:'tick'},{at:62,kind:'bottle',who:'tock'},{at:105,kind:'nappy',who:'tick'}],patience:36,card:['stella','idle','worried']},

l12:{cast:['victor','stella','margo'],pets:['bird'],cam:[13,6],start:[12,8],perfect:255,limit:510,first:14,every:[14,18],tell:5.5,made:6,
  floor:{rubbish:[[14,10],[7,15],[23,4],[10,8],[7,19],[20,3]],puddle:[[21,6],[2,16]],toy:[[15,15],[14,19],[16,18]],sand:[[17,9],[7,12],[10,4],[17,3],[14,2],[1,11]]},
  dirty:['piano','arm','awards','console','vanity','bean','kplant','tv','lplant','rail','bplant','bed1','basin'],
  ideas:{victor:['piano','arm','console'],stella:['vanity','rail'],margo:['desk','bean',k('rubbish')]},
  needs:[{at:52,kind:'cuddle',who:'tock'},{at:115,kind:'bottle',who:'tick'}],patience:36,runs:[[15,'bird'],[75,'bird'],[130,'bird']],card:['victor','wave','worried']},

l13:{cast:['victor','stella','margo'],pets:['bird'],cam:[8,8],start:[10,8],perfect:300,limit:600,first:14,every:[15,20],tell:5,made:5,
  floor:{rubbish:[[18,9],[26,6],[10,7],[20,6],[21,4],[13,1]],puddle:[[3,16],[2,13]],clothes:[[6,5],[6,9],[17,11],[8,19],[16,2],[0,6],[7,12],[13,11],[9,4],[13,7],[9,17]]},
  dirty:['rail','shoes','vanity','bed3','sofa','tv','basin','jac','bed1','awards','pic1','desk','ctable','toilet','bean'],
  ideas:{victor:['arm','ctable',k('rubbish')],stella:['shoes','vanity','tub'],margo:['bed1','bean']},
  needs:[{at:88,kind:'nappy',who:'tock'}],patience:36,calls:[[62,'photo','win1'],[150,'photo','win1']],wishes:[[20,'dress','stella'],[115,'dress','stella']],card:['stella','talk','sad']},

l14:{cast:['victor','margo'],pets:['bird'],cam:[13,10],start:[13,12],perfect:180,limit:360,first:16,every:[16,20],tell:5.5,made:5,
  floor:{rubbish:[[6,19],[13,7],[26,11],[7,15],[10,8],[20,11]],puddle:[[21,19],[21,16]],toy:[[15,15],[12,19]]},
  dirty:['bean','desk','bed1','lounge','flower','olive','pic2','awards'],
  ideas:{victor:['piano','arm'],margo:['desk',k('rubbish')]},
  needs:[{at:70,kind:'nappy',who:'tick'}],patience:36,calls:[[14,'phone','phone'],[50,'phone','phone'],[90,'phone','phone'],[130,'phone','phone']],relax:1,card:['margo','idle','cheeky']},

l15:{cast:['victor','stella','margo'],guests:['critic'],pets:['bird'],cam:[14,8],start:[13,8],perfect:330,limit:660,first:18,every:[17,22],tell:5.5,made:7,
  floor:{rubbish:[[15,2],[19,8],[19,3],[11,7],[19,11]],puddle:[[2,16],[26,6],[19,17],[26,18]],clothes:[[1,6],[2,11],[6,19],[7,5]],toy:[[16,19],[8,17],[12,19],[8,13]]},
  dirty:['desk','shoes','toys','sofa','ctable','console','bed1','lplant','jac','vanity','arm','bplant'],
  ideas:{victor:['piano'],stella:['rail','vanity','basin'],margo:['tv','bean',k('rubbish')]},
  needs:[{at:60,kind:'bottle',who:'tick'},{at:95,kind:'bottle',who:'tock'}],patience:36,dinner:1,songs:[[14,'victor'],[95,'victor'],[180,'victor']],card:['victor','cheer','smile']},

l16:{cast:['stella','margo'],guests:['pal','pal2'],pets:['bird'],cam:[21,15],start:[21,12],perfect:195,limit:390,first:14,every:[14,18],tell:5.5,made:6,
  floor:{rubbish:[[21,18],[21,11],[15,9],[25,13],[26,11],[10,7],[10,4],[13,1]],puddle:[[25,18],[2,11],[26,8],[7,12],[18,12],[13,11],[21,15],[21,13]],sand:[[19,8]]},
  dirty:['jac','lounge','flower','olive','sofa','vanity','pic1','shoes'],
  ideas:{stella:['vanity'],margo:['lounge','jac',k('puddle')],pal:[k('puddle'),k('rubbish')],pal2:[k('puddle'),'tv']},
  needs:[{at:100,kind:'cuddle',who:'tick'}],patience:36,calls:[[18,'bell','door'],[75,'bell','door']],relax:1,card:['margo','jump','smile']},

l17:{cast:['victor','stella','margo'],pets:['bird'],cam:[9,6],start:[10,8],perfect:315,limit:630,first:14,every:[16,21],tell:5,made:7,
  floor:{rubbish:[[14,8],[22,6],[6,4],[10,7],[23,4],[17,4],[26,7]],puddle:[[3,17],[21,16],[21,13]],clothes:[[2,6],[6,9],[8,19],[0,1],[8,15]],toy:[[17,17],[17,13]]},
  dirty:['sofa','arm','tv','bed3','vanity','shoes','awards','piano','kplant','pic1','toys','bed1','jac'],
  ideas:{victor:['piano','ctable'],stella:['rail','bed3'],margo:['bed1','desk',k('rubbish')]},
  needs:[{at:48,kind:'nappy',who:'tick'},{at:150,kind:'bottle',who:'tock'}],patience:36,calls:[[18,'photo','win1'],[18,'photo','win2'],[70,'photo','win1'],[125,'photo','win2'],[130,'photo','win1']],wishes:[[90,'dress','stella']],card:['cleaner','work','cheeky']},

l18:{cast:['victor','stella','margo'],pets:['bird'],cam:[5,14],start:[8,13],perfect:285,limit:570,first:16,every:[16,21],tell:5,made:7,
  floor:{rubbish:[[13,7],[7,15],[23,11],[9,7],[17,5],[8,18],[13,1]],puddle:[[5,18],[2,18],[2,14],[2,16]],clothes:[[2,6],[6,9],[17,12],[18,3],[0,1],[12,11],[17,9],[1,11]]},
  dirty:['tub','toilet','basin','jac','bed1','bed3','rail','bplant','ctable','lounge','shoes','olive','console'],
  ideas:{victor:['arm','tub'],stella:['vanity','shoes'],margo:['bean','bed1',k('rubbish')]},
  needs:[{at:60,kind:'cuddle',who:'tick'},{at:155,kind:'nappy',who:'tock'}],patience:36,calls:[[80,'phone','phone']],leaks:[[25,'washer'],[125,'washer']],card:['victor','carry','sad']},

l19:{cast:['victor','stella','margo'],guests:['pal'],pets:['bird'],cam:[12,5],start:[12,8],perfect:195,limit:390,first:20,every:[17,22],tell:5.5,made:5,
  floor:{rubbish:[[13,1],[21,11],[17,11],[6,17],[9,5],[26,11],[12,11],[8,15],[18,3],[26,8],[2,11]],sand:[[17,8],[7,11],[17,5],[14,8],[10,2],[9,8],[19,11],[14,10],[24,11]]},
  dirty:['sofa','bean','arm','ctable','tv','tub'],
  ideas:{victor:['sofa','arm'],stella:['ctable'],margo:['bean',k('rubbish'),k('sand')],pal:[k('sand'),k('rubbish')]},
  needs:[{at:90,kind:'bottle',who:'tock'}],patience:36,runs:[[60,'bird']],mood:'eve',relax:1,card:['margo','cheer','smile']},

l20:{cast:['victor','stella','margo'],guests:['critic','pal'],pets:['bird'],cam:[15,8],start:[13,8],perfect:360,limit:720,first:20,every:[24,30],tell:5,made:6,
  floor:{rubbish:[[10,4],[26,11],[22,6]],puddle:[[3,16],[25,18],[25,6]],clothes:[[2,6],[18,11],[8,15]],toy:[[15,19],[17,17]],sand:[[18,5],[13,11],[8,5]]},
  dirty:['sofa','arm','ctable','piano','awards','pic1','pic2','rail','vanity','jac'],
  ideas:{victor:['piano'],stella:['vanity','shoes'],margo:['bean','tv',k('rubbish')]},
  needs:[{at:80,kind:'bottle',who:'tick'},{at:220,kind:'cuddle',who:'tick'}],patience:36,calls:[[105,'photo','win1'],[200,'photo','win1']],wishes:[[35,'dress','stella']],runs:[[170,'bird']],dinner:2,songs:[[150,'victor']],mood:'eve',card:['stella','wave','smile']}
});
})(globalThis.SN=globalThis.SN||{});
