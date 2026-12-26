/* The night train: where everything is (D1, final). Paintings are in train.art.js.

   Three carriages like strips of a comic, joined in a snake by two folding passages with steps in them: the
   restaurant car at its right end with the middle carriage, that one at its left end with the lowest.
   Compartments are open towards us and have no doors: the aisle with the red runner goes along their fronts
   (y 364 and 546), so a room is entered at either end, and nobody walks to its middle just to pass it.
   `line` is where back wall and floor meet; station fields are explained at the top of mansion.js.

   Short walks: tea is made, given and washed up in the lowest carriage and the middle one. Boiler, bottle warmer,
   sink, bin and the way out stand together in the conductor's end (`vest`); stove, fridge, sink, bin and table
   together by the steps of the restaurant car.

   Benches are painted, not stations: whoever sits there does so by `seats` (mech-b reads them for travellers).
   `door` is the folding step to the platform, at the front edge of the floor. `platform` slides in with
   S.m.stops.slide; its kiosk is a pie trolley. A day without x.stops has no platform to be seen. */
(function(SN){'use strict';
SN.place({ id:'train',
  rooms:[
    {id:'diner',x:4,y:30,w:392,h:166,line:115,floor:[123,190],out:false},
    {id:'c1',x:4,y:212,w:128,h:166,line:297,floor:[305,372],out:false},
    {id:'c2',x:136,y:212,w:128,h:166,line:297,floor:[305,372],out:false},
    {id:'c3',x:268,y:212,w:102,h:166,line:297,floor:[305,372],out:false},
    {id:'c4',x:30,y:394,w:102,h:166,line:479,floor:[487,554],out:false},
    {id:'c5',x:136,y:394,w:128,h:166,line:479,floor:[487,554],out:false},
    {id:'vest',x:268,y:394,w:128,h:166,line:479,floor:[487,554],out:false},
    {id:'platform',x:0,y:564,w:400,h:56,floor:[588,610],out:true}],
  nodes:{d:[383,186],e:[383,342],m3:[266,364],m2:[134,364],f:[17,364],g:[17,522],b2:[134,546],b3:[266,546],v:[376,550],p:[376,598]},
  links:[['d','e'],['e','m3'],['m3','m2'],['m2','f'],['f','g'],['g','b2'],['b2','b3'],['b3','v'],['v','p']],
  doors:[{room:'diner',at:[383,184],node:'d'},
    {room:'c1',at:[128,364],node:'m2'},{room:'c1',at:[19,364],node:'f'},
    {room:'c2',at:[140,364],node:'m2'},{room:'c2',at:[260,364],node:'m3'},
    {room:'c3',at:[272,364],node:'m3'},{room:'c3',at:[367,348],node:'e'},
    {room:'c4',at:[33,526],node:'g'},{room:'c4',at:[128,546],node:'b2'},
    {room:'c5',at:[140,546],node:'b2'},{room:'c5',at:[260,546],node:'b3'},
    {room:'vest',at:[272,546],node:'b3'},{room:'vest',at:[376,550],node:'v'},
    {room:'platform',at:[376,594],node:'p'}],
  stations:{
    /* restaurant car; eat = chairs round the table: dx, dy, dir */
    table:{kind:'table',room:'diner',x:142,y:150,size:[86,38],stand:[0,11],hit:[0,-17,24],bub:[0,-58],
      eat:[[-28,-17,1],[10,-18,-1],[-10,-18,1],[28,-17,-1],[-48,-2,1],[48,-2,-1]]},
    perch:{kind:'perch',room:'diner',x:206,y:123,size:[26,48],stand:[0,11],hit:[0,-32,16],bub:[22,-66]},
    dish:{kind:'dish',room:'diner',x:241,y:123,size:[36,42],stand:[0,11],hit:[0,-19,17],bub:[0,-54]},
    stove:{kind:'stove',room:'diner',x:278,y:123,size:[34,40],stand:[0,11],hit:[0,-22,17],bub:[0,-62]},
    fridge:{kind:'fridge',room:'diner',x:313,y:123,size:[30,60],stand:[0,11],hit:[0,-30,17],bub:[0,-70]},
    bin:{kind:'bin',room:'diner',x:346,y:127,size:[22,26],stand:[0,10],hit:[0,-11,15],bub:[0,-40]},
    /* compartments */
    crib:{kind:'crib',room:'c2',x:242,y:326,size:[38,43],stand:[-6,11],hit:[0,-20,18],bub:[0,-56]},
    vanity:{kind:'vanity',room:'c3',x:347,y:311,size:[36,58],stand:[-6,13],hit:[5,-25,17],bub:[0,-66]},
    bedM:{kind:'bed',room:'c4',x:50,y:497,size:[36,48],stand:[4,10],hit:[0,-18,18],bub:[0,-50]},
    bedR:{kind:'bed',room:'c4',x:112,y:497,size:[36,48],stand:[-4,10],hit:[0,-18,18],bub:[0,-50]},
    /* Dasha's own thermos, on the window table: a small thing, but it stands in the middle of the lowest carriage */
    coffee:{kind:'coffee',room:'c5',x:199,y:456,z:480,size:[16,20],stand:[0,33],hit:[0,-10,14],bub:[0,-34]},
    /* the conductor's end */
    kettle:{kind:'kettle',room:'vest',x:290,y:488,size:[26,54],stand:[0,11],hit:[0,-34,17],bub:[2,-62]},
    warmer:{kind:'warmer',room:'vest',x:326,y:488,size:[24,46],stand:[0,11],hit:[0,-31,15],bub:[0,-60]},
    sink:{kind:'sink',room:'vest',x:358,y:488,size:[33,40],stand:[0,11],hit:[0,-23,16],bub:[0,-56]},
    vbin:{kind:'bin',room:'vest',x:281,y:555,size:[21,25],stand:[14,-3],hit:[-3,-11,15],bub:[0,-38]},
    door:{kind:'door',room:'vest',x:376,y:557,size:[30,24],stand:[0,-7],hit:[0,-1,15],bub:[0,-34]},
    /* outside */
    kiosk:{kind:'kiosk',room:'platform',x:316,y:602,size:[48,48],stand:[28,-3],hit:[0,-20,19],bub:[0,-58]},
    platbin:{kind:'platbin',room:'platform',x:266,y:602,size:[23,27],stand:[15,0],hit:[0,-12,15],bub:[0,-40]}},
  spots:[
    [78,187,'diner'],[116,187,'diner'],[154,187,'diner'],[192,187,'diner'],[230,187,'diner'],[268,187,'diner'],[306,187,'diner'],[344,187,'diner'],
    [249,156,'diner'],[287,156,'diner'],[325,156,'diner'],
    [44,372,'c1'],[81,372,'c1'],[118,372,'c1'],[56,338,'c1'],[93,338,'c1'],[74,305,'c1'],
    [173,372,'c2'],[210,372,'c2'],[247,372,'c2'],[186,338,'c2'],[223,338,'c2'],[204,305,'c2'],
    [284,372,'c3'],[320,372,'c3'],[356,372,'c3'],[308,338,'c3'],[344,338,'c3'],[322,304.6,'c3'],
    [44,554,'c4'],[81,554,'c4'],[118,554,'c4'],[56,520,'c4'],[96,520,'c4'],[81,487,'c4'],
    [174,554,'c5'],[211,554,'c5'],[248,554,'c5'],[186,520,'c5'],[223,520,'c5'],[204,487,'c5'],
    [291,520,'vest'],[328,520,'vest'],[365,520,'vest'],[309,552,'vest'],[345,552,'vest'],[306,486.6,'vest'],
    [36,606,'platform'],[74,606,'platform'],[112,606,'platform'],[150,606,'platform'],[188,606,'platform'],[226,606,'platform']],
  /* cobwebs and soot: between the racks and the ceiling */
  dust:[{x:342,y:71,sx:342,sy:135,room:'diner'},{x:96,y:222,sx:90,sy:316,room:'c1'},{x:170,y:222,sx:176,sy:316,room:'c2'},
    {x:81,y:407,sx:81,sy:498,room:'c4'},{x:228,y:404,sx:222,sy:498,room:'c5'}],
  hedge:[],
  /* seven, for seven travellers, and none far from the boiler: the chair of the chess player's opponent and the
     compartment of the cello are taken. Feet hang over the edge of the bench */
  seats:[{id:'c1l',x:27,y:333,room:'c1',dir:1},{id:'c1r',x:109,y:333,room:'c1',dir:-1},
    {id:'c2l',x:159,y:333,room:'c2',dir:1},{id:'stool',x:81,y:501,room:'c4',dir:1},
    {id:'c5l',x:159,y:515,room:'c5',dir:1},{id:'c5r',x:241,y:515,room:'c5',dir:-1},{id:'strapontin',x:381,y:501,room:'vest',dir:-1}],
  hides:[{id:'chesscloth',x:44,y:144,room:'diner',tell:'feet'},{id:'curtain',x:212,y:126,room:'diner',tell:'curtain'},
    {id:'bench1',x:106,y:330,room:'c1',tell:'feet'},{id:'bench2',x:160,y:330,room:'c2',tell:'giggle'},{id:'hatbox',x:293,y:330,room:'c3',tell:'lid'},
    {id:'berth',x:112,y:500,room:'c4',tell:'curtain'},{id:'bench5',x:238,y:512,room:'c5',tell:'feet'},{id:'ficus',x:386,y:530,room:'vest',tell:'giggle'}],
  disguise:{},cosy:[],vase:null,
  slots:{lamp:[187,456],geran:[322,437],mug:[309,446],garland:[142,400,116],catbed:[104,124],radio:[187,274],cuckoo:[250,244]},
  start:[246,536],entry:[376,546],rug:[200,356],
  windows:[{x:16,y:44,w:56,h:42,room:'diner',shaft:.5},{x:88,y:44,w:56,h:42,room:'diner',shaft:.5},{x:160,y:44,w:34,h:42,room:'diner',shaft:.5},{x:224,y:44,w:32,h:24,room:'diner',shaft:0},
    {x:46,y:225,w:44,h:40,room:'c1',shaft:.22},{x:178,y:225,w:44,h:40,room:'c2',shaft:.6},{x:301,y:225,w:36,h:36,room:'c3',shaft:.6},
    {x:61,y:407,w:40,h:38,room:'c4',shaft:.6},{x:178,y:407,w:44,h:40,room:'c5',shaft:.22},{x:307,y:406,w:30,h:28,room:'vest',shaft:0}],
  lamps:[{x:80,y:67,room:'diner',floor:[70,170],r:88,g:44},{x:152,y:67,room:'diner',floor:[160,172],r:88,g:44},{x:262,y:50,room:'diner',floor:[282,168],r:96,g:44},
    {x:82,y:264,room:'c1',floor:[70,344],r:84,g:42},{x:214,y:264,room:'c2',floor:[202,344],r:84,g:42},{x:308,y:264,room:'c3',floor:[318,344],r:78,g:42},
    {x:81,y:458,room:'c4',floor:[81,526],r:72,g:38},{x:213,y:446,room:'c5',floor:[200,526],r:84,g:42},{x:347,y:414,room:'vest',floor:[330,524],r:88,g:42},
    {x:383,y:226,room:'bend1',floor:[383,330],r:52,g:22},{x:17,y:408,room:'bend2',floor:[17,512],r:52,g:22}],
  halls:{bend1:{id:'bend1',x:370,y:200,w:26,h:178,line:326},bend2:{id:'bend2',x:4,y:380,w:26,h:180,line:506}},
  porch:[[74,606,84],[200,612,84],[326,606,84]],                                  // the train's own light on the ground beside it
  reach:[50,612] });
/* a day without stops: nobody and nothing may end up on a platform that never comes */
SN.on('begin',({S})=>{if(S.P&&S.P.id==='train'&&!(S.m&&S.m.stops))S.only=(S.only||S.P.rooms.map(r=>r.id)).filter(r=>r!=='platform')});
})(globalThis.SN=globalThis.SN||{});
