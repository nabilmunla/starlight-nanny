/* Villa Veil: where everything is (C5, final; not a stand-in). Paintings, cold and warm, are in villa.art.js.

   A white box on a hill, hung round one spiral staircase: every room opens onto it, so that no walk is long.
   The box with the deliveries stands at its foot, because she comes back to it fifteen times a day.
   `line` is where wall and floor meet. Stations as in mansion.js: x,y = middle of the lower edge, size =
   [width,height] above it, z = depth for sorting when it is not y, stand = where the feet go, from x,y.
   The staircase runs in the gap between living room and kitchen (x 234), so for walking it is corridor. */
(function(SN){'use strict';
SN.place({ id:'villa',
  rooms:[
    {id:'loft',x:60,y:44,w:336,h:126,line:114,floor:[126,166],out:false},
    {id:'living',x:4,y:174,w:228,h:206,line:290,floor:[302,376],out:false},
    {id:'kitchen',x:236,y:174,w:160,h:101,line:220,floor:[232,272],out:false},
    {id:'bath',x:236,y:279,w:160,h:101,line:326,floor:[338,377],out:false},
    {id:'gallery',x:4,y:384,w:392,h:136,line:452,floor:[464,516],out:false},
    {id:'garden',x:0,y:520,w:400,h:100,line:520,floor:[556,600],out:true}],
  nodes:{n0:[234,150],n1:[234,250],n2:[234,346],n3:[234,470],g0:[234,512],g1:[234,568]},
  links:[['n0','n1'],['n1','n2'],['n2','n3'],['n3','g0'],['g0','g1']],
  doors:[{room:'loft',at:[234,150],node:'n0'},{room:'kitchen',at:[244,250],node:'n1'},
    {room:'bath',at:[244,350],node:'n2'},{room:'living',at:[226,344],node:'n2'},
    {room:'gallery',at:[234,470],node:'n3'},{room:'gallery',at:[234,512],node:'g0'},{room:'garden',at:[234,568],node:'g1'}],
  stations:{
    /* loft */
    bedP:{kind:'bed',room:'loft',x:130,y:128,size:[60,50],stand:[0,9],hit:[0,-22,21],bub:[0,-64]},
    wardrobe:{kind:'wardrobe',room:'loft',x:340,y:125,size:[44,64],stand:[-2,11],hit:[0,-28,19],bub:[0,-72]},
    /* living room */
    fireplace:{kind:'fireplace',room:'living',x:38,y:304,size:[58,52],stand:[2,10],hit:[0,-20,19],bub:[0,-62]},
    panel:{kind:'panel',room:'living',x:197,y:292,size:[20,57],stand:[0,18],hit:[0,-44,17],bub:[0,-70]},
    table:{kind:'table',room:'living',x:182,y:350,size:[62,30],stand:[0,9],hit:[0,-14,20],bub:[0,-50],
      eat:[[-20,-15,1],[20,-15,-1],[-34,-4,1],[34,-4,-1],[-7,-15,1],[7,-15,-1]]},
    /* kitchen: one white block without a single handle */
    fridge:{kind:'fridge',room:'kitchen',x:264,y:231,size:[27,50],stand:[4,11],hit:[0,-24,15],bub:[0,-46]},
    stove:{kind:'stove',room:'kitchen',x:295,y:231,size:[27,32],stand:[0,11],hit:[0,-24,15],bub:[0,-50]},
    kettle:{kind:'kettle',room:'kitchen',x:326,y:231,size:[24,46],stand:[0,11],hit:[0,-24,15],bub:[0,-52]},
    dish:{kind:'dish',room:'kitchen',x:356,y:231,size:[33,41],stand:[0,11],hit:[0,-24,15],bub:[0,-52]},
    bin:{kind:'bin',room:'kitchen',x:387,y:235,size:[18,25],stand:[-6,9],hit:[0,-24,14],bub:[-4,-42]},
    /* bath */
    tub:{kind:'tub',room:'bath',x:284,y:340,size:[60,39],stand:[4,9],hit:[0,-26,20],bub:[0,-50]},
    washer:{kind:'washer',room:'bath',x:338,y:336,size:[30,36],stand:[0,11],hit:[0,-22,16],bub:[0,-50]},
    dryer:{kind:'dryer',room:'bath',x:374,y:336,size:[30,36],stand:[-2,11],hit:[0,-22,16],bub:[-2,-50]},
    /* gallery; the coffee machine is an exhibit, on a plinth 24 high */
    coffee:{kind:'coffee',room:'gallery',x:134,y:441,z:465,size:[26,24],stand:[2,34],hit:[0,-8,17],bub:[0,-38]},
    door:{kind:'door',room:'gallery',x:178,y:462,size:[34,62],stand:[4,11],hit:[0,-28,19],bub:[0,-70]},
    box:{kind:'box',room:'gallery',x:274,y:470,size:[36,30],stand:[-14,9],hit:[0,-14,18],bub:[0,-46]},
    dock:{kind:'dock',room:'gallery',x:318,y:467,size:[32,24],stand:[0,11],hit:[0,-12,16],bub:[0,-40]},
    fuse:{kind:'fuse',room:'gallery',x:376,y:466,z:460,size:[22,54],stand:[-4,12],hit:[0,-42,17],bub:[-4,-68]}},
  spots:[
    [78,153,'loft'],[116,155,'loft'],[154,154,'loft'],[192,155,'loft'],[272,154,'loft'],[309,153,'loft'],[346,154,'loft'],[382,153,'loft'],
    [24,336,'living'],[58,324,'living'],[138,338,'living'],[22,373,'living'],[60,373,'living'],[126,374,'living'],[164,374,'living'],[204,374,'living'],
    [252,272,'kitchen'],[278,246.5,'kitchen'],[303.5,272,'kitchen'],[329,246.5,'kitchen'],[354.5,272,'kitchen'],[380,246.5,'kitchen'],
    [254,376.5,'bath'],[280,350.5,'bath'],[305,376.5,'bath'],[331,350.5,'bath'],[356,376.5,'bath'],[381.5,350.5,'bath'],
    [24,508,'gallery'],[62,511,'gallery'],[100,508,'gallery'],[138,511,'gallery'],[176,508,'gallery'],[292,511,'gallery'],[330,508,'gallery'],[368,511,'gallery'],
    [40,590,'garden'],[82,593,'garden'],[124,590,'garden'],[166,593,'garden'],[302,593,'garden'],[344,590,'garden'],[382,593,'garden']],
  dust:[{x:78,y:88,sx:78,sy:136,room:'loft'},{x:382,y:86,sx:378,sy:136,room:'loft'},
    {x:204,y:208,sx:204,sy:312,room:'living'},{x:279,y:181,sx:279,sy:242,room:'kitchen'},
    {x:60,y:410,sx:60,sy:475,room:'gallery'},{x:340,y:402,sx:340,sy:476,room:'gallery'}],
  /* square bushes along the terrace, trimmed by somebody with a ruler */
  hedge:[{x:30,y:548,sx:52,sy:560},{x:108,y:548,sx:130,sy:560},{x:292,y:548,sx:270,sy:560},{x:370,y:548,sx:348,sy:560}],
  seats:[{id:'sofa1',x:88,y:313,room:'living',dir:1},{id:'sofa2',x:130,y:313,room:'living',dir:-1},
    {id:'table1',x:162,y:335,room:'living',dir:1},{id:'table2',x:202,y:335,room:'living',dir:-1},
    {id:'table3',x:148,y:346,room:'living',dir:1},{id:'table4',x:214,y:346,room:'living',dir:-1},
    {id:'bench',x:78,y:469,room:'gallery',dir:1},{id:'windowseat',x:290,y:127,room:'loft',dir:-1}],
  hides:[{id:'underbed',x:130,y:128,room:'loft',tell:'feet'},{id:'wardrobe',x:340,y:126,room:'loft',tell:'giggle'},
    {id:'curtain',x:72,y:304,room:'living',tell:'curtain'},{id:'curtain2',x:186,y:304,room:'living',tell:'curtain'},{id:'sofa',x:109,y:311,room:'living',tell:'feet'},{id:'table',x:182,y:350,room:'living',tell:'feet'},
    {id:'counter',x:340,y:234,room:'kitchen',tell:'giggle'},{id:'tub',x:284,y:340,room:'bath',tell:'giggle'},
    {id:'coat',x:206,y:464,room:'gallery',tell:'feet'},{id:'sculpture',x:98,y:466,room:'gallery',tell:'giggle'}],
  disguise:{floorlamp:{x:350,y:468,room:'gallery'},palm:{x:374,y:130,room:'loft'},light:{x:18,y:470,room:'gallery'}},
  /* fifteen outlines. candle = where a candle stands instead, if the day wants one here (not on a sofa, not in the air). x,y = foot of the thing, or the lower edge of what hangs on a wall; k = its size */
  cosy:[
    {id:'lamp1',v:'lamp',k:.8,x:178,y:109,room:'loft',stand:[0,27],hit:[0,-10,16],bub:[0,-42]},
    {id:'books1',v:'books',x:272,y:114,room:'loft',stand:[0,22],hit:[0,-8,16],bub:[0,-32]},
    {id:'drawing1',candle:[312,130],v:'drawing',x:306,y:88,room:'loft',stand:[-2,48],hit:[0,-10,16],bub:[0,-34]},
    {id:'picture1',candle:[38,243.4],v:'picture',x:38,y:238,room:'living',stand:[4,76],hit:[0,-10,17],bub:[0,-38]},
    {id:'cushion1',candle:[60,322],v:'cushion',x:90,y:302,room:'living',stand:[0,18],hit:[0,-8,16],bub:[0,-34]},
    {id:'blanket1',candle:[112,324],v:'blanket',x:128,y:302,room:'living',stand:[0,18],hit:[0,-8,16],bub:[0,-34]},
    {id:'lamp2',v:'lamp',k:.8,x:163,y:295,room:'living',stand:[0,22],hit:[0,-8,16],bub:[0,-34]},
    {id:'rug1',candle:[94,352],v:'rug',x:94,y:354,room:'living',stand:[0,4],hit:[0,-8,19],bub:[0,-32]},
    {id:'flowers1',v:'flowers',k:.84,x:311,y:201,room:'kitchen',stand:[0,41],hit:[0,-20,15],bub:[0,-30]},
    {id:'applebowl1',v:'applebowl',k:.84,x:372,y:201,room:'kitchen',stand:[-4,41],hit:[0,-20,15],bub:[0,-30]},
    {id:'candle1',v:'candle',k:.86,x:311,y:307,room:'bath',stand:[0,41],hit:[0,-9,15],bub:[0,-22]},
    {id:'lamp3',v:'lamp',k:.8,x:22,y:451,room:'gallery',stand:[8,25],hit:[0,-6,16],bub:[2,-34]},
    {id:'cushion2',v:'cushion',x:58,y:457,room:'gallery',stand:[0,19],hit:[0,-8,16],bub:[0,-34]},
    {id:'drawing2',candle:[77,456.4],v:'drawing',x:98,y:430,room:'gallery',stand:[0,46],hit:[0,-10,17],bub:[0,-38]},
    {id:'flowers2',v:'flowers',x:346,y:446,room:'gallery',stand:[0,32],hit:[0,-10,16],bub:[0,-38]}],
  /* four fuse boxes for the night the house takes offence */
  fuses:[{x:206,y:92,sx:206,sy:136,room:'loft'},{x:204,y:298,sx:204,sy:314,room:'living'},
    {x:254,y:304,sx:256,sy:349,room:'bath'},{x:302,y:418,sx:300,sy:478,room:'gallery'}],
  vase:null,
  slots:{lamp:[212,452],geran:[346,186],mug:[196,328],garland:[64,50,328],catbed:[72,372],radio:[150,452],cuckoo:[206,76]},
  start:[234,506], entry:[234,604], rug:[96,352],
  /* the glass wall is three panes; light falls in through each */
  windows:[{x:104,y:50,w:52,h:20,room:'loft'},{x:252,y:52,w:42,h:40,room:'loft'},
    {x:76,y:184,w:33,h:86,room:'living'},{x:112,y:184,w:33,h:86,room:'living'},{x:148,y:184,w:33,h:86,room:'living'},
    {x:324,y:179,w:34,h:17,room:'kitchen'},{x:262,y:286,w:38,h:16,room:'bath'},
    {x:196,y:393,w:14,h:30,room:'gallery',shaft:0}],
  /* x,y = the bulb. villa.art.js makes a lamp in a cold room small and blue, and lets it grow with the cosiness */
  lamps:[{x:178,y:86,room:'loft',floor:[170,150],r:96},{x:230,y:66,room:'loft',floor:[250,150],r:88},
    {x:163,y:270,room:'living',floor:[150,336],r:100},{x:174,y:226,room:'living',floor:[184,356],r:92},
    {x:310,y:190,room:'kitchen',floor:[310,254],r:92},{x:385,y:292,room:'bath',floor:[340,356],r:104},
    {x:22,y:427,room:'gallery',floor:[62,496],r:100},{x:264,y:402,room:'gallery',floor:[284,494],r:104}],
  fire:{x:38,y:292,room:'living'},
  /* the stairwell is open to the rooms; these two let the light know where the house shines on the garden */
  porch:[[234,560,62],[90,572,60],[320,572,60]] });
})(globalThis.SN=globalThis.SN||{});
