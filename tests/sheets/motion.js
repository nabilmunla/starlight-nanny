/* Machines in motion: eight moments, a tenth of a second apart, at 4 px a unit; then sleepers. */
(function(SN){'use strict';
const K=SN.kit,A=SN.stations;
SN.sheets.motion=()=>{const l=[['washer','run'],['dryer','run'],['stove','run'],['stove','foam'],['stove','done'],['coffee','run'],['warmer','run'],['warmer','done'],['fireplace','lit'],['tub','clean'],['dish','run'],['fridge','open']],Z=3,w=72,h=100,c=document.createElement('canvas');c.width=w*8*Z;c.height=h*(l.length+1)*Z;const x=c.getContext('2d'),q=SN.view.q;SN.view.q=Z;SN.spr.free('');x.scale(Z,Z);
 const S={P:{id:'x',stations:{}},st:{},npc:[],vase:0,t:5,m:{},spec:{n:9},dark:0,rain:0};
 l.forEach(([k,s],j)=>{K.wall(x,0,j*h,w*8,80,{col:'#BCDFE3',rail:14});K.boards(x,0,j*h+78,w*8,22,{col:'#D9A066'});for(let i=0;i<8;i++){const st=A.one(k,{look:s});st.x=i*w+w/2;st.y=j*h+92;st.t=st.d*(1-i/8);A.draw(x,S,st,3+i*.1)}});
 const Y=l.length*h;K.wall(x,0,Y,w*8,80,{col:'#BCDFE3',rail:14});K.boards(x,0,Y+78,w*8,22,{col:'#D9A066'});const was=A.sleepers;A.sleepers=true;[['bedM','max'],['bedR','ruby'],['crib','coco'],['bedP','gloria']].forEach(([id,who],i)=>{const k=id==='crib'?'crib':'bed',st=A.one(k,{id});st.x=i*w+w/2;st.y=Y+92;st.who=who;A.draw(x,{...S,npc:[{id:who,who,asleep:1,bed:id}],P:{id:'x',stations:{[id]:{size:id==='crib'?[38,42]:id==='bedP'?[54,64]:[36,64]}}}},st,1)});A.sleepers=was;SN.view.q=q;SN.spr.free('');return{strip:c}};
})(globalThis.SN);
