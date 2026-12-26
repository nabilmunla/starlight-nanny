/* Scenes and photographs: the player. The staging itself is in part1.js and part2.js.

   SN.scene.play(id,done,{panel,t})   shows SN.scenes[id]; a tap turns the page, "Skip" ends it at any moment.
                                      done() is called exactly once. An id without a staging is over at once.
                                      Ids m1..m6 are memories, their words are mem.<id>.<n>. panel (from 1) and t: for tests
   SN.scene.photo(x,id,w,h,{full})    one of SN.photos; full 0 = the official crop, 1 = slid over to Dasha
   SN.scene.still(id,n,{q,t}) -> canvas   one panel without the page round it, for sheets and tests
   SN.scene.stop()                    closes whatever is playing without calling done
   SN.scene.lib                       brushes and set pieces for stagings, see the lower half of this file

   A panel. The picture is 400 x 460 units; paint from -14 to 414 and from -14 to 474, the camera moves.
     back   {place,at:[x,y],zoom,variant,hide:[ids],st:{id:{...}},S:{...},live:1}   a piece of a place, unlit; x,y is its middle
            {paint:fn(x) | [fn,...]}   painted once; an array is painted in slices behind the panel before it
     tod    hour for a place, or for lib.air when painting
     light  {amb,pools:[[x,y,r,col,a]],glow:[[x,y,r,col,a,flicker]],vig}   amb multiplies everything, pools lift it again, glow is added
     cast   [{who,x,y,k,dir,anim,face,hold,tool,outfit,look,from:[x,y],at,dur,go,z,rot,clip:[x,y,w,h],when,...}]   whatever SN.cast.draw
            or SN.animals.draw takes. Every value may be a function of T. who:'dashaBack' = seen from behind
     props  [{draw(x,T),x,y,z,when}]   x,y = where 0,0 is; sorted with the people by z or y
     front  fn(x)      painted once, soft, nearest to the eye: it moves more than the rest
     live(x,T)         every frame, behind the people        over(x,T)   every frame, on top, unlit
     move   {pan:[dx,dy],zoom,at:[x,y],dur}     dim(T) 0..1  the light goes out    mem 1  a memory: the edges melt into the paper
     fx 'rain'|'snow'|'dust'|'petals'|'leaves'  sfx 'name' | [[seconds,'name',{v}],...]   loop 'rain'   music 'tender'
     delay  seconds before the first line    wait  seconds before a tap counts    still  the moment tests look at
     style  by itself from who speaks: letter, note, telegram, speech
   T = {t, line (who is speaking now, or -1), n (lines so far), said, calm, l(i) seconds since line i began or -1} */
(function(SN){'use strict';
const K=SN.kit,{lin,rad,path,rd,rr,el,soft,contact,inside,grain,shape}=K,{dk,lt,mix,alpha:al,clamp,lerp}=SN,INK=SN.INK,TAU=Math.PI*2,{sin,cos,min,max,abs,PI}=Math;
const W=400,H=460,M=14;
SN.scenes=SN.scenes||{};SN.photos=SN.photos||{};
SN.text({'scene.skip':['Пропустить','Skip'],'scene.next':['Дальше','Next']});
const word=k=>SN.t(k);

/* ================= painting a panel ================= */
const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=max(1,Math.round(w));c.height=max(1,Math.round(h));return c};
function layer(q){const c=canvas((W+2*M)*q,(H+2*M)*q),x=c.getContext('2d');x.scale(q,q);x.translate(M,M);return[c,x]}
const drop=c=>{if(c)c.width=c.height=0};

/* the light of a painted panel, or an addition to the light of a place */
function paintLight(j,g){const p=j.p,l=p.light||{},x=j.map.getContext('2d'),y=j.glow.getContext('2d');
  const on=(c,s)=>c.setTransform(s,0,0,s,M*s,M*s);on(x,.5);on(y,.5);
  if(l.amb){x.globalCompositeOperation='multiply';x.fillStyle=l.amb;x.fillRect(-M,-M,W+2*M,H+2*M)}
  /* lamplight replaces the blue of the evening, daylight and moonlight are added to it */
  const warm=c=>parseInt(c.slice(1,3),16)-parseInt(c.slice(5,7),16)>70;
  for(const[X,Y,r,c,a,o]of l.pools||[]){x.globalCompositeOperation=o||(warm(c)?'source-over':'screen');x.globalAlpha=a==null?1:a;x.fillStyle=rad(x,X,Y,r,[0,c],[.42,al(c,.55)],[.72,al(c,.18)],[1,al(c,0)]);x.fillRect(X-r,Y-r,2*r,2*r)}
  x.globalAlpha=1;const v=l.vig==null?.34:l.vig;x.globalCompositeOperation='multiply';x.fillStyle=x.createRadialGradient(W/2,H*.48,W*.36,W/2,H*.48,W*.8);x.fillStyle.addColorStop(0,'rgba(84,54,110,0)');x.fillStyle.addColorStop(1,`rgba(84,54,110,${v})`);x.fillRect(-M,-M,W+2*M,H+2*M);x.globalCompositeOperation='source-over'}

function cropSteps(j){const p=j.p,b=p.back,base=SN.places[b.place],P=b.variant&&SN.places[b.place+'-'+b.variant]||base,A=P.art||base.art,z=b.zoom||2,q=j.q;
  const r={x:b.at[0]-(W/2+M)/z,y:b.at[1]-(H/2+M)/z,w:(W+2*M)/z,h:(H+2*M)/z},to=(x,s)=>x.setTransform(s*z,0,0,s*z,-r.x*s*z,-r.y*s*z);
  const st={},rooms={};for(const id in P.stations){const d=P.stations[id];st[id]=Object.assign({id,type:'station',k:d.kind,x:d.x,y:d.y,room:d.room,state:'idle',n:0,t:0,d:0,dirty:0,ring:0,bubble:null},b.st&&b.st[id])}for(const m of P.rooms)rooms[m.id]={n:0,shineAt:-99,warm:b.warm||0};
  const S=j.S=Object.assign({id:'still',still:1,P,t:9,tod:p.tod||0,phase:'day',rnd:SN.rng(1),n:{x:-900,y:0,dir:1,hidden:1},who:'dasha',q:[],items:[],npc:b.npc||[],pops:[],st,rooms,stats:{},m:{},dark:0,tilt:0,rain:0,spec:{x:{}},home:{},tools:{},vase:0},b.S),L=SN.light.at(S.tod);
  let tmp,tx;const opt={variant:P.variant||null,rnd:SN.rng(P.base||P.id),low:0},hit=(m,g=6)=>m.x-g<r.x+r.w&&m.x+m.w+g>r.x&&m.y-g<r.y+r.h&&m.y+m.h+g>r.y,room=n=>P.rooms.find(m=>m.id===n);
  const seen=f=>{const m=room(f.name);return m?hit(m):f.name==='roof'?r.y<60:/^(street|garden)$/.test(f.name)?r.y+r.h>556:true};
  const S1=[()=>{tmp=canvas(j.base.width,j.base.height);tx=tmp.getContext('2d');to(tx,q)}];
  for(const f of (A.parts||[A.base]).filter(seen))S1.push(()=>{tx.save();f.call(A,tx,opt);tx.restore()});
  S1.push(()=>{const x=j.base.getContext('2d');to(x,q);SN.light.build(S,P,0);if(A.sky)A.sky(x,S,L,0);x.setTransform(1,0,0,1,0,0);x.drawImage(tmp,0,0);drop(tmp);to(x,q);if(A.live)A.live(x,S,0);
    const l=[],no=b.hide||[];for(const id in st)if(!no.includes(id)&&st[id].x>r.x-60&&st[id].x<r.x+r.w+60)l.push([P.stations[id].z||st[id].y,()=>SN.stations.draw(x,S,st[id],0)]);
    for(const t of A.props||[])if(!no.includes(t.id)&&(!t.when||t.when(S))&&t.x>r.x-60&&t.x<r.x+r.w+60)l.push([t.z||t.y,()=>{x.save();x.translate(t.x,t.y);t.paint(x,opt);x.restore()}]);
    l.sort((a,b)=>a[0]-b[0]);for(const[,f]of l)f()});
  if(A.front&&String(A.front).replace(/\s/g,'').length>18&&b.front!==0)S1.push(()=>{j.over=canvas(j.base.width,j.base.height);const x=j.over.getContext('2d');to(x,q);A.front(x,opt)});
  S1.push(()=>{const m=j.map.getContext('2d'),g=j.glow.getContext('2d');to(m,.5);SN.light.build(S,P,0);SN.light.multiply(m,S,P);to(g,.5);SN.light.glow(g,S,P,0);SN.light.drop();if(A.drop&&!(SN.flow&&SN.flow.S&&SN.flow.S.P===P))A.drop()});
  j.to=(x,s)=>{x.scale(z,z);x.translate(-b.at[0],-b.at[1]);x.translate(W/2/z,H/2/z)};j.live=b.live&&A.live;return S1}

function job(p,q){const j={p,q,steps:[],over:null,front:null,used:0};[j.base]=layer(q);[j.map]=layer(.5);[j.glow]=layer(.5);
  for(const[c,f]of[[j.map,'#fff'],[j.glow,'#000']]){const x=c.getContext('2d');x.save();x.setTransform(1,0,0,1,0,0);x.fillStyle=f;x.fillRect(0,0,c.width,c.height);x.restore()}
  const b=p.back||{};j.steps=b.place&&SN.places[b.place]&&(SN.places[b.place].art||{}).base?cropSteps(j):[].concat(b.paint||b.or||(x=>{x.fillStyle='#8C7A9A';x.fillRect(-M,-M,W+2*M,H+2*M)})).map(f=>()=>{const x=j.base.getContext('2d');x.save();f(x);x.restore()});
  if(p.front)j.steps.push(()=>{const s=q*.62;[j.front]=layer(s);const x=j.front.getContext('2d');p.front(x)});
  j.steps.push(()=>paintLight(j));return j}
const done=j=>{while(j.steps.length)j.steps.shift()();return j};
const free=j=>{if(j)for(const k of['base','map','glow','over','front'])drop(j[k])};

/* ---------- one frame ---------- */
const val=(v,T)=>typeof v==='function'?v(T):v,RAW={draw:1};
function actor(x,c,T,p){if(c.when&&!c.when(T))return;const o={},t=T.t;for(const n in c)o[n]=RAW[n]?c[n]:val(c[n],T);
  let X=o.x,Y=o.y,k=o.k||2.2;const a=o.at||0,d=o.dur||1.4;
  if(o.from){const u=clamp(((T.calm?T.rest:t)-a)/d,0,1),e=o.ease?SN.ease[o.ease](u):u<.8?u*1.111:1-(1-u)*(1-u)*2.775;const F=o.from,D=Math.hypot(X-F[0],Y-F[1]);X=lerp(F[0],X,min(1,e));Y=lerp(F[1],Y,min(1,e));if(u<1&&t>=a){o.ph=D*min(1,e)/(7*k);o.anim=o.go||'walk';o.mv=1}else if(t<a&&o.before)o.anim=o.before}
  o.k=k;o.t=(o.t0||0)+(o.t==null?t+3:o.t);o.clock=o.t;if(o.talk==null&&T.line>=0&&T.who===(o.voice||c.who))o.talk=true;delete o.from;delete o.at;delete o.when;delete o.clip;
  x.save();if(c.clip){const q=val(c.clip,T);x.beginPath();x.rect(q[0],q[1],q[2],q[3]);x.clip()}if(o.a!=null)x.globalAlpha=o.a;if(o.rot){x.translate(X,Y);x.rotate(o.rot);x.translate(-X,-Y)}
  if(o.sx||o.sy){x.translate(X,Y);x.scale(o.sx||1,o.sy||1);x.translate(-X,-Y)}
  if(c.who==='dashaBack')back(x,X,Y,k,o);else if(SN.animals.is(c.who))SN.animals.draw(x,c.who,X,Y,o);else if(o.disguise)SN.cast.disguise(x,o.disguise,X,Y,{...o,anim:o.anim||'idle',eyes:o.eyes==null?1:o.eyes});else SN.cast.draw(x,c.who,X,Y,o);x.restore()}
function frame(j,x,T){const p=j.p,q=j.q,m=p.move||{},D=m.dur||16,u=T.calm?0:clamp(T.t/D,0,1),e=1-(1-u)*(1-u),z=lerp(1,m.zoom==null?1.04:m.zoom,e),at=m.at||[W/2,H/2],pan=m.pan||[0,0];
  const cam=d=>{const Z=1+(z-1)*d;x.setTransform(q*Z,0,0,q*Z,q*(at[0]*(1-Z)-pan[0]*e*d),q*(at[1]*(1-Z)-pan[1]*e*d))};
  x.globalAlpha=1;x.globalCompositeOperation='source-over';cam(1);x.drawImage(j.base,-M,-M,W+2*M,H+2*M);
  if(j.live){x.save();j.to(x);j.S.t=T.t;j.live(x,j.S,T.t);x.restore()}
  if(p.live){x.save();p.live(x,T);x.restore()}
  const l=j.list||(j.list=(p.cast||[]).map(c=>({c,z:c.z,y:c.y})).concat((p.props||[]).map(c=>({p:c,z:c.z,y:c.y}))));
  for(const i of l)i.o=i.z!=null?val(i.z,T):val(i.y,T)||0;l.sort((a,b)=>a.o-b.o);
  for(const i of l){if(i.c){actor(x,i.c,T,p);continue}if(i.p.when&&!i.p.when(T))continue;x.save();x.translate(val(i.p.x,T)||0,val(i.p.y,T)||0);i.p.draw(x,T);x.restore()}
  if(j.over)x.drawImage(j.over,-M,-M,W+2*M,H+2*M);
  if(p.fx&&FX[p.fx].under)FX[p.fx].draw(x,T);
  if(j.front){cam(1.9);x.drawImage(j.front,-M,-M,W+2*M,H+2*M)}
  cam(1);x.imageSmoothingEnabled=true;x.globalCompositeOperation='multiply';x.drawImage(j.map,-M,-M,W+2*M,H+2*M);
  if(p.dim){const a=val(p.dim,T);if(a>0){x.globalAlpha=a;x.fillStyle=p.dimCol||'#3a3568';x.fillRect(-M,-M,W+2*M,H+2*M);x.globalAlpha=1}}
  x.globalCompositeOperation='screen';if(p.back&&p.back.place||(p.light&&p.light.baked)){x.globalAlpha=p.dim?1-val(p.dim,T):1;x.drawImage(j.glow,-M,-M,W+2*M,H+2*M)}
  for(const[X,Y,r,c,a,f]of(p.light&&p.light.glow)||[]){const g=K.glow(64,c),b=val(a,T);x.globalAlpha=clamp((b==null?.6:b)*(1+(f==null?.05:f)*sin(T.t*7.3+X)*sin(T.t*3.1+Y)),0,1);SN.put(x,g,X,Y,{sx:r/64,sy:r/64})}
  x.globalAlpha=1;x.globalCompositeOperation='source-over';if(p.fx&&!FX[p.fx].under)FX[p.fx].draw(x,T);
  if(p.over){x.save();p.over(x,T);x.restore()}
  if(p.mem){x.setTransform(q,0,0,q,0,0);x.fillStyle=j.haze||(j.haze=(()=>{const g=x.createRadialGradient(W/2,H/2,150,W/2,H/2,300);for(const[o,a]of[[0,0],[.35,.12],[.62,.6],[.85,.97],[1,1]])g.addColorStop(o,`rgba(251,240,220,${a})`);return g})());x.save();x.translate(W/2,H/2);x.scale(1,1.08);x.translate(-W/2,-H/2);x.fillRect(-20,-40,W+40,H+80);x.restore()}x.setTransform(1,0,0,1,0,0)}

/* ================= weather ================= */
const FX={
  rain:{draw(x,T){const s=SN.spr('scene/rain',220,240,0,0,g=>{const R=SN.rng(5);g.lineCap='round';for(let i=0;i<74;i++){const a=R()*220,b=R()*240,l=10+R()*16,w=.5+R()*.8;for(const[ox,oy]of[[0,0],[220,0],[0,240],[0,-240]]){g.strokeStyle=`rgba(214,230,255,${.22+R()*.3})`;g.lineWidth=w;g.beginPath();g.moveTo(a+ox,b+oy);g.lineTo(a+ox-l*.18,b+oy+l);g.stroke()}}},1.6);
    for(const[k,v,a]of[[1,420,.9],[1.7,620,.55]]){const t=T.calm?0:T.t,ox=((-t*v*.18)%(220*k)+220*k)%(220*k),oy=(t*v)%(240*k);x.globalAlpha=a;for(let i=-1;i<W/220/k+1;i++)for(let n=-1;n<H/240/k+1;n++)x.drawImage(s.c,ox+(i-1)*220*k+220*k-220*k,oy+(n)*240*k,220*k,240*k);x.globalAlpha=1}}},
  snow:{draw(x,T){const f=SN.spr('scene/flake',12,12,6,6,g=>{g.fillStyle=rad(g,0,0,6,[0,'#fff'],[.4,'rgba(255,255,255,.75)'],[1,'rgba(255,255,255,0)']);g.fillRect(-6,-6,12,12)},3);for(let i=0;i<64;i++){const k=.25+((i*37)%17)/17*.75,v=16+k*34,Y=((i*83.7+T.t*v)%(H+40))-20,X=((i*61.3)%(W+20))-10+sin(T.t*.7+i)*9*k;SN.put(x,f,X,Y,{sx:k,sy:k,a:.4+k*.6})}}},
  dust:{draw(x,T){for(let i=0;i<16;i++){const u=(i*.381+T.t*.018*(1+i%3*.5))%1,X=((i*97)%W)+sin(T.t*.4+i*2)*14,Y=H*(1-u);SN.put(x,mote(),X,Y,{a:(.25+.3*sin(T.t*1.3+i*1.7))*sin(u*PI),sx:1.4,sy:1.4})}}},
  petals:{under:1,draw(x,T){const s=SN.spr('scene/petal',10,8,5,4,g=>path(g,'M-4 0Q0 -4 4 0Q0 3.2 -4 0z','#F9CFDA','#D98AA0',.5));drift(x,T,s,9)}},
  leaves:{under:1,draw(x,T){for(const[i,c]of['#D9803A','#B9502F','#E3A93B'].entries())drift(x,T,SN.spr('scene/leaf'+i,16,14,8,7,g=>{path(g,'M-7 0Q-2 -6 6 -1Q2 5 -7 0z',lin(g,-6,-4,6,4,[0,lt(c,.3)],[1,dk(c,.12)]),dk(c,.4),.7);path(g,'M-7 0L5 -.8',null,dk(c,.3),.5)}),3,i*7)}}
};
const drift=(x,T,s,n,o=0)=>{for(let i=0;i<n;i++){const u=((i+o)*.2917+T.t*(.05+.013*(i%3)))%1,X=((i+o)*131)%W+sin(T.t*.9+i*2)*24-u*40;SN.put(x,s,X,-20+u*(H+40),{rot:T.t*(1+i%3*.4)+i,sx:.9+.4*sin(i),sy:.9+.4*sin(T.t*2+i)})}};
const mote=()=>SN.spr('scene/mote',6,6,3,3,x=>{x.fillStyle=rad(x,0,0,3,[0,'#FFFDF0'],[.35,'rgba(255,248,220,.75)'],[1,'rgba(255,246,214,0)']);x.fillRect(-3,-3,6,6)},3);

/* ================= time and words ================= */
const PLAIN={letter:1,note:1,telegram:1},keyOf=(id,n)=>(/^m\d/.test(id)?'mem.':'scene.')+id+'.'+n;
const spoken=s=>clamp(s.length*.05,.7,2.8);
function clockOf(p,lines){const T={t:0,line:-1,n:0,said:lines.length===0,calm:!!SN.calm,rest:p.still==null?99:p.still,who:null,starts:[],l:i=>T.starts[i]!=null&&T.t>=T.starts[i]?T.t-T.starts[i]:-1};let a=p.delay==null?.45:p.delay;
  for(const l of lines){T.starts.push(a);a+=spoken(l.text)+(p.gap||.5)}T.end=a;
  T.go=t=>{T.t=t;T.n=0;T.line=-1;T.who=null;for(let i=0;i<lines.length;i++)if(t>=T.starts[i]){T.n=i+1;if(t<T.starts[i]+spoken(lines[i].text)){T.line=i;T.who=lines[i].who}}T.said=T.n===lines.length&&T.line<0};
  T.rush=()=>{for(let i=0;i<T.starts.length;i++)if(T.starts[i]>T.t)T.starts[i]=T.t;T.end=T.t+.3};return T}
const linesOf=(id,n)=>SN.has(keyOf(id,n))?SN.lines(keyOf(id,n)):[];
const lookAt=(p,T)=>p.still!=null?p.still:max(2.2,T.end+.2);

/* ================= the page ================= */
const COL={gloria:'#C2304A',rex:'#A85A12',max:'#25804A',ruby:'#7B4FA8',coco:'#2B8A6E',dasha:'#C2305F',tim:'#54703F',violetta:'#5B3A8C',zoya:'#A63A3F',captain:'#2E4A78',raisa:'#34495E',baron:'#5E6480',baroness:'#5E6480',oscar:'#2B7A3E',tv:'#5B5270',robot:'#1F7F84',peace:'#1F7F84',hen5:'#A0622A',tree:'#4F7A3A',moustache:'#6A4A3A'};
const css=(e,o)=>{for(const k in o)k.startsWith('--')?e.style.setProperty(k,o[k]):e.style[k]=o[k];return e};
const div=(o,p,t)=>{const e=css(document.createElement('div'),o);if(t!=null)e.textContent=t;if(p)p.append(e);return e};
const tape=(g,X,Y,r,c)=>{g.save();g.translate(X,Y);g.rotate(r);g.fillStyle='rgba(58,18,56,.13)';g.fillRect(-25,-6,52,17);const d='M-26 -8L-23.6 -5L-26 -2L-23.6 1L-26 4L-24 8H24L26 4L23.6 1L26 -2L23.6 -5L26 -8z';path(g,d,al(c,.8));g.fillStyle='rgba(255,255,255,.22)';g.fillRect(-24,-6,48,3);inside(g,d,()=>{g.fillStyle='rgba(255,255,255,.3)';for(let i=-24;i<26;i+=8){g.beginPath();g.arc(i,0,1.7,0,TAU);g.fill()}});g.restore()};
let cur=null;

/* paper, the mount of the picture and two bits of tape: painted small, it is only paper */
function paper(c,w,h,box,n){const s=min(2,max(1.25,SN.view.dpr||1));c.width=w*s;c.height=h*s;const g=c.getContext('2d'),R=SN.rng('page'+n);g.scale(s,s);
  g.fillStyle=lin(g,0,0,w*.2,h,[0,'#FFF8E8'],[.5,'#FBF0DC'],[1,'#F0DCBD']);g.fillRect(0,0,w,h);
  for(let i=0;i<w*h/2100;i++){const a=R()*w,b=R()*h,l=5+R()*13,t=R()*6.3;path(g,`M${a} ${b}q${cos(t)*l*.5+R()*3} ${sin(t)*l*.5} ${cos(t)*l} ${sin(t)*l}`,null,R()<.6?'rgba(150,96,60,.13)':'rgba(255,255,255,.65)',.8)}
  g.fillStyle=lin(g,0,0,w,0,[0,'rgba(120,70,50,.24)'],[.05,'rgba(120,70,50,.05)'],[.12,'rgba(120,70,50,0)'],[.97,'rgba(120,70,50,0)'],[1,'rgba(120,70,50,.12)']);g.fillRect(0,0,w,h);
  g.save();g.scale(2,2);grain(g,0,0,w/2,h/2,.55);g.restore();
  const[X,Y,a,b]=box,d=rd(X-8,Y-8,a+16,b+16,2.5);g.save();g.translate(1,5);soft(g,d,'#3a1238',11,.26);g.restore();path(g,d,lin(g,X,Y,X+a*.3,Y+b,[0,'#FFFFFB'],[1,'#F7ECDD']),'rgba(120,80,70,.5)',.8);
  const cs=['#8ED0D6','#F7A9BE','#F2D07A','#B7D79A'];tape(g,X+6,Y-3,-.62,cs[n%4]);tape(g,X+a-6,Y-3,.6,cs[(n+1)%4])}

function caption(box,lines,mode,small){const f=small?.92:1,els=[];
  for(const l of lines){const e=div({opacity:0,transition:SN.calm?'none':'opacity .3s ease, transform .3s ease',transform:SN.calm?'none':'translateY(5px)',textWrap:'pretty'},box);els.push(e);
    if(mode==='letter')css(e,{font:`600 ${27*f}px/1.08 var(--hand)`,color:'#3F2A58',textWrap:'balance'}),e.textContent=l.text;
    else if(mode==='note'){css(e,{font:`600 ${27*f}px/1.06 var(--hand)`,color:'#3D5A2E',alignSelf:'center',maxWidth:'300px',padding:'9px 18px 11px',background:'linear-gradient(174deg,#FFFDF2,#EEF3DC)',boxShadow:'0 2px 7px rgba(58,18,56,.28)',borderRadius:'2px',rotate:'-1.4deg'}),e.textContent=l.text}
    else if(mode==='telegram'){css(e,{alignSelf:'center',maxWidth:'326px',padding:'10px 12px 11px',background:'linear-gradient(176deg,#F3DFAE,#E6C98C)',boxShadow:'0 2px 8px rgba(58,18,56,.3)',border:'1px solid #B08A4E',borderRadius:'2px',rotate:'.8deg',display:'flex',flexWrap:'wrap',gap:'5px 0',justifyContent:'center'});
      for(const w of l.text.split(' '))div({font:`700 ${17*f}px/1.25 ui-monospace,"Courier New",monospace`,letterSpacing:'.3px',color:'#3A2A3E',background:'#FFFCF0',padding:'2px 5px',boxShadow:'0 1px 1px rgba(90,50,30,.35)'},e,w)}
    else{css(e,{font:`500 ${18.5*f}px/1.25 var(--text)`,color:'var(--ink)',textWrap:lines.length>1?'pretty':'balance'});if(l.who&&SN.has('name.'+l.who)){const b=document.createElement('b');css(b,{font:`900 ${15.5*f}px/1.2 var(--text)`,color:COL[l.who]||'var(--rose)',marginRight:'.45em',...(lines.length===1?{display:'block',margin:'0 0 2px'}:{})});b.textContent=SN.t('name.'+l.who);e.append(b)}e.append(l.text)}}
  return els}

/* how large the picture is on this phone; the words keep their place below it */
function measure(){const V=SN.view,cs=getComputedStyle(document.documentElement),h=V.vh,w=V.vw,small=h<600,probe=div({position:'absolute',visibility:'hidden',paddingTop:'var(--st)',paddingBottom:'var(--sb)'},document.getElementById('stage')),pc=getComputedStyle(probe),st=parseFloat(pc.paddingTop)||0,sb=parseFloat(pc.paddingBottom)||0;probe.remove();
  const top=st+50,foot=sb+26,cap=small?120:124,ph=min(h-top-foot-cap-20,(w-28)*H/W),pw=ph*W/H,rest=h-top-foot-cap-20-ph;
  return{w,h,small,st,sb,foot,x:(w-pw)/2,y:top+8+rest*.42,pw,ph,cap:cap+rest*.4,q:min(2.6,pw*min(3,devicePixelRatio||1)/W)}}

function build(P,n){const m=P.m,id=P.id,p=P.panels[n-1],lines=linesOf(id,n),pg={n,p,lines,T:clockOf(p,lines),el:div({position:'absolute',inset:0,overflow:'hidden',transformOrigin:'0 50%',backfaceVisibility:'hidden'})};
  const bg=document.createElement('canvas');css(bg,{position:'absolute',inset:0,width:'100%',height:'100%'});pg.el.append(bg);paper(bg,m.w,m.h,[m.x,m.y,m.pw,m.ph],n);pg.bg=bg;
  const c=pg.c=canvas(W*m.q,H*m.q);css(c,{position:'absolute',left:m.x+'px',top:m.y+'px',width:m.pw+'px',height:m.ph+'px',borderRadius:'2px'});c.setAttribute('role','img');pg.el.append(c);pg.x=c.getContext('2d',{alpha:false});
  const cap=div({position:'absolute',left:(m.w-min(m.w-32,372))/2+'px',width:min(m.w-32,372)+'px',top:m.y+m.ph+11+'px',height:m.cap+'px',display:'flex',flexDirection:'column',justifyContent:'center',gap:'5px',textAlign:'center'},pg.el);cap.setAttribute('aria-live','polite');pg.cap=cap;
  if(!m.small||lines.length<3)cap.style.justifyContent='center';const who=lines[0]&&lines[0].who,mode=p.style||(PLAIN[who]?who:'speech');pg.els=caption(cap,lines,mode,m.small);
  const dots=div({position:'absolute',left:0,right:0,bottom:m.sb+12+'px',display:'flex',gap:'7px',justifyContent:'center',alignItems:'center'},pg.el);for(let i=1;i<=P.panels.length;i++)div({width:i===n?'9px':'7px',height:i===n?'9px':'7px',borderRadius:'50%',background:i===n?'#F45F8A':i<n?'#D9A9B4':'transparent',boxShadow:'0 0 0 1.3px '+(i===n?'#8E2F52':'#B98A94')},dots);
  const ar=pg.arrow=div({position:'absolute',right:'18px',bottom:m.sb+6+'px',width:0,height:0,borderTop:'8px solid transparent',borderBottom:'8px solid transparent',borderLeft:'13px solid #F45F8A',opacity:0,filter:'none',transition:'opacity .4s'},pg.el);
  if(!SN.calm&&ar.animate)ar.animate([{transform:'translateX(-3px)'},{transform:'translateX(3px)'},{transform:'translateX(-3px)'}],{duration:1300,iterations:1/0,easing:'ease-in-out'});return pg}
/* a phone without our fonts, a long line: smaller letters rather than letters on the picture */
function shrink(pg){const c=pg.cap,room=c.clientHeight;for(let i=0;i<7&&c.scrollHeight>room+1;i++)for(const e of c.querySelectorAll('*')){const f=parseFloat(getComputedStyle(e).fontSize);if(f>14)e.style.fontSize=max(14,f*.93)+'px'}}
const close=pg=>{if(!pg)return;drop(pg.c);drop(pg.bg);pg.el.remove()};

/* sprites are asked for at the scale of the scene, not of the field; put back at the end */
function sharp(P){const V=SN.view,want=min(5,P.m.q*2);if(V.q!==want){P.q0=V.q;V.q=want;SN.spr.free('')}}
function sound(P,p,n){const A=SN.audio;if(p.music&&p.music!==P.music){P.music=p.music;A.track(p.music,{fade:p.music==='none'?.8:1.2})}
  if(P.loop&&P.loop!==p.loop){A.loop(P.loop,false);P.loop=null}if(p.loop&&P.loop!==p.loop){P.loop=p.loop;A.loop(p.loop,true)}P.cues=(typeof p.sfx==='string'?[[.3,p.sfx]]:p.sfx||[]).slice()}

function open(P,n){const old=P.pg,p=P.panels[n-1];P.n=n;let j=P.next;P.next=null;if(!j||j.p!==p){free(j);j=job(p,P.m.q)}done(j);SN.cast.reset();
  const pg=build(P,n);pg.j=j;P.pg=pg;P.t0=performance.now();P.last=P.t0;P.murmur=-1;if(P.o.t!=null){P.t0-=P.o.t*1000}else if(P.o.panel!=null)P.t0-=lookAt(p,pg.T)*1000;
  P.pages.prepend(pg.el);shrink(pg);if(P.j)free(P.j);P.j=j;sound(P,p,n);if(P.o.panel!=null)P.cues=[];tick(P);
  const gone=()=>{close(old);P.turning=false};
  if(old){if(P.o.panel!=null||!old.el.animate)gone();else{P.turning=true;const a=SN.calm?old.el.animate([{opacity:1},{opacity:0}],{duration:160,fill:'forwards'}):old.el.animate([{transform:'perspective(1500px) rotateY(0)',filter:'brightness(1)'},{transform:'perspective(1500px) rotateY(-96deg)',filter:'brightness(.72)'}],{duration:290,easing:'cubic-bezier(.45,.05,.75,.6)',fill:'forwards'});a.onfinish=gone;setTimeout(()=>P.turning&&P.pg===pg&&gone(),600)}}
  /* the next picture is painted while this one is being read, a slice at a time */
  clearTimeout(P.ahead);if(n<P.panels.length&&P.o.panel==null)P.ahead=setTimeout(()=>{P.next=job(P.panels[n],P.m.q);const go=()=>{if(!P.next||P.over)return;const s=P.next.steps.shift();if(s){s();P.ahead=setTimeout(go,30)}};go()},700)}
function tick(P){const pg=P.pg,T=pg.T;T.go((performance.now()-P.t0)/1000);
  for(let i=0;i<pg.els.length;i++)if(i<T.n&&!pg.els[i].on){pg.els[i].on=1;css(pg.els[i],{opacity:1,transform:'none'})}
  if(T.line>=0&&T.line!==P.murmur&&P.o.panel==null){P.murmur=T.line;const l=pg.lines[T.line];if(!PLAIN[l.who])SN.audio.say(l.who,min(14,l.text.length))}
  while(P.cues.length&&T.t>=P.cues[0][0]){const c=P.cues.shift();SN.audio.fx(c[1],c[2])}
  if(T.said&&T.t>T.end+.5&&T.t>(pg.p.wait||0)&&!pg.lit){pg.lit=1;pg.arrow.style.opacity=.9}
  frame(pg.j,pg.x,T)}
function loop(P){if(P.over)return;P.raf=requestAnimationFrame(()=>loop(P));const now=performance.now();if(now-P.last>400)P.t0+=now-P.last-16;P.last=now;
  try{sharp(P);tick(P)}catch(e){SN.fail(e,'scene '+P.id+'.'+P.n);end(P)}}
function next(P){const pg=P.pg,t=pg.T.t;if(P.over||P.turning||t<.3)return;if(!pg.T.said&&pg.T.n<pg.lines.length){pg.T.rush();return}if(t<min(1.6,pg.p.wait||0))return;
  if(P.n>=P.panels.length)return end(P);SN.audio.fx('page');try{open(P,P.n+1)}catch(e){SN.fail(e,'scene '+P.id+'.'+P.n);end(P)}}
function end(P,quiet){if(P.over)return;P.over=true;cur=null;cancelAnimationFrame(P.raf);clearTimeout(P.ahead);removeEventListener('keydown',P.key);if(P.loop)SN.audio.loop(P.loop,false);
  if(P.q0!=null){if(SN.view.q===min(5,P.m.q*2))SN.view.q=P.q0;SN.spr.free('')}SN.cast.reset();
  const bye=()=>{close(P.pg);free(P.j);free(P.next);P.next=P.j=null;P.root.remove()};P.root.style.pointerEvents='none';
  if(quiet||SN.calm||!P.root.animate)bye();else{P.root.animate([{opacity:1},{opacity:0}],{duration:320,fill:'forwards'});setTimeout(bye,330)}if(!quiet)P.done()}

function play(id,cb,o={}){let called=false;const fin=()=>{if(!called){called=true;if(cb)cb()}};if(cur)end(cur,true);const panels=SN.scenes[id];if(!panels||!panels.length)return fin();
  const P=cur={id,panels,o,done:fin,m:measure(),n:0,cues:[]};P.root=div({position:'absolute',inset:0,zIndex:30,background:'#F6E7CC',pointerEvents:'auto',overflow:'hidden',touchAction:'none',cursor:'pointer'},document.getElementById('stage'));P.root.id='scene';P.root.setAttribute('role','dialog');
  P.pages=div({position:'absolute',inset:0},P.root);const b=SN.ui.btn(word('scene.skip'),()=>end(P),{cls:'plain',id:'bSkip',fx:'paper'});css(b,{position:'absolute',right:'8px',top:'calc(2px + var(--st))',minHeight:'48px',padding:'4px 12px 6px',zIndex:3});P.root.append(b);
  P.root.addEventListener('click',e=>{if(e.target.closest('button'))return;SN.audio.unlock();next(P)});P.key=e=>{if(e.key==='Escape')end(P);else if(e.key==='Enter'||e.key===' '||e.key==='ArrowRight'){if(e.target&&e.target.tagName==='BUTTON')return;next(P)}};addEventListener('keydown',P.key);
  if(!o.panel&&P.root.animate&&!SN.calm)P.root.animate([{opacity:0},{opacity:1}],{duration:260});
  try{sharp(P);open(P,clamp(o.panel||1,1,panels.length))}catch(e){SN.fail(e,'scene '+id);end(P);return}loop(P)}
/* a turned phone or a sliding address bar: the same page, laid out anew */
if(typeof addEventListener!=='undefined'){let w=0;addEventListener('resize',()=>{clearTimeout(w);w=setTimeout(()=>{const P=cur;if(!P||P.over)return;const m=measure();if(abs(m.w-P.m.w)<2&&abs(m.h-P.m.h)<2)return;const t=P.pg.T.t,old=P.pg;P.m=m;free(P.next);P.next=null;P.pg=null;close(old);open(P,P.n);P.t0=performance.now()-t*1000},180)})}

function still(id,n,o={}){const p=SN.scenes[id][n-1],q=o.q||1.6,V=SN.view,was=V.q,c=canvas(W*q,H*q);V.q=min(5,q*2);SN.spr.free('');SN.cast.reset();const j=done(job(p,q)),lines=linesOf(id,n),T=clockOf(p,lines);T.go(o.t!=null?o.t:lookAt(p,T));frame(j,c.getContext('2d'),T);free(j);V.q=was;SN.spr.free('');SN.cast.reset();return c}

/* ================= photographs =================
   SN.photos[id]={w:360,h:150,dasha:x of the middle of Dasha,paint(x)}: the left 225 units are the official crop */
function photo(x,id,w,h,o={}){const p=SN.photos[id];x.save();x.beginPath();x.rect(0,0,w,h);x.clip();
  if(!p){x.fillStyle=lin(x,0,0,w,h,[0,'#E9D8BC'],[1,'#C9AE8E']);x.fillRect(0,0,w,h);x.restore();return}
  const s=h/p.h,cw=w/s,to=clamp(p.dasha-cw/2,0,max(0,p.w-cw)),f=clamp(o.full||0,0,1),X=to*(f*f*(3-2*f));let src=null;
  /* while the frame slides, the wide picture is kept: it is painted once */
  if(f>0&&f<1||o.keep){const M0=x.getTransform(),z=min(3.2,s*Math.hypot(M0.a,M0.b)),key=id+'/'+z.toFixed(2);if(photo.key!==key){drop(photo.c);photo.key=key;const c=photo.c=canvas(p.w*z,p.h*z),g=c.getContext('2d');g.scale(z,z);develop(g,p)}src=photo.c}
  else if(photo.c){drop(photo.c);photo.c=null;photo.key=null}
  x.scale(s,s);x.translate(-X,0);if(src)x.drawImage(src,0,0,p.w,p.h);else develop(x,p,X,cw);x.restore()}
function develop(x,p){SN.cast.reset();x.save();x.beginPath();x.rect(0,0,p.w,p.h);x.clip();p.paint(x);
  /* old paper: a little warm in the lights, a little faded in the shadows */
  x.globalCompositeOperation='multiply';x.fillStyle='#FFF3DC';x.fillRect(0,0,p.w,p.h);x.globalCompositeOperation='screen';x.fillStyle='rgba(70,40,60,.22)';x.fillRect(0,0,p.w,p.h);x.globalCompositeOperation='source-over';grain(x,0,0,p.w,p.h,.5);x.restore();SN.cast.reset()}

/* ================= brushes for stagings ================= */
const at=(x,X,Y,z,f,r)=>{x.save();x.translate(X,Y);if(r)x.rotate(r);x.scale(z,z);f(x);x.restore()};
const air={morning:['#9FD8EA','#DFF3EE','#FDEEC8'],noon:['#8FD0EE','#CDECF4','#F4F6E6'],gold:['#F7B98A','#FFD9A0','#FFF0C4'],dusk:['#4E4F96','#A874A6','#F2A98C'],night:['#1E2659','#39418A','#6A66A8'],dawn:['#7C8CC0','#D9A9BC','#FFDDB4'],storm:['#2E3A5C','#56688C','#93A3B8'],autumn:['#C9D3E4','#EADFD8','#F6E3C4']};
/* the sky down to y; stars at night */
function sky(x,name,y=H+M,o={}){const c=air[name]||name;x.fillStyle=lin(x,0,-M,0,y,[0,c[0]],[.55,c[1]],[1,c[2]]);x.fillRect(-M,-M,W+2*M,y+M);if(o.stars||name==='night'){const R=SN.rng(o.seed||3);for(let i=0;i<(o.stars||70);i++){const a=-M+R()*(W+2*M),b=-M+Math.pow(R(),1.3)*y*.8,r=.4+R()*R()*1.5;el(x,a,b,r,r,`rgba(255,248,222,${.35+R()*.6})`)}}}
function moon(x,X,Y,r,o={}){x.fillStyle=rad(x,X,Y,r*4.6,[0,'rgba(255,244,210,.5)'],[.3,'rgba(255,240,205,.2)'],[1,'rgba(255,240,205,0)']);x.fillRect(X-r*5,Y-r*5,r*10,r*10);const d=o.half?`M${X-r*.1} ${Y-r}A${r} ${r} 0 1 1 ${X-r*.95} ${Y+r*.42}A${r*.86} ${r*.86} 0 0 0 ${X-r*.1} ${Y-r}z`:`M${X-r} ${Y}a${r} ${r} 0 1 0 ${2*r} 0a${r} ${r} 0 1 0 ${-2*r} 0z`;path(x,d,rad(x,X-r*.3,Y-r*.4,r*1.6,[0,'#FFFCEB'],[.6,'#FFF0C6'],[1,'#EBCB92']));if(!o.half)for(const[a,b,q]of[[-.3,.2,.22],[.35,-.25,.16],[.2,.5,.12]])el(x,X+a*r,Y+b*r,q*r,q*r,'rgba(214,176,120,.35)')}
const cloud=(x,X,Y,k,c1='#fff',c2='#E4E9F4',a=1)=>{x.save();x.globalAlpha*=a;for(const[p,q,r]of[[-30,4,9],[-17,-3,14],[2,-8,17],[20,-1,13],[34,5,8]])el(x,X+p*k,Y+q*k,r*k,r*k*.7,lin(x,0,Y-18*k,0,Y+12*k,[0,c1],[1,c2]));x.restore()};
/* a room: wall down to `line`, floor below; everything in units of the people, who are z times larger than in the house */
function room(x,o){const z=o.z||2.4,l=o.line||280,X0=-M/z,w=(W+2*M)/z,h=(l+M)/z,fh=(H+M-l)/z;x.save();x.scale(z,z);const y=l/z,top=-M/z;
  if(o.wallKind)K[o.wallKind](x,X0,top,w,h,o.wall||{});else K.wall(x,X0,top,w,h,Object.assign({rnd:SN.rng(o.seed||7)},o.wall));
  if(o.floor!==0)K[o.floorKind||'boards'](x,X0,y,w,fh,Object.assign({rnd:SN.rng((o.seed||7)+1)},o.floor));
  x.fillStyle=lin(x,0,y,0,y+7,[0,'rgba(58,18,56,.28)'],[1,'rgba(58,18,56,0)']);x.fillRect(X0,y,w,7);x.restore()}
/* a window with something in it: fn(g) paints the view, clipped; o as for K.windowFrame, o.curtain a colour */
function win(g,X,Y,w,h,fn,o={}){const round=o.kind==='round',c=o.col||(round?'#D8B283':'#FFF6E6'),hole=round?`M${X} ${Y+h/2}a${w/2} ${h/2} 0 1 0 ${w} 0a${w/2} ${h/2} 0 1 0 ${-w} 0z`:o.kind==='arch'?`M${X} ${Y+h}V${Y+w/2}a${w/2} ${w/2} 0 0 1 ${w} 0V${Y+h}z`:rd(X,Y,w,h,0);
  K.windowFrame(g,X,Y,w,h,{...o,col:c,hole:false,bars:'none'});inside(g,hole,()=>{fn(g);for(const[a,b]of[[.08,.17],[.32,.06]])path(g,`M${X+w*a} ${Y+h}L${X+w*(a+.24)} ${Y}h${w*b}L${X+w*(a+b)} ${Y+h}z`,'rgba(255,255,255,.12)');g.fillStyle=lin(g,0,Y,0,Y+4,[0,'rgba(58,18,56,.3)'],[1,'rgba(58,18,56,0)']);g.fillRect(X,Y,w,4);
    if(o.bars!=='none'){const b=(a,q,W,H)=>rr(g,a,q,W,H,.3,W<H?lin(g,a,0,a+W,0,[0,lt(c,.3)],[1,dk(c,.16)]):lin(g,0,q,0,q+H,[0,lt(c,.3)],[1,dk(c,.16)]),dk(c,.32),.35);b(X+w/2-1,Y,2,h);b(X,Y+h*(round?.5:.42)-1,w,2)}});path(g,hole,null,al(dk(c,.55),.5),.5);
  if(o.curtain)K.curtain(g,X,Y,w,h,{col:o.curtain,...(o.drape||{})})}
/* where light falls on the floor: a tilted window */
const pane=(x,X,Y,w,h,s,c='#FFF0C8',a=.5,n=2,m=2)=>{x.save();x.globalCompositeOperation='screen';for(let i=0;i<n;i++)for(let j=0;j<m;j++){const y0=Y+j*h/m+1.5,y1=Y+(j+1)*h/m-1.5,l=t=>X+s*(t-Y)+i*w/n+1.5,r=t=>X+s*(t-Y)+(i+1)*w/n-1.5;for(const e of[0,1.4]){x.globalAlpha=a*.55;x.fillStyle=c;x.beginPath();x.moveTo(l(y0)-e,y0-e);x.lineTo(r(y0)+e,y0-e);x.lineTo(r(y1)+e,y1+e);x.lineTo(l(y1)-e,y1+e);x.closePath();x.fill()}}x.restore()};
/* a soft beam of light in the air */
const beam=(x,X0,Y0,w0,X1,Y1,w1,c='#FFF0C8',a=.3)=>{x.save();x.globalCompositeOperation='screen';for(const e of[1,.8,.6]){x.globalAlpha=a/3;x.fillStyle=lin(x,X0,Y0,X1,Y1,[0,c],[1,al(c,0)]);x.beginPath();x.moveTo(X0-w0/2*e,Y0);x.lineTo(X0+w0/2*e,Y0);x.lineTo(X1+w1/2*e,Y1);x.lineTo(X1-w1/2*e,Y1);x.closePath();x.fill()}x.restore()};
const spr=(k,w,h,ax,ay,f,fix)=>SN.spr('scene/'+k,w,h,ax,ay,f,fix);
/* steam over a mug, k = size */
const steam=(x,X,Y,T,k=1,a=.8)=>{const s=spr('steam',22,30,11,28,g=>{soft(g,'M0 0C-6 -6 5 -10 0 -16S3 -23 1 -26','#ffffff',4,.9)},3);for(let i=0;i<3;i++){const u=(T.t*.32+i/3)%1;SN.put(x,s,X+(i-1)*4*k+sin(T.t*1.4+i*2)*2*k,Y-u*16*k,{sx:k*(.6+u*.6)*(i%2?-1:1),sy:k*(.7+u*.5),a:sin(u*PI)*a})}};
const puff=(x,X,Y,u,k=1,c='255,250,240')=>{if(u<0||u>1)return;const s=spr('puff'+c,40,40,20,20,g=>{g.fillStyle=rad(g,0,0,20,[0,`rgba(${c},.9)`],[.5,`rgba(${c},.45)`],[1,`rgba(${c},0)`]);g.fillRect(-20,-20,40,40)},2);SN.put(x,s,X,Y,{sx:k*(.4+u),sy:k*(.4+u),a:1-u})};
const spark=(x,X,Y,k,a=1,rot=0)=>SN.put(x,spr('spark',28,28,14,14,g=>{g.fillStyle=rad(g,0,0,14,[0,'rgba(255,240,190,.8)'],[1,'rgba(255,230,160,0)']);g.fillRect(-14,-14,28,28);path(g,SN.items.brush.star(0,0,12,.16,4),'#FFFDF0')}),X,Y,{sx:k,sy:k,a,rot});
const heart=(x,X,Y,k,a=1,rot=0)=>SN.put(x,spr('heart',18,18,9,9,g=>path(g,SN.items.brush.heart(0,0,6.4),rad(g,-2,-3,11,[0,'#FFC2D4'],[.5,'#F45F8A'],[1,'#D23C6E']),'#fff',1.2)),X,Y,{sx:k,sy:k,a,rot});
/* any thing of items.js at any size, painted sharp into a backdrop or as a sprite */
const item=(x,n,X,Y,k=2.4,r=0)=>at(x,X,Y,k,g=>{const o=SN.items.O[n];if(o)o[4](g)},r);
const thing=(n,k=1)=>(x,X=0,Y=0,s=2.4,r=0,a=1)=>{const o=SN.items.O[n];SN.put(x,SN.spr('scene/o/'+n,o[2]+4,o[3]+4,-o[0]+2,-o[1]+2,o[4]),X,Y,{sx:s,sy:abs(s),rot:r,a})};
/* the suitcase. k as for people; open 0..1 is for the last chapter */
function suitcase(x,X,Y,k=2.4,o={}){at(x,X,Y,k,g=>{if(o.shadow!==0)contact(g,0,.5,17,3.6,.5);path(g,'M-5 -21C-5 -27 5 -27 5 -21',null,INK,3.4);path(g,'M-5 -21C-5 -27 5 -27 5 -21',null,'#7A4A32',1.8);
  shape(g,rd(-15,-21.4,30,21,3.4),-15,-21.4,30,21,{col:'#C98350',ink:1,lw:1.1,tex(){K.fibres(g,-15,-21.4,30,21,SN.rng(3),'h',.08);for(const a of[-10.6,7.4])g.fillStyle=lin(g,a,0,a+3.4,0,[0,'#8A4E36'],[.4,'#A8644A'],[1,'#7A4230']),g.fillRect(a,-22,3.4,22)}});
  for(const[a,b]of[[-15,-21.4],[11.4,-21.4],[-15,-4],[11.4,-4]])rr(g,a,b,3.6,3.6,1,rad(g,a+1,b+1,4,[0,'#FFE9A8'],[1,'#D9A13F']),INK,.7);for(const a of[-10.4,7.6])rr(g,a,-12.4,3,3.6,.6,'#F2C777',INK,.7);
  rr(g,-2.4,-18.6,4.8,3,.8,'#F2C777',INK,.7);at(g,.6,-7.6,1,b=>{rr(b,-5.2,-3.4,10.4,6.6,.7,'#8ED0D6','#4F8F99',.6);path(b,'M-4.2 2.4L-1.6 -1.4L.4 1L2 -.8L4.4 2.4z','#fffaf0')},-.13);rr(g,-9.4,-16.6,5,4,.6,'#F7A9BE','#B0607A',.5)},o.rot)}
/* telegram form; the words themselves are under the picture */
function form(x,X,Y,k,r=0){at(x,X,Y,k,g=>{g.save();g.translate(1,1.6);soft(g,rd(-21,-14,42,28,1),'#3a1238',3,.3);g.restore();shape(g,'M-21 -13.4L-8 -14.2L6 -13.6L21 -14V13.6L8 14.2L-6 13.6L-21 14z',-21,-14,42,28,{col:'#EBD09A',line:'#9A713E',lw:.7,light:.4});rr(g,-6,-11.8,12,1.6,.4,'rgba(120,70,40,.6)');g.fillStyle='rgba(120,70,40,.35)';for(const b of[-8.6,12])g.fillRect(-18,b,36,.5);
  for(const[a,b,w]of[[-17,-6,26],[-15.4,-1,30],[-17,4,21],[-13,9,12]]){g.fillStyle='rgba(90,50,30,.28)';g.fillRect(a+.4,b+.6,w,3.6);g.fillStyle='#FFFCF0';g.fillRect(a,b,w,3.6);g.fillStyle='rgba(58,42,62,.8)';for(let q=1.4;q<w-2;q+=1.7)if((q*7|0)%5)g.fillRect(a+q,b+1,.95,1.7)}el(g,14,9,3.6,3.6,null,'rgba(166,58,63,.6)',.8);path(g,'M11 9h6',null,'rgba(166,58,63,.6)',.7)},r)}
/* a hanging lamp bulb with its wire */
function bulb(x,X,Y,k=2.4){at(x,X,0,1,g=>{path(g,`M0 ${-M}V${Y}`,null,'#3A2A3E',1.6);at(g,0,Y,k,b=>{K.metal(b,-1.7,-4,3.4,4.6,{col:'#8C8890',r:.8,lw:.5});el(b,0,3.8,4,4.4,rad(b,-.6,3,6,[0,'#FFFFF4'],[.5,'#FFE9A0'],[1,'#F5B85A']),'#A8743E',.5);path(b,'M-1.4 3.4l.9 -1.8l.6 1.6l.8 -1.6l.7 1.8',null,'#E07A2E',.5)})})}
/* the back of a television with its rabbit ears; the light of the screen falls away from us */
function telly(x,X,Y,k){at(x,X,Y,k,g=>{path(g,'M-3 -34L-13 -52M3 -34L12 -54',null,'#8E8A94',1);el(g,-13,-52,1.3,1.3,'#D9C3A4');el(g,12,-54,1.3,1.3,'#D9C3A4');K.box(g,-24,-35,48,31,{col:'#8E5E40',r:4});for(let i=0;i<6;i++)rr(g,-14,-29+i*3,28,1.3,.6,'rgba(58,18,56,.4)');K.box(g,-8,-10,16,4,{col:'#6E4630',r:1});path(g,'M4 -6Q10 2 24 1',null,'#3A2A3E',1.2)})}

/* ---------- Dasha from behind: for gates, piers and platforms ---------- */
function backArt(g,o){const S=(d,b,c,q)=>shape(g,d,b[0],b[1],b[2],b[3],{col:c,ink:1,lw:1.06,grain:.3,...q}),C=o.coat===false?'#FFC936':typeof o.coat==='string'?o.coat:'#D9634F';
  for(const s of[-1,1]){S(rd(s*4-2.6,-10,5.2,9,2),[s*4-2.6,-10,5.2,9],'#F3E3EE',{lw:.95});S(rd(s*4.2-3.6,-4.4,7.2,4.8,2.2),[s*4.2-3.6,-4.4,7.2,4.8],'#2FA9AE')}
  S('M-7 -33C-10 -24 -13 -14 -14.4 -8.4Q0 -4.6 14.4 -8.4C13 -14 10 -24 7 -33z',[-14.4,-33,28.8,28],C,{tex(){K.folds(g,[[-3,-26,-7,-6,2.6],[3,-26,6,-6,2.8],[0,-18,0,-5,1.6]],C,.5)}});
  path(g,'M-8.4 -21.6Q0 -19.4 8.4 -21.6',null,INK,3.4);path(g,'M-8.4 -21.6Q0 -19.4 8.4 -21.6',null,dk(C,.2),2)}
function back(x,X,Y,k,o){const t=o.t||0,go=o.anim==='walk',b=go?abs(sin((o.ph||0)*1.1))*1.2:0,sw=go?sin((o.ph||0)*1.1)*.035:sin(t*.8)*.012,C=o.coat===undefined?'#D9634F':o.coat,key='back'+C;
  if(o.shadow!==false)SN.put(x,SN.cast.brush.shadow(),X,Y,{sx:k*.9,sy:k*.84});x.save();x.translate(X,Y);x.scale(k*(o.dir<0?-1:1),k);x.translate(0,-b);x.rotate(sw);
  /* the case in the hand, then the arm */
  if(o.tool==='suitcase')at(x,15.6,-1.6+b*.4,.62,g=>SN.put(g,spr('case',36,32,18,29,s=>suitcase(s,0,0,1,{shadow:0})),0,0),sw*1.4);
  SN.put(x,spr(key,40,40,20,36,g=>backArt(g,{coat:C})),0,0);
  for(const s of[-1,1]){const lift=s>0&&o.tool==='umbrella';at(x,s*7.2,-30.6,1,g=>SN.put(g,spr(key+'arm',12,20,6,3,q=>{const c=C||'#FFC936';shape(q,'M-3 -1C-3.6 5 -3.4 10 -2.4 13H2.6C3.6 9 3.4 4 2.6 -1Q0 -3 -3 -1z',-3.4,-2,7,15,{col:c,ink:1,lw:1.06,side:1});el(q,.2,14.4,2.5,2.6,rad(q,-.6,13.6,4,[0,'#fff1e2'],[1,'#efb294']),INK,.95)}),0,0,s<0?{sx:-1}:undefined),lift?-2.2:-s*(.24)-(go?sin((o.ph||0)*1.1)*.3:0))}
  /* the head: only the kerchief, its knot and the plait */
  SN.put(x,spr('backhead',36,48,18,22,g=>{const c='#F45F8A',d='M-12.4 1C-13.6 -9 -8 -15 0 -15C8 -15 13.6 -9 12.4 1C10 7 6 9.6 0 10C-6 9.6 -10 7 -12.4 1z';
    shape(g,'M-11 2C-11.4 8 -7 11.4 0 11.4C7 11.4 11.4 8 11 2z',-11,2,22,10,{col:'#5A3020',ink:1,lw:1.06});for(const s of[-1,1])shape(g,`M${s*.6} 8.4C${s*4} 7 ${s*8.4} 9 ${s*9.4} 13.4C${s*6} 14 ${s*2.6} 12.4 ${s*.6} 10z`,s>0?0:-9.4,7,9.4,7,{col:dk(c,.12),ink:1,lw:.95});
    shape(g,d,-13,-15,26,25,{col:c,ink:1,lw:1.06,fill:rad(g,-4,-8,24,[0,'#ff9fb8'],[.5,c],[1,'#c9376b']),tex(){g.fillStyle='#fff6ee';for(const[a,b]of[[-7,-9],[0,-11],[7,-8],[-10,-2],[-3,-3],[4,-2],[10,-1],[-6,4],[1,4],[8,4]]){g.beginPath();g.arc(a,b,1.15,0,TAU);g.fill()}}});el(g,0,9.2,2.6,2.2,rad(g,-.6,8.6,3.4,[0,'#ff9fb8'],[1,'#c9376b']),INK,.95);
    for(let i=0;i<4;i++){const y=11+i*4,w=3.7-i*.3;shape(g,`M${-w} ${y}C${-w*1.3} ${y+3} ${-w*.4} ${y+5} 0 ${y+5.4}C${w*.4} ${y+5} ${w*1.3} ${y+3} ${w} ${y}Q0 ${y-2.4} ${-w} ${y}z`,-w-1,y-1,2*w+2,6,{col:'#5A3020',ink:1,lw:.95});path(g,`M${-w*.4} ${y+.6}q${w*.5} 1.4 ${w*.3} 3.6`,null,'rgba(255,190,130,.5)',.7)}
    }),0,-43.6,{rot:-sw*1.4});if(o.tool==='umbrella')at(x,9,-36,1,g=>SN.put(g,SN.spr('scene/umb',64,52,32,44,q=>SN.cast.brush.TOOL.umbrella[4](q)),0,0));x.restore()}

/* two faces that only stagings ask for, and only of Dasha: 'hurt' is 'sad' without the drooping shoulders,
   'moved' has the same wet eyes over a smile */
{const A=SN.cast.rig.dasha.act=SN.cast.rig.dasha.act||{};for(const n of['idle','sit','clap']){const f0=A[n];A[n]=(P,t,ph,p,f)=>{if(f0)f0(P,t,ph,p,f);if(f==='hurt'||f==='moved'){P.eyes='sad';P.mouth=f==='hurt'?'sad':'smile'}}}}

const lib={W,H,M,win,at,air,sky,moon,cloud,room,pane,beam,spr,steam,puff,spark,heart,item,thing,suitcase,form,bulb,telly,back,canvas,mote};
SN.scene={play,photo,still,stop(){if(cur)end(cur,true)},lib,get id(){return cur&&cur.id},get panel(){return cur&&cur.n},tap(){if(cur)next(cur)}};
})(globalThis.SN=globalThis.SN||{});
