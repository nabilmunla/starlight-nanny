/* The rules of the houses 5 to 8 that not every house has. Fetched by need.js before the first of them; nothing in here touches levels 1 to 40 (tests/bot.js --same).
   Each part has its rows in SN.tune and stands behind a field of the level or the state. ARCHITECTURE 4.1.
     haul     things that belong to a certain place: parcels, letters          tail   who has been fetched walks behind her: ducklings, the goat
     shove    a wave: everything loose slides                                  veil   she sees only as far as the light: fog, lamps, the bell
     gates    a gangway that closes                                            hunt   a search with clues
     orders   another goal than "tidy": three of a kind in a row               claim  a guest wants his parcel */
(function(SN){'use strict';
const T=SN.tune,X=SN.sim._,N=SN.nav,Y=SN.family,Q=SN.sim,{carry,guess}=Q,{station,held,same,inq,has}=X,job=SN.job,fl=Math.floor,hyp=Math.hypot;
/* this file may arrive in the middle of a level of the house before (need.js fetches in advance): such a game goes on without it */
const hook=(name,fn)=>Q.hook(name,name==='begin'?fn:(S,a,b,c)=>S.late?fn(S,a,b,c):name==='count'?0:null);
hook('begin',S=>{S.late=1});
const F=id=>({type:'f',id}),emit=(e,S,o)=>SN.emit(e,Object.assign({S},o)),busy=(S,k)=>!!S.n.job&&S.n.job.kind===k,pts=(S,p)=>{S.score+=p};
/* how far a point is from a piece */
const off=(x,y,o)=>hyp(Math.max(o.x-x,0,x-o.x-o.w),Math.max(o.y-y,0,y-o.y-o.d));

/* ================= numbers ================= */
Object.assign(T.floor,{
  parcel:{group:null,sec:.4,pts:0,looks:3},letter:{group:'net',sec:1,pts:0,looks:4},duck:{group:null,sec:.5,pts:0,looks:7},clue:{group:null,sec:.8,pts:40,looks:3}});
/* sec: to pick one up; stow: seconds for the first and for each further one of the same mark; to: the place of each mark; cap: at once (of parcels: T.up.cart) */
T.haul={wait:3,parcel:{stow:[.5,.15],pts:30,group:'post',to:['racka','rackb','rackc'],icons:['sun','anchor','leaf']},letter:{sec:.6,pts:30,to:'mdesk',cap:8,net:3.3}};
/* gap: cells between two; speed: how fast they catch up; to: where they are led, bring: seconds there; idle: so long she waits before she leads them home by herself; all: seconds off the clock for the last one;
   munch: cells left and right of her way; point: one of her track every so many cells */
T.tail={max:10,point:.25,idle:1.5,duck:{gap:.7,speed:7,to:'ramp',bring:1,pts:30,all:5},goat:{gap:1.1,speed:7,to:'pen',bring:1,pts:75,from:'cab',sec:.5,come:3.4,near:1.3,munch:1.1,eat:20}};
/* sign: seconds before; first, cell: seconds a thing slides; gap: units it keeps from the next one, as the eye sees them; sway: seconds everybody does */
T.shove={sign:3,first:.35,cell:.12,gap:40,sway:1.2,kinds:['rubbish','toy','parcel','clothes','case','leaf']};
T.veil={lamp:5.5,sec:.8,pts:40,far:30,open:6};
/* sign: seconds before; move: seconds the gangway takes to rise and to fall */
T.gate={sign:8,move:1.2};
T.orders={pts:100,pause:1,chest:{sec:1.2,pts:100,coins:[50,10]},icon:{rubbish:'mess',mop:'mop',vac:'vac',tidy:'toy',water:'can',fluff:'hands',wipe:'mop'}};
/* gone: so many wrong places each clue rules out */
T.hunt={sec:.6,pts:150,gone:[3,3,2]};

/* ================= the house: its rail ================= */
let H,RIM=[],WALK=[];
SN.build(h=>{H=h;RIM=[];WALK=[];if(h.n<5)return;for(let y=0;y<h.D;y++)for(let x=0;x<h.W;x++)if(N.free(x,y)){WALK.push([x,y]);if([[1,0],[-1,0],[0,1],[0,-1]].some(d=>!N.room(x+d[0],y+d[1])))RIM.push([x,y])}});
/* nothing falls where nobody goes: the way there from whoever drops it (else from the middle of the search) is at most twice the distance and two cells; and never on a gangway that closes */
hook('spot',(S,x,y,who)=>{if(H.n<5)return null;let a=who?[who.x,who.y]:[x+.5,y+.5];if(!N.free(...a))a=who&&who.chair?who.chair.from.map(v=>v+.5):[S.n.x,S.n.y];const way=N.field(a),gates=S.lv.gates||[];
  return c=>way(c[0],c[1])<=2*hyp(c[0]+.5-a[0],c[1]+.5-a[1])+2&&!gates.some(g=>g[1]===N.room(c[0],c[1]))});

/* ================= haul: parcels ================= */
const P=T.haul.parcel,LT=T.haul.letter,load=S=>held(S,'parcel')?S.n.hold.l:[],mark=id=>P.to.indexOf(id);
const claim=(S,v)=>S.wishes.find(w=>w.kind==='claim'&&w.v===v),lying=(S,v)=>S.items.filter(i=>i.k==='parcel'&&i.v===v);
/* where she takes them by herself: the nearest place that is right for one of them; a guest before his rack */
function home(S){const l=load(S),to=[];for(const v of new Set(l)){const w=claim(S,v);to.push(w?{type:'who',id:w.ref.id}:F(P.to[v]))}
  let b=null,bd=1e9;const way=N.field([S.n.x,S.n.y]);for(const r of to)for(const c of X.cells(S,r)){const d=way(c[0],c[1]);if(d<bd){bd=d;b=r}}return b}
const room=S=>load(S).length<X.up(S,'cart');
/* any other work has to wait until her hands are empty */
carry('parcel',{first:(S,d)=>!(d.any||d.kind==='rack'||d.kind==='hand'||d.kind==='parcel'&&room(S)),to:home,
  /* a moment longer while there are more to be fetched */
  idle:S=>room(S)&&!S.n.hold.who&&S.items.some(i=>i.k==='parcel')?T.haul.wait:T.tidy});
job('parcel',{sec:T.floor.parcel.sec,anim:'reach',hands:1,done(S,r){const v=X.item(S,r.id).v;X.rid(S,r);take(S,v);return 0}});
function take(S,v,first){const n=S.n;if(!held(S,'parcel'))n.hold={k:'parcel',n:0,l:[],who:null};n.hold.l[first?'unshift':'push'](v);n.hold.n=n.hold.l.length;emit('pick',S,{k:'parcel',n:n.hold.n})}
/* out of her hands: all of this mark, or one */
function give(S,v,one){const h=S.n.hold,n=one?1:h.l.filter(q=>q===v).length;if(one)h.l.splice(h.l.indexOf(v),1);else h.l=h.l.filter(q=>q!==v);h.n=h.l.length;const w=h.who&&X.wish(S,h.who);if(w&&w.v===v)h.who=null;if(!h.n)X.drop(S);return n}
const shelf=(S,id)=>{const n=S.racks[id];S.f[id].state=n?'t'+Math.min(4,n):null};
const coming=(S,v)=>S.q.some(r=>{const i=r.type==='item'&&X.item(S,r.id);return i&&i.k==='parcel'&&i.v===v})||busy(S,'parcel')&&(X.item(S,S.n.job.ref.id)||{}).v===v;
station('mailrack',{wants(S,id){const v=mark(id),w=claim(S,v);return load(S).includes(v)||coming(S,v)||!!w&&w.stage==='on'&&S.racks[id]>0},
  act(S,id){const v=mark(id),w=claim(S,v);return load(S).includes(v)?'rack':w&&w.stage==='on'&&S.racks[id]>0?'fetch':held(S,'parcel')?'!mark':'!nothing'}});
/* the wrong rack: a word */
hook('tap',(S,r)=>{if(r.type==='f'&&held(S,'parcel')&&P.to.includes(r.id)&&!X.wants(S,r))X.refuse(S,'mark',r);return null});
job('rack',{sec:(S,r)=>P.stow[0]+P.stow[1]*(load(S).filter(v=>v===mark(r.id)).length-1),group:(S,r)=>S.n.hold.who&&load(S).filter(v=>v===mark(r.id)).length<2&&claim(S,mark(r.id))?null:P.group,anim:'reach',with:'parcel',done(S,r){const v=mark(r.id),w=claim(S,v),back=w&&S.n.hold.who===w.ref.id?1:0;if(w)w.stage='on';const n=give(S,v);S.racks[r.id]+=n;shelf(S,r.id);
  emit('haul',S,{k:'parcel',state:'in',ref:r,v,n,left:S.items.filter(i=>i.k==='parcel').length+load(S).length});/* one that was only taken out has been paid already */return P.pts*(n-back)}});
hook('any',(S,g)=>g===P.group&&(load(S).length>0||S.items.some(i=>i.k==='parcel')));
/* 1 for each until it is where it belongs; one that was fetched for a guest is counted with his wish */
hook('count',S=>held(S,'parcel')?S.n.hold.n-(S.n.hold.who?1:0):held(S,'letters')?S.n.hold.n:0);
hook('step',S=>{for(const id of P.to)if(S.f[id]){const v=mark(id),w=claim(S,v);S.f[id].next=load(S).includes(v)||w&&w.stage==='on'&&S.racks[id]>0?1:0}if(S.f.mdesk)S.f.mdesk.next=held(S,'letters')?1:0;
  /* his parcel lies about still: it glows itself */
  for(const i of S.items)if(i.k==='parcel'){const w=claim(S,i.v);i.next=w&&w.stage==='on'&&!S.racks[P.to[i.v]]&&!load(S).includes(i.v)?1:0}});
hook('begin',S=>{S.racks={};for(const id of P.to)if(S.f[id])S.racks[id]=0});
guess('parcel',(S,r,way,v)=>v-(held(S,'parcel')?4:1));guess('rack',(S,r,way,v)=>{const c=claim(S,mark(r.id));/* that one is meant for the guest */return c&&load(S).filter(q=>q===c.v).length<2?null:v-4});

/* ================= claim: a guest at the pier door shows the mark of his parcel ================= */
const C={icon:'ticket',wait:60,pts:100,penalty:5,hold:'parcel',sec:[.5,.8],
  begin(S,w,v){w.v=v;w.icon=P.icons[v];/* one of each mark is always there */if(!S.racks[P.to[v]]&&!lying(S,v).length&&!load(S).includes(v)){S.racks[P.to[v]]=1;shelf(S,P.to[v])}},
  /* from her hands, from the rack, or straight from the floor: the nearest one */
  source(S,w,ref){const v=w.v;if(load(S).includes(v)||coming(S,v)||busy(S,'fetch')||inq(S,P.to[v]))return ref;if(S.racks[P.to[v]])return F(P.to[v]);
    const l=lying(S,v),c=N.near([S.n.x,S.n.y],l.map(i=>[fl(i.x),fl(i.y)])),i=c&&l.find(i=>fl(i.x)===c[0]&&fl(i.y)===c[1]);return i?{type:'item',id:i.id}:ref},
  meant:(S,w)=>load(S).includes(w.v)?'hand':'!mark',paid:1};
SN.calls.wish('claim',C);
job('fetch',{sec:C.sec[0],anim:'reach',hands:1,done(S,r){const v=mark(r.id),w=claim(S,v);S.racks[r.id]--;shelf(S,r.id);w.stage='carry';take(S,v,1);S.n.hold.who=w.ref.id;emit('haul',S,{k:'parcel',state:'out',ref:r,v,n:1,left:S.racks[r.id]});
  emit('wish',S,{id:w.id,kind:'claim',ref:w.ref,state:'take'})}});
job('hand',{sec:C.sec[1],anim:'reach',with:'parcel',still:1,done(S,r){const w=X.wish(S,r.id);S.n.hold.who=null;give(S,w.v,1);return SN.calls.fulfil(S,w)}});
guess('fetch',(S,r,way,v)=>v-12);guess('hand',(S,r,way,v)=>v-30);

/* ================= letters in the water: they drift round in a closed line ================= */
/* a point of the line, so many cells from its beginning */
function along(D,s){s=(s%D.all+D.all)%D.all;for(const g of D.l){if(s<=g.d)return[g.x+g.u*s,g.y+g.v*s];s-=g.d}return[D.l[0].x,D.l[0].y]}
function river(p){const l=p.map((a,i)=>{const b=p[(i+1)%p.length],d=hyp(b[0]-a[0],b[1]-a[1]);return{x:a[0],y:a[1],u:(b[0]-a[0])/d,v:(b[1]-a[1])/d,d}});return{l,all:l.reduce((n,g)=>n+g.d,0)}}
hook('begin',S=>{const d=S.lv.drift;S.water=null;if(!d)return;const W=S.water=river(d.path);for(let n=0;n<d.n;n++){const i=X.add(S,d.kind,0,0);i.v=n%4;i.afloat=1;i.s=n*W.all/d.n+S.rnd()*2;[i.x,i.y]=along(W,i.s)}});
const swims=(S,r)=>{if(!S.water||r.type!=='item')return null;const i=X.item(S,r.id);return i&&i.afloat?i:null};
/* she stands at the rail, within reach of the net. Where the river is too wide she goes to where it will come near next, and waits there */
const reach=(x,y)=>RIM.filter(c=>hyp(c[0]+.5-x,c[1]+.5-y)<=LT.net);
hook('cells',(S,r)=>{const i=swims(S,r);if(!i)return null;let l=reach(i.x,i.y);for(let s=.4;!l.length&&s<S.water.all;s+=.4)l=reach(...along(S.water,i.s+s));return l});
hook('kind',(S,r)=>{const i=swims(S,r);return i&&S.n.at&&!S.n.path.length&&same(S.n.to,r)&&hyp(S.n.x-i.x,S.n.y-i.y)>LT.net+.1?'~':null});
hook('away',(S,n,r)=>{const i=swims(S,r);return!!i&&!!n.at&&hyp(n.at[0]+.5-i.x,n.at[1]+.5-i.y)>LT.net&&!X.cells(S,r).some(c=>c[0]===n.at[0]&&c[1]===n.at[1])});
carry('letters',{first:(S,d)=>!!d.hands&&d.kind!=='letter'||d.kind==='rubbish'||d.kind==='letter'&&S.n.hold.n>=LT.cap,to:()=>F(LT.to),idle:S=>S.n.hold.n<LT.cap&&S.items.some(i=>i.afloat)?T.haul.wait+1:T.tidy});
job('letter',{sec:T.floor.letter.sec,group:'net',anim:'work',tool:'net',hands:1,start(S,r){const i=X.item(S,r.id);i.net=1;S.n.job.far=hyp(i.x-S.n.x,i.y-S.n.y)},
  done(S,r){X.rid(S,r);if(held(S,'letters'))S.n.hold.n++;else S.n.hold={k:'letters',n:1};emit('pick',S,{k:'letters',n:S.n.hold.n});return 0}});
station('mdesk',{wants:S=>held(S,'letters')||busy(S,'letter')||S.q.some(r=>swims(S,r)),act:S=>held(S,'letters')?'spread':S.f.mdesk.dirty?'mess':'!nothing'});
job('spread',{sec:LT.sec,anim:'work',with:'letters',done(S,r){const n=S.n.hold.n;X.drop(S);emit('haul',S,{k:'letter',state:'in',ref:r,v:0,n,left:S.items.filter(i=>i.k==='letter').length});return LT.pts*n}});
hook('step',(S,dt)=>{if(S.water)for(const i of S.items)if(i.afloat&&!i.net){i.s+=S.lv.drift.speed*dt;[i.x,i.y]=along(S.water,i.s)}});
guess('letter',(S,r,way,v)=>v-2);guess('spread',(S,r,way,v)=>held(S,'letters')?S.items.some(i=>i.afloat)?v+4:v-4:null);

/* ================= tail: her track, and who follows on it ================= */
hook('begin',S=>{S.trail={s:0,l:[{x:S.n.x,y:S.n.y,s:0}]}});
const G=T.tail,inTail=(S,k)=>S.tail.some(p=>p.k===k),outside=(S,k)=>S.items.some(i=>i.k===k);
/* the place on her track, s cells from its beginning */
function trail(S,s){const l=S.trail.l,n=S.n;if(s>=S.trail.s)return[n.x,n.y];let i=l.length-1;while(i>0&&l[i].s>s)i--;const a=l[i],b=l[i+1]||{x:n.x,y:n.y,s:S.trail.s},u=b.s>a.s?SN.clamp((s-a.s)/(b.s-a.s),0,1):0;return[a.x+(b.x-a.x)*u,a.y+(b.y-a.y)*u]}
function join(S,p,ref){const s=S.trail.s,q={who:p.who,k:p.k,v:p.v||0,x:p.x,y:p.y,ox:p.x-S.n.x,oy:p.y-S.n.y,s,a:p.a||0,ta:p.a||0,ph:p.ph||0,mv:0,anim:'idle',ask:null,ring:-1};S.tail.push(q);
  emit('tail',S,{k:p.k,state:'join',ref,n:S.tail.filter(t=>t.k===p.k).length,left:S.items.filter(i=>i.k===p.k).length,all:0})}
/* they come close while she opens the door for them */
function follow(S,dt){const n=S.n,K=S.trail,z=K.l[K.l.length-1],d=hyp(n.x-z.x,n.y-z.y);K.s=z.s+d;if(d>=G.point)K.l.push({x:n.x,y:n.y,s:K.s});
  let need=K.s-14,at=0;const near=n.job&&(n.job.kind==='ducks'||n.job.kind==='pen')?.3:Object.values(S.gates).some(g=>g.state==='closing')?.1:1;
  for(const p of S.tail){const row=G[p.k];at+=row.gap*near;const was=p.s,m=Math.max(p.s,Math.min(p.s+row.speed*dt,K.s-at)),d=m-was;p.s=m;if(d>0){const f=Math.max(0,1-d/1.2);p.ox*=f;p.oy*=f}
    const[x,y]=trail(S,m),nx=x+p.ox,ny=y+p.oy,g=hyp(nx-p.x,ny-p.y);if(g>1e-4){p.ta=Math.atan2(ny-p.y,nx-p.x);p.ph+=g*Math.PI*2/.8}p.mv=d>1e-6?1:0;p.x=nx;p.y=ny;X.turn(p,dt,p.ta,10);p.eat=Math.max(0,(p.eat||0)-dt);p.anim=p.eat?'eat':p.mv?p.k==='goat'&&d/dt>3?'run':'walk':'idle';need=Math.min(need,p.s-1)}
  while(K.l.length>2&&K.l[1].s<need)K.l.shift()}
hook('step',follow);hook('count',S=>S.tail.length);
/* idle, and none left outside: she leads them home by herself */
function lead(S){const n=S.n;if(n.job||S.q.length||n.idle<G.idle||!S.tail.length)return;for(const{k}of S.tail){const r=F(G[k].to);if(outside(S,k)||Q.why(S,r))continue;S.q.push({type:r.type,id:r.id,u:0,auto:1});return}}
hook('step',lead);
function homeAll(S,k,ref){const l=S.tail.filter(p=>p.k===k),row=G[k],left=S.items.filter(i=>i.k===k).length,all=!left&&k==='duck'?1:0;S.tail=S.tail.filter(p=>p.k!==k);if(all)X.bonus(S,row.all);
  emit('tail',S,{k,state:'home',ref,n:l.length,left,all});return row.pts*l.length}

/* ducklings */
job('duck',{sec:T.floor.duck.sec,anim:'reach',any:1,can:S=>S.tail.length<G.max,done(S,r){const i=X.item(S,r.id);X.rid(S,r);join(S,{who:i.id,k:'duck',v:i.v,x:i.x,y:i.y},r);return T.floor.duck.pts}});
station('duckramp',{wants:S=>inTail(S,'duck')||busy(S,'duck')||S.q.some(r=>{const i=r.type==='item'&&X.item(S,r.id);return i&&i.k==='duck'}),act:S=>inTail(S,'duck')?'ducks':'!nothing'});
job('ducks',{sec:G.duck.bring,anim:'reach',any:1,done(S,r){const p=homeAll(S,'duck',r);if(!outside(S,'duck'))S.f[r.id].state='full';return p}});
guess('ducks',(S,r,way,v)=>outside(S,'duck')?null:v-10);guess('duck',(S,r,way,v)=>v-2);

/* the goat: she runs about and drops paper; for a cabbage she comes and follows, and eats the rubbish beside her way */
const goat=S=>S.runs.find(p=>p.who==='goat');
SN.calls.runner('goat',{icon:'goat',home:'pen',speed:1.5,stride:.9,z:0,rest:[2,4],keep:3,every:8,first:3,max:3,drop:'sand',sec:.5,pts:0,go:'walk',stop:'eat',meant:()=>'!cabbage',
  step(S,p,dt){if(!p.come)return false;const n=S.n,d=hyp(n.x-p.x,n.y-p.y);if(d<G.goat.near&&N.clear(p.x,p.y,n.x,n.y)){S.runs.splice(S.runs.indexOf(p),1);n.bait=0;join(S,{who:'goat',k:'goat',x:p.x,y:p.y,a:p.a,ph:p.ph},{type:'who',id:'goat'});return true}
    if((p.think-=dt)<=0||!p.path.length){p.think=.4;p.path=N.path([p.x,p.y],[fl(n.x),fl(n.y)])||[]}
    p.anim=p.path.length?'run':'idle';X.walk(p,G.goat.come,dt);munch(S,p);return true}});
/* a tap on her means the cabbages; it cannot wait */
hook('tap',(S,r)=>r.type==='who'&&r.id==='goat'&&goat(S)&&!S.n.bait?F(G.goat.from):null);
hook('rank',(S,r)=>r.type==='f'&&r.id===G.goat.from&&goat(S)?2:null);
hook('hide',(S,r)=>r.type==='who'&&r.id==='goat'&&S.n.bait===1);
station('cabbages',{wants:S=>!!goat(S)&&!S.n.bait&&!busy(S,'cabbage'),act:()=>'cabbage'});
job('cabbage',{sec:G.goat.sec,anim:'reach',any:1,can:S=>!!goat(S),done(S){const p=goat(S);S.n.bait=1;p.come=1;p.think=0;p.ask=null;emit('run',S,{who:'goat',kind:'goat',state:'bait',ref:{type:'who',id:'goat'}});return 0}});
/* the shed without her: a word */
hook('tap',(S,r)=>{if(r.type==='f'&&r.id===G.goat.to&&goat(S)&&!X.wants(S,r))X.refuse(S,'cabbage',r);return null});
station('goatshed',{wants:S=>inTail(S,'goat')||!!goat(S)&&(S.n.bait===1||busy(S,'cabbage')||inq(S,G.goat.from)),act:S=>inTail(S,'goat')?'pen':S.n.bait?'~':'!cabbage'});
job('pen',{sec:G.goat.bring,anim:'reach',any:1,done(S,r){const p=homeAll(S,'goat',r);S.f[r.id].state=null;emit('run',S,{who:'goat',kind:'goat',state:'home',ref:r,pts:p});return p}});
function munch(S,p){for(let j=S.items.length-1;j>=0;j--){const i=S.items[j],ref={type:'item',id:i.id};if(i.k!=='rubbish'||hyp(i.x-p.x,i.y-p.y)>G.goat.munch||S.n.job&&same(S.n.job.ref,ref))continue;S.items.splice(j,1);p.eat=.7;pts(S,G.goat.eat);emit('munch',S,{ref,who:'goat',pts:G.goat.eat,x:i.x,y:i.y})}}
hook('step',S=>{for(const p of S.tail)if(p.k==='goat')munch(S,p);if(S.f.cab){S.f.cab.next=goat(S)&&!S.n.bait?1:0;S.f.pen.next=inTail(S,'goat')?1:0}if(S.f.ramp&&S.lv.floor.duck)S.f.ramp.next=inTail(S,'duck')&&!outside(S,'duck')?1:0});
guess('cabbage',(S,r,way,v)=>v-45);
/* once around the rubbish pays, but the bot goes straight */
guess('pen',(S,r,way,v)=>v-15);

/* ================= shove: the ship leans ================= */
const SIDE={N:[0,-1],E:[1,0],S:[0,1],W:[-1,0]},eye=(ax,ay,bx,by)=>hyp((ax-ay-bx+by)*24,(ax+ay-bx-by)*12);
hook('begin',S=>{S.waves=(S.lv.waves||[]).slice();S.wave=null;S.sway=0});
function roll(S,to,cells){const[dx,dy]=SIDE[to],loose=S.items.filter(i=>T.shove.kinds.includes(i.k)&&!i.afloat&&!(S.n.job&&S.n.job.ref.id===i.id)).sort((a,b)=>(b.x-a.x)*dx+(b.y-a.y)*dy),moved=[];
  /* whoever lies farthest goes first; the others stop before him */
  const at=new Map(S.items.filter(i=>!i.afloat).map(i=>[i.id,[i.x,i.y]]));
  for(const i of loose){let x=fl(i.x),y=fl(i.y),b=[x,y],n=0;for(let c=1;c<=cells;c++){if(!N.step(x,y,dx,dy))break;const q=[x+dx+.5,y+dy+.5];if((S.lv.gates||[]).some(g=>g[1]===N.room(q[0],q[1])))break;
      let hit=false;for(const[id,o]of at)if(id!==i.id&&eye(o[0],o[1],q[0],q[1])<T.shove.gap&&eye(o[0],o[1],q[0],q[1])<eye(o[0],o[1],x+.5,y+.5))hit=true;if(hit)break;x+=dx;y+=dy;if(H.hidden(x,y)<.4){b=[x,y];n=c}}
    at.set(i.id,[b[0]+.5,b[1]+.5]);if(n){i.slide={x0:i.x,y0:i.y,x1:b[0]+.5,y1:b[1]+.5,t:0,sec:T.shove.first+T.shove.cell*n};moved.push({type:'item',id:i.id})}}
  S.wave={state:'roll',to,t:0,sec:Math.max(T.shove.sway,...S.items.map(i=>i.slide?i.slide.sec:0))};S.sway=T.shove.sway;S.n.to=null;emit('wave',S,{state:'roll',to,items:moved})}
hook('step',(S,dt)=>{const w=S.wave,next=S.waves[0];if(next&&!w&&S.t>=next[0]-T.shove.sign){S.wave={state:'warn',to:next[1],t:0,sec:T.shove.sign};emit('wave',S,{state:'warn',to:next[1],items:[]})}
  if(next&&S.t>=next[0]&&S.wave&&S.wave.state==='warn'){S.waves.shift();roll(S,next[1],next[2])}
  else if(S.wave){S.wave.t+=dt;if(S.wave.state==='roll'&&S.wave.t>=S.wave.sec){S.wave=null;emit('wave',S,{state:'end',to:null,items:[]})}}
  for(const i of S.items)if(i.slide){const s=i.slide,u=Math.min(1,(s.t+=dt)/s.sec),e=1-(1-u)*(1-u);i.x=s.x0+(s.x1-s.x0)*e;i.y=s.y0+(s.y1-s.y0)*e;if(u===1){i.x=s.x1;i.y=s.y1;i.slide=null}}
  if(S.sway>0){S.sway=Math.max(0,S.sway-dt);for(const p of S.ppl)if(!p.seat&&!p.path.length&&!p.dust&&!p.fight&&!p.hop&&!p.hid)p.anim='sway';if(S.n.anim==='idle')S.n.anim='sway'}});
/* she goes where it will lie, and waits for it there */
hook('cells',(S,r)=>{const i=r.type==='item'&&X.item(S,r.id);return i&&i.slide?[[fl(i.slide.x1),fl(i.slide.y1)]]:null});
hook('kind',(S,r)=>{const i=r.type==='item'&&X.item(S,r.id);return i&&i.slide?'~':null});

/* ================= veil: fog ================= */
const sees=(S,x,y)=>{const V=S.veil,n=S.n;if(hyp(x-n.x,y-n.y)<=V.r)return true;for(const id of V.lamps)if(S.f[id].state==='lit'){const o=H.byId[id];if(hyp(x-o.x-o.w/2,y-o.y-o.d/2)<=V.lamp)return true}return false};
const seen=(S,o)=>{const V=S.veil,n=S.n;if(off(n.x,n.y,o)<=V.r)return true;for(const id of V.lamps)if(S.f[id].state==='lit'){const l=H.byId[id];if(off(l.x+l.w/2,l.y+l.d/2,o)<=V.lamp)return true}return false};
/* in the evening the lamps burn already */
hook('begin',S=>{if(S.lv.mood==='eve')for(const o of H.f)if(o.kind==='lampstand')S.f[o.id].state='lit'});
hook('begin',S=>{const v=S.lv.veil;S.veil=null;if(!v)return;S.veil={kind:v.kind||'dark',r:v.r*X.up(S,'lamp'),lamp:T.veil.lamp,lamps:v.lamps,open:0,cells:new Uint8Array(H.W*H.D),known:{},look:0};for(const id of v.lit||[])S.f[id].state='lit';watch(S)});
function watch(S){const V=S.veil;V.r=V.open>0?T.veil.far:S.lv.veil.r*X.up(S,'lamp');for(const c of WALK){const i=c[1]*H.W+c[0];if(!V.cells[i]&&sees(S,c[0]+.5,c[1]+.5))V.cells[i]=1}
  for(const i of S.items)if(!V.known[i.id]&&sees(S,i.x,i.y))V.known[i.id]=1;for(const o of H.f)if(S.f[o.id].dirty?!V.known[o.id]&&seen(S,o):V.known[o.id])V.known[o.id]=S.f[o.id].dirty}
hook('step',(S,dt)=>{const V=S.veil;if(!V)return;if(V.open>0&&(V.open-=dt)<=0){V.open=0;emit('veil',S,{state:'back'})}
  if((V.look-=dt)<=0){V.look=.1;watch(S)}});
/* only what is dirty or lies about hides in it: lamps, clouds, signs, and who wants something shine through */
hook('hide',(S,r)=>{const V=S.veil;if(!V)return false;if(r.type==='item')return!V.known[r.id];if(r.type!=='f'||V.lamps.includes(r.id))return false;const f=S.f[r.id];return!!f&&f.dirty===1&&!V.known[r.id]&&!f.ask&&!f.next&&!S.ppl.some(p=>p.dust&&p.dust.for.id===r.id)});
hook('wants',(S,r)=>r.type==='cell'&&!!S.veil&&N.free(...r.id.split(',').map(Number)));
hook('kind',(S,r)=>r.type==='cell'?'~':null);
/* a new place on the floor takes the place of the one before */
hook('tap',(S,r)=>{if(r.type==='cell'&&S.veil&&S.q.length<T.queue&&N.free(...r.id.split(',').map(Number))){const i=S.q.findIndex(q=>q.type==='cell'&&q.id!==r.id);if(i>=0)S.q.splice(i,1)}return null});
station('lampstand',{wants:(S,id)=>!!S.veil&&S.veil.lamps.includes(id)&&S.f[id].state!=='lit',act:()=>'lamp'});
job('lamp',{sec:T.veil.sec,anim:'work',tool:'match',any:1,done(S,r){S.f[r.id].state='lit';S.f[r.id].next=0;watch(S);const n=S.veil.lamps.filter(id=>S.f[id].state==='lit').length;emit('lamp',S,{ref:r,n,left:S.veil.lamps.length-n});return T.veil.pts}});
hook('step',S=>{if(S.veil)for(const id of S.veil.lamps)S.f[id].next=S.f[id].state==='lit'?0:1});
/* nothing to be seen: the nearest dark lamp, else the nearest corner where she has not been */
hook('nowhere',S=>{const V=S.veil;if(!V||S.n.job)return null;const way=N.field([S.n.x,S.n.y]);let b=null,bd=1e9;for(const c of WALK)if(!V.cells[c[1]*H.W+c[0]]){const d=way(c[0],c[1]);if(d<bd){bd=d;b=c}}return b?{type:'cell',id:b.join()}:null});
guess('lamp',(S,r,way,v)=>v-6);
SN.calls.add('gong',{icon:'horn',wait:30,sec:.8,pts:60,anim:'pull',tool:'bell'},{come(S,id){if(S.f[id].state)return false;SN.calls.ring(S,'gong',F(id));return true},
  ok(S,c){const f=S.f[c.ref.id];f.state='ring';f.t=0;f.sec=T.veil.open;if(S.veil){S.veil.open=T.veil.open;watch(S)}},late:()=>[]});
hook('step',(S,dt)=>{const f=S.f.bell;if(f&&f.state==='ring'&&(f.t+=dt)>=f.sec){f.state=null;f.t=0}});

/* ================= gates: a gangway goes up and comes down again ================= */
hook('begin',S=>{S.gates={};S.locks=(S.lv.gates||[]).slice();S.apart=0;for(const[,id]of S.locks)S.gates[id]={state:'down',k:0,t:0,sec:0}});
const on=(id,x,y)=>N.room(x,y)===id,shutters=S=>Object.values(S.gates).some(g=>g.state==='closing'||g.state==='up');
const crowd=S=>[S.n,...S.ppl,...S.runs,...S.tail,...S.pets.filter(p=>!p.out),...S.robot?[S.robot]:[]];
/* does the rest of his way lead over it? */
function over(id,p){let x=p.x,y=p.y;for(const c of p.path){const tx=c[0]+.5,ty=c[1]+.5,n=Math.ceil(hyp(tx-x,ty-y)*4);for(let i=1;i<=n;i++)if(on(id,x+(tx-x)*i/n,y+(ty-y)*i/n))return true;x=tx;y=ty}return false}
const part=S=>{N.parts();S.apart=1};
function turnBack(S,id){if(S.n.path.length&&!on(id,S.n.x,S.n.y)&&over(id,S.n)){S.n.path=[];S.n.to=S.n.at=null}
  for(const p of S.ppl)if(p.path.length&&!on(id,p.x,p.y)&&over(id,p))Y.balk(S,p);for(const p of S.runs)if(p.path.length&&!on(id,p.x,p.y)&&over(id,p))p.path=[];for(const p of S.pets)if(p.path.length&&!on(id,p.x,p.y)&&over(id,p))p.path=[];
  const b=S.robot;if(b&&b.path.length&&!on(id,b.x,b.y)&&over(id,b)){b.path=[];b.item=null}}
hook('step',(S,dt)=>{for(let i=S.locks.length-1;i>=0;i--){const[at,id,sec]=S.locks[i],g=S.gates[id];
    if(g.state==='down'&&S.t>=at-T.gate.sign&&S.t<at){g.state='warn';g.t=0;g.sec=T.gate.sign;emit('gate',S,{id,state:'warn'})}
    if(S.t>=at&&(g.state==='warn'||g.state==='down'&&!g.k)){S.locks.splice(i,1);g.state='closing';g.t=0;g.sec=sec;g.until=at+sec;N.gate(id,.5);part(S);turnBack(S,id)}}
  for(const id in S.gates){const g=S.gates[id];g.t+=dt;
    if(g.state==='closing'){/* it waits for whoever is on it; she steps aside if she only stands there */
      const n=S.n;if(on(id,n.x,n.y)&&!n.job&&!n.path.length&&!S.q.length){const c=N.near([n.x,n.y],WALK.filter(c=>!on(id,c[0]+.5,c[1]+.5)));if(c)n.path=N.path([n.x,n.y],c)||[]}
      if(on(id,n.x,n.y)&&n.path.length&&!S.q.length){X.walk(n,T.speed,dt);n.anim=n.hold?'carry':'walk'}
      for(const p of S.ppl)if(on(id,p.x,p.y)&&!p.path.length&&!p.dust)Y.balk(S,p);
      if(!crowd(S).some(p=>on(id,p.x,p.y))){g.state='up';g.t=0;g.sec=Math.max(1,g.until-S.t);N.gate(id,0);part(S);emit('gate',S,{id,state:'up',sec:g.sec})}}
    else if(g.state==='up'){g.k=Math.min(1,g.k+dt/T.gate.move);if(g.t>=g.sec-T.gate.move)g.k=Math.max(0,(g.sec-g.t)/T.gate.move);
      if(g.t>=g.sec){g.state='down';g.k=0;g.t=g.sec=0;N.gate(id,1);part(S);S.apart=shutters(S)?1:0;emit('gate',S,{id,state:'down'})}}}});
/* what lies on the other side */
hook('block',(S,r)=>{if(!S.apart||!shutters(S))return null;const n=S.n,me=N.part(n.x,n.y);if(!me||S.locks&&N.room(n.x,n.y)in S.gates)return null;const l=X.cells(S,r);return l.length&&!l.some(c=>N.part(c[0],c[1])===me)?'gate':null});
hook('shut',(S,p,c)=>{if(!S.apart||!shutters(S))return false;const a=p.chair?p.chair.from:[p.x,p.y];return N.part(...a)!==N.part(...c)});
/* as near to the gangway as she gets */
hook('edge',(S,n)=>{const me=N.part(n.x,n.y),l=WALK.filter(c=>N.part(c[0],c[1])===me&&[[1,0],[-1,0],[0,1],[0,-1]].some(d=>N.room(c[0]+d[0],c[1]+d[1])in S.gates));return l.length?N.near([n.x,n.y],l):null});

/* ================= hunt: nine places, three clues, one hare ================= */
hook('begin',S=>{const h=S.lv.hunt;S.hunt=null;if(!h)return;S.hunt={who:h.who,at:h.at,places:h.places.slice(),n:0,found:0,t:0};for(const id of h.places)Object.assign(S.f[id],{ask:'question',ring:-1,kept:1});h.clues.forEach((c,i)=>{X.add(S,'clue',c[0],c[1]).v=i%3})});
const place=(S,r)=>!!S.hunt&&r.type==='f'&&S.hunt.places.includes(r.id);
hook('wants',(S,r)=>place(S,r));hook('kind',(S,r)=>place(S,r)?'look':null);hook('count',S=>S.hunt&&!S.hunt.found?1:0);
function rule(S,ids){for(const id of ids){S.hunt.places.splice(S.hunt.places.indexOf(id),1);Object.assign(S.f[id],{ask:null,ring:-1,kept:0})}return ids}
job('clue',{sec:T.floor.clue.sec,anim:'reach',done(S,r){X.rid(S,r);const U=S.hunt,gone=[];if(U&&!U.found){const l=U.places.filter(id=>id!==U.at);for(let n=T.hunt.gone[U.n]||0;n>0&&l.length;n--)gone.push(l.splice(S.rnd()*l.length|0,1)[0]);U.n++;rule(S,gone)}emit('hunt',S,{state:'clue',ref:r,gone});return T.floor.clue.pts}});
job('look',{sec:T.hunt.sec,anim:'talk',any:1,done(S,r){const U=S.hunt;if(r.id!==U.at){rule(S,[r.id]);emit('hunt',S,{state:'nobody',ref:r,gone:[r.id]});return 0}U.found=1;U.t=0;const gone=rule(S,U.places.slice());Object.assign(S.f[r.id],{state:'open',t:0,sec:1e9});emit('hunt',S,{state:'found',ref:r,gone});return T.hunt.pts}});
hook('step',(S,dt)=>{if(S.hunt&&S.hunt.found)S.hunt.t+=dt});
guess('clue',(S,r,way,v)=>v-6);guess('look',(S,r,way,v)=>{const n=S.hunt.places.length;return n>1&&S.items.some(i=>i.k==='clue')?null:v+(n-1)*2-4});

/* ================= orders: three of a kind in a row, one order after the other; then the chest ================= */
const O=T.orders;
hook('begin',S=>{const l=S.lv.orders;S.aim=null;S.loot=0;if(l)S.aim={kind:'orders',list:l.map(([group,of])=>({group,icon:O.icon[group],n:0,of,done:0})),at:0,open:1,rest:0,chest:S.lv.chest}});
hook('count',S=>S.aim&&S.aim.open?1:0);
const now=S=>S.aim&&S.aim.open?S.aim.list[S.aim.at]||null:null;
/* how much there is of a group */
const stock=(S,g)=>S.items.filter(i=>T.floor[i.k].group===g&&!i.afloat).length+H.f.filter(o=>o.mess&&o.mess.group===g&&S.f[o.id].dirty).length;
function next(S,done){const A=S.aim,o=A.list[A.at];o.done=done;if(done===1)pts(S,O.pts);emit('order',S,{state:done===1?'ok':'ease',i:A.at,n:o.n,of:o.of,group:o.group});A.at++;A.rest=O.pause;
  const q=A.list[A.at];if(q)emit('order',S,{state:'new',i:A.at,n:0,of:q.of,group:q.group});else{S.f[A.chest].state='glint';S.f[A.chest].next=1;emit('order',S,{state:'glint',i:A.at,n:0,of:0,group:null})}}
SN.on('done',d=>{const S=d.S,o=now(S);if(!o||!d.group)return;if(d.group!==o.group){o.n=0;return}o.n++;if(o.n<o.of)emit('order',S,{state:'step',i:S.aim.at,n:o.n,of:o.of,group:o.group});else next(S,1)});
SN.on('clear',d=>{const o=now(d.S);if(o)o.n=0});
hook('step',(S,dt)=>{const o=now(S);if(!o)return;if(S.aim.rest>0){S.aim.rest-=dt;return}if(S.n.job&&S.n.job.group===o.group)return;if(o.n+stock(S,o.group)<o.of)next(S,2)});
station('capstan',{wants:(S,id)=>!!S.aim&&S.f[id].state==='glint',act:()=>'chest'});
job('chest',{sec:O.chest.sec,anim:'reach',any:1,done(S,r){S.aim.open=0;S.f[r.id].state='chest';S.f[r.id].next=0;S.loot=O.chest.coins[S.again?1:0];emit('order',S,{state:'chest',i:S.aim.at,n:0,of:0,group:null,coins:S.loot,ref:r});return O.chest.pts}});
guess('chest',(S,r,way,v)=>v-4);
hook('strip',S=>{const A=S.aim;return A?[...A.list.map((o,i)=>({icon:o.icon,n:o.n,of:o.of,done:o.done,now:i===A.at?1:0})),{icon:'chest',n:0,of:0,done:A.open?0:1,now:A.open&&A.at>=A.list.length?1:0}]:null});
/* the order first; what a later order needs stays for later */
guess('*',(S,r,way,v,g,k)=>{const o=now(S);if(!o||!g)return v;if(g===o.group)return v-25-(o.n?10:0);return o.n?v+60:S.aim.list.slice(S.aim.at+1).some(q=>q.group===g)?v+30:v});
})(globalThis.SN=globalThis.SN||{});
