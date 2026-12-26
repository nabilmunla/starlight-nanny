/* Shared furniture, every state, on a wall and a floor: 4 px a unit by day and at dusk; at night smaller. */
(function(SN){'use strict';
const K=SN.kit,A=SN.stations;
SN.sheets.stations=()=>{const out={},cells=[];
 for(const k in A.states)for(const s of A.states[k]){if(k==='bed')for(const id of['bedM','bedR','bedP','bedZ'])cells.push([k,s,id]);else cells.push([k,s,k])}
 const wood=['#D9A066','#B97A4E'],wall=['#F0D9A2','#BCDFE3','#EBC3CF','#F2C3A4'];
 const sheet=(Z,tod,from,to,W)=>{const q=SN.view.q;SN.view.q=Z;SN.spr.free('');const l=cells.slice(from,to),pos=[];let X=0,Y=0;const H=104;
   for(const c of l){const w=Math.max(46,(A.size[c[0]]||[30])[0]+20)+(c[1]==='fallen'?70:0);if(X+w>W){X=0;Y+=H}pos.push([X,Y,w]);X+=w}
   const cv=document.createElement('canvas');cv.width=W*Z;cv.height=(Y+H)*Z;const x=cv.getContext('2d');x.scale(Z,Z);
   for(let y=0,i=0;y<Y+H;y+=H,i++){K.wall(x,0,y,W,82,{col:wall[i%4],rail:14});(i%3===2?K.tiles:K.boards)(x,0,y+80,W,24,i%3===2?{col:'#EDEFE8',col2:'#CFE3DF'}:{col:wood[i%2]})}
   l.forEach(([k,s,id],i)=>{const[a,b,w]=pos[i],st=A.one(k,{look:s,id});st.x=a+w/2;st.y=b+90;A.draw(x,{P:{id:k==='samovar'?'granny':k==='seat'||k==='kettle'?'train':'x',stations:{}},st:{},npc:[],vase:3,t:5,tod,m:{},spec:{n:9},dark:0,rain:0},st,2.3+i*.37)});
   if(tod){x.globalCompositeOperation='multiply';x.fillStyle=SN.light.at(tod).amb;x.fillRect(0,0,W,Y+H);x.globalCompositeOperation='source-over'}
   l.forEach(([k,s,id],i)=>{const[a,b,w]=pos[i];x.fillStyle=tod>.8?'#fff':'#4A1F3D';x.font='700 5px Rubik,sans-serif';x.textAlign='center';x.fillText((id===k?k:id)+' '+s,a+w/2,b+101)});
   SN.view.q=q;SN.spr.free('');return cv};
 const n=cells.length,t=Math.ceil(n/3);out.a=sheet(4,0,0,t,460);out.b=sheet(4,0,t,2*t,460);out.c=sheet(4,0,2*t,n,460);out.night=sheet(2,1,0,n,900);
 return out};
})(globalThis.SN);
