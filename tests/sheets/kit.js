/* Every material of js/art/kit.js at 4 px a unit, on light and on dark ground. */
(function(SN){'use strict';
const K=SN.kit,Z=4,CW=116,CH=100,COLS=4;
const cells=[
 ['box: wood, drawers',(x,X,Y)=>{K.box(x,X+4,Y+20,44,56,{drawers:3,top:5,feet:4,shadow:true});K.box(x,X+58,Y+34,44,42,{doors:2,top:4,mat:'paint',col:'#6FB7B2',shadow:true,ink:true})}],
 ['wall: flower, panelling',(x,X,Y)=>K.wall(x,X,Y,104,80,{})],
 ['wall: stripe / damask',(x,X,Y)=>{K.wall(x,X,Y,50,80,{col:'#EBC3CF',motif:'stripe'});K.wall(x,X+54,Y,50,80,{col:'#B9CCE6',motif:'damask',rail:0})}],
 ['wall: leaf / dot / star',(x,X,Y)=>{K.wall(x,X,Y,33,80,{col:'#BFDDD0',motif:'leaf',rail:0});K.wall(x,X+36,Y,33,80,{col:'#F0D9A2',motif:'dot',rail:14});K.wall(x,X+72,Y,32,80,{col:'#F2C3A4',motif:'star',rail:0})}],
 ['boards',(x,X,Y)=>K.boards(x,X,Y,104,80,{})],
 ['boards: flat h / v',(x,X,Y)=>{K.boards(x,X,Y,50,80,{flat:'h',col:'#C98F56'});K.boards(x,X+54,Y,50,80,{flat:'v',col:'#5E9BC4'})}],
 ['tiles: floor',(x,X,Y)=>K.tiles(x,X,Y,104,80,{col:'#F1DDCB',col2:'#E3B79C'})],
 ['tiles: wall / plain floor',(x,X,Y)=>{K.tiles(x,X,Y,50,80,{flat:true,col:'#BFDDD0'});K.tiles(x,X+54,Y,50,80,{col:'#EDEFE8',col2:'#CFE3DF',size:12})}],
 ['carpet: floor / runner',(x,X,Y)=>{K.carpet(x,X,Y,58,80,{col:'#E4D3DE'});K.carpet(x,X+66,Y,34,80,{kind:'runner',col:'#C93A57',col2:'#F2C777'})}],
 ['carpet: oval / rug',(x,X,Y)=>{K.carpet(x,X+4,Y,96,36,{kind:'oval',col:'#D9698A',col2:'#F9E3D8'});K.carpet(x,X+8,Y+44,88,34,{kind:'rug',col:'#A63A3F',col2:'#F0CF8E'})}],
 ['cloth: check, turned / stripe',(x,X,Y)=>{K.cloth(x,X+4,Y+6,42,62,{col:'#5C9BD8',pattern:'check',turn:9,shadow:true});K.cloth(x,X+58,Y+6,42,62,{col:'#F07F5A',pattern:'stripe',hem:'wave'})}],
 ['cloth: patch / dot, lace',(x,X,Y)=>{K.cloth(x,X+4,Y+6,42,62,{pattern:'patch',flare:2});K.cloth(x,X+58,Y+6,42,62,{col:'#F3EBDD',col2:'#E98AA2',pattern:'dot',hem:'lace',flare:3})}],
 ['curtain + windowFrame',(x,X,Y)=>{K.windowFrame(x,X+28,Y+12,48,42,{});K.curtain(x,X+28,Y+12,48,42,{pattern:'dot'})}],
 ['curtain: straight, one side',(x,X,Y)=>{K.curtain(x,X+16,Y+12,72,56,{col:'#8E2F42',tie:0,wide:.36,rod:'#D9A441'})}],
 ['windowFrame: round, arch, frost',(x,X,Y)=>{K.windowFrame(x,X+5,Y+8,26,26,{kind:'round'});K.windowFrame(x,X+42,Y+8,24,44,{kind:'arch'});K.windowFrame(x,X+77,Y+12,24,40,{bars:'grid',frost:1,col:'#C98350'})}],
 ['shelf',(x,X,Y)=>K.shelf(x,X+16,Y+2,72,76,{rows:3,shadow:true})],
 ['books',(x,X,Y)=>{K.box(x,X+2,Y+34,100,4,{});K.books(x,X+6,Y+8,92,26,{});K.box(x,X+2,Y+70,100,4,{});K.books(x,X+6,Y+50,60,20,{full:.9})}],
 ['frame',(x,X,Y)=>{K.frame(x,X+2,Y+4,44,34,{});K.frame(x,X+56,Y+2,28,38,{pic:'portrait',oval:true});K.frame(x,X+4,Y+46,40,28,{pic:'sea',col:'#6E8B5A',tilt:.05});K.frame(x,X+58,Y+46,26,32,{pic:'flower',col:'#F3EBDD'})}],
 ['plant: sword, fern',(x,X,Y)=>{K.plant(x,X+2,Y+8,44,68,{});K.plant(x,X+50,Y+14,54,62,{kind:'fern',pot:'#6FB7B2'})}],
 ['plant: ficus, geranium',(x,X,Y)=>{K.plant(x,X+4,Y+4,44,72,{kind:'ficus',pot:'#F3EBDD'});K.plant(x,X+56,Y+18,44,58,{kind:'geranium'})}],
 ['plant: palm, cactus, ivy',(x,X,Y)=>{K.plant(x,X,Y+8,54,68,{kind:'palm',pot:'#C98350'});K.plant(x,X+56,Y+38,20,38,{kind:'cactus'});K.plant(x,X+78,Y,28,70,{kind:'ivy',pot:'#E98AA2'})}],
 ['leaf, bush, grass',(x,X,Y)=>{for(let i=0;i<4;i++)K.leaf(x,X+6+i*24,Y+10,20,11,{rot:-.2+i*.15,col:['#5AA85C','#7E9460','#D9803A','#A63A3F'][i]});K.grass(x,X,Y+52,104,28,{flowers:'#F7C6D3'});K.bush(x,X+4,Y+26,52,34,{flowers:'#F58FB4'});K.bush(x,X+66,Y+30,30,30,{square:true})}],
 ['lamp: table, floor, pendant',(x,X,Y)=>{K.lamp(x,X+4,Y+36,26,40,{});K.lamp(x,X+36,Y+2,26,74,{kind:'floor',col:'#F4B6A0'});K.lamp(x,X+68,Y,34,40,{kind:'pendant',col:'#C93A57'})}],
 ['lamp: sconce, lantern, bulb',(x,X,Y)=>{K.lamp(x,X+6,Y+12,24,40,{kind:'sconce'});K.lamp(x,X+40,Y+20,24,42,{kind:'lantern'});K.lamp(x,X+76,Y,20,44,{kind:'bulb'})}],
 ['metal: steel, copper, brass',(x,X,Y)=>{K.metal(x,X+2,Y+8,30,50,{shadow:true,r:4});K.metal(x,X+38,Y+20,30,38,{copper:true,shadow:true,r:[3,3,12,12]});K.metal(x,X+74,Y+8,28,14,{col:'#D9A441',dir:'v',r:7});K.metal(x,X+74,Y+30,28,28,{col:'#EAF0F4',dull:true,ink:true,r:5})}],
 ['glass: jam, honey, empty',(x,X,Y)=>{K.glass(x,X+4,Y+24,26,40,{lid:'#D84B3E',liquid:'#B5304A',bits:'#8E1F3A',shadow:true});K.glass(x,X+38,Y+24,26,40,{lid:'#D9A441',liquid:'#E8A02E',level:.6,shadow:true});K.glass(x,X+72,Y+14,28,50,{shadow:true,r:8,ink:true})}],
 ['knit',(x,X,Y)=>{K.knit(x,X+4,Y+6,44,60,{stripe:'#FFF6E6'});K.knit(x,X+58,Y+6,44,60,{col:'#A63A3F',size:4,ink:true,r:8})}],
 ['log',(x,X,Y)=>K.log(x,X+8,Y,90,78,{ends:'lr'})],
 ['brick / concrete',(x,X,Y)=>{K.brick(x,X,Y,50,80,{});K.concrete(x,X+54,Y,50,80,{step:26})}],
 ['snow: drift, cap, field',(x,X,Y)=>{K.snow(x,X,Y+48,104,30,{kind:'field'});K.snow(x,X+2,Y+34,60,26,{});K.box(x,X+66,Y+16,34,30,{});K.snow(x,X+63,Y+4,40,18,{kind:'cap'})}],
 ['water: sea / pool',(x,X,Y)=>{K.water(x,X,Y,50,80,{});K.water(x,X+54,Y,50,80,{kind:'pool'})}],
 ['water: deep',(x,X,Y)=>K.water(x,X,Y,104,80,{kind:'deep'})]
];
SN.sheets.kit=()=>{const out={};
 for(const[name,bg,ink]of[['light','#F6E7D0','#4A1F3D'],['dark','#5A3B4C','#FFF6E6']])for(let part=0;part<2;part++){
  const l=cells.slice(part*16,part*16+16),c=document.createElement('canvas');c.width=COLS*CW*Z;c.height=Math.ceil(l.length/COLS)*CH*Z;const x=c.getContext('2d');x.scale(Z,Z);
  l.forEach(([t,fn],i)=>{const X=(i%COLS)*CW,Y=(i/COLS|0)*CH;x.fillStyle=x.createLinearGradient(0,Y,0,Y+CH);x.fillStyle=bg;x.fillRect(X-.2,Y-.2,CW+.4,CH+.4);
   const s=document.createElement('canvas');s.width=CW*Z;s.height=CH*Z;const g=s.getContext('2d');g.scale(Z,Z);g.save();const t0=performance.now();fn(g,6,6);g.restore();const ms=performance.now()-t0;
   x.drawImage(s,X,Y,CW,CH);x.fillStyle=ink;x.font='700 4.6px Rubik,sans-serif';x.fillText(t+'  ('+ms.toFixed(0)+' ms)',X+6,Y+CH-3)});
  out[name+(part+1)]=c}
 return out};
})(globalThis.SN);
