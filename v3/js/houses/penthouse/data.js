/* Penthouse "Cloud Nine": the map, the family. DESIGN 15. Rows of f: id, kind, cell, size, height, face, cells to stand on, {more}.
   open:1 takes no cell (doors, windows, pictures on the wall; z = height of the lower edge). Checked by tests/house.js. */
(function(SN){'use strict';
SN.houses.add({id:'penthouse',wall:{L:21,R:28},
rooms:[['bedroom',0,0,7,7],['closet',0,8,7,10],['salon',8,0,18,10],['kitchen',19,0,27,7],['dining',19,8,27,12],['gallery',0,11,18,12],
  ['bath',0,13,5,17],['laundry',0,18,5,20],['margo',6,13,11,20],['nursery',12,13,18,20],['terrace',19,13,27,20]],
low:[['x',8,0,5],['x',8,7,11],['y',8,0,5],['y',8,7,8],['y',11,0,2],['y',11,4,14],['y',11,17,19],['x',19,0,3],['x',19,6,8],['x',19,13,21],
  ['y',13,0,2],['y',13,4,6],['y',13,8,17],['y',13,19,22],['y',13,25,28],['x',6,13,18],['x',6,20,21],['x',12,13,21],['y',18,0,2],['y',18,4,6]],
front:[['x',28,0,21],['y',21,0,28]],
stroll:[[6,5],[12,2],[17,4],[11,8],[18,9],[21,6],[20,11],[7,11],[15,11],[8,18],[17,18],[21,18],[3,16],[5,9]],
views:[[13,0,'N'],[17,0,'N'],[0,6,'W'],[21,19,'S'],[26,18,'E']],
f:[
 ['ns1','nightstand',1,0,1,1,22,'S',[1,1]],['bed3','bed',2,0,4,5,24,'S',[1,2],[1,3],[6,2],[6,3],[2,5],[3,5],[4,5],[5,5]],['ns2','nightstand',6,0,1,1,22,'S',[6,1]],
 ['vanity','vanity',0,3,1,2,44,'E',[1,3],[1,4]],['bplant','plant',7,7,1,1,56,'S',[7,6],[6,7]],
 ['rail','rail',0,8,3,1,44,'S',[0,9],[1,9],[2,9]],['shoes','shoerack',3,8,2,1,28,'S',[3,9],[4,9]],['iron','ironboard',3,19,2,1,28,'S',[3,18],[4,18],[2,19]],
 ['sofa','sofa',8,0,2,4,34,'E',[10,0],[10,1],[10,2],[10,3]],['lamp1','sidetable',8,4,1,1,50,'S'],['arm','armchair',11,0,2,2,34,'S',[11,2],[12,2]],
 ['ctable','coffeetable',11,3,2,3,16,'E',[13,3],[13,4],[10,3],[11,6],[12,6]],['tv','tv',14,0,3,1,58,'S',[14,1],[15,1],[16,1]],
 ['cage','cage',18,1,1,1,56,'S',[17,1],[18,2]],['pstool','stool',15,4,1,1,16,'S'],['piano','piano',14,5,3,2,34,'S',[13,5],[13,6],[14,7],[16,7]],
 ['awards','awards',8,8,1,2,46,'E',[9,8],[9,9]],['lplant','plant',18,7,1,1,60,'S',[17,7],[18,8]],['hbin','bin',13,10,1,1,18,'S',[13,9],[12,10]],
 ['dresser','dresser',4,11,3,1,36,'S',[4,12],[5,12],[6,12]],['console','console',9,11,2,1,30,'S',[9,12],[10,12]],['phone','phone',11,11,1,1,36,'S',[11,12]],
 ['fridge','fridge',19,0,2,1,76,'S',[19,1],[20,1]],['ctr1','counter',21,0,1,1,36,'S'],['stove','stove',22,0,2,1,36,'S',[22,1],[23,1]],['warmer','warmer',24,0,1,1,36,'S',[24,1]],
 ['coffee','coffee',25,0,1,1,36,'S',[25,1]],['sink','sink',26,0,2,1,36,'S',[26,1],[27,1]],
 ['isl1','counter',22,3,2,1,36,'S'],['dishw','dishwasher',24,3,1,1,36,'S',[24,4]],['isl2','counter',25,3,2,1,36,'S'],
 ['kbin','bin',19,7,1,1,18,'S',[19,6],[20,7]],['kplant','plant',27,5,1,1,50,'S',[26,5],[27,6]],
 ['ch1','chair',22,8,1,1,40,'S'],['ch2','chair',23,8,1,1,40,'S'],['ch3','chair',24,8,1,1,40,'S'],['ch4','chair',25,8,1,1,40,'S'],['ch5','chair',21,9,1,1,40,'E'],['ch6','chair',21,10,1,1,40,'E'],
 ['table','table',22,9,4,2,30,'S',[26,9],[26,10],[22,11],[25,11]],
 ['tub','bathtub',0,13,2,3,24,'E',[2,13],[2,14],[2,15]],['basin','basin',0,16,1,2,34,'E',[1,16],[1,17]],['toilet','toilet',4,13,1,2,30,'S',[3,14],[5,14],[4,15]],['bbin','bin',5,17,1,1,18,'S',[4,17],[5,16]],
 ['washer','washer',0,18,1,1,38,'E',[1,18]],['dryer','dryer',0,19,1,1,38,'E',[1,19]],['basket','basket',0,20,1,1,20,'S'],
 ['desk','desk',6,14,1,3,30,'E',[7,14],[7,16]],['bed1','kidbed',10,13,2,4,22,'S',[9,14],[9,15],[10,17],[11,17]],['bean','beanbag',10,19,2,2,20,'S',[9,19],[9,20],[10,18],[11,18]],
 ['crib','crib',12,13,3,2,32,'S',[13,15],[14,15],[15,14]],['change','changer',15,13,2,1,36,'S',[15,14],[16,14]],['toys','toyshelf',12,15,1,2,30,'E',[13,15],[13,16]],
 ['crib2','crib',12,17,3,2,32,'S',[13,16],[14,16],[15,17],[15,18],[13,19]],['bear','bear',18,16,1,1,40,'S'],['nplant','plant',18,20,1,1,46,'S',[17,20],[18,19]],
 ['lounge','lounger',20,14,1,3,18,'S',[19,14],[21,14],[21,15],[19,15]],['jac','jacuzzi',23,15,3,3,20,'S',[22,15],[22,16],[22,17],[26,15],[26,16],[26,17],[24,18]],
 ['flower','planter',22,20,3,1,24,'S',[22,19],[23,19],[24,19]],['olive','plant',19,20,1,1,60,'S',[20,20],[19,19]],['tbin','bin',27,20,1,1,18,'S',[26,20],[27,19]],
 ['door','lift',0,11,0,2,64,'E',[0,11],[0,12],{open:1}],['win1','window',13,0,1,0,96,'S',[13,0],{open:1,z:14}],['win2','window',0,6,0,1,84,'E',[0,6],{open:1,z:30}],
 ['pic1','picture',0,1,0,2,86,'E',[0,1],[0,2],{open:1,z:40}],['pic2','picture',17,0,1,0,86,'S',[17,0],{open:1,z:40}]
],
mess:{sofa:['fluff',1.8,50],arm:['fluff',1.6,50],bed1:['fluff',2.2,60],bed3:['fluff',2.6,80],bean:['fluff',1.4,40],lounge:['fluff',1.4,40],rail:['tidy',2,60],shoes:['tidy',1.6,50],
  vanity:['wipe',1.8,50],ctable:['wipe',1.4,40],tv:['wipe',1.6,50],basin:['wipe',1.6,50],desk:['wipe',1.8,50],awards:['dust',1.6,50],piano:['dust',1.6,50],console:['dust',1.4,40],toys:['dust',1.8,50],pic1:['dust',1.2,40],pic2:['dust',1.2,40],
  tub:['scrub',2.4,70],toilet:['scrub',1.8,50],jac:['scrub',2.6,80],bplant:['water',1.4,40],lplant:['water',1.4,40],kplant:['water',1.4,40],flower:['water',1.6,50],olive:['water',1.4,40]},
seats:{sofa:[[9.25,1.2,21,10,1,'E'],[9.25,2.8,21,10,2,'E']],arm:[[12,1.2,21,12,2]],ch1:[[22.5,8.55,19,22,7]],ch2:[[23.5,8.55,19,23,7]],ch3:[[24.5,8.55,19,24,7]],ch4:[[25.5,8.55,19,25,7]],
  ch5:[[21.55,9.5,19,20,9,'E']],ch6:[[21.55,10.5,19,20,10,'E']],pstool:[[15.5,4.5,17,15,3]],bed1:[[11,15.6,23,9,15]],bed3:[[3.5,4.6,24,3,5]],bean:[[11,20,16,9,19]],lounge:[[20.5,15.6,18,21,15]]},
table:{id:'table',seats:['ch1','ch2','ch3','ch4','ch5','ch6']},
family:{victor:{home:[14,3],walk:1.6,stride:1.7,beds:['bed3']},stella:{home:[3,6],walk:1.7,stride:1.57,beds:['bed3']},margo:{home:[8,18],walk:2.1,stride:1.38,kid:1,beds:['bed1']}},
/* home: where one stands who is there from the start; with a doorbell in the level he comes out of the lift */
guests:{critic:{home:[11,8],walk:1.6,stride:1.55},pal:{home:[7,11],walk:2.1,stride:1.38},pal2:{home:[9,12],walk:2.1,stride:1.38}},
babies:[{id:'tick',crib:'crib'},{id:'tock',crib:'crib2'}],pets:{bird:{home:'cage'}},
drips:{basin:{near:[2,16],rooms:['bath']},washer:{near:[2,19],rooms:['laundry','bath','gallery']}},
/* what the high note of the baritone shakes crooked */
song:['pic1','pic2','awards'],
music:'city',title:{level:'l12',at:[13,9]}
});
})(globalThis.SN=globalThis.SN||{});
