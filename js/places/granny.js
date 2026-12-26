/* Granny Zoya's house and yard, November: where everything is (D2). Paintings are in granny.art.js.

   A log house cut open under one big gable: children sleep under the roof, the big white oven and the table
   are on the living floor, glass veranda and cellar below, and then a third of the picture is yard.
   One ladder stands in the middle, everything heavy stands next to it: oven, jars, trunk, well, line.
   `line` is where wall and floor meet; station fields are explained at the top of mansion.js.
   The oven is one body and four stations: `stove` is its mouth, `fire` the iron door under the hob,
   `coffee` and `warmer` stand on the hob. `vaseshelf` is the TV set with the napkin: the vase lives on it.

   Beside the common fields:
     trees, hunt, bags    explained at the top of mech-b.js
     snow                 not here: S.snow 0..1 (day 36); the painting lets it fall and lie */
(function(SN){'use strict';
SN.place({ id:'granny',
  rooms:[
    {id:'attic',x:72,y:13,w:256,h:97,line:64,floor:[74,108],out:false},
    {id:'parlour',x:4,y:114,w:166,h:156,line:190,floor:[202,266],out:false},
    {id:'kitchen',x:202,y:114,w:194,h:156,line:190,floor:[202,266],out:false},
    {id:'veranda',x:4,y:274,w:166,h:126,line:334,floor:[344,396],out:false},
    {id:'cellar',x:202,y:274,w:194,h:126,line:334,floor:[344,396],out:false},
    {id:'yard',x:0,y:404,w:400,h:216,line:424,floor:[440,584],out:true}],
  nodes:{a:[186,106],h:[186,258],v:[186,390],y:[186,442]},
  links:[['a','h','ladder'],['h','v'],['v','y']],
  doors:[{room:'attic',at:[186,101],node:'a'},
    {room:'parlour',at:[168,256],node:'h'},{room:'kitchen',at:[204,256],node:'h'},
    {room:'veranda',at:[168,388],node:'v'},{room:'cellar',at:[204,388],node:'v'},
    {room:'yard',at:[186,446],node:'y'}],
  stations:{
    /* attic: hay, a trunk, the warm chimney behind the cot */
    bedR:{kind:'bed',room:'attic',x:120,y:78,size:[37,46],stand:[0,9],hit:[0,-18,18],bub:[0,-47]},
    bedM:{kind:'bed',room:'attic',x:159,y:78,size:[37,46],stand:[0,9],hit:[0,-18,18],bub:[0,-47]},
    wardrobe:{kind:'wardrobe',room:'attic',x:224,y:80,size:[42,34],stand:[-6,9],hit:[0,-14,18],bub:[0,-48]},
    crib:{kind:'crib',room:'attic',x:268,y:79,size:[37,42],stand:[0,9],hit:[0,-19,18],bub:[0,-47]},
    /* parlour; eat = stools round the table: dx, dy, dir. Dasha works at its right end, so nobody is behind her */
    bedP:{kind:'bed',room:'parlour',x:36,y:204,size:[52,54],stand:[2,9],hit:[0,-20,21],bub:[0,-68]},
    sideboard:{kind:'sideboard',room:'parlour',x:94,y:203,size:[46,50],stand:[0,11],hit:[0,-24,19],bub:[0,-66]},
    vaseshelf:{kind:'vaseshelf',room:'parlour',x:147,y:204,size:[38,37],stand:[-3,10],hit:[0,-22,18],bub:[0,-80]},
    table:{kind:'table',room:'parlour',x:92,y:242,size:[86,38],stand:[46,13],hit:[0,-16,24],bub:[0,-58],
      eat:[[-9,-18,1],[-31,-17,1],[-51,-2,1],[13,-18,-1],[55,-12,-1],[-46,15,1]]},
    /* kitchen: the oven, then along the wall */
    stove:{kind:'stove',room:'kitchen',x:228,y:206,size:[48,92],stand:[6,10],hit:[0,-34,19],bub:[2,-72]},
    fire:{kind:'fire',room:'kitchen',x:276,y:206,size:[48,44],stand:[0,10],hit:[0,-14,17],bub:[0,-74]},
    coffee:{kind:'coffee',room:'kitchen',x:261,y:163,z:206.2,size:[24,22],stand:[2,53],hit:[0,-7,14],bub:[0,-38]},
    warmer:{kind:'warmer',room:'kitchen',x:293,y:163,z:206.2,size:[24,20],stand:[0,53],hit:[0,-7,14],bub:[0,-38]},
    fridge:{kind:'fridge',room:'kitchen',x:317,y:204,size:[28,58],stand:[0,11],hit:[0,-26,16],bub:[0,-70]},
    kettle:{kind:'kettle',room:'kitchen',x:348,y:204,size:[28,60],stand:[0,11],hit:[0,-32,16],bub:[0,-70]},
    dish:{kind:'dish',room:'kitchen',x:379,y:204,size:[34,46],stand:[-3,11],hit:[0,-20,17],bub:[-3,-60]},
    bin:{kind:'bin',room:'kitchen',x:384,y:262,size:[22,26],stand:[-17,0],hit:[0,-10,15],bub:[0,-38]},
    /* veranda */
    activity:{kind:'activity',room:'veranda',x:29,y:346,size:[38,46],stand:[8,9],hit:[0,-20,17],bub:[2,-60]},
    washtub:{kind:'washtub',room:'veranda',x:106,y:347,size:[44,40],stand:[0,9],hit:[0,-17,19],bub:[0,-54]},
    door:{kind:'door',room:'veranda',x:149,y:343,size:[34,64],stand:[0,10],hit:[0,-30,18],bub:[0,-56]},
    /* cellar */
    jars:{kind:'jars',room:'cellar',x:234,y:346,size:[54,60],stand:[0,10],hit:[0,-28,21],bub:[0,-58]},
    sugar:{kind:'sugar',room:'cellar',x:284,y:348,size:[28,34],stand:[0,9],hit:[0,-18,16],bub:[0,-50]},
    /* yard */
    woodpile:{kind:'woodpile',room:'yard',x:52,y:441,size:[50,31],stand:[6,9],hit:[0,-14,19],bub:[0,-46]},
    well:{kind:'well',room:'yard',x:124,y:480,size:[54,73],stand:[10,10],hit:[0,-18,21],bub:[0,-62]},
    bench:{kind:'bench',room:'yard',x:250,y:440,size:[54,30],stand:[-6,9],hit:[0,-13,18],bub:[0,-44]},
    bowl:{kind:'bowl',room:'yard',x:210,y:458,size:[20,9],stand:[-15,2],hit:[0,-5,14],bub:[0,-26]},
    line:{kind:'line',room:'yard',x:266,y:506,size:[92,58],stand:[-6,8],hit:[0,-36,24],bub:[0,-70]},
    coop:{kind:'coop',room:'yard',x:354,y:474,size:[56,55],stand:[-10,10],hit:[0,-22,22],bub:[-2,-66]}},
  spots:[
    [92,104,'attic'],[129,105,'attic'],[165,104,'attic'],[209,104,'attic'],[246,105,'attic'],[283,104,'attic'],
    [20,228,'parlour'],[155,227,'parlour'],[22,264,'parlour'],[60,263,'parlour'],[98,265,'parlour'],[136,263,'parlour'],
    [222,230,'kitchen'],[262,230,'kitchen'],[302,230,'kitchen'],[342,230,'kitchen'],[240,264,'kitchen'],[278,265,'kitchen'],[316,264,'kitchen'],[354,265,'kitchen'],
    [50,363,'veranda'],[86,362,'veranda'],[130,362,'veranda'],[70,395,'veranda'],[108,394,'veranda'],[150,394,'veranda'],
    [224,364,'cellar'],[262,364,'cellar'],[300,364,'cellar'],[338,364,'cellar'],[376,364,'cellar'],[243,396,'cellar'],[281,396,'cellar'],[319,396,'cellar'],[357,396,'cellar'],
    [78,480,'yard'],[186,484,'yard'],[86,526,'yard'],[146,518,'yard'],[206,530,'yard'],[244,536,'yard'],[290,534,'yard'],[332,514,'yard'],
    [62,571,'yard'],[112,564,'yard'],[156,556,'yard'],[196,573,'yard'],[238,573,'yard'],[282,573,'yard'],[322,556,'yard']],
  dust:[{x:247,y:44,sx:247,sy:90,room:'attic'},{x:42,y:132,sx:44,sy:216,room:'parlour'},
    {x:346,y:127,sx:346,sy:217,room:'kitchen'},{x:68,y:290,sx:70,sy:357,room:'veranda'},
    {x:322,y:300,sx:322,sy:358,room:'cellar'}],
  /* photographers here come out of the leaves, the pumpkins and from behind the tree. There is no hose, there is a dentist */
  hedge:[{x:112,y:533,sx:138,sy:530},{x:304,y:441,sx:300,sy:452},{x:350,y:576,sx:326,sy:574}],
  hose:{x:132,y:478},
  seats:[{id:'stool1',x:61,y:225,room:'parlour',dir:1},{id:'stool2',x:83,y:224,room:'parlour',dir:1},
    {id:'stool3',x:105,y:224,room:'parlour',dir:-1},{id:'stool5',x:41,y:240,room:'parlour',dir:1},{id:'stool6',x:147,y:230,room:'parlour',dir:-1},
    {id:'dentist',x:25,y:393,room:'veranda',dir:1},
    {id:'bench1',x:239,y:441,room:'yard',dir:1},{id:'bench2',x:262,y:441,room:'yard',dir:-1}],
  hides:[{id:'hay',x:86,y:80,room:'attic',tell:'giggle'},{id:'trunk',x:224,y:80,room:'attic',tell:'lid'},
    {id:'underbed',x:36,y:204,room:'parlour',tell:'feet'},{id:'parlourcurtain',x:128,y:196,room:'parlour',tell:'curtain'},
    {id:'oven',x:228,y:206,room:'kitchen',tell:'giggle'},{id:'dentist',x:25,y:394,room:'veranda',tell:'feet'},
    {id:'barrel',x:334,y:350,room:'cellar',tell:'lid'},{id:'sheets',x:266,y:506,room:'yard',tell:'feet'},
    {id:'coop',x:354,y:474,room:'yard',tell:'giggle'},{id:'well',x:124,y:480,room:'yard',tell:'giggle'}],
  disguise:{scarecrow:{x:302,y:560,room:'yard'},hatstand:{x:160,y:230,room:'parlour'}},
  cosy:[],
  vase:{x:147,y:167,room:'parlour',cat:[127,205.5]},
  slots:{lamp:[108,152],geran:[352,154],mug:[108,226],garland:[8,120,158],catbed:[232,113],radio:[320,145],cuckoo:[76,132]},
  start:[186,446], entry:[200,582], rug:[92,264],
  trees:[{x:28,y:552,room:'yard'},{x:374,y:572,room:'yard'}],
  hunt:[{x:92,y:62,sx:94,sy:88,room:'attic'},{x:112,y:151,sx:112,sy:215,room:'parlour'},{x:317,y:145,sx:317,sy:217,room:'kitchen'},
    {x:67,y:310,sx:67,sy:356,room:'veranda'},{x:366,y:316,sx:366,sy:356,room:'cellar'},{x:262,y:423,sx:262,sy:450,room:'yard'},
    {x:124,y:410,sx:138,sy:492,room:'yard'},{x:346,y:512,sx:346,sy:578,room:'yard'}],
  bags:[{x:112,y:393,room:'veranda'},{x:78,y:394,room:'veranda'},{x:146,y:393,room:'veranda'},{x:62,y:371,room:'veranda'},{x:96,y:370,room:'veranda'},{x:130,y:371,room:'veranda'},{x:46,y:394,room:'veranda'}],
  windows:[{x:178,y:14,w:24,h:27,room:'attic'},{x:131,y:122,w:32,h:38,room:'parlour'},{x:340,y:121,w:40,h:33,room:'kitchen'},
    {x:10,y:281,w:36,h:36,room:'veranda'},{x:52,y:281,w:36,h:36,room:'veranda'},{x:94,y:281,w:34,h:36,room:'veranda'},
    {x:356,y:279,w:22,h:10,room:'cellar'}],
  lamps:[{x:190,y:49,room:'attic',floor:[190,96],r:84,g:34},{x:96,y:135,room:'parlour',floor:[92,250],r:108,g:54},
    {x:263,y:128,room:'kitchen',floor:[290,250],r:112},{x:91,y:293,room:'veranda',floor:[90,382],r:94,g:40},
    {x:300,y:292,room:'cellar',floor:[298,386],r:96,g:40},{x:186,y:136,room:'hall',floor:[186,250],r:60,g:26},{x:186,y:292,room:'hall',floor:[186,390],r:60,g:26}],
  fire:{x:276,y:188,room:'kitchen'},
  halls:{hall:{id:'hall',x:170,y:110,w:32,h:294,line:110}},
  porch:[[186,452,96],[60,436,84],[310,436,84],[200,592,56]] });
})(globalThis.SN=globalThis.SN||{});
