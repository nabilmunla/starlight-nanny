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
 const n=cells.length,t=Math.ceil(n/3);out.a=sheet(4,0,0,t,460);out.b=sheet(4,0,t,2*t,460);out.c=sheet(4,0,2*t,n,460);out.night=sheet(2,1,0,n,900);out.day=sheet(2,0,0,n,900);
 /* the shapes other places ask for, and what days 33 to 38 add */
 out.extra=(()=>{const Z=4,W=460,c=document.createElement('canvas');c.width=W*Z;c.height=208*Z;const x=c.getContext('2d'),q=SN.view.q;SN.view.q=Z;SN.spr.free('');x.scale(Z,Z);for(const y of[0,104]){K.wall(x,0,y,W,82,{col:'#F3E3CF',rail:0});K.boards(x,0,y+80,W,24,{col:'#C98F56'})}
  const put=(k,o,X,Y,z,S2)=>{const st=A.one(k,o);st.x=X;st.y=Y;A.draw(x,Object.assign({P:{id:'x',rooms:[{id:'x',x:0,y:0,w:400,h:100}],stations:z?{[st.id]:{size:z}}:{}},st:{},npc:[],vase:0,t:5,tod:0,m:{},spec:{n:9},dark:0,rain:0},S2),st,2.4)};
  put('bed',{id:'bedR'},34,92,[56,29]);put('bed',{id:'bedM',look:'dirty'},100,92,[56,29]);const was=A.sleepers;A.sleepers=true;put('bed',{id:'bedM',who:'max'},166,92,[56,29],{npc:[{id:'max',who:'max',asleep:1,bed:'bedM'}]});A.sleepers=was;put('wardrobe',{},222,92,[42,34]);put('wardrobe',{look:'open'},276,92,[42,34]);put('fridge',{look:'open'},330,92);put('fridge',{look:'open',room:'x'},390,92);
  put('fuse',{look:'off'},430,92);put('fuse',{look:'blink'},450,92);
  const row='dasha dasha dasha dasha dasha max gloria zoya zoya zoya zoya max dasha dasha gloria gloria max rex zoya'.split(' ');put('table',{},54,196,null,{m:{dumplings:{st:'need',got:['flour','filling'],row:[]}}});put('table',{},158,196,null,{m:{dumplings:{st:'make',got:[],row}}});put('line',{look:'in'},262,196);put('sideboard',{jars:4},342,196,[56,32]);put('fridge',{jars:3},392,196);put('vaseshelf',{jars:2},430,196);SN.view.q=q;SN.spr.free('');return c})();
 return out};
})(globalThis.SN);
