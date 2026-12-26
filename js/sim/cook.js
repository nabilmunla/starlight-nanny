/* The kitchen: hungry family -> ingredients -> stove -> table -> plates. DESIGN 7.6.
   One flow, many recipes. A recipe:
     need   [[thing, kind of station it comes from], ...]; the same thing may be needed several times.
            Things that lie about as items (SN.item with take:'food') are picked up instead
     sec    on the stove; work: seconds Dasha stands at the stove herself (chopping); mini: 'flip' instead of cooking
     foam   when the pot wants stirring, as shares of sec
     candles 1: lit at the table before anybody eats
     to     the finished thing is put away there and nobody eats (jam): kinds of stations, first one present
   Every meal counts as two things to do (dinner, dishes), candles and foam one more each. */
(function(SN){'use strict';
const T=SN.tune, G=SN.sim, E=(n,S,d)=>SN.emit(n,Object.assign({S},d));
SN.recipes={};
SN.recipe=(id,def)=>SN.recipes[id]=Object.assign({id,need:[],sec:9},def);
const f=(from,...l)=>l.map(k=>[k,from]);
SN.recipe('soup',{need:f('fridge','veg')});
SN.recipe('macaroni',{need:f('fridge','pasta','cheese')});
SN.recipe('cake',{need:[...f('fridge','milk'),...f('cupboard','flour','berries')],sec:12,candles:1});
SN.recipe('porridge',{need:f('fridge','milk'),sec:6});
SN.recipe('pancakes',{need:[...f('fridge','milk'),...f('cupboard','flour')],sec:2,mini:'flip'});
SN.recipe('jam',{need:[...f('yard','apple','apple','apple'),...f('cellar','sugar')],sec:20,foam:[.35,.7],to:['jars','cellar','shelf','table']});
SN.recipe('eggs',{need:f('yard','egg','egg','egg'),sec:6});
SN.recipe('salad',{need:f('fridge','potato','peas','carrot'),sec:0,work:3});

const M=S=>S.m.cook, cur=S=>M(S)&&M(S).cur;
const units=r=>(r.to?1:2)+(r.candles?1:0)+(r.foam?r.foam.length:0);
const loose=k=>{const d=SN.itemKinds[k];return!!d&&d.take==='food'};
/* which furniture gives this; whatever a place does not have is in the fridge */
const ALSO={cellar:'sugar',cupboard:'sideboard'};
const source=(S,[k,from])=>loose(k)?null:G.st(S,from)||(ALSO[from]&&G.st(S,ALSO[from]))||G.st(S,'fridge')||G.st(S,'cupboard')||G.st(S,'stove');
/* what is still missing from the pot, not counting what somebody already carries */
function missing(S,b){const c=cur(S);if(!c||c.state!=='need')return[];
  const got=c.have.slice();for(const o of b?[b]:[S.n,...S.npc])if(o.carry&&o.carry.k==='food')got.push(...o.carry.list);
  return c.r.need.filter(([k])=>{const i=got.indexOf(k);if(i<0)return true;got.splice(i,1);return false})}
const wanted=(S,list)=>{const l=cur(S)&&cur(S).state==='need'?list.slice():[],have=cur(S)?cur(S).have.slice():[];
  return l.filter(k=>{const n=cur(S).r.need.filter(e=>e[0]===k).length,h=have.filter(x=>x===k).length;if(h<n){have.push(k);return true}return false})};

function hungry(S,force){const m=M(S),at=m.next[0];if(m.cur||!at)return false;if(!force&&S.t<(at.at||0))return false;
  m.next.shift();const r=at.r;m.cur={r,have:[],state:'need',foams:r.foam?r.foam.length:0,stir:0,hot:0};const t=G.st(S,'table'),s=G.st(S,'stove');s.have=m.cur.have;s.recipe=t.recipe=r.id;t.bubble=r.id;
  E('need',S,{npc:t,kind:r.id});return true}
function finish(S){const m=M(S),t=G.st(S,'table'),s=G.st(S,'stove');m.cur=null;m.done++;t.state='idle';t.bubble=null;t.recipe=null;s.recipe=null;s.have=[]}

/* the family comes to the table; chairs are P.stations.table.eat or places round it */
const EATERS=['gloria','rex','max','ruby','captain','tim','violetta','zoya'];
function call(S){const t=G.st(S,'table'),c=cur(S),l=S.P.stations[t.id].eat||[[-34,1,1],[34,1,-1],[-17,-3,1],[17,-3,-1],[-48,3,1],[48,3,-1]];let i=0;
  c.state='eat';c.t=T.meal.eat;t.state='eat';t.bubble=null;E('eat',S);
  for(const w of EATERS){const p=G.npc(S,w);if(!p||!G.isFree(p)&&p.busy!=='play'||i>=l.length)continue;const e=l[i++];
    G.send(S,p,{x:t.x+e[0],y:t.y+e[1]},95);p.busy='eat';p.look=e[2]||(e[0]<0?1:-1)}
  G.bark(S,'eat')}
function rise(S){for(const p of S.npc)if(p.busy==='eat'){p.busy=null;p.pose=null;p.mood=null;p.wait=.3+S.rnd()}}

function boil(S,st){const c=cur(S),r=c.r;c.state='cook';c.hot=0;st.warn=0;st.foam=0;
  if(r.work||!r.sec){st.state='done';st.t=0;st.d=1;E('machine',S,{st,state:'done'})}
  else G.run(S,st,r.sec*(1-T.cook*G.level(S,'cook')))}

SN.mech('cook',{on:spec=>!!(spec.meals&&spec.meals.length),
  init(S){const ok=G.st(S,'stove')&&G.st(S,'table');
    S.m.cook={next:ok?S.spec.meals.map(e=>({at:e.at,r:SN.recipes[e.recipe]})).filter(e=>e.r):[],cur:null,done:0,t:0};
    for(const k of['stove','table']){const s=G.st(S,k);if(s){s.recipe=null;s.have=[];s.warn=0;s.foam=0}}},
  left(S){const m=M(S),c=m.cur;let n=0;for(const e of m.next)n+=units(e.r);if(!c)return n;
    if(c.state==='plates'||c.state==='wash'||c.state==='eat')return n+1;
    return n+(c.state==='candles'?2:(c.r.to?1:2)+(c.r.candles?1:0)+c.foams)},
  later:S=>M(S).next.reduce((n,e)=>n+units(e.r),0),
  hurry(S){return hungry(S,true)},
  evening(S){rise(S)},
  step(S,dt){const m=M(S),c=m.cur;if(S.phase!=='day')return;
    if(!c){hungry(S);return}
    const st=G.st(S,'stove'),t=G.st(S,'table');
    if(c.state==='need'){                       // an apple that rolled away for good must not stop the day
      if((m.t-=dt)<=0){m.t=2;for(const[k]of missing(S))if(loose(k)&&!S.items.some(i=>i.k===k)&&!S.wait.some(w=>w.k===k)){S.extra++;G.trouble(S,k);break}}}
    else if(c.state==='cook'){
      if(c.stir>0){                              // foam is rising
        if((c.stir-=dt)<=0){c.stir=0;c.foams--;st.foam=0;st.bubble=null;S.stats.foam=(S.stats.foam||0)+1;G.trouble(S,'puddle',{near:st,v:9})}
        else st.foam=c.stir;
        if(st.state==='run')st.t=Math.max(st.t,.3)}
      else if(c.foams&&st.state==='run'&&1-st.t/st.d>=c.r.foam[c.r.foam.length-c.foams]){c.stir=T.meal.foam*S.slow;st.foam=c.stir;st.bubble='stir';G.bark(S,'jam')}
      if(st.state==='done'){
        if(c.r.mini&&!c.flip){c.flip=1;G.show(S,'mini',c.r.mini,r=>{const n=Math.round((r&&r.score||0)*3);S.stats.golden=(S.stats.golden||0)+n;G.pay(S,2*n,st)},{n:3});return}
        if(!st.bubble){st.bubble=c.r.id;c.hot=0}
        c.hot+=dt;
        if(!S.relaxed&&!c.r.to&&!c.r.work){const M=T.meal,was=st.warn;
          if(c.hot>M.smoke&&S.q[0]===st)c.hot=Math.min(c.hot,M.burn-.2);   // she is on her way: hold on
          st.warn=SN.clamp((c.hot-M.smoke)/(M.burn-M.smoke),0,1);st.ring=st.warn;
          if(!was&&st.warn)E('machine',S,{st,state:'smoke'});
          if(c.hot>=M.burn){c.state='need';c.have.pop();st.state='idle';st.warn=st.ring=0;st.bubble=null;t.bubble=c.r.id;S.stats.burn=(S.stats.burn||0)+1;E('burn',S,{thing:st});G.bark(S,'burn')}}}}
    else if(c.state==='eat'){for(const p of S.npc)if(p.busy==='eat'&&!p.path.length&&p.pose!=='sit'){p.pose='sit';p.mood='chew';p.dir=p.look}
      t.ring=SN.clamp(1-c.t/T.meal.eat,0,1);
      if((c.t-=dt*S.fast)<=0){c.state='plates';t.state='plates';t.bubble='plates';t.ring=0;rise(S)}}},
  /* one tap on the table is one errand: what is missing goes on the stove; what is cooking comes to the table; plates go to be washed */
  tap(S,th){const c=cur(S);if(!c||th.k!=='table'||th.type!=='station'||S.phase!=='day')return;const H=G.after(S),st=G.st(S,'stove');if(H===undefined||S.q.includes(th)||S.q.includes(st))return;let l=null;
    if(c.state==='need'){if(H&&H.k!=='food')return;const m=missing(S);if(m.some(e=>loose(e[0]))||m.length+(H?H.n:0)>G.cap(S,'food'))return;l=[...new Set(m.map(e=>source(S,e)))].filter(s=>s!==st&&!S.q.includes(s));l.push(st)}
    else if(H)return;
    else if(c.state==='cook'&&!c.r.to)l=[st,th];
    else if(c.state==='plates'){const d=G.st(S,'dish')||G.st(S,'sink');if(d)l=[th,d]}
    if(!l||S.q.length+l.length>T.queue)return;for(const s of l)G.queue(S,s);return true},
  act(S,who,th){if(th.type!=='station')return;const c=cur(S),b=G.who2body(S,who),C=b.carry;
    if(C&&C.k==='jar'){const to=C.to.find(k=>G.st(S,k));if(th.k===to)return[.5,()=>{b.carry=null;finish(S);E('drop',S,{carry:C,thing:th});G.chore(S,th,{who,pay:5})},'wipe']}
    if(th.k==='stove')return stove(S,who,th,c,b,C);
    if(th.k==='table')return table(S,who,th,c,b,C);
    if(th.k==='dish'||th.k==='sink')return C&&C.k==='plates'?[.5,()=>{b.carry=null;finish(S);E('drop',S,{carry:C,thing:th});G.chore(S,th,{who,pay:5})},'wipe']:undefined;
    /* the fridge, the cupboard: everything it has, in one go */
    const l=missing(S).filter(e=>source(S,e)===th);if(!l.length)return th.k==='fridge'&&C&&C.k==='food'&&!missing(S,b).length?'needstove':undefined;
    const room=G.cap(S,'food')-(C?C.list&&C.k==='food'?C.n:99:0);if(room<=0)return'full';
    return[.5,()=>{const c2=b.carry||(b.carry={k:'food',n:0,list:[]});for(const[k]of l.slice(0,room)){c2.list.push(k);c2.n++}E('pick',S,{carry:c2,thing:th})},'kneel']}});

function stove(S,who,s,c,b,C){
  if(c&&c.stir>0)return[.5,()=>{if(!(c.stir>0))return;c.stir=0;c.foams--;s.foam=0;s.bubble=null;S.stats.stir=(S.stats.stir||0)+1;G.chore(S,s,{who,pay:2})},'stir'];
  if(c&&c.state==='need'){
    if(C&&C.k==='food'){const last=missing(S,b).length===0&&c.r.work||0;
      return[.5+last,()=>{const add=wanted(S,b.carry?b.carry.list:[]);c.have.push(...add);E('drop',S,{carry:b.carry,thing:s});b.carry=null;if(c.have.length>=c.r.need.length)boil(S,s)},last?'stir':'pour']}
    return C?'full':'needfood'}
  if(C&&C.k==='food')return[.3,()=>{b.carry=null},'pour'];          // nobody needs it any more: put it down
  if(!c||c.state!=='cook')return C?'full':'nofood';
  if(s.state==='run')return'wait';
  return C?'full':[.3,()=>{s.state='idle';s.bubble=null;s.warn=s.ring=0;c.state='serve';const r=c.r;
    b.carry=r.to?{k:'jar',n:1,list:[],recipe:r.id,to:r.to}:{k:'dinner',n:1,list:[],recipe:r.id};
    const t=r.to?G.st(S,r.to.find(k=>G.st(S,k))):G.st(S,'table');G.st(S,'table').bubble=null;if(t)t.bubble=r.id;
    E('machine',S,{st:s,state:'take'});E('pick',S,{carry:b.carry,thing:s})},'kneel']}
function table(S,who,t,c,b,C){
  if(C&&C.k==='dinner')return[.6,()=>{b.carry=null;t.bubble=null;E('serve',S,{recipe:C.recipe});G.chore(S,t,{who,pay:5});S.stats.meals=(S.stats.meals||0)+1;
    if(c&&c.r.candles){c.state='candles';t.state='candles';t.bubble='candles'}else call(S)},'pour'];
  if(!c)return C?'full':'nofood';
  if(c.state==='candles')return C?'full':[1.5,()=>{G.chore(S,t,{who,pay:3});call(S)},'wipe'];
  if(c.state==='plates')return C?'full':[.5,()=>{t.state='idle';t.bubble=null;if(!G.st(S,'dish')&&!G.st(S,'sink')){finish(S);G.chore(S,t,{who,pay:5});return}
    c.state='wash';b.carry={k:'plates',n:1,list:[]};E('pick',S,{carry:b.carry,thing:t})},'kneel'];
  if(c.state==='need')return C&&C.k==='food'?'needstove':'needfood';
  return C?'full':'nothing'}

for(const k of['fridge','cupboard','cellar','sugar','jars','stove','table','dish','sink'])
  SN.station(k,{patient:k==='stove'?1:0,act:(S,who)=>G.who2body(S,who).carry?'full':k==='fridge'||k==='stove'?'nofood':'nothing'});
/* for the recipe card: 2 in the pot, 1 in somebody's hands, 0 still to fetch */
SN.sim.recipe=S=>{const c=cur(S);if(!c)return null;const have=c.have.slice(),held=[];for(const o of[S.n,...S.npc])if(o.carry&&o.carry.k==='food')held.push(...o.carry.list);
  const take=(l,k)=>{const i=l.indexOf(k);if(i<0)return false;l.splice(i,1);return true};
  return{id:c.r.id,state:c.state,need:c.r.need.map(([k,from])=>({k,from,got:c.state!=='need'||take(have,k)?2:take(held,k)?1:0}))}};
})(globalThis.SN=globalThis.SN||{});
