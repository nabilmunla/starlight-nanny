/* The mansion: where everything is (B2, final; not a stand-in). Paintings are in mansion.art.js.

   Every room is 166 high: 76 of back wall, then floor. `line` is where wall and floor meet.
   Stations: x,y = middle of the lower edge of the thing itself (for things on a counter or a wall
   that is the counter or the shelf, not the floor), size = [width,height] it may fill above that
   point, z = depth for sorting when it is not y, stand = where Dasha's feet go, from x,y.
   Counter, sofa, fireplace, TV, armchair, basin, nightstand, chairs are scenery and belong to the painting. */
(function(SN){'use strict';
const def={ id:'mansion',
  rooms:[
    {id:'nursery',x:4,y:56,w:174,h:166,line:132,floor:[146,216],out:false},
    {id:'bedroom',x:222,y:56,w:174,h:166,line:132,floor:[146,216],out:false},
    {id:'bath',x:4,y:226,w:174,h:166,line:302,floor:[316,386],out:false},
    {id:'living',x:222,y:226,w:174,h:166,line:302,floor:[316,386],out:false},
    {id:'kitchen',x:4,y:396,w:174,h:166,line:472,floor:[486,556],out:false},
    {id:'dining',x:222,y:396,w:174,h:166,line:472,floor:[486,556],out:false},
    {id:'garden',x:0,y:562,w:400,h:58,line:562,floor:[576,596],out:true}],
  nodes:{h0:[200,196],h1:[200,366],h2:[200,536],g:[200,578]},
  links:[['h0','h1'],['h1','h2'],['h2','g']],
  doors:[{room:'nursery',at:[174,196],node:'h0'},{room:'bedroom',at:[226,196],node:'h0'},
    {room:'bath',at:[174,366],node:'h1'},{room:'living',at:[226,366],node:'h1'},
    {room:'kitchen',at:[174,536],node:'h2'},{room:'dining',at:[226,536],node:'h2'},
    {room:'garden',at:[200,584],node:'g'}],
  stations:{
    /* nursery */
    bedM:{kind:'bed',room:'nursery',x:27,y:150,size:[37,49],stand:[0,9],hit:[0,-20,19],bub:[0,-60]},
    bedR:{kind:'bed',room:'nursery',x:107,y:150,size:[37,49],stand:[0,9],hit:[0,-20,19],bub:[0,-60]},
    crib:{kind:'crib',room:'nursery',x:150,y:150,size:[38,42],stand:[0,9],hit:[0,-20,18],bub:[0,-58]},
    activity:{kind:'activity',room:'nursery',x:24,y:214,size:[38,46],stand:[25,0],hit:[0,-20,17],bub:[2,-64]},
    /* bedroom */
    vanity:{kind:'vanity',room:'bedroom',x:280,y:146,size:[36,58],stand:[0,12],hit:[0,-22,18],bub:[0,-66]},
    bedP:{kind:'bed',room:'bedroom',x:327,y:150,size:[50,57],stand:[0,9],hit:[0,-22,22],bub:[0,-72]},
    wardrobe:{kind:'wardrobe',room:'bedroom',x:376,y:146,size:[40,64],stand:[-6,12],hit:[0,-28,20],bub:[-6,-74]},
    /* bath */
    tub:{kind:'tub',room:'bath',x:44,y:322,size:[66,43],stand:[8,9],hit:[0,-16,21],bub:[0,-52]},
    washer:{kind:'washer',room:'bath',x:102,y:318,size:[31,38],stand:[0,11],hit:[0,-19,17],bub:[0,-54]},
    dryer:{kind:'dryer',room:'bath',x:136,y:318,size:[31,38],stand:[0,11],hit:[0,-19,17],bub:[0,-54]},
    /* living room; the shelf hangs over the sofa */
    perch:{kind:'perch',room:'living',x:242,y:320,size:[30,50],stand:[12,9],hit:[0,-34,16],bub:[22,-66]},
    shelf:{kind:'shelf',room:'living',x:292,y:263,z:318.2,size:[42,62],stand:[0,66],hit:[0,-7,17],bub:[0,-34]},
    vaseshelf:{kind:'vaseshelf',room:'living',x:377,y:316,size:[36,49],stand:[-4,12],hit:[0,-24,18],bub:[0,-66]},
    /* kitchen: each is a piece of one long counter, the painting fills the gaps */
    fridge:{kind:'fridge',room:'kitchen',x:20,y:484,size:[31,63],stand:[5,12],hit:[0,-32,18],bub:[1,-72]},
    stove:{kind:'stove',room:'kitchen',x:54,y:484,size:[36,42],stand:[0,12],hit:[0,-22,17],bub:[0,-66]},
    warmer:{kind:'warmer',room:'kitchen',x:86,y:484,size:[24,46],stand:[0,12],hit:[0,-26,15],bub:[0,-58]},
    coffee:{kind:'coffee',room:'kitchen',x:117,y:484,size:[26,53],stand:[0,12],hit:[0,-28,15],bub:[0,-64]},
    dish:{kind:'dish',room:'kitchen',x:152,y:484,size:[40,46],stand:[0,12],hit:[0,-20,18],bub:[0,-58]},
    bin:{kind:'bin',room:'kitchen',x:20,y:553,size:[23,27],stand:[17,0],hit:[0,-11,15],bub:[2,-40]},
    bowl:{kind:'bowl',room:'kitchen',x:55,y:554,size:[20,9],stand:[16,0],hit:[0,-5,14],bub:[0,-26]},
    /* dining room; eat = chairs round the table: dx, dy, dir */
    table:{kind:'table',room:'dining',x:302,y:524,size:[92,40],stand:[0,10],hit:[0,-18,25],bub:[-31,-55],
      eat:[[-32,-17,1],[11,-17,-1],[-11,-17,1],[32,-17,-1],[-50,-3,1],[50,-3,-1]]},
    sideboard:{kind:'sideboard',room:'dining',x:362,y:482,size:[52,42],stand:[0,13],hit:[0,-18,19],bub:[0,-52]},
    doormat:{kind:'doormat',room:'hall',x:200,y:554,size:[30,8],stand:[0,0],hit:[0,-3,15],bub:[0,-24]}},
  spots:[
    [62,175,'nursery'],[100,175,'nursery'],[138,175,'nursery'],[56,212,'nursery'],[94,212,'nursery'],[132,212,'nursery'],
    [250,174,'bedroom'],[290,175,'bedroom'],[330,175,'bedroom'],[370,174,'bedroom'],[262,212,'bedroom'],[300,212,'bedroom'],[338,212,'bedroom'],[376,212,'bedroom'],
    [30,345,'bath'],[68,346,'bath'],[106,345,'bath'],[144,346,'bath'],[42,382,'bath'],[82,383,'bath'],[120,382,'bath'],
    [250,345,'living'],[288,345,'living'],[326,346,'living'],[364,345,'living'],[260,383,'living'],[338,383,'living'],
    [32,512,'kitchen'],[70,513,'kitchen'],[108,512,'kitchen'],[146,513,'kitchen'],[91,551,'kitchen'],[129,551,'kitchen'],
    [240,506,'dining'],[370,516,'dining'],[244,554,'dining'],[282,554,'dining'],[320,554,'dining'],[358,554,'dining'],
    [66,592,'garden'],[146,592,'garden'],[183,592,'garden'],[220,592,'garden'],[257,592,'garden'],[334,592,'garden']],
  dust:[{x:118,y:80,sx:118,sy:160,room:'nursery'},{x:327,y:87,sx:327,sy:160,room:'bedroom'},
    {x:119,y:262,sx:119,sy:330,room:'bath'},{x:338,y:266,sx:338,sy:330,room:'living'},
    {x:54,y:421,sx:54,sy:497,room:'kitchen'},{x:362,y:427,sx:362,sy:496,room:'dining'}],
  /* four bushes; a face rises over x,y; the hose hangs by the front door */
  hedge:[{x:26,y:602,sx:47,sy:588},{x:106,y:602,sx:127,sy:588},{x:294,y:602,sx:273,sy:588},{x:374,y:602,sx:353,sy:588}],
  hose:{x:243,y:572},
  seats:[{id:'table1',x:270,y:507,room:'dining',dir:1},{id:'table2',x:291,y:507,room:'dining',dir:1},
    {id:'table3',x:313,y:507,room:'dining',dir:-1},{id:'table4',x:334,y:507,room:'dining',dir:-1},
    {id:'table5',x:250,y:521,room:'dining',dir:1},{id:'table6',x:354,y:521,room:'dining',dir:-1},
    {id:'sofa1',x:280,y:319,room:'living',dir:1},{id:'sofa2',x:305,y:319,room:'living',dir:-1},
    {id:'pouf',x:246,y:152,room:'bedroom',dir:1},{id:'armchair',x:374,y:388.5,room:'living',dir:-1}],
  hides:[{id:'underbed',x:27,y:150,room:'nursery',tell:'feet'},{id:'nurserycurtain',x:88,y:140,room:'nursery',tell:'curtain'},
    {id:'wardrobe',x:376,y:146,room:'bedroom',tell:'giggle'},{id:'bedroomcurtain',x:262,y:140,room:'bedroom',tell:'curtain'},
    {id:'basket',x:15,y:388,room:'bath',tell:'lid'},{id:'tub',x:30,y:322,room:'bath',tell:'giggle'},
    {id:'livingcurtain',x:258,y:312,room:'living',tell:'curtain'},{id:'armchair',x:374,y:388,room:'living',tell:'feet'},
    {id:'table',x:302,y:524,room:'dining',tell:'feet'},{id:'counter',x:110,y:486,room:'kitchen',tell:'giggle'}],
  disguise:{palm:{x:242,y:488,room:'dining'},light:{x:250,y:152,room:'bedroom'},floorlamp:{x:250,y:152,room:'bedroom'},snowman:{x:162,y:594,room:'garden'}},
  cosy:[],
  vase:{x:377,y:291,room:'living',cat:[359,317.5]},
  slots:{lamp:[381,448],geran:[32,266],mug:[101,453],garland:[8,62,166],catbed:[338,328],radio:[20,421],cuckoo:[325,424]},
  start:[200,540], entry:[200,604], rug:[309,352],
  /* the holes in the painting; light falls in through them */
  windows:[{x:50,y:66,w:34,h:33,room:'nursery'},{x:232,y:66,w:28,h:38,room:'bedroom'},
    {x:24,y:236,w:36,h:29,room:'bath'},{x:229,y:236,w:28,h:42,room:'living'},
    {x:82,y:404,w:44,h:30,room:'kitchen'},{x:230,y:406,w:42,h:46,room:'dining'}],
  lamps:[{x:67,y:105,room:'nursery',floor:[76,188],r:96},{x:300,y:78,room:'bedroom',floor:[306,186],r:96},
    {x:163,y:252,room:'bath',floor:[140,354],r:96},{x:264,y:272,room:'living',floor:[280,352],r:96},
    {x:159,y:421,room:'kitchen',floor:[134,522],r:96},{x:302,y:424,room:'dining',floor:[302,540],r:104},
    {x:200,y:80,room:'hall',floor:[200,180],r:70,g:30},{x:200,y:250,room:'hall',floor:[200,350],r:70,g:30},{x:200,y:420,room:'hall',floor:[200,520],r:70,g:30},
    {x:200,y:30,room:'attic',floor:[200,44],r:52,g:40}],
  fire:{x:338,y:306,room:'living'},
  /* what is neither a room nor outside, for the light; and where the house lights the garden at night */
  halls:{hall:{id:'hall',x:182,y:56,w:36,h:506,line:56},attic:{id:'attic',x:136,y:6,w:128,h:48,line:44}},
  porch:[[200,576,58],[100,580,44],[300,580,44]],
  spill:[[80,124,573,598,-.35],[232,276,573,598,-.35]] };
SN.place(def);
/* Chapter 6: the same house and the same coordinates, in snow, with a fir tree in the armchair's corner.
   Its painting is winter.art.js; until that sets SN.places['mansion-winter'].art, the painting of `base` is used. */
SN.place(Object.assign({},def,{id:'mansion-winter',base:'mansion',variant:'winter',
  /* day 40: the armchair in the middle, and where the family lies down round it */
  nap:{x:299,y:388.5,room:'living',dir:1},around:[[331,385],[264,385],[345,360],[246,364],[322,338],[272,338],[297,328],[240,341],[350,336],[236,384]],
  stations:Object.assign({},def.stations,{tree:{kind:'tree',room:'living',x:372,y:390,size:[42,68],stand:[-26,-4],hit:[0,-21,20],bub:[-4,-78]}}),
  hides:def.hides.filter(h=>h.id!=='armchair'),seats:def.seats.filter(s=>s.id!=='armchair')}));
})(globalThis.SN=globalThis.SN||{});
