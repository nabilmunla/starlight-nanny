/* The rules: state, step, taps and queue, the nanny with her hands, combos, points, the end. DESIGN 7, ARCHITECTURE 4.
   chains.js adds the stations (bins, machines, stove, crib ...), family.js the people. Nothing here knows of pixels, sounds or the page.
   A job is decided when she arrives: kindOf() names the job, or '!why' if it cannot be done now, or '~' if it is worth a moment of waiting.
   What the houses 5 to 8 add (js/more/rules.js) comes in through hooks, carries and guesses; without them not one number is another. ARCHITECTURE 4.1 */
(function(SN){'use strict';
const T=SN.tune,N=SN.nav,clamp=SN.clamp,TAU=Math.PI*2,fl=Math.floor,hyp=Math.hypot;
/* the present house: what can get dirty, the bins, the crib of each baby */
let H,MESSY,BINS,BINUSE;const cribOf={},inCrib={};
SN.build(h=>{H=h;MESSY=H.f.filter(o=>o.mess).map(o=>o.id);BINS=H.f.filter(o=>o.kind==='bin');BINUSE=BINS.flatMap(o=>o.use);
  for(const l of[cribOf,inCrib])for(const k in l)delete l[k];for(const b of H.babies){cribOf[b.id]=b.crib;inCrib[b.crib]=b.id}});

/* ================= hooks: name -> what is asked or told, in the order they came =================
   told: begin(S) step(S,dt) over(S,won) job(S,j: work begins) useful(S,list). added up: count(S).
   asked, the first answer counts: tap(S,ref) -> another ref | block(S,ref) -> why it cannot be used now | hide(S,ref) not seen yet | wants(S,ref) | kind(S,ref) -> job, '!why', '~' |
   cells(S,ref) to work from | away(S,n,ref): the way there has to be found anew | any(S,group) is left | rank(S,ref) in the queue | edge(S,n) -> the cell where she waits for what is blocked | spot(S,x,y,who) -> fn(cell) may lie there |
   shut(S,p,cell): one of the family cannot get there now | strip(S) -> the goal in pictures | nowhere(S) -> where to go if there is nothing to be tapped */
const HOOKS={},hook=(name,fn)=>{(HOOKS[name]=HOOKS[name]||[]).push(fn);return()=>{HOOKS[name]=HOOKS[name].filter(f=>f!==fn)}};
const tell=(name,a,b)=>{const l=HOOKS[name];if(l)for(const f of l)f(a,b)},ask=(name,a,b,c,d)=>{const l=HOOKS[name];if(l)for(const f of l){const v=f(a,b,c,d);if(v!=null&&v!==false)return v}return null};
/* what she carries and does not mind while she works. first(S,d): it has to go before the job d; to(S) -> the ref where she takes it by herself, or null; idle(S): seconds without a wish before she does (else T.tidy) */
const CARRY={},carry=(k,def)=>{CARRY[k]=def};
/* what the bot and the idle wave think of a kind of job: fn(S,ref,way,v,group) -> its value (seconds: the smaller the sooner) or null: not now. '*': of every kind */
const GUESS={},guess=(kind,fn)=>{GUESS[kind]=fn};

/* ================= the table of all work =================
   sec, group: value or fn(S,ref). hands: needs empty hands. with: carries on with this in her hands. any: goes with full hands. done -> points */
SN.jobs={};
SN.job=(kind,def)=>{SN.jobs[kind]=Object.assign({kind,sec:1,anim:'work',tool:null,group:null,hands:0,with:null,any:0,can:()=>true,start(){},done(){}},def)};
/* a piece of furniture with a use of its own, by its id or else its kind; the cribs are all 'crib'.
   wants(S,id): does a tap make sense now or in a plan? act(S,id): the job, '!why' or '~' */
const stations={},station=(id,def)=>{stations[id]=def},stationOf=id=>stations[id]||stations[H.byId[id].kind];
const val=(v,S,r)=>typeof v==='function'?v(S,r):v;

/* ================= refs ================= */
const same=(a,b)=>!!a&&!!b&&a.type===b.type&&a.id===b.id;
const item=(S,id)=>{for(const i of S.items)if(i.id===id)return i;return null},person=(S,id)=>{for(const p of S.ppl)if(p.who===id)return p;for(const p of S.runs)if(p.who===id)return p;return null},baby=(S,id)=>{for(const b of S.babies)if(b.id===id)return b;return null};
/* what waits for her at this place or person: DESIGN 7.16 */
const call=(S,r)=>{for(const c of S.calls)if(same(c.ref,r))return c;return null},wish=(S,who)=>{for(const w of S.wishes)if(w.ref.id===who)return w;return null};
/* who walks about while she is on the way: a runner, or somebody who waits for something */
const roams=(S,r)=>r.type==='who'&&(wish(S,r.id)||S.runs.some(p=>p.who===r.id));
const dustAt=(S,id)=>{for(const p of S.ppl)if(p.dust&&p.dust.for.type==='f'&&p.dust.for.id===id)return p;return null};
const has=(S,ref)=>S.q.some(r=>same(r,ref)),inq=(S,id)=>S.q.some(r=>r.type==='f'&&r.id===id),lies=(S,k)=>{for(const i of S.items)if(i.k===k)return true;return false};
/* the cloud over a sofa and its maker are one thing, so are a crib and its baby, and the two of a quarrel */
function norm(S,r){if(r.type==='f'){const p=dustAt(S,r.id);if(p)return{type:'who',id:p.who};if(inCrib[r.id])return{type:'who',id:inCrib[r.id]}}
  if(r.type==='who'&&S.fight){const p=person(S,r.id);if(p&&p.fight)return{type:'who',id:S.fight.who}}
  return{type:r.type,id:r.id}}
/* does a tap on this mean anything now, or later in the queue? */
function wants(S,r){if(ask('wants',S,r))return true;if(r.type==='item')return!!item(S,r.id);if(call(S,r))return true;
  if(r.type==='who'){const b=baby(S,r.id);if(b)return!!b.need;const p=person(S,r.id);return!!p&&!!(p.dust||p.fight||wish(S,r.id)||S.runs.includes(p))}
  const f=S.f[r.id],s=f&&stationOf(r.id);return!!f&&(f.dirty===1||S.leaks[r.id]===1||!!s&&!!s.wants(S,r.id)||!!dustAt(S,r.id))}
/* what she would do there if she stood there now */
function kindOf(S,r){const u=ask('kind',S,r);if(u)return u;if(r.type==='item'){const i=item(S,r.id);return i?i.k:'!nothing'}
  const c=call(S,r);if(r.type==='who'){if(cribOf[r.id])return stations.crib.act(S,r.id);const p=person(S,r.id);return p&&p.dust?'catch':p&&p.fight?'peace':c?c.kind:SN.calls.who(S,r.id)}
  if(dustAt(S,r.id))return'catch';if(c)return c.kind;if(S.leaks[r.id])return T.leaks[r.id].any?'valve':'fix';const s=stationOf(r.id);if(s&&s.wants(S,r.id))return s.act(S,r.id);return S.f[r.id]&&S.f[r.id].dirty?'mess':'!nothing'}
/* cells to stand on, how far away she may stop, and the point she looks at */
const piece=r=>H.byId[r.type==='who'?cribOf[r.id]:r.id],walker=r=>r.type==='who'&&!cribOf[r.id];
const cellOf=r=>r.id.split(',').map(Number);
function cells(S,r){if(r.type==='cell')return[cellOf(r)];const u=ask('cells',S,r);if(u)return u;if(r.type==='item'){const i=item(S,r.id);return i?[[fl(i.x),fl(i.y)]]:[]}
  if(walker(r)){const p=person(S,r.id);if(!p)return[];if(p.fight&&S.fight)return[[fl(p.x),fl(p.y)]];if(!N.free(p.x,p.y)||p.seat){const u=p.on?H.byId[p.on].use:p.dust&&p.dust.for.type==='f'?H.byId[p.dust.for.id].use:[];
      /* a chair at the table has no cell of its own to work from: the one behind it */return u.length||!p.chair?u:[p.chair.from]}return[[fl(p.x),fl(p.y)]]}
  /* not where the dog sits */
  const l=piece(r).use,m=l.filter(c=>!S.pets.some(p=>!p.out&&fl(p.x)===c[0]&&fl(p.y)===c[1]));return m.length?m:l}
const early=(S,r)=>r.type==='cell'?0:r.type==='item'?T.reach:walker(r)?T.near:0;
function middle(S,r){if(r.type==='cell')return cellOf(r).map(v=>v+.5);if(r.type==='item'){const i=item(S,r.id);return i?[i.x,i.y]:null}if(walker(r)){const p=person(S,r.id);return p?p.fight&&S.fight?[S.fight.x,S.fight.y]:[p.x,p.y]:null}
  const o=piece(r);return o?[o.x+o.w/2,o.y+o.d/2]:null}
/* furniture is looked at where it is nearest, not in its middle; a window on the wall has no depth */
function eyes(S,p,r){if(r.type!=='f'&&(r.type!=='who'||walker(r)))return middle(S,r);const o=piece(r),m=(v,a,w)=>w<1?a+w/2:clamp(v,a+.4,a+w-.4);return[m(p.x,o.x,o.w),m(p.y,o.y,o.d)]}

/* ================= a level begins ================= */
function begin(lv,o){o=o||{};if(typeof lv==='string')lv=SN.levels[lv];if(lv.house)SN.at(lv.house,lv);N.restore();
  const up={};for(const k in T.up)up[k]=0;
  const S={id:lv.id,lv,house:H.id,t:0,clock:0,limit:lv.limit,perfect:lv.perfect,easy:o.easy?1:0,again:o.again?1:0,up:Object.assign(up,o.up),rnd:SN.rng(lv.id+'/'+(o.seed==null?1:o.seed)),phase:'play',
    n:{who:'dasha',stride:T.stride,x:lv.start[0]+.5,y:lv.start[1]+.5,a:Math.PI/4,ta:Math.PI/4,path:[],mv:0,ph:0,anim:'idle',job:null,hold:null,boost:0,idle:0,to:null,at:null,wait:null,bait:0},
    q:[],f:{},items:[],ppl:[],runs:[],wishes:[],babies:H.babies.map(b=>({id:b.id,crib:b.crib,need:null,mood:'sleep',joy:0,nap:0})),calls:[],pets:[],leaks:{},leak:0,fight:null,
    dark:0,cases:0,tail:[],gone:{},chain:{group:null,n:0},score:0,made:0,left:0,left0:0,order:0,stats:{caught:0,chains:0,all:0,jobs:0,peace:0,settled:0,late:0,refused:0,walk:0,work:0,idle:0},
    all:{},nudge:null,nid:0,slip:null};
  S.baby=S.babies[0]||{need:null,mood:'sleep'};
  for(const p of H.f)S.f[p.id]={id:p.id,dirty:lv.dirty.includes(p.id)?1:0,by:null,state:null,t:0,sec:0,next:0,ask:null,ring:-1,giggle:0};
  /* some things are told apart: suitcases, the marks of the parcels */
  for(const k in lv.floor)lv.floor[k].forEach((c,i)=>{const o=add(S,k,c[0],c[1]);if(T.floor[k].looks)o.v=i%T.floor[k].looks});
  SN.family.begin(S);SN.chains.begin(S);SN.calls.begin(S);tell('begin',S);
  S.left=S.left0=count(S);S.order=order(S);SN.emit('begin',{S});SN.emit('left',{S,n:S.left});return S}
/* how good a thing from the shop is at the step she has of it */
const up=(S,k)=>{const l=T.up[k];return l[Math.min(S.up[k],l.length-1)]};
const add=(S,k,cx,cy)=>{const i={id:k[0]+(++S.nid),k,x:cx+.5,y:cy+.5,v:S.nid%(T.floor[k].looks||4),born:S.t};S.items.push(i);return i};

/* ================= the counter: DESIGN 7.3 ================= */
/* the drops from the roof are a leak, not one more thing on the floor */
function count(S){let n=S.calls.length+S.wishes.length+S.runs.length+S.leak;for(const i of S.items)if(i.k!=='drip')n++;for(const b of S.babies)if(b.need)n++;for(const id of MESSY)n+=S.f[id].dirty;for(const f of SN.chains.open)n+=f(S);const l=HOOKS.count;if(l)for(const f of l)n+=f(S);return n}
const order=S=>1-clamp(S.left/Math.max(8,S.left0),0,1);
function recount(S){const n=count(S);if(n!==S.left){S.left=n;S.order=order(S);SN.emit('left',{S,n})}if(!n&&S.phase==='play')over(S,true)}
function over(S,won){if(S.phase!=='play')return;S.phase=won?'won':'lost';S.q.length=0;const n=S.n;n.path=[];n.mv=0;n.job=n.to=n.at=null;n.anim=won?'cheer':'idle';n.a=n.ta=Math.PI/4;S.nudge=null;
  SN.family.over(S,won);tell('over',S,won);SN.emit('over',{S,won,result:result(S)})}
const bonus=(S,sec)=>{S.clock=Math.max(0,S.clock-sec);SN.emit('bonus',{S,sec})},penalty=(S,sec,why)=>{S.clock+=sec;SN.emit('penalty',{S,sec,why})};

/* ================= the finger ================= */
const no=why=>({ok:false,why});
/* what cannot wait goes to the front, in the order it was tapped: people first, then a crying baby. With a bottle in her hands she brings that one first:
   the warmer for the other twin comes after it, else each tap on him would send her back with full hands */
const crying=(S,r)=>{for(const b of S.babies)if(b.need&&b.mood==='cry'&&(r.id===b.id||r.id==='warmer'&&b.need.kind==='bottle'&&!held(S,'bottle')))return true;return false};
const rank=(S,r)=>{const u=ask('rank',S,r);if(u!=null)return u;const c=call(S,r);return walker(r)&&!wish(S,r.id)||c&&T.calls[c.kind].front?2:crying(S,r)?1:0};
function enqueue(S,ref){ref.u=rank(S,ref);let at=S.q.length;if(ref.u){at=0;while(at<S.q.length&&S.q[at].u>=ref.u)at++}S.q.splice(at,0,ref);SN.emit('queue',{S,ref,n:at+1});return at}
/* a trip to the bin she thought of herself: a new wish comes first, unless she is nearly there */
function forget(S){const i=S.q.findIndex(r=>r.auto);if(i<0)return;const n=S.n;if(i===0&&n.at&&hyp(n.at[0]+.5-n.x,n.at[1]+.5-n.y)<1.5)return;S.q.splice(i,1)}
function tap(S,raw){if(S.phase!=='play'||!raw)return no('nothing');
  if(S.slip&&same(S.slip.raw,raw)&&S.t-S.slip.t<T.slip)return no('nothing');
  const ref=norm(S,ask('tap',S,raw)||raw),n=S.n,i=S.q.findIndex(r=>same(r,ref)),slip=()=>{S.slip={raw:{type:raw.type,id:raw.id},t:S.t}};
  if(i>=0){slip();if(S.q[i].auto){S.q[i].auto=0;return{ok:true,at:i}}S.q.splice(i,1);SN.emit('unqueue',{S,ref});return{ok:true,off:true}}
  if(!wants(S,ref)||ask('hide',S,ref))return no('nothing');
  {const why=ask('block',S,ref);if(why){slip();refuse(S,why,ref);return no(why)}}
  /* what she is busy with needs no second tap, except a piece that leaks and is dirty too */
  if(n.job&&same(n.job.ref,ref)&&!(n.job.kind==='fix'&&S.f[ref.id].dirty||n.job.kind==='valve')&&!stationAgain(S,ref))return no('nothing');
  forget(S);if(S.q.length>=T.queue){SN.emit('refuse',{S,why:'full',ref});return no('full')}
  slip();
  /* a hungry baby without a bottle means the warmer first; if one is on its way already, both. Somebody who waits for a thing: its source first */
  const b=baby(S,ref.id),first=b&&b.need.kind==='bottle'&&!spare(S)&&!(n.job&&(n.job.kind==='bottle'||n.job.kind==='warm'))&&!inq(S,'warmer')?{type:'f',id:'warmer'}:SN.calls.source(S,ref);
  /* with nothing else to do she says no at once, instead of walking there first */
  if(!S.q.length&&!n.job){const why=refusal(S,kindOf(S,first),first);if(why){refuse(S,why,ref);return no(why)}}
  if(first!==ref){const at=enqueue(S,first);
    /* what is warming already is fetched and brought in one go */
    if((b&&S.f.warmer.state||boiling(S,first.id))&&S.q.length<T.queue)enqueue(S,ref);return{ok:true,at}}
  return{ok:true,at:enqueue(S,ref)}}
/* the kettle or the press is at work, or she is just setting it going */
const boiling=(S,id)=>{for(const k in T.wishes){const w=T.wishes[k];if(w.boil&&w.from===id)return!!S.f[id].state||!!S.n.job&&S.n.job.kind===w.make}return false};
const brewing=(S,r)=>{const w=wish(S,r.id),k=w&&T.wishes[w.kind];return k&&k.boil&&!held(S,k.hold)&&light(S.n.hold)&&!S.dark&&S.f[k.from].state?k.from:null};
/* a bottle in her hands that no other hungry baby is waiting for in the queue */
const spare=S=>held(S,'bottle')&&S.n.hold.n>S.babies.filter(b=>b.need&&b.need.kind==='bottle'&&(S.q.some(r=>r.id===b.id)||S.n.job&&S.n.job.ref.id===b.id)).length;
/* while she fills a machine it may be tapped for the next visit */
const stationAgain=(S,ref)=>{const k=S.n.job.kind;return ref.type==='f'&&(k==='warm'||k==='boil'||k==='press'||k==='wash'||k==='dry'||k==='cook')&&S.n.job.t>.3};
function clear(S){if(!S.q.length)return;S.q.length=0;S.n.idle=0;S.chain.group=null;S.chain.n=0;SN.emit('clear',{S})}
/* things change while they wait in the queue: a cloud becomes a mess, a quarrel two toys. The wish stays */
function swap(S,ref,...by){const i=S.q.findIndex(r=>same(r,ref));if(i<0)return;S.q.splice(i,1,...by.filter(r=>!has(S,r)).map(r=>({type:r.type,id:r.id,u:0})))}

function useful(S){const l=[];for(const i of S.items)l.push({type:'item',id:i.id});for(const id in S.f)if(!inCrib[id]&&wants(S,{type:'f',id}))l.push({type:'f',id});
  for(const p of S.ppl)if(wants(S,{type:'who',id:p.who}))l.push({type:'who',id:p.who});for(const b of S.babies)if(b.need)l.push({type:'who',id:b.id});for(const p of S.runs)l.push({type:'who',id:p.who});tell('useful',S,l);return HOOKS.hide?l.filter(r=>!ask('hide',S,r)):l}

/* ================= hands ================= */
const light=h=>!h||h.k==='bag'||h.k==='nappy'||h.k==='case'||!!CARRY[h.k],held=(S,k)=>!!S.n.hold&&S.n.hold.k===k;
const allowed=(S,d)=>d.any||light(S.n.hold)||d.with===S.n.hold.k;
/* why she cannot do this now, or null. k: what kindOf() says */
function refusal(S,k,ref){if(k==='~')return null;const d=SN.jobs[k];if(!d)return k.slice(1);if(!allowed(S,d))return'hands';const c=d.can(S,ref);return c===true?null:c||'nothing'}
/* bag or nappy have to go first; a suitcase is in the way of all work but what goes with full hands */
const binFirst=(S,d)=>{const h=S.n.hold;if(h&&CARRY[h.k])return CARRY[h.k].first(S,d);return!!h&&light(h)&&(h.k==='case'?!d.any&&d.kind!=='stow':d.hands||d.kind==='rubbish'&&(h.k==='nappy'||h.n>=up(S,'bag')))};
/* what she takes away by herself: rubbish and nappy to the nearest bin, a suitcase to the wardrobe. false: there is no way to it now */
function toBin(S){let to={type:'f',id:'ward'};const h=S.n.hold;if(CARRY[h.k]){to=CARRY[h.k].to(S);if(!to)return false}else if(h.k!=='case'){const c=N.near([S.n.x,S.n.y],BINUSE);if(!c)return false;to.id=BINS.find(o=>o.use.includes(c)).id}
  const i=S.q.findIndex(r=>same(r,to));if(i>=0)S.q.splice(i,1);S.q.unshift({type:to.type,id:to.id,u:9,auto:1});return true}
function take(S,k,more){const h=S.n.hold;if(more&&h&&h.k===k)h.n++;else S.n.hold={k,n:1};SN.emit('pick',{S,k,n:S.n.hold.n})}
function drop(S){const h=S.n.hold;if(!h)return;S.n.hold=null;SN.emit('drop',{S,k:h.k,n:h.n})}

/* ================= walking and turning, for everybody ================= */
const turn=(p,dt,to,v)=>{let d=to-p.a;d=Math.atan2(Math.sin(d),Math.cos(d));p.a+=d*Math.min(1,dt*v)};
/* true: arrived */
function walk(p,sp,dt){let left=sp*dt;p.mv=p.path.length?1:0;const k=TAU/p.stride;
  while(left>1e-9&&p.path.length){const c=p.path[0],dx=c[0]+.5-p.x,dy=c[1]+.5-p.y,d=hyp(dx,dy);if(d>1e-6){p.ta=Math.atan2(dy,dx);turn(p,dt,p.ta,14)}
    if(d<=left){p.x=c[0]+.5;p.y=c[1]+.5;p.path.shift();left-=d;p.ph+=d*k}else{p.x+=dx/d*left;p.y+=dy/d*left;p.ph+=left*k;left=0}}
  if(!p.path.length)p.mv=0;return!p.path.length}
const look=(p,m)=>{if(m&&hyp(m[0]-p.x,m[1]-p.y)>.12)p.ta=Math.atan2(m[1]-p.y,m[0]-p.x)};

/* ================= the nanny ================= */
const speed=S=>T.speed*up(S,'shoes')*(S.n.boost?T.coffee.walk:1);
const halt=n=>{n.path=[];n.mv=0;n.to=n.at=null};
function refuse(S,why,ref){S.stats.refused++;SN.emit('refuse',{S,why:SN.has('say.'+why)?why:'nothing',ref,k:S.n.hold?S.n.hold.k:null})}
function nanny(S,dt){const n=S.n;
  if(n.boost>0&&(n.boost-=dt)<=0){n.boost=0;SN.emit('coffee',{S,state:'end'})}
  if(n.job){const j=n.job;S.stats.work+=dt;turn(n,dt,n.ta,12);j.t+=dt*(n.boost?T.coffee.work:1);n.ph+=dt*9;if(j.t>=j.sec)finish(S,j);return}
  const ref=S.q[0];
  if(!ref){if(n.to||n.path.length)halt(n);idle(S,n,dt);return}
  n.idle=0;n.wait=null;S.nudge=null;
  {const why=ask('block',S,ref);if(why){stuck(S,n,why,dt);return}}
  if(!wants(S,ref)){S.q.shift();halt(n);if(!ref.auto)SN.emit('unqueue',{S,ref});return}
  /* to somebody who waits for tea, without any, and the kettle is on: there first, and she waits for it */
  const pot=n.to&&same(n.to,ref)?null:brewing(S,ref);if(pot){const i=S.q.findIndex(r=>r.type==='f'&&r.id===pot);if(i>=0)S.q.splice(i,1);S.q.unshift({type:'f',id:pot,u:ref.u});return}
  if(!same(n.to,ref)||roams(S,ref)&&strayed(S,n,ref)||ask('away',S,n,ref)){const d=ref.type==='cell'?null:SN.jobs[kindOf(S,ref)];if(d&&binFirst(S,d)){if(!toBin(S)){S.q.shift();halt(n);refuse(S,'arms',ref)}return}
    const c=N.near([n.x,n.y],cells(S,ref)),p=c&&N.path([n.x,n.y],c);if(!p){S.q.shift();halt(n);refuse(S,'nothing',ref);return}
    n.to=ref;n.at=c;n.path=p.length||early(S,ref)?p:[c]}
  const e=early(S,ref);
  if(e&&n.path.length){const m=middle(S,ref);if(hyp(m[0]-n.x,m[1]-n.y)<=e&&N.clear(n.x,n.y,m[0],m[1]))n.path=[]}
  if(n.path.length){n.anim=n.hold?'carry':'walk';S.stats.walk+=dt;if(!walk(n,speed(S),dt))return}
  arrive(S,n,ref,dt)}
/* what comes next cannot be reached now: it waits behind what can. If nothing can, she stands as near as she gets */
function stuck(S,n,why,dt){const i=S.q.findIndex(r=>!ask('block',S,r));if(i>0){S.q.push(...S.q.splice(0,i));halt(n);return}if(S.q[0].auto){S.q.shift();halt(n);return}
  n.wait=why;const c=ask('edge',S,n);if(c&&(!n.at||n.to||n.at[0]!==c[0]||n.at[1]!==c[1])){n.to=null;n.at=c;n.path=N.path([n.x,n.y],c)||[]}
  if(n.path.length){n.anim=n.hold?'carry':'walk';S.stats.walk+=dt;walk(n,speed(S),dt)}else{n.mv=0;n.anim='idle';S.stats.idle+=dt;turn(n,dt,n.ta,5)}}
/* the one she is after is not where she was heading */
function strayed(S,n,ref){const p=person(S,ref.id);return!p.seat&&(fl(p.x)!==n.at[0]||fl(p.y)!==n.at[1])}
/* which thing from the shop helps with what */
const FASTER={mop:'mop',wipe:'mop',scrub:'mop',vac:'vac',fluff:'hands',dust:'hands',tidy:'hands',water:'hands'};
function arrive(S,n,ref,dt){if(ref.type==='cell'){S.q.shift();halt(n);n.anim='idle';return}
  const k=kindOf(S,ref);n.mv=0;look(n,eyes(S,n,ref));
  if(k==='~'){turn(n,dt,n.ta,12);n.anim='idle';S.stats.idle+=dt;return}
  const d=SN.jobs[k],why=refusal(S,k,ref);
  if(!why&&binFirst(S,d)){halt(n);if(!toBin(S)){S.q.shift();refuse(S,'arms',ref)}return}
  S.q.shift();halt(n);if(why){n.anim='idle';refuse(S,why,ref);return}
  const group=val(d.group,S,ref),sec=val(d.sec,S,ref)*(FASTER[group]?up(S,FASTER[group]):1);
  n.job={kind:k,ref:{type:ref.type,id:ref.id},sec,t:0,anim:val(d.anim,S,ref),tool:val(d.tool,S,ref),group};n.anim=n.job.anim;d.start(S,ref);tell('job',S,n.job);SN.emit('start',{S,ref:n.job.ref,sec,group,kind:k})}
function finish(S,j){const d=SN.jobs[j.kind],n=S.n,ref=j.ref,g=j.group;n.job=null;n.anim='idle';let pts=d.done(S,ref)||0,all=0;S.stats.jobs++;
  if(g){const c=S.chain;if(c.group===g)c.n++;else{c.group=g;c.n=1}pts+=Math.min(T.chain.max,(c.n-1)*T.chain.step);
    if(T.chain.at.includes(c.n)){S.stats.chains++;SN.emit('chain',{S,n:c.n,ref});bonus(S,T.chain.bonus)}
    if(c.n>=T.chain.from&&!S.all[g]&&!any(S,g)){S.all[g]=1;S.stats.all++;all=T.chain.allPts;SN.emit('all',{S,group:g,ref,pts:all});bonus(S,T.chain.all)}}
  S.score+=pts+all;SN.emit('done',{S,ref,group:g,pts,n:g?S.chain.n:0,kind:j.kind});recount(S)}
/* is there anything of this group left? */
function any(S,g){if(ask('any',S,g))return true;for(const i of S.items)if(T.floor[i.k].group===g)return true;for(const id of MESSY)if(S.f[id].dirty&&H.byId[id].mess.group===g)return true;return false}
function idle(S,n,dt){n.mv=0;n.idle+=dt;S.stats.idle+=dt;
  if(n.hold&&light(n.hold)&&n.idle>(CARRY[n.hold.k]&&CARRY[n.hold.k].idle?CARRY[n.hold.k].idle(S):T.tidy)&&toBin(S))return;
  /* she looks up at the player, then left and right; after a while she waves */
  const w=n.idle%T.wave,l=n.idle>T.wave&&w<1.6;if(l&&n.anim!=='wave')S.nudge=hint(S);if(!l&&n.idle>T.wave)S.nudge=null;
  n.anim=l?'wave':'idle';if(n.idle>1)n.ta=Math.PI/4+(l||w<2?0:w<3.6?-.7:w<5.2?.7:0);turn(n,dt,n.ta,5)}

/* ================= a sensible next tap: for the bot and for the idle wave ================= */
function hint(S){const n=S.n,sp=speed(S),from=N.field([n.x,n.y]);let best=null,bs=1e9;
  for(const r of useful(S)){const t=norm(S,r);if(has(S,t)||n.job&&same(n.job.ref,t)||t.type==='cell'||ask('block',S,t))continue;let k=kindOf(S,t),to=t;
    if(k==='!bottle'){to={type:'f',id:'warmer'};if(has(S,to))continue;k=kindOf(S,to)}
    const d=SN.jobs[k];if(!d||!allowed(S,d)||k==='bin')continue;
    let way=1e9;for(const c of cells(S,to))way=Math.min(way,from(c[0],c[1]));if(way>1e8)continue;way/=sp;
    let v=way+val(d.sec,S,to);const g=val(d.group,S,to);
    if(k==='catch'){const u=person(S,t.id).dust;if(way>(u.sec-u.t)*1.6)continue;v-=60}
    else if(k==='peace')v-=50;
    else if(T.runners[k])v-=45;
    else if(/^(gown|wood|sack|box|boil|cup|press|glass)$/.test(k))v-=12;
    else if(T.calls[k]){const c=call(S,t),rest=c.sec?c.sec-c.t:1e9;if(way>rest)continue;v-=T.calls[k].front?45:rest<way+8?40:c.sec?12:k==='fuse'?20:4}
    else if(cribOf[t.id]||k==='warm'||k==='bottle')v-=S.babies.some(b=>b.mood==='cry')?40:12;
    else if(d.with)v-=30;
    else if(/^(wet|dryout|dish|clear|food|cake)$/.test(k))v-=8;
    else if(k==='coffee')v+=S.left>8?-3:20;
    else if(k==='fix'||k==='valve'||k==='drip')v-=6;
    if(to.type==='item'&&item(S,to.id).k==='snow')v-=3;
    if(g&&g===S.chain.group&&any(S,g))v-=S.chain.n%4===2?3:1.5;
    if(GUESS[k]){v=GUESS[k](S,to,way,v,g);if(v==null)continue}if(GUESS['*']){v=GUESS['*'](S,to,way,v,g,k);if(v==null)continue}
    if(v<bs){bs=v;best=t}}
  if(!best&&!S.q.length)best=ask('nowhere',S);
  return best?{type:best.type,id:best.id}:null}

/* ================= plain cleaning ================= */
const rid=(S,ref)=>{const i=S.items.findIndex(i=>i.id===ref.id);if(i>=0)S.items.splice(i,1)};
SN.job('rubbish',{sec:T.floor.rubbish.sec,group:'rubbish',anim:'reach',done(S,r){rid(S,r);take(S,'bag',1);return T.floor.rubbish.pts}});
SN.job('puddle',{sec:T.floor.puddle.sec,group:'mop',anim:'mop',tool:'mop',done(S,r){rid(S,r);return T.floor.puddle.pts}});
for(const k of['sand','paws','foam','snow'])SN.job(k,{sec:T.floor[k].sec,group:T.floor[k].group,anim:'mop',tool:k==='sand'?'vacuum':'mop',done(S,r){rid(S,r);return T.floor[k].pts}});
SN.job('toy',{sec:T.floor.toy.sec,group:'tidy',anim:'reach',done(S,r){rid(S,r);return T.floor.toy.pts}});
SN.job('case',{sec:T.floor.case.sec,anim:'reach',hands:1,done(S,r){const v=item(S,r.id).v;rid(S,r);take(S,'case');S.n.hold.n=v;return T.floor.case.pts}});
SN.job('clothes',{sec:T.floor.clothes.sec,group:'clothes',anim:'reach',hands:1,with:'clothes',done(S,r){rid(S,r);take(S,'clothes',1);if(!lies(S,'clothes'))SN.emit('lastcloth',{S});return T.floor.clothes.pts}});
const M=r=>H.byId[r.id].mess,TOOL={fluff:null,wipe:'cloth',dust:'duster',scrub:'brush',water:'can'};
SN.job('mess',{sec:(S,r)=>M(r).sec,group:(S,r)=>M(r).group,tool:(S,r)=>TOOL[M(r).group],anim:(S,r)=>M(r).group==='water'?'reach':'work',done(S,r){const f=S.f[r.id];f.dirty=0;f.by=null;return M(r).pts}});

/* ================= one step ================= */
function step(S,dt){if(S.phase!=='play'||!(dt>0))return;S.t+=dt;S.clock+=dt;
  nanny(S,dt);if(S.phase!=='play')return;SN.family.step(S,dt);SN.chains.step(S,dt);SN.calls.step(S,dt);tell('step',S,dt);recount(S);
  if(S.phase==='play'&&!S.easy&&S.clock>S.limit)over(S,false)}
function result(S){const won=S.phase==='won',star=won&&fl(S.clock+1e-6)<=S.perfect?1:0,b=won?Math.max(0,fl(S.limit-S.clock))*T.timePts+(star?T.starPts:0):0,score=S.score+b;
  return{won,clock:S.clock,perfect:S.perfect,star,score,bonus:b,coins:won?Math.round(T.coins.base+score/T.coins.per+(star?T.coins.star:0))+(S.loot||0):0,loot:won&&S.loot||0,stats:S.stats}}

/* why(S,ref): 'gate' if it cannot be reached now; hidden(S,ref): it has not been seen yet */
SN.sim={begin,step,tap,clear,useful,hint,result,hook,carry,guess,why:(S,r)=>ask('block',S,r),hidden:(S,r)=>!!ask('hide',S,r),strip:S=>ask('strip',S),
  _:{same,ask,halt,toBin,roams,item,person,baby,call,wish,add,rid,recount,count,walk,turn,look,middle,kindOf,wants,cells,bonus,penalty,station,up,take,drop,held,light,lies,inq,has,swap,refuse,allowed}};
})(globalThis.SN=globalThis.SN||{});
