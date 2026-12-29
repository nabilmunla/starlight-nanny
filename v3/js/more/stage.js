/* What the houses 5 to 8 show beside furniture and people: fog and what shines through it, the wave, gangways that open, the hare, the way to a place on the
   floor; and what is said and thrown about when something of js/more/rules.js happens. Hooks of render.js: SN.render.add. ARCHITECTURE 5.1. */
(function(SN){'use strict';
const R=SN.render,V=SN.cam,P=SN.P,T=SN.tune,X=SN.fx,TAU=Math.PI*2,{sin,cos,min,max,hypot,PI}=Math,clamp=SN.clamp,U=33.94;
const SIDE={N:[0,-1],E:[1,0],S:[0,1],W:[-1,0]},VIOLET='#7A4FD0',TURQ='#19A7BE',RED='#D2453B';

/* ================= fog =================
   One small picture over the house: white, with a hole round her and round every lamp that burns; where she has been it is thinner. What she knows of
   shows through pale; lamps, dust clouds and whoever calls shine through always */
const F=6,small={c:null,x:null},map={c:null,x:null,n:-1};
let far=0,at=0,of=null;
const hole=()=>SN.spr('veil/hole',128,128,64,64,x=>{const g=x.createRadialGradient(0,0,0,0,0,63);g.addColorStop(0,'#000');g.addColorStop(.72,'#000');g.addColorStop(.86,'rgba(0,0,0,.55)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(-64,-64,128,128)},1);
const O={a:1,sx:1,sy:1};
/* r cells round a point of the floor, lifted a little: people and lamps stand upright */
const cut=(x,gx,gy,r,a=1)=>{O.a=a;O.sx=r*U/60;O.sy=(r*U/2+12)/60;SN.put(x,hole(),(gx-gy)*24,(gx+gy)*12-12,O)};
const puff=()=>SN.spr('veil/puff',128,128,64,64,x=>{const g=x.createRadialGradient(0,0,0,0,0,62);g.addColorStop(0,'rgba(255,255,255,.75)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(-64,-64,128,128)},1);
/* does she see this point now? */
function sees(S,gx,gy){const v=S.veil,n=S.n;if(hypot(gx-n.x,gy-n.y)<far*.8)return true;for(const id of v.lamps)if(S.f[id].state==='lit'){const o=SN.house.byId[id];if(hypot(gx-o.x-.5,gy-o.y-.5)<v.lamp*.8)return true}return false}
function been(S){const c=S.veil.cells,H=SN.house;if(!map.c){map.c=document.createElement('canvas');map.x=map.c.getContext('2d')}if(map.c.width!==H.W||map.c.height!==H.D){map.c.width=H.W;map.c.height=H.D;map.n=-1}
  let n=0;for(let i=0;i<c.length;i++)n+=c[i];if(n===map.n&&of===S)return;map.n=n;const d=map.x.createImageData(H.W,H.D);for(let i=0;i<c.length;i++)d.data[i*4+3]=c[i]?255:0;map.x.putImageData(d,0,0)}
function fog(x,S,clock){const v=S.veil,cw=Math.round(V.vw*V.dpr),ch=Math.round(V.ch*V.dpr),w=Math.ceil(cw/F)+1,h=Math.ceil(ch/F)+1;
  if(of!==S){far=v.r;map.n=-1}been(S);const dt=of===S?clamp(clock-at,0,.1):0;of=S;at=clock;far+=(v.r-far)*(SN.calm?1:1-Math.exp(-dt*(v.r>far?3.2:1.6)));
  if(!small.c){small.c=document.createElement('canvas');small.x=small.c.getContext('2d')}if(small.c.width!==w||small.c.height!==h){small.c.width=w;small.c.height=h}
  const y=small.x,on=V.on;y.setTransform(1,0,0,1,0,0);y.globalCompositeOperation='copy';y.globalAlpha=1;y.fillStyle='rgba(226,234,239,.93)';y.fillRect(0,0,w,h);V.on=false;
  y.setTransform(V.K/F,0,0,V.K/F,V.OX/F,V.OY/F);y.globalCompositeOperation='source-atop';const t=SN.calm?0:clock;for(let i=0;i<9;i++){const u=((i*.37+t*(.008+i%3*.003))%1+1)%1;O.a=.8;O.sx=2.4+i%3*.5;O.sy=.9+i%2*.3;SN.put(y,puff(),-720+u*1640,-130+i*92+sin(t*.2+i*2)*14,O)}
  y.globalCompositeOperation='destination-out';y.imageSmoothingEnabled=true;y.globalAlpha=.3;y.save();y.transform(24,12,-24,12,0,0);y.drawImage(map.c,0,0);y.restore();y.globalAlpha=1;
  cut(y,S.n.x,S.n.y,far);for(const id of v.lamps)if(S.f[id].state==='lit'){const o=SN.house.byId[id];cut(y,o.x+.5,o.y+.5,v.lamp)}
  V.on=on;x.setTransform(1,0,0,1,0,0);x.imageSmoothingEnabled=true;x.drawImage(small.c,0,0,w*F,h*F);R.units();
  /* warm light in it, where a lamp burns */
  x.globalCompositeOperation='lighter';for(const id of v.lamps)if(S.f[id].state==='lit'){const o=SN.house.byId[id];O.a=.36+(SN.calm?0:.05*sin(clock*5+o.x));O.sx=O.sy=1.5;SN.put(x,warm(),(o.x-o.y)*24,(o.x+o.y+1)*12-34,O)}x.globalCompositeOperation='source-over';
  /* what shines through */
  for(const id of v.lamps)if(S.f[id].state!=='lit'){const o=SN.house.byId[id];if(!sees(S,o.x+.5,o.y+.5)){x.globalAlpha=.8;R.box(S,id);x.globalAlpha=1}}
  for(const o of SN.house.f){const f=S.f[o.id];if(o.open||v.lamps.includes(o.id)||sees(S,o.x+o.w/2,o.y+o.d/2))continue;if(f.ask)R.box(S,o.id);else if(f.dirty&&!R.unseen(S,'f',o.id)||f.next){x.globalAlpha=.42;R.box(S,o.id);x.globalAlpha=1}}
  for(const i of S.items)if(!sees(S,i.x,i.y)&&!R.unseen(S,'item',i.id)){x.globalAlpha=.55;R.lay(x,i,S.q.some(r=>r.id===i.id),clock);x.globalAlpha=1}
  for(const p of S.ppl)if(p.dust&&!sees(S,p.x,p.y))SN.items.dust(x,(p.x-p.y)*24,(p.x+p.y)*12-32,p.dust.t/p.dust.sec,clock)}
const warm=()=>SN.spr('veil/warm',150,150,75,75,x=>{const g=x.createRadialGradient(0,0,2,0,0,74);g.addColorStop(0,'rgba(255,190,90,.6)');g.addColorStop(.3,'rgba(255,170,80,.26)');g.addColorStop(1,'rgba(255,150,60,0)');x.fillStyle=g;x.fillRect(-75,-75,150,150)},1);

/* ================= the wave =================
   before it comes, everything loose shows where it will go; then the ship leans over and comes back */
function lean(S,o){const w=S.wave;if(!w)return;const[a,b]=SIDE[w.to],X=(a-b)*.8,Y=(a+b)*.45,k=w.state==='warn'?-1.6*sin(w.t*2.1)*min(1,w.t/2):11*sin(w.t*2.7)*Math.exp(-w.t*.9)*(w.t<w.sec?1:0);o[0]+=X*k;o[1]+=Y*k}
const chevron=(x,X,Y,dx,dy,k)=>{const n=[-dy*.5,dx*.5];x.beginPath();x.moveTo(X-dx*k+n[0]*2*k,Y-dy*k+n[1]*2*k);x.lineTo(X+dx*k,Y+dy*k);x.lineTo(X-dx*k-n[0]*2*k,Y-dy*k-n[1]*2*k)};
function slides(x,S,clock){const w=S.wave;if(!w||w.state!=='warn')return;const[a,b]=SIDE[w.to],l=hypot((a-b)*24,(a+b)*12),dx=(a-b)*24/l,dy=(a+b)*12/l,on=min(1,w.t*3);x.lineCap=x.lineJoin='round';
  for(const i of S.items){if(!T.shove.kinds.includes(i.k)||i.afloat||R.unseen(S,'item',i.id))continue;const X=(i.x-i.y)*24,Y=(i.x+i.y)*12;for(let j=0;j<2;j++){const u=SN.calm?.4:(clock*1.3+j*.5)%1,d=20+u*22;x.globalAlpha=on*sin(u*PI);chevron(x,X+dx*d,Y+dy*d,dx,dy,7.5);x.strokeStyle='#1C4F78';x.lineWidth=7;x.stroke();x.strokeStyle='#FFFFFF';x.lineWidth=3.8;x.stroke()}}x.globalAlpha=1}
/* water comes over the rail of that side */
const RAIL={S:[[.5,12.3,23,12.3],[1,21.3,20,21.3]],E:[[28.2,4,28.2,8],[25,10.3,27,10.3],[20.3,14,20.3,21]],N:[[1,13.7,20,13.7],[24,.8,27,2]],W:[[.7,14,.7,21]]};
function splash(to){for(const[a,b,c,d]of RAIL[to]||[]){const n=Math.ceil(hypot(c-a,d-b)*1.3);for(let i=0;i<n;i++){const u=(i+.5)/n,p=P(a+(c-a)*u,b+(d-b)*u,-6);X.add('drop',p[0],p[1],{n:2,spread:8,over:.35,s:1.4,v:60});if(i%2)X.add('puff',p[0],p[1]+6,{n:1,spread:8,over:.3,s:.9,col:'#F2FBFF'})}}}

/* ================= gangways ================= */
const room=id=>SN.house.rooms.find(r=>r.id===id);
function ends(x,S,clock){for(const id in S.gates){const g=S.gates[id],r=room(id);if(g.state==='down'||!r)continue;const lit=SN.calm||sin(clock*8)>0,shut=g.state==='up';
    for(const y of[r.y0-.42,r.y1+1.06])for(let i=0;i<4;i++){const a=r.x0+i*.5,p=[P(a,y),P(a+.5,y),P(a+.5,y+.36),P(a,y+.36)];x.beginPath();p.forEach((q,j)=>x[j?'lineTo':'moveTo'](...q));x.closePath();x.fillStyle=(i%2)===(lit||shut?1:0)?RED:'#FFFFFF';x.fill();x.strokeStyle='#5E1A20';x.lineWidth=.8;x.stroke()}}}
const B={ring:0,col:'',hop:-1};
function gates(x,S){for(const id in S.gates){const g=S.gates[id],r=room(id);if(g.state==='down'||!r)continue;const p=P((r.x0+r.x1+1)/2,(r.y0+r.y1+1)/2,30),a=R.cssX(p[0]),b=R.cssY(p[1]);if(a<-20||a>V.vw+20||b<20||b>V.play+20)continue;B.ring=g.sec?clamp(g.t/g.sec,0,1):0;B.col=g.state==='up'?TURQ:RED;SN.items.badge(x,a,b,'gate',B)}
  const w=S.wave;if(w&&w.state==='warn'){B.ring=w.t/w.sec;B.col='#2F7FC4';SN.items.badge(x,V.vw/2,V.top+34,'wave',B)}}

/* ================= somebody comes out of the sacks ================= */
const hare={who:'hare',x:0,y:0,a:1.1,z:0,ph:0,mv:0,anim:'idle',path:[],hold:null,job:null,seat:null,dust:null,ask:null};
function people(S,line,n){const h=S.hunt;if(!h||!h.found||h.t<.25)return n;const o=SN.house.byId[h.at],u=clamp((h.t-.25)/.75,0,1),e=u*u*(3-2*u),t=h.t;hare.x=o.x+.6+(o.w+.05)*e;hare.y=o.y+.9+.55*e;hare.z=u<1?20*(1-e)+sin(u*PI)*26:0;hare.ph=t*9;hare.anim=u<1?'run':t<7?'ticket':(t%9)<2.4?'wave':'idle';hare.a=u<1?.5:1;line[n++]=hare;return n}

/* ================= there she goes: the place on the floor she was sent to ================= */
function goal(x,S,clock){for(const r of S.q)if(r.type==='cell'){const c=r.id.split(','),p=P(+c[0]+.5,+c[1]+.5),k=SN.calm?1:1+.12*sin(clock*6);x.beginPath();x.ellipse(p[0],p[1],15*k,7.5*k,0,0,TAU);x.strokeStyle='#1C4F78';x.lineWidth=5;x.stroke();x.strokeStyle='#FFE28A';x.lineWidth=2.6;x.stroke();x.fillStyle='#FFE28A';for(const s of[-1,1]){x.beginPath();x.ellipse(p[0]+s*4,p[1]+s*1.4,3.4,1.9,.46,0,TAU);x.fill();x.strokeStyle='#6A4406';x.lineWidth=.9;x.stroke()}}}

R.add({lean,floor(x,S,clock){ends(x,S,clock);slides(x,S,clock);goal(x,S,clock)},people,air(x,S,clock){if(S.veil&&S.veil.kind==='fog')fog(x,S,clock)},signs:gates});

/* ================= what is said and thrown where ================= */
const{at:put,head,on,word}=X,t=k=>SN.t('fx.'+k),big=(d,k,p,col,o)=>word(t(k),p[0],p[1],Object.assign({big:1,col},o));
Object.assign(X.CALM,{gong:['fx.gong','#FFD23A','note',1]});
Object.assign(X.WISH,{claim:['conf','#FFB81E']});
Object.assign(X.TRAIL,{goat:['puff','#FFFFFF','#FFB81E']});
const MARK=['#FFC72E','#4FA3E8','#5CC46A'];
on('haul',d=>{const p=put(d,d.ref);if(d.state==='out'){X.add('glint',p[0],p[1]+16,{n:5,spread:14});return}X.add('star',p[0],p[1]+14,{n:4+d.n*2,spread:16,over:.3,col:d.k==='parcel'?MARK[d.v]:null});
  if(d.k==='letter'){X.add('drop',p[0],p[1]+10,{n:6,spread:18});word(t('stow'),p[0],p[1]-34,{big:!d.left,col:'#4FC9F0'})}else if(d.n>1||!d.left)word(t('stow'),p[0],p[1]-34,{big:!d.left,col:MARK[d.v]})});
on('done',d=>{if(d.kind!=='letter')return;const p=P(d.at?d.at[0]:d.S.n.x,d.at?d.at[1]:d.S.n.y,-30);X.add('drop',p[0],p[1],{n:9,spread:10,v:56});const q=head(d);word(t('letter'),q[0],q[1],{col:'#4FC9F0'})});
on('tail',d=>{if(d.state==='join'){if(d.k==='duck'){const l=d.S.tail[d.S.tail.length-1],p=P(l.x,l.y,18);X.add('heart',p[0],p[1],{n:3,spread:8});word(t('duck'),p[0],p[1]-14,{col:'#FFD23A',say:0})}else{const p=head(d);X.add('leaf',p[0],p[1]+30,{n:6,spread:20})}return}
  const p=put(d,d.ref);if(d.k==='duck'){X.add('drop',p[0],p[1]+20,{n:4+d.n*2,spread:26,over:.6});if(d.all){X.add('conf',p[0],p[1],{n:22,spread:34});X.add('heart',p[0],p[1]+10,{n:9,spread:26,over:.8})}big(d,d.all?'ducks':'duck',[p[0],p[1]-40],'#FFD23A')}
  else X.add('grain',p[0],p[1]+30,{n:12,spread:20,col:'#E9C46A'})});
on('munch',d=>{const p=P(d.x,d.y,8);X.add('grain',p[0],p[1],{n:9,spread:10,s:1.3,col:'#FFFFFF'});word(t('munch'),p[0],p[1]-22,{col:'#FFB81E'});word('+'+d.pts,p[0],p[1]-4,{pts:1})});
on('wave',d=>{if(d.state!=='roll')return;splash(d.to);const p=head(d,96);big(d,'wave',p,'#4FC9F0',{keep:1})});
on('lamp',d=>{const p=put(d,d.ref);X.add('star',p[0],p[1]+10,{n:9,spread:14,col:'#FFE28A'});X.add('ring',p[0],p[1]+50,{s:130,col:'#FFE9A8'});word(t('lamp'),p[0],p[1]-20,{big:!d.left,col:'#FFD23A'})});
on('call',d=>{if(d.kind!=='gong'||d.state!=='ok')return;const p=put(d,d.ref);for(let i=0;i<5;i++)X.add('ring',p[0],p[1]+10,{s:90+i*110,delay:i*.16,col:'#FFF3B8'})});
on('gate',d=>{if(d.state==='warn')return;const r=room(d.id),p=P((r.x0+r.x1+1)/2,(r.y0+r.y1+1)/2,20);X.add('drop',p[0],p[1]+20,{n:8,spread:20});if(d.id===Object.keys(d.S.gates)[0]){const q=head(d,92);word(t(d.state==='up'?'gateup':'gatedown'),q[0],q[1],{col:d.state==='up'?'#FF9A5A':'#4FD46E',keep:1,sec:1.7})}});
on('order',d=>{const p=head(d,92);if(d.state==='ok'){big(d,'order',p,'#FFD23A',{keep:1,delay:.25});X.add('star',p[0],p[1],{n:12,spread:40})}else if(d.state==='new'){/* the captain calls it out herself */const o=d.S.aim.list[d.i],q=R.at(d.S,{type:'who',id:'dusya'});if(q)word(o.of+'!',q[0],q[1]-8,{icon:o.icon,col:'#FFD23A',delay:1,sec:1.8})}
  else if(d.state==='ease')word(t('ease'),p[0],p[1],{col:'#4FD46E',keep:1,delay:.2});
  else if(d.state==='glint'){const q=put(d,{type:'f',id:d.S.aim.chest});X.add('glint',q[0],q[1]+10,{n:16,spread:26,over:1,s:1.4})}
  else if(d.state==='chest'){const q=put(d,d.ref);X.add('conf',q[0],q[1],{n:30,spread:30,over:.4});X.add('glint',q[0],q[1]-6,{n:16,spread:34,over:1.2,s:1.4});big(d,'chest',[q[0],q[1]-46],'#FFD23A');word('+'+d.coins,q[0],q[1]-16,{icon:'chest',col:'#FFC21E',delay:.5,sec:1.8})}});
on('hunt',d=>{const p=put(d,d.ref);for(const id of d.gone||[]){const q=put(d,{type:'f',id});X.add('puff',q[0],q[1]-22,{n:10,spread:10,col:'#E9E2F4'})}
  if(d.state==='clue')big(d,'clue',[p[0],p[1]-30],'#B58CFF');else if(d.state==='nobody')word(t('nobody'),p[0],p[1]-20,{col:'#B9B0CC'});else{X.add('conf',p[0],p[1],{n:26,spread:30,over:.3});X.add('puff',p[0],p[1]+10,{n:10,spread:18});big(d,'hare',[p[0],p[1]-44],'#FFB81E',{sec:2})}});
})(globalThis.SN=globalThis.SN||{});
