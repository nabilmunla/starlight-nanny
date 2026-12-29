/* The family: strolling, sitting, looking out, talking, dancing; ideas, the dust cloud, being caught; quarrels; dinner; the one who walks in his sleep. DESIGN 7.5, 7.7, 7.20.
   Everybody has at most one plan: {k, go:still on the way, then(): on arrival, end(): when its time is over, ...}.
   k: stand look sit talk listen chat dance mess sorry fight eat bed, and for calls.js: hide cry help found pat wait.
   A seat is reached by a short hop from the cell in front of it (p.hop); p.on is the piece one sits on or is about to sit on. */
(function(SN){'use strict';
const T=SN.tune,F=T.family,X=SN.sim._,N=SN.nav,fl=Math.floor,hyp=Math.hypot,PI=Math.PI;
/* of the present house. DROP: cells on which something may be dropped: seen from above, and not in front of a chair. VIEWS: where one likes to
   stand and look: cell, angle. SEATS: every seat with its piece; CHAIRS: those at the table; BEDS: whose bed it is; COTS: beds children jump on;
   GATE: the cells right behind the front gate, which hides what lies there: only if there is no other; FLOOR: where one dances */
let H,DROP,VIEWS,SEATS,CHAIRS,BEDS,COTS,GATE,SONG,FLOOR;
SN.build(h=>{H=h;SONG=H.song||[];DROP=[];for(let y=0;y<H.D;y++)for(let x=0;x<H.W;x++)if(N.free(x,y)&&H.hidden(x,y)<.4)DROP.push([x,y]);
  VIEWS=H.views.filter(v=>N.free(...v.cell));FLOOR=DROP.filter(c=>N.room(...c)===H.dance);SEATS=H.f.flatMap(o=>o.seats.map(s=>({id:o.id,s})));CHAIRS=SEATS.filter(q=>H.table.seats.includes(q.id));
  GATE=H.byId.door?H.byId.door.use.slice(0,2):[];BEDS={};COTS={};for(const who in H.family)for(const id of H.family[who].beds){(BEDS[id]=BEDS[id]||[]).push(who);if(H.family[who].kid)COTS[id]=1}});
const between=(S,r)=>r[0]+(r[1]-r[0])*S.rnd(),pick=(S,l)=>l[S.rnd()*l.length|0],mid=c=>[c[0]+.5,c[1]+.5];
const far=(x0,y0,x1,y1)=>hyp((x0-y0-x1+y1)*24,(x0+y0-x1-y1)*12);          // as the eye sees it, units
/* a free cell for a mess, the best one round x,y: no other thing so near that a thumb would mix them up */
function spot(S,x,y,r,ok,who){const may=X.ask('spot',S,x,y,who);let b=null,bd=1e9;for(const c of DROP){const d=hyp(c[0]-x,c[1]-y);if(d>r||ok&&!ok(c[0],c[1])||may&&!may(c))continue;if(S.items.some(i=>far(i.x,i.y,c[0]+.5,c[1]+.5)<F.gap))continue;const v=d+S.rnd()*r*.8+(GATE.some(g=>g[0]===c[0]&&g[1]===c[1])?r:0);if(v<bd){bd=v;b=c}}return b}

/* ================= going, hopping, sitting ================= */
const mate=(S,p)=>p.plan&&p.plan.with?X.person(S,p.plan.with):null;
/* gives up what he is doing; whoever was talking to him is free too */
function quit(S,p){const q=mate(S,p);if(q&&q.plan&&q.plan.with===p.who){q.plan={k:'stand'};q.wait=.4+S.rnd();q.anim=q.seat?'sit':'idle'}p.plan=null;p.path=[];p.mv=0;if(!p.seat&&!p.hop)p.on=null}
const still=(S,p)=>S.ppl.filter(q=>q!==p&&!q.seat&&!q.path.length).map(q=>[q.x,q.y]);
function go(S,p,c,plan){const s=p.chair,a=s?mid(s.from):[p.x,p.y],w=N.path(a,c,{others:still(S,p)});if(!w)return false;
  quit(S,p);if(s&&!(p.hop&&p.hop.off))hop(p,s.from[0]+.5,s.from[1]+.5,0,1);
  p.path=w;p.plan=plan;plan.go=1;p.goal=c;p.v=0;p.wait=0;p.greet=0;return true}
function hop(p,x,y,z,off){if(!p.seat)p.seat={x:p.x,y:p.y,z:0};p.hop={t:0,x0:p.x,y0:p.y,z0:p.seat.z,x,y,z,off};p.mv=0;p.anim=off?'walk':'jump'}
function hopping(p,dt){const h=p.hop,u=Math.min(1,(h.t+=dt)/F.hop),e=u*u*(3-2*u),s=p.seat;p.x=h.x0+(h.x-h.x0)*e;p.y=h.y0+(h.y-h.y0)*e;s.x=p.x;s.y=p.y;s.z=h.z0+(h.z-h.z0)*e+Math.sin(u*PI)*4;
  if(h.off)X.turn(p,dt,Math.atan2(h.y-h.y0,h.x-h.x0),10);else X.turn(p,dt,p.ta,12);
  if(!h.off&&u>.6&&!(p.dust))p.anim='sit';if(u<1)return;p.hop=null;if(h.off){p.seat=p.chair=p.on=null;p.anim='idle'}else s.z=h.z}
function sitDown(S,p,id,seat){p.sat=S.t;p.on=id;p.chair=seat;p.ta=seat.a;hop(p,seat.x,seat.y,seat.z,0)}
const taken=(S,p,id,seat)=>S.ppl.some(q=>q!==p&&(q.chair===seat||q.plan&&q.plan.seat===seat||q.plan&&q.plan.k==='mess'&&q.plan.ref&&q.plan.ref.id===id));
const inUse=(S,id)=>S.ppl.some(q=>q.on===id||q.plan&&(q.plan.id===id||q.plan.ref&&q.plan.ref.id===id));

/* ================= what to do when there is nothing to do ================= */
const may=(p,id)=>!BEDS[id]||BEDS[id].includes(p.who);
const near=(p,l,at)=>{let b=null,bd=1e9;for(const i of l){const c=at(i),d=hyp(c[0]-p.x,c[1]-p.y);if(d>1&&d<bd){bd=d;b=i}}return b};
const some=(S,l,n)=>{const o=[];for(let i=0;i<n&&l.length;i++)o.push(pick(S,l));return o};
const crowded=(S,p,c)=>S.ppl.some(q=>q!==p&&hyp((q.path.length?q.goal[0]+.5:q.x)-c[0]-.5,(q.path.length?q.goal[1]+.5:q.y)-c[1]-.5)<1.3)||S.items.some(i=>fl(i.x)===c[0]&&fl(i.y)===c[1]);
function rest(S,p,away){/* who waits for a thing stays where he is, on his seat or on his feet */
  if(X.wish(S,p.who)){quit(S,p);p.plan={k:'wait'};p.wait=1e9;return}
  /* a dance class, or the rehearsal for the feast: every other time they go and dance */
  if(S.lv.dance&&S.lv.dance.includes(p.who)&&p.last!=='dance'&&S.rnd()<.7){const c=pick(S,FLOOR.filter(c=>!crowded(S,p,c)));if(c&&go(S,p,c,{k:'dance'})){p.last='dance';return}}
  const r=away?1:S.rnd(),last=p.last;
  if(r<.38&&last!=='sit'){const l=SEATS.filter(q=>may(p,q.id)&&!S.f[q.id].dirty&&!S.f[q.id].giggle&&!S.f[q.id].kept&&!taken(S,p,q.id,q.s)&&!X.ask('shut',S,p,q.s.from)),q=near(p,some(S,l,3),q=>q.s.from);if(q&&go(S,p,q.s.from,{k:'sit',id:q.id,seat:q.s})){p.last='sit';return}}
  else if(r<.62&&last!=='talk'){
    /* to somebody who sits, or who stands about */
    const u=near(p,S.ppl.filter(q=>q!==p&&q.seat&&!q.hop&&!q.dust&&q.plan&&q.plan.k==='sit'),q=>[q.x,q.y]);
    if(u&&S.rnd()<.5){const f=u.chair.from,l=[[-1,0],[1,0],[-1,1],[1,1],[0,1]].map(d=>[f[0]+d[0],f[1]+d[1]]).filter(c=>N.free(c[0],c[1])&&!crowded(S,p,c)),c=l.length?N.near([p.x,p.y],l):null;if(c&&go(S,p,c,{k:'chat',to:u.who})){u.wait=Math.max(u.wait,14);p.last='talk';return}}
    const q=near(p,S.ppl.filter(q=>q!==p&&!q.seat&&!q.hop&&!q.dust&&!q.fight&&!q.path.length&&q.plan&&q.plan.k==='stand'),q=>[q.x,q.y]);
    if(q){const x=fl(q.x),y=fl(q.y),l=[[1,0],[0,1],[-1,0],[0,-1],[1,1],[-1,1],[1,-1]].filter(d=>N.clear(x+.5,y+.5,x+d[0]+.5,y+d[1]+.5)&&N.free(x+d[0],y+d[1])).map(d=>[x+d[0],y+d[1]]),c=l.length?N.near([p.x,p.y],l):null;
      if(c&&go(S,p,c,{k:'talk',with:q.who})){q.plan={k:'listen',with:p.who};q.wait=20;p.last='talk';return}}}
  else if(r<.8&&last!=='look'){const v=near(p,some(S,VIEWS.filter(v=>!crowded(S,p,v.cell)&&!X.ask('shut',S,p,v.cell)),2),v=>v.cell);if(v&&go(S,p,v.cell,{k:'look',a:v.a})){p.last='look';return}}
  const l=H.stroll.filter(c=>!X.ask('shut',S,p,c)&&!crowded(S,p,c)&&hyp(c[0]-p.x,c[1]-p.y)>(away?3:1)),c=near(p,some(S,l,away?1:3),c=>c);if(c&&go(S,p,c,{k:'stand'})){p.last='stand';return}
  quit(S,p);p.plan={k:'stand'};p.wait=between(S,F.stand);p.last=null}

/* he is where he wanted to be */
function there(S,p){const k=p.plan;k.go=0;p.mv=0;p.anim='idle';
  if(k.then)k.then();
  else if(k.k==='stand'){p.ta=S.rnd()*PI/2;p.wait=between(S,F.stand)}
  else if(k.k==='look'){p.ta=k.a;p.wait=between(S,F.look)}
  else if(k.k==='dance'){p.ta=S.rnd()*PI/2;p.wait=between(S,F.dance)}
  else if(k.k==='sit'){if(S.f[k.id].dirty){rest(S,p);return}sitDown(S,p,k.id,k.seat);p.wait=between(S,F.sit)}
  else if(k.k==='talk'){const q=mate(S,p);if(!q||!q.plan||q.plan.k!=='listen'||q.plan.with!==p.who){p.plan={k:'stand'};p.wait=between(S,F.stand);return}p.wait=q.wait=between(S,F.talk);k.turn=0;q.plan.k='talk';q.plan.turn=0;q.plan.quiet=1;X.look(p,[q.x,q.y]);X.look(q,[p.x,p.y])}
  else if(k.k==='chat'){const q=X.person(S,k.to);if(!q.seat||q.hop){p.plan={k:'stand'};p.wait=between(S,F.stand);return}k.turn=0;p.wait=between(S,F.talk);q.wait=Math.max(q.wait,p.wait+1);X.look(p,[q.x,q.y])}
  else if(k.k==='mess')cloud(S,p)
  else if(k.k==='fight'){X.look(p,k.c);p.wait=30;const q=X.person(S,k.mate);if(q&&q.plan&&q.plan.k==='fight'&&!q.plan.go&&!q.hop)brawl(S,p,q)}
  else if(k.k==='eat')sitDown(S,p,k.id,k.seat)
  else if(k.k==='bed'){sitDown(S,p,k.id,k.seat);p.wait=F.good;k.end=()=>{SN.emit('sleep',{S,who:p.who,state:'up'});rest(S,p,1)}}}

/* ================= ideas, the cloud, the mess ================= */
/* l: what to choose from; due: the hour of a song has come, and it is sung even if there is nothing left to shake */
function idea(S,p,l=(S.lv.ideas[p.who]||[]).slice(),due=0){const n=S.n;
  while(l.length){const i=l.splice(S.rnd()*l.length|0,1)[0];
    if(typeof i==='string'){const o=H.byId[i],s=COTS[i]&&o.seats[0];if(S.f[i].dirty||S.f[i].state||S.f[i].giggle||S.f[i].kept||S.q.some(q=>q.id===i)||S.n.job&&S.n.job.ref.id===i||inUse(S,i)||hyp(o.x+o.w/2-n.x,o.y+o.d/2-n.y)<F.away)continue;
      const c=s?s.from:N.near(p.chair?mid(p.chair.from):[p.x,p.y],o.use);if(c&&hyp(c[0]+.5-n.x,c[1]+.5-n.y)>=F.away&&go(S,p,c,{k:'mess',ref:{type:'f',id:i},seat:s||null}))return true}
    else{if(i.k==='song'&&!due&&!SONG.some(id=>!S.f[id].dirty))continue;const a=S.rnd()*PI*2,c=spot(S,p.x+Math.cos(a)*5,p.y+Math.sin(a)*5,5,(x,y)=>hyp(x+.5-n.x,y+.5-n.y)>=F.away&&!crowded(S,p,[x,y]),p);if(c&&go(S,p,c,{k:'mess',drop:i.k,c}))return true}}
  return false}
/* a song of the timetable counts once it is heard: if dinner calls him on the way there, he sings afterwards */
function cloud(S,p){const k=p.plan,ref=k.ref||{type:'who',id:p.who},song=k.drop==='song'?1:0;S.made++;if(song&&due(S))S.songs.shift();p.dust={t:0,sec:(song?F.song:S.lv.tell)*(S.easy?T.easy:1),for:ref,held:0,song};
  if(k.seat)sitDown(S,p,ref.id,k.seat);else if(k.ref){const o=H.byId[ref.id];X.look(p,[SN.clamp(p.x,o.x+.3,o.x+o.w-.3),SN.clamp(p.y,o.y+.3,o.y+o.d-.3)])}
  p.anim=song?'sing':k.seat||k.drop==='toy'?'jump':k.ref&&/tv|plant/.test(H.byId[ref.id].kind)?'reach':'work';SN.emit('dust',{S,who:p.who,ref});if(song)SN.emit('song',{S,who:p.who,state:'on'})}
/* the timetable of the level has a song in it: he begins as soon as he is free and nobody else is up to something; no other idea comes first */
const due=S=>S.songs.length>0&&S.t>=S.songs[0][0],busy=S=>S.ppl.some(p=>p.plan&&p.plan.k==='mess');
function sing(S){const p=X.person(S,S.songs[0][1]);if(p&&!eating(S)&&!busy(S)&&calm(p)&&!p.hop)idea(S,p,[{k:'song'}],1)}
/* the high note: every clean picture and the awards hang askew, all at once */
function jolt(S,p){const l=SONG.filter(id=>!S.f[id].dirty).map(id=>{S.f[id].dirty=1;S.f[id].by=p.who;return{type:'f',id}}),ref=l[0]||{type:'who',id:p.who};
  X.swap(S,{type:'who',id:p.who},...l);rest(S,p,1);SN.emit('settle',{S,who:p.who,ref});SN.emit('song',{S,who:p.who,state:'lost'})}
function settle(S,p){const k=p.plan,song=p.dust.song;let ref=p.dust.for;p.dust=null;S.stats.settled++;if(song){jolt(S,p);return}
  if(ref.type==='f'){S.f[ref.id].dirty=1;S.f[ref.id].by=p.who}else{const i=X.add(S,k.drop,k.c[0],k.c[1]);i.by=p.who;ref={type:'item',id:i.id}}
  X.swap(S,{type:'who',id:p.who},ref);rest(S,p,1);SN.emit('settle',{S,who:p.who,ref})}
const guilty=(S,p)=>{quit(S,p);p.plan={k:'sorry'};p.wait=F.sorry;if(p.chair)p.ta=p.chair.a;else X.look(p,[S.n.x,S.n.y]);p.anim='sorry'};
/* who walks in his sleep says nothing: she takes him to bed, where he sits for a while */
function tuck(S,p){const id=H.family[p.who].beds[0],seat=H.byId[id].seats[0];if(!go(S,p,seat.from,{k:'bed',id,seat})){guilty(S,p);return}SN.emit('sleep',{S,who:p.who,state:'bed'})}
SN.job('catch',{sec:F.catchSec,anim:'talk',any:1,done(S,r){const p=X.person(S,r.id);if(!p||!p.dust)return 0;const{for:f,song}=p.dust;p.dust=null;(p.sleep?tuck:guilty)(S,p);p.good=F.good;S.stats.caught++;SN.emit('catch',{S,who:p.who,ref:f});if(song)SN.emit('song',{S,who:p.who,state:'stop'});return F.catchPts}});

/* ================= the quarrel ================= */
/* who has just sat down stays for a moment */
const settled=(S,p)=>!(p.seat&&S.t-p.sat<3);
const calm=p=>!p.dust&&!p.fight&&!(p.plan&&/^(mess|eat|sorry|fight|hide|cry|help|found|wait|bed)$/.test(p.plan.k)),eating=S=>!!S.meal&&S.meal.stage==='eat';
function meet(S){const a=X.person(S,S.fights[0][1]),b=X.person(S,S.fights[0][2]);
  if(!calm(a)||!calm(b)||!settled(S,a)||!settled(S,b)||eating(S))return;const x=(a.x+b.x)/2,y=(a.y+b.y)/2;let c=null,bd=1e9;
  for(const q of DROP){if(!N.free(q[0]+1,q[1])||!N.step(q[0],q[1],1,0)||H.hidden(q[0]+1,q[1])>=.4)continue;const d=hyp(q[0]+.5-x,q[1]-y)+(hyp(q[0]+1-S.n.x,q[1]+.5-S.n.y)<F.away?20:0)+S.rnd()*3;if(d<bd){bd=d;c=q}}
  if(!c)return;const m=[c[0]+1,c[1]+.5],w=(p,q,c)=>go(S,p,c,{k:'fight',mate:q.who,c:m});if(w(a,b,c)&&w(b,a,[c[0]+1,c[1]]))S.pair=S.fights.shift().slice(1)}
function brawl(S,p,q){const c=p.plan.c;S.fight={x:c[0],y:c[1],t:0,sec:T.fight.t,who:S.pair[0],pair:S.pair};for(const o of[p,q]){o.fight=1;o.anim='jump'}SN.emit('fight',{S,state:'on',at:c})}
function part(S,state){const f=S.fight,two=S.ppl.filter(p=>p.fight);S.fight=null;for(const p of two){p.fight=0;if(state==='peace')guilty(S,p)}
  if(state==='lost'){const l=[];for(let i=0;i<T.fight.toys;i++){const c=spot(S,f.x-.5,f.y-.5,5);if(c){const t=X.add(S,'toy',c[0],c[1]);l.push({type:'item',id:t.id})}}X.swap(S,{type:'who',id:f.who},...l);for(const p of two)rest(S,p,1)}
  SN.emit('fight',{S,state,at:[f.x,f.y]})}
SN.job('peace',{sec:T.fight.sec,anim:'talk',any:1,done(S){if(!S.fight)return 0;S.stats.peace++;part(S,'peace');return T.fight.pts}});

/* ================= dinner ================= */
/* everybody to the table: mischief is forgotten, a quarrel is over */
function dinner(S){if(S.fight)part(S,'peace');SN.calls.hush(S);const at=(p,q)=>p.chair===q.s&&!(p.hop&&p.hop.off),free=CHAIRS.filter(q=>!S.ppl.some(p=>at(p,q)));
  for(const p of S.ppl){if(p.hid)continue;if(p.dust&&p.dust.song)SN.emit('song',{S,who:p.who,state:'stop'});p.dust=null;const has=CHAIRS.find(q=>at(p,q));if(has){quit(S,p);p.plan={k:'eat',id:has.id,seat:has.s};p.anim='sit';continue}
    quit(S,p);const q=free.sort((a,b)=>hyp(H.byId[a.id].x-p.x,H.byId[a.id].y-p.y)-hyp(H.byId[b.id].x-p.x,H.byId[b.id].y-p.y)).shift();if(!q||!go(S,p,q.s.from,{k:'eat',id:q.id,seat:q.s})){p.plan={k:'stand'};p.wait=3}}}
const sits=p=>!!p.plan&&p.plan.k==='eat'&&!p.plan.go&&!p.hop,seated=S=>S.ppl.every(p=>sits(p)||!p.plan||p.plan.k!=='eat');
function leave(S){let i=0;for(const p of S.ppl)if(p.plan&&p.plan.k==='eat'){if(p.plan.go){p.plan={k:'stand',go:1};continue}p.plan={k:'sit',id:p.on,seat:p.chair};p.anim='sit';p.wait=.6+.7*i++}S.nextIdea=Math.max(S.nextIdea,S.t+between(S,S.lv.every)*.6)}

/* ================= what calls.js wants of them. All of these: false if nobody can now ================= */
const ready=(S,p)=>calm(p)&&settled(S,p)&&!p.hop&&!eating(S);
/* sits down on the floor near by, where everybody sees it, and cries until something is done */
function sulk(S,p,then){if(!ready(S,p))return false;const l=DROP.filter(c=>hyp(c[0]+.5-p.x,c[1]+.5-p.y)<5&&!crowded(S,p,c)),c=l.length&&pick(S,l);return!!c&&go(S,p,c,{k:'cry',then(){p.wait=1e9;p.ta=PI/4;then()}})}
/* the child that is nearest creeps into a piece; nobody has time: then() at once */
function hide(S,id,then){if(inUse(S,id)||X.has(S,{type:'f',id}))return false;const o=H.byId[id],p=near({x:o.x+o.w/2,y:o.y+o.d/2},S.ppl.filter(p=>p.kid&&!p.good&&ready(S,p)),p=>[p.x,p.y]);if(!p){then();return true}
  const c=N.near(p.chair?mid(p.chair.from):[p.x,p.y],o.use);return!!c&&go(S,p,c,{k:'hide',id,then(){p.wait=0;sitDown(S,p,id,{x:o.x+o.w/2,y:o.y+o.d/2,z:0,from:c,a:PI/2});p.plan.end=()=>{p.hid=1;then()}}})}
function found(S,id){const p=S.ppl.find(p=>p.hid&&p.on===id);if(!p)return;p.hid=0;const c=DROP.filter(c=>{const d=hyp(c[0]-p.chair.from[0],c[1]-p.chair.from[1]);return d>.5&&d<3});if(!go(S,p,pick(S,c),{k:'found',then(){p.wait=F.laugh}}))rest(S,p,1)}
/* comforted: a wave, and good for a while */
function cheer(S,p){quit(S,p);p.plan={k:'found'};p.wait=F.laugh;p.good=F.good}
/* helps at this cell for sec; done() -> was it of use? */
const lend=(S,p,c,sec,done)=>ready(S,p)&&go(S,p,c,{k:'help',then(){p.wait=sec;p.plan.end=()=>{if(done())cheer(S,p);else rest(S,p)}}});
/* strokes the dog, if he still stands there */
function pat(S,p,dog){if(!p.plan||p.plan.k!=='stand'||p.path.length||p.seat)return false;p.plan={k:'pat',face:Math.atan2(dog.y-p.y,dog.x-p.x)};p.wait=T.pet.pat;return true}

/* ================= the step ================= */
function enter(S,who,[x,y]){const f=SN.folk(who),p={who,walk:f.walk,stride:f.stride,kid:f.kid||0,x:x+.5,y:y+.5,a:PI/4,ta:PI/4,path:[],mv:0,ph:0,anim:'idle',seat:null,dust:null,good:0,fight:0,
    wait:.3+S.rnd()*2.5,plan:{k:'stand'},ask:null,ring:-1,hid:0,hop:null,chair:null,on:null,goal:null,last:null,v:0,stop:0,pass:0,greet:0,sat:0,sleep:0};S.ppl.push(p);return p}
/* guests come when the doorbell is answered (or not): shared out over the bells that are still to ring, two at a time at most */
function admit(S,bells){const n=Math.min(2,Math.ceil(S.guests.length/(bells+1)));S.guests.splice(0,n).forEach((who,i)=>{rest(S,enter(S,who,H.byId.door.use[i]),1);SN.emit('guest',{S,who})})}
/* the way is shut: he thinks of something else */
const balk=(S,p)=>{quit(S,p);p.anim=p.seat?'sit':'idle';rest(S,p)};
/* cookies: the family thinks of mischief less often */
const pause=S=>between(S,S.lv.every)*X.up(S,'cookies');
function begin(S){const lv=S.lv,guests=lv.guests||[],ring=lv.calls.some(c=>c[1]==='bell');S.fights=lv.fights.slice();S.songs=(lv.songs||[]).slice();S.nextIdea=lv.first*X.up(S,'cookies');S.guests=ring?guests.slice():[];
  for(const who of ring?lv.cast:lv.cast.concat(guests))enter(S,who,SN.folk(who).home);
  /* one of them walks in his sleep: all the others lie in their beds */
  if(lv.sleep){X.person(S,lv.sleep).sleep=1;for(const id in BEDS)S.f[id].state='asleep'}}
function step(S,dt){
  if(due(S))sing(S);
  if(S.t>=S.nextIdea&&!due(S)&&S.made<S.lv.made&&S.left<Math.max(F.open,S.left0-F.room*S.made)&&!eating(S)&&!busy(S)){const l=S.ppl.filter(p=>!p.good&&calm(p)&&settled(S,p));let ok=false;
    while(l.length&&!ok)ok=idea(S,l.splice(S.rnd()*l.length|0,1)[0]);S.nextIdea=S.t+(ok?pause(S):F.retry)}
  if(S.fights.length&&S.t>=S.fights[0][0])meet(S);
  const job=S.n.job;if(S.fight){const f=S.fight;if(!(job&&job.kind==='peace')&&(f.t+=dt)>=f.sec)part(S,'lost')}
  for(const p of S.ppl){one(S,p,dt,job);if(p.sleep&&(p.anim==='walk'||p.anim==='idle'))p.anim='sleepwalk'}}
/* who is being handed something stands still */
function one(S,p,dt,job){if(p.hid||job&&job.ref.id===p.who&&SN.jobs[job.kind].still)return;if(p.good>0)p.good=Math.max(0,p.good-dt);if(p.pass>0)p.pass-=dt;if(p.hop)hopping(p,dt);
  if(p.dust){const d=p.dust;p.ph+=dt*6;if(!p.hop){X.turn(p,dt,p.ta,8);if(p.seat)p.anim='jump'}
    d.held=X.has(S,{type:'who',id:p.who})?1:0;if(job&&job.kind==='catch'&&job.ref.id===p.who){d.held=1;return}
    d.t+=dt*(d.held?F.slow:1);if(d.t>=d.sec&&!p.hop)settle(S,p);return}
  if(p.fight){const c=p.plan.c;p.ph+=dt*8;X.turn(p,dt,p.ta,8);const d=hyp(c[0]-p.x,c[1]-p.y);if(d>.32){const m=Math.min(.6*dt,d-.32)/d;p.x+=(c[0]-p.x)*m;p.y+=(c[1]-p.y)*m}return}
  if(p.hop)return;
  if(p.path.length){march(S,p,dt);if(p.path.length)return}
  if(p.plan&&p.plan.go){there(S,p);return}
  p.mv=0;p.ph+=dt*2;pose(S,p,dt);X.turn(p,dt,p.face==null?p.ta:p.face,6);
  if(p.plan&&p.plan.k==='eat')return;
  if((p.wait-=dt)<=0){if(p.plan&&p.plan.end)p.plan.end();else rest(S,p)}}
/* on the way. Two who meet: one of them waits a moment, then they pass */
function march(S,p,dt){const c=p.path[0],dx=c[0]+.5-p.x,dy=c[1]+.5-p.y,l=hyp(dx,dy)||1;p.greet=0;p.face=null;
  if(p.pass<=0){const i=S.ppl.indexOf(p);let hit=false;for(let j=0;j<S.ppl.length&&!hit;j++){const q=S.ppl[j];if(q===p||q.seat||q.path.length&&j>i)continue;const ex=q.x-p.x,ey=q.y-p.y,d=hyp(ex,ey);if(d<.8&&d<l+.3&&(ex*dx+ey*dy)/l>d*.5&&!(p.plan.with===q.who))hit=true}
    if(hit){p.mv=0;p.v=0;p.anim='idle';if((p.stop+=dt)>=F.block){p.stop=0;p.pass=1.6}return}}
  const sp=p.walk;p.v=Math.min(sp,p.v+sp*dt/.18);p.anim='walk';X.walk(p,p.v,dt)}
/* standing or sitting: small signs of life */
const POSE={sorry:'sorry',cry:'tantrum',help:'work',found:'jump',pat:'reach',dance:'dance'};
function pose(S,p,dt){const k=p.plan&&p.plan.k,n=S.n;p.face=null;
  if(p.greet>0){p.greet-=dt;p.anim='wave';p.face=Math.atan2(n.y-p.y,n.x-p.x);return}
  if(k==='eat'){p.anim=S.meal&&S.meal.on?'eat':'sit';return}
  if(POSE[k]){p.anim=POSE[k];if(k==='pat')p.face=p.plan.face;return}
  if(p.seat){p.anim='sit';return}
  if(k==='talk'){const u=p.plan;u.turn+=dt;p.anim=(fl(u.turn/1.9)+(u.quiet||0))%2?'idle':'talk';return}
  if(k==='chat'){const u=p.plan,q=X.person(S,u.to);u.turn+=dt;p.anim=fl(u.turn/1.9)%2?'idle':'talk';if(!q.seat||q.hop)p.wait=Math.min(p.wait,.8);return}
  p.anim='idle';
  if(k==='stand'||k==='look'||k==='wait'){/* the nanny comes by: they turn to her, now and then with a wave */
    const d=hyp(n.x-p.x,n.y-p.y);if(d<2.2&&d>.3&&!p.sleep){p.face=Math.atan2(n.y-p.y,n.x-p.x);if(S.t>(p.hello||0)){p.hello=S.t+14+S.rnd()*10;p.greet=1.3}}
    else if(k==='stand'&&S.rnd()<dt*.35)p.ta=S.rnd()*PI/2}
  else if(k==='listen'){const q=mate(S,p);if(q)p.face=Math.atan2(q.y-p.y,q.x-p.x)}}
/* the end: nobody hangs in the air; they turn to her and clap */
function over(S,won){S.fight=null;for(const p of S.ppl){if(p.hop){const h=p.hop;h.t=F.hop;hopping(p,0)}p.path=[];p.mv=0;p.dust=null;p.fight=0;p.plan={k:'stand'};if(!won){p.anim=p.seat?'sit':'idle';continue}
    if(p.seat)p.anim='sit';else{p.a=p.ta=Math.atan2(S.n.y-p.y,S.n.x-p.x);p.anim=p.kid?'jump':'wave'}}}
SN.family={begin,step,dinner,leave,seated,spot,over,rest,sulk,hide,found,cheer,lend,pat,ready,admit,balk};
})(globalThis.SN=globalThis.SN||{});
