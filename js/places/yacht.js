/* The yacht "Gloria III": where everything is (C4, final). Paintings are in yacht.art.js.

   A ship cut open from the side: open deck, two rooms, two rooms, the hold; one way up and down in the
   middle: steep steps with rails from the deck to the cabins, a real ladder (slower) into the hold.
   The sea stands at y 336 (`water`): the two cabins and the hold lie under it and have a blue ambient.
   `line` = where back wall and floor meet. Stations as in mansion.js.

   Short walks: everything one errand needs stands by the ladder on its own deck. Washer, line, wardrobe,
   crib, table, fridge, stove and bin are all within 85 units of x 200; what is wanted once a day
   (tub, shelf, activity, coffee) stands further out; messes lie nearer to the middle than to the hull. Rooms are entered at the height of their middle.
   From the deck one also leaves by the gangway on the left (`g0`, just off the picture). */
(function(SN){'use strict';
const SEA='#CBE4F0';
SN.place({ id:'yacht', water:336,
  rooms:[
    {id:'deck',x:16,y:64,w:368,h:132,line:124,floor:[130,190],out:true},
    {id:'saloon',x:30,y:200,w:156,h:130,line:262,floor:[272,324],out:false},
    {id:'galley',x:214,y:200,w:156,h:130,line:262,floor:[272,324],out:false},
    {id:'kids',x:40,y:334,w:146,h:130,line:396,floor:[406,458],out:false,amb:SEA},
    {id:'star',x:214,y:334,w:146,h:130,line:396,floor:[406,458],out:false,amb:'#E0EAF2'},
    {id:'hold',x:64,y:468,w:272,h:112,line:524,floor:[534,574],out:false,amb:'#B4D8EE'}],
  nodes:{g0:[-18,154],g1:[26,154],l0:[200,162],l1:[200,300],l2:[200,430],l3:[200,556]},
  links:[['g0','g1'],['g1','l0'],['l0','l1'],['l1','l2'],['l2','l3','ladder']],
  doors:[{room:'deck',at:[200,162],node:'l0'},{room:'deck',at:[28,154],node:'g1'},
    {room:'saloon',at:[182,300],node:'l1'},{room:'galley',at:[218,300],node:'l1'},
    {room:'kids',at:[182,430],node:'l2'},{room:'star',at:[218,430],node:'l2'},
    {room:'hold',at:[200,556],node:'l3'}],
  stations:{
    /* deck; eat = chairs round the table: dx, dy, dir */
    /* as near to the steps as it goes: washer to line is the longest way on board */
    line:{kind:'line',room:'deck',x:134,y:140,size:[92,58],stand:[18,12],hit:[0,-32,23],bub:[0,-70]},
    table:{kind:'table',room:'deck',x:278,y:152,size:[92,40],stand:[-12,10],hit:[0,-18,25],bub:[0,-62],
      eat:[[-32,-17,1],[11,-17,-1],[-11,-17,1],[32,-17,-1],[-50,-3,1],[50,-3,-1]]},
    /* saloon */
    shelf:{kind:'shelf',room:'saloon',x:52,y:270,size:[40,58],stand:[6,12],hit:[0,-28,18],bub:[0,-62]},
    activity:{kind:'activity',room:'saloon',x:51,y:320,size:[38,46],stand:[25,0],hit:[0,-21,17],bub:[2,-62]},
    vaseshelf:{kind:'vaseshelf',room:'saloon',x:162,y:270,size:[35,49],stand:[-4,12],hit:[0,-25,18],bub:[0,-62]},
    /* at the foot of the ladder, so that nobody gets past it */
    doormat:{kind:'doormat',room:'hall',x:200,y:306,size:[27,8],stand:[0,0],hit:[0,-3,15],bub:[0,-24]},
    /* galley: one long counter */
    fridge:{kind:'fridge',room:'galley',x:230,y:270,size:[30,61],stand:[3,12],hit:[0,-30,17],bub:[2,-66]},
    stove:{kind:'stove',room:'galley',x:263,y:270,size:[34,40],stand:[0,12],hit:[0,-22,17],bub:[0,-60]},
    dish:{kind:'dish',room:'galley',x:296,y:270,size:[30,34],stand:[-2,12],hit:[0,-18,16],bub:[0,-52]},
    warmer:{kind:'warmer',room:'galley',x:326,y:270,size:[22,46],stand:[-2,12],hit:[0,-27,15],bub:[0,-60]},
    coffee:{kind:'coffee',room:'galley',x:356,y:270,size:[25,53],stand:[-4,12],hit:[0,-28,15],bub:[0,-64]},
    bin:{kind:'bin',room:'galley',x:230,y:319,size:[22,26],stand:[23,2],hit:[0,-11,15],bub:[2,-40]},
    bowl:{kind:'bowl',room:'galley',x:340,y:323,size:[20,9],stand:[-16,0],hit:[0,-5,14],bub:[0,-26]},
    /* children's cabin: two berths in the wall, one above the other (painted in yacht.art.js) */
    bedR:{kind:'bed',room:'kids',x:70,y:373,z:403.8,size:[56,29],stand:[18,42],hit:[-9,-14,16],bub:[-12,-34]},
    bedM:{kind:'bed',room:'kids',x:70,y:404,size:[56,29],stand:[16,11],hit:[9,-13,16],bub:[30,-28]},
    crib:{kind:'crib',room:'kids',x:161,y:404,size:[38,42],stand:[0,10],hit:[0,-20,18],bub:[0,-56]},
    /* the star's cabin */
    wardrobe:{kind:'wardrobe',room:'star',x:236,y:402,size:[39,60],stand:[0,12],hit:[0,-28,19],bub:[2,-66]},
    vanity:{kind:'vanity',room:'star',x:275,y:402,size:[35,57],stand:[0,12],hit:[0,-22,17],bub:[0,-62]},
    bedP:{kind:'bed',room:'star',x:335,y:404,size:[46,50],stand:[-4,11],hit:[0,-21,21],bub:[0,-62]},
    /* hold */
    fuse:{kind:'fuse',room:'hold',x:119,y:530,size:[22,54],stand:[4,12],hit:[0,-39,16],bub:[0,-62]},
    washer:{kind:'washer',room:'hold',x:162,y:534,size:[31,38],stand:[4,11],hit:[0,-19,17],bub:[0,-54]},
    tub:{kind:'tub',room:'hold',x:252,y:536,size:[62,40],stand:[-14,11],hit:[0,-16,20],bub:[0,-50]}},
  spots:[
    [132,188,'deck'],[168,188,'deck'],[114,156,'deck'],[150,156,'deck'],[236,188,'deck'],[272,188,'deck'],
    [98,290,'saloon'],[134,290,'saloon'],[171,290,'saloon'],[80,322,'saloon'],[116,322,'saloon'],[152,322,'saloon'],
    [248,290,'galley'],[284,290,'galley'],[320,290,'galley'],[356,290,'galley'],[266,323,'galley'],[302,323,'galley'],
    [60,426,'kids'],[96,426,'kids'],[132,426,'kids'],[168,426,'kids'],[78,458,'kids'],[114,458,'kids'],[150,458,'kids'],
    [236,426,'star'],[272,426,'star'],[308,426,'star'],[344,426,'star'],[254,458,'star'],[290,458,'star'],
    [113,574,'hold'],[142,552,'hold'],[171,574,'hold'],[229,574,'hold'],[261,557,'hold'],[294,574,'hold'],[321,549,'hold']],
  dust:[{x:80,y:213,sx:80,sy:282,room:'saloon'},{x:340,y:213,sx:336,sy:282,room:'galley'},
    {x:161,y:347,sx:161,sy:416,room:'kids'},{x:256,y:349,sx:256,sy:416,room:'star'},{x:233,y:485,sx:226,sy:546,room:'hold'}],
  /* snorkels: a wet face rises behind the rail, whose upper edge is y 111; the hose is on the mast */
  hedge:[{x:44,y:123,sx:56,sy:140},{x:183,y:123,sx:183,sy:140},{x:218,y:123,sx:216,sy:140},{x:346,y:123,sx:340,sy:142}],
  hose:{x:200,y:126},
  mast:[240,51],                                              // Bosun's place, on the furled sail
  seats:[{id:'table1',x:246,y:135,room:'deck',dir:1},{id:'table2',x:267,y:135,room:'deck',dir:1},
    {id:'table3',x:289,y:135,room:'deck',dir:-1},{id:'table4',x:310,y:135,room:'deck',dir:-1},
    {id:'table5',x:228,y:149,room:'deck',dir:1},{id:'table6',x:328,y:149,room:'deck',dir:-1},
    {id:'deckchair',x:318,y:186,room:'deck',dir:-1},{id:'piano',x:111,y:279,room:'saloon',dir:-1},
    {id:'chest',x:118,y:406,room:'kids',dir:1},{id:'suitcase',x:344,y:457,room:'star',dir:-1},{id:'barrel',x:304,y:540,room:'hold',dir:-1}],
  hides:[{id:'lifeboat',x:44,y:188,room:'deck',tell:'lid'},{id:'table',x:278,y:152,room:'deck',tell:'feet'},
    {id:'piano',x:111,y:272,room:'saloon',tell:'feet'},{id:'counter',x:310,y:272,room:'galley',tell:'giggle'},
    {id:'berth',x:62,y:404,room:'kids',tell:'curtain'},{id:'chest',x:118,y:405,room:'kids',tell:'lid'},
    {id:'wardrobe',x:236,y:402,room:'star',tell:'giggle'},{id:'suitcases',x:344,y:458,room:'star',tell:'lid'},
    {id:'tub',x:240,y:536,room:'hold',tell:'giggle'},{id:'barrel',x:308,y:536,room:'hold',tell:'lid'}],
  disguise:{figurehead:{x:352,y:142,room:'deck'},sail:{x:206,y:134,room:'deck'},buoy:{x:44,y:142,room:'deck'},lifebuoy:{x:44,y:142,room:'deck'},
    wave:{x:344,y:142,room:'deck'},palm:{x:206,y:136,room:'deck'},light:{x:128,y:274,room:'saloon'},lamp:{x:128,y:274,room:'saloon'}},
  deco:[{x:46,y:214,sx:58,sy:282,room:'saloon'},{x:78,y:219,sx:78,sy:282,room:'saloon'},{x:109,y:214,sx:109,sy:282,room:'saloon'},
    {x:140,y:219,sx:140,sy:282,room:'saloon'},{x:171,y:214,sx:168,sy:282,room:'saloon'}],
  cosy:[],
  vase:{x:162,y:245,room:'saloon',cat:[142,273]},
  slots:{lamp:[126,234],geran:[296,235],mug:[92,234],garland:[36,207,144],catbed:[128,276],radio:[59,212],cuckoo:[142,232]},
  start:[200,170], entry:[-18,154], rug:[318,184],            // Gloria faints into the deckchair, without looking
  /* portholes: the holes in the painting. The round spots of sun on the floor are painted in
     yacht.art.js; none gets through those under water */
  windows:[{x:82,y:208,w:21,h:21,room:'saloon',shaft:0},{x:110,y:208,w:21,h:21,room:'saloon',shaft:0},{x:285,y:208,w:22,h:22,room:'galley',shaft:0},
    {x:105,y:350,w:26,h:26,room:'kids',win:'#BFEAF6',shaft:0},{x:293,y:343,w:22,h:22,room:'star',win:'#BFEAF6',shaft:0},
    {x:76,y:482,w:27,h:27,room:'hold',win:'#A2DEF2',shaft:0},{x:292,y:482,w:27,h:27,room:'hold',win:'#A2DEF2',shaft:0}],
  lamps:[{x:142,y:222,room:'saloon',floor:[126,306],r:86,g:42},{x:318,y:218,room:'galley',floor:[300,306],r:86,g:42},
    {x:101,y:353,room:'kids',floor:[108,436],r:86,g:40},{x:275,y:361,room:'star',floor:[282,436],r:86,g:40},
    {x:140,y:484,room:'hold',floor:[140,556],r:80,g:38},{x:271,y:484,room:'hold',floor:[264,556],r:80,g:38},
    {x:200,y:210,room:'shaft',floor:[200,300],r:60,g:24},{x:200,y:343,room:'shaft',floor:[200,430],r:60,g:24}],
  halls:{shaft:{id:'shaft',x:186,y:200,w:28,h:268,line:262}},
  porch:[[262,146,112],[120,150,70],[30,150,52],[366,160,52],[200,150,60]],
  reach:[30,582] });
})(globalThis.SN=globalThis.SN||{});
