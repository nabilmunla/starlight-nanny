/* The house: 28 x 21 cells, the exact map of DESIGN 6. Checked by tests/house.js.
   low: kerbs inside, front: kerbs at the front, [axis,line,from,to]: axis 'x' = on the line gx=line, along gy from..to (to excluded). */
(function(SN){'use strict';
const H=SN.house={W:28,D:21,
  rooms:[['kitchen',0,0,11,8],['living',12,0,27,9],['hall',7,10,27,12],['hallk',7,9,11,9],['bath',0,9,6,13],['laundry',0,14,6,18],['passage',7,13,8,20],['nursery',9,13,17,20],['bedroom',18,13,27,20]].map(([id,x0,y0,x1,y1])=>({id,x0,y0,x1,y1})),
  low:[['x',12,0,5],['x',12,8,10],['y',10,12,14],['y',10,17,22],['y',10,25,28],
    ['y',9,0,7],['x',7,9,11],['x',7,13,16],['x',7,18,19],['y',14,0,7],
    ['x',9,13,18],['y',13,11,19],['x',18,13,18],['x',18,20,21],['y',13,21,28],['y',9,7,8],['y',9,11,12]],
  front:[['x',28,0,11],['x',28,13,21],['y',21,7,28],['y',19,0,7],['x',7,19,21]],
  f:[],byId:{},
  /* places to stroll to: cells */
  stroll:[[8,7],[10,3],[21,6],[13,8],[12,11],[19,11],[10,17],[15,19],[20,18],[3,12]]};

/* id, kind, gx, gy, w, d, height, face, cells to stand on */
const F=[
  ['corner','counter',0,0,1,1,36,'E'],
  ['sink','sink',0,1,1,2,36,'E',[1,1],[1,2]],
  ['dishw','dishwasher',0,3,1,1,36,'E',[1,3]],
  ['coffee','coffee',0,4,1,1,36,'E',[1,4]],
  ['ctr2','counter',0,5,1,1,36,'E'],
  ['fridge','fridge',0,6,1,2,76,'E',[1,6],[1,7]],
  ['ctr3','counter',1,0,1,1,36,'S'],
  ['warmer','warmer',2,0,1,1,36,'S',[2,1]],
  ['stove','stove',3,0,2,1,36,'S',[3,1],[4,1]],
  ['ctr4','counter',5,0,3,1,36,'S'],
  ['kplant','plant',9,0,1,1,50,'S',[9,1],[10,0]],
  ['kbin','bin',11,0,1,1,18,'S',[11,1],[10,0]],
  ['table','table',4,4,4,2,30,'S',[8,4],[8,5],[4,6],[7,6]],
  ['ch1','chair',4,3,1,1,40,'S'],['ch2','chair',5,3,1,1,40,'S'],['ch3','chair',6,3,1,1,40,'S'],['ch4','chair',7,3,1,1,40,'S'],
  ['tv','tv',12,1,1,3,58,'E',[13,1],[13,2],[13,3]],
  ['sofa','sofa',14,0,4,2,34,'S',[14,2],[15,2],[16,2],[17,2]],
  ['lamp1','sidetable',18,0,1,1,50,'S',[18,1]],
  ['arm','armchair',19,0,2,2,34,'S',[19,2],[20,2]],
  ['fire','fireplace',21,0,3,1,64,'S',[22,1],[21,1],[23,1]],
  ['desk','desk',24,0,3,1,30,'S',[24,1],[26,1]],
  ['lplant','plant',27,0,1,1,60,'S',[27,1]],
  ['ctable','coffeetable',14,4,3,2,16,'S',[17,4],[17,5],[13,4],[15,6],[14,6]],
  ['aqua','aquarium',18,9,3,1,46,'S',[18,8],[19,8],[20,8]],
  ['piano','piano',23,5,3,2,34,'S',[22,5],[22,6],[23,7],[25,7]],
  ['pstool','stool',24,4,1,1,16,'S'],
  ['tub','bathtub',0,9,2,3,24,'E',[2,9],[2,10],[2,11]],
  ['toilet','toilet',4,9,1,2,30,'S',[3,10],[5,10],[4,11]],
  ['basin','basin',0,12,1,2,34,'E',[1,12],[1,13]],
  ['bbin','bin',6,9,1,1,18,'S',[6,10],[5,9]],
  ['washer','washer',0,14,1,1,38,'E',[1,14]],
  ['dryer','dryer',0,15,1,1,38,'E',[1,15]],
  ['lshelf','lowshelf',0,16,1,2,30,'E',[1,16],[1,17]],
  ['iron','ironboard',3,14,2,1,28,'S',[3,15],[4,15]],
  ['change','changer',9,14,1,2,36,'E',[10,14],[10,15]],
  ['bed1','kidbed',11,13,2,4,22,'S',[10,14],[13,15],[13,14],[11,17],[12,17]],
  ['night1','nightstand',13,13,1,1,22,'S',[13,14]],
  ['bed2','kidbed',14,13,2,4,22,'S',[13,15],[16,15],[14,17],[15,17]],
  ['toys','toyshelf',16,13,2,1,30,'S',[16,14],[17,14]],
  ['crib','crib',12,18,3,2,32,'S',[11,18],[11,19],[15,18],[15,19],[13,20]],
  ['nplant','plant',9,20,1,1,46,'S',[10,20],[9,19]],
  ['bed3','bed',22,13,4,5,24,'S',[21,15],[21,16],[26,15],[26,16],[22,18],[23,18],[24,18],[25,18]],
  ['ns1','nightstand',21,13,1,1,22,'S',[21,14]],
  ['ns2','nightstand',26,13,1,1,22,'S',[26,14]],
  ['dresser','dresser',18,15,1,3,36,'E',[19,15],[19,16],[19,17]],
  ['bench','bench',23,19,2,1,14,'S'],
  ['bplant','plant',27,19,1,1,56,'S',[26,19],[27,18],[26,20]],
  ['console','console',14,10,2,1,30,'S',[14,11],[15,11]],
  ['hbin','bin',21,10,1,1,18,'S',[21,11]],
  ['palm','plant',12,8,1,1,70,'S',[13,8],[11,8]],
  ['basket','basket',2,18,1,1,20,'S'],
  ['coats','coatstand',26,10,1,1,64,'S',[26,11]]
];
/* what can get dirty: group of the combo, seconds, points */
const MESS={sofa:['fluff',1.8,50],arm:['fluff',1.6,50],bed1:['fluff',2.2,60],bed2:['fluff',2.2,60],bed3:['fluff',2.6,80],
  tv:['wipe',1.6,50],ctable:['wipe',1.4,40],desk:['wipe',1.8,50],basin:['wipe',1.6,50],aqua:['wipe',2.4,70],
  piano:['dust',1.6,50],console:['dust',1.4,40],toys:['dust',1.8,50],tub:['scrub',2.4,70],toilet:['scrub',1.8,50],kplant:['water',1.4,40],lplant:['water',1.4,40]};
/* seats: point on the floor, height, the cell one steps from; all of them face S */
const SEATS={sofa:[[15.2,1.25,21,15,2],[16.8,1.25,21,16,2]],arm:[[20,1.2,21,20,2]],
  ch1:[[4.5,3.55,19,4,2]],ch2:[[5.5,3.55,19,5,2]],ch3:[[6.5,3.55,19,6,2]],ch4:[[7.5,3.55,19,7,2]],
  pstool:[[24.5,4.5,17,24,3]],bed1:[[12,15.6,23,13,15]],bed2:[[15,15.6,23,16,15]],bed3:[[23.5,17.7,24,23,18]]};

for(const[id,kind,x,y,w,d,h,face,...use]of F){const m=MESS[id],o={id,kind,x,y,w,d,h,face,use,
    mess:m?{group:m[0],sec:m[1],pts:m[2]}:null,
    seats:(SEATS[id]||[]).map(([x,y,z,a,b])=>({x,y,z,from:[a,b],face:'S'}))};
  H.f.push(o);H.byId[id]=o}

/* How much of a mess in the middle of this cell stands behind furniture and kerbs, 0..1. Whoever drops something on the floor asks first and
   takes a cell under .4: what cannot be seen cannot be tidied */
const B=H.f.map(o=>({x:o.x,y:o.y,w:o.w,d:o.d,h:o.h*(/table|chair|iron|crib|plant|stand/.test(o.kind)?.5:1)}));
for(const[a,l,p,q]of H.low.concat(H.front))B.push(a==='x'?{x:l-.12,y:p,w:.24,d:q-p,h:11}:{x:p,y:l-.12,w:q-p,d:.24,h:11});
H.hidden=(gx,gy)=>{const x=gx+.5,y=gy+.5,X0=(x-y)*24,Y0=(x+y)*12;let n=0;
  for(let i=-2;i<3;i++)for(let j=-1;j<2;j++){const X=X0+i*5,Y=Y0+j*3;
    for(const o of B){if(!((x<=o.x||y<=o.y)&&!(x>=o.x+o.w||y>=o.y+o.d)))continue;const l=(o.x-o.y-o.d)*24,r=(o.x+o.w-o.y)*24,b=(o.x-o.y)*24,f=(o.x+o.w-o.y-o.d)*24;if(X<l||X>r)continue;
      const top=(o.x+o.y)*12+Math.abs(X-b)*.5-o.h,low=(o.x+o.w+o.y+o.d)*12-Math.abs(X-f)*.5;if(Y>top&&Y<low){n++;break}}}
  return n/15};
})(globalThis.SN=globalThis.SN||{});
