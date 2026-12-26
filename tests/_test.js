/* A place for tests only: small, regular, with a ladder, a hall and a yard. Not in index.html.
   Two rooms above, two below, the yard under them; the two floors are joined by a ladder. */
(function(SN){'use strict';
const st=(kind,room,x,y,o)=>Object.assign({kind,room,x,y,stand:[0,8],hit:[0,-14,15],bub:[0,-46]},o);
const spots=[],dust=[];
for(const[id,x,y]of[['play',4,140],['wash',222,140],['cook',4,310],['eat',222,310]]){
  for(const dy of[34,72])for(const dx of[34,80,126])spots.push([x+dx,y+dy,id]);
  dust.push({x:x+150,y:y-30,sx:x+150,sy:y+12,room:id})}
for(let x=40;x<=360;x+=40)spots.push([x,606,'yard']);
SN.place({id:'_test',
  rooms:[{id:'play',x:4,y:56,w:174,h:166,floor:[134,216],out:false},{id:'wash',x:222,y:56,w:174,h:166,floor:[134,216],out:false},
    {id:'cook',x:4,y:226,w:174,h:166,floor:[304,386],out:false},{id:'eat',x:222,y:226,w:174,h:166,floor:[304,386],out:false},
    {id:'yard',x:0,y:562,w:400,h:58,floor:[579,614],out:true}],
  nodes:{a:[200,190],b:[200,360],c:[200,530],y:[200,576]},
  links:[['a','b','ladder'],['b','c'],['c','y']],
  doors:[{room:'play',at:[174,190],node:'a'},{room:'wash',at:[226,190],node:'a'},{room:'cook',at:[174,360],node:'b'},{room:'eat',at:[226,360],node:'b'},{room:'yard',at:[200,584],node:'y'}],
  stations:{
    bedM:st('bed','play',28,140),bedR:st('bed','play',72,140),crib:st('crib','play',116,140),activity:st('activity','play',158,150),
    washer:st('washer','wash',246,140),dryer:st('dryer','wash',286,140),wardrobe:st('wardrobe','wash',326,140),tub:st('tub','wash',370,140),vanity:st('vanity','wash',366,212,{stand:[-16,0],hit:[0,-8,14],bub:[0,-34]}),
    fridge:st('fridge','cook',22,310),cupboard:st('cupboard','cook',50,310),stove:st('stove','cook',78,310),warmer:st('warmer','cook',104,310),coffee:st('coffee','cook',130,310),dish:st('dish','cook',158,310),bin:st('bin','cook',20,380,{stand:[14,0],hit:[0,-8,14],bub:[0,-34]}),
    table:st('table','eat',290,316),perch:st('perch','eat',378,310),bowl:st('bowl','eat',240,310),
    doormat:st('doormat','hall',200,540,{stand:[0,0],hit:[0,-2,14],bub:[0,-24]})},
  spots,dust,
  hedge:[50,120,290,355].map(x=>({x,y:612,sx:x,sy:598})),
  seats:[{id:'s1',x:150,y:170,room:'play',dir:-1},{id:'s2',x:250,y:380,room:'eat',dir:1}],
  hides:[{id:'h1',x:20,y:150,room:'play',tell:'feet'},{id:'h2',x:380,y:150,room:'wash',tell:'lid'},{id:'h3',x:20,y:320,room:'cook',tell:'giggle'},{id:'h4',x:380,y:320,room:'eat',tell:'curtain'}],
  disguise:{},cosy:[],vase:null,slots:{},start:[200,500],entry:[200,612],rug:[300,360],windows:[],lamps:[]});
})(globalThis.SN=globalThis.SN||{});
