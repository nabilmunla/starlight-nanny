/* The work itself: base messes, washing, rubbish, coffee. DESIGN 7.1.
   Kinds of items may be cleaned on the spot (sec, anim) or taken along (take).
   near: one tap does those beside it too; pass: swept up in passing, with empty hands.
   Station act() returns [seconds, effect, anim], a reason, or null = nothing here to tap. */
(function(SN){'use strict';
const T=SN.tune, G=SN.sim, E=(n,S,d)=>SN.emit(n,Object.assign({S},d));

/* ---------- messes ---------- */
SN.item('toys',{sec:.7,near:1,pass:1,anim:'kneel',pay:2,noise:3});
SN.item('ball',{sec:.7,near:1,pass:1,anim:'kneel',pay:2,noise:3});
SN.item('puddle',{sec:1.3,near:1,anim:'mop',pay:2,noise:5});
SN.item('sand',{sec:1.3,near:1,anim:'mop',pay:2,noise:5});
SN.item('mud',{sec:1.4,near:1,anim:'mop',pay:2,noise:5});
SN.item('dust',{sec:.9,anim:'dust',pay:2,noise:3});
SN.item('cable',{sec:.9,near:1,pass:1,anim:'kneel',pay:2,noise:3});
SN.item('shards',{sec:1.1,near:1,anim:'wipe',pay:2,noise:7});
SN.item('clothes',{take:'clothes',sec:.3,anim:'kneel',pay:3,noise:3});
SN.item('trash',{take:'trash',sec:.3,anim:'kneel',pay:2,noise:3});

/* ---------- furniture that gets dirty: dirt=1 lets spawn() choose it ---------- */
const dirt=(sec,anim,pay)=>({dirt:1,pay,act:(S,who,s)=>s.dirty?G.clean(S,who,s,sec,anim,pay):null});
SN.station('bed',dirt(1.1,'shake',2));
/* small or high up: somebody is waiting by it, so it says so. The rest only when it is the last thing left to find */
const sign=(d,icon,always)=>Object.assign(d,{step(S,s){s.bubble=s.dirty&&S.phase==='day'&&(always||S.left<=2)?icon:null}});
SN.station('vanity',sign(dirt(1.1,'dust',2),'vanity'));
SN.station('tub',sign(dirt(1.6,'wipe',3),'tub'));
SN.station('bowl',sign(dirt(.8,'pour',2),'bowl',1));
SN.station('perch',sign(dirt(.8,'pour',2),'berries',1));
/* furniture that only mechanics use */
for(const k of['crib','shelf','vaseshelf','sideboard','doormat','activity'])SN.station(k,{});

/* ---------- washing ----------
   clothes -> washer -> dryer -> basket -> wardrobe. The washer always takes more (pile), so hands
   never get stuck. Finished washing goes over into an empty dryer by itself; a clothesline has to be hung. */
const hands=(S,who)=>G.who2body(S,who);
const washSec=(S,s)=>s*(1-T.wash*G.level(S,'wash'));
const both=S=>[G.st(S,'washer'),G.st(S,'dryer')];
const canPass=(w,d)=>w&&d&&w.state==='done'&&d.state==='idle';
function pass(S){const[w,d]=both(S);if(!canPass(w,d))return;d.n=w.n;w.n=0;w.state='idle';w.bubble=null;G.run(S,d,washSec(S,T.dryer))}
function fill(S,w){if(w.state==='idle'&&w.pile){w.n=w.pile;w.pile=0;G.run(S,w,washSec(S,T.washer))}}
const basket=(S,b,s)=>{b.carry={k:'basket',n:s.n,list:[]};s.n=0;s.state='idle';s.bubble=null;E('machine',S,{st:s,state:'take'});E('pick',S,{carry:b.carry,thing:s})};

SN.station('washer',{patient:1,
  init(S,s){s.pile=0},
  /* they stand side by side: what is washed tips over into an empty dryer by itself, nobody walks for that */
  step(S,s){const d=G.st(S,'dryer');if(d)pass(S);s.bubble=s.state==='done'&&(!d||d.state==='idle')?'wet':null;fill(S,s)},
  act(S,who,s){const b=hands(S,who),C=b.carry,has=C&&C.k==='clothes',d=G.st(S,'dryer'),move=canPass(s,d);
    if(has||(move&&!C))return[.5,()=>{pass(S);
      if(has&&b.carry){s.pile+=b.carry.n;E('drop',S,{carry:b.carry,thing:s});b.carry=null}
      fill(S,s)},'kneel'];
    if(C)return'full';
    if(s.state==='done')return d?'dryerbusy':[.4,()=>basket(S,b,s),'kneel']; // a place without a dryer or a line
    return s.state==='run'?'wait':b.idle?null:'needclothes'}});            // she stood waiting, and it has gone over by itself
SN.station('dryer',{patient:1,
  step(S,s){s.bubble=s.state==='done'?'basket':null},
  act(S,who,s){const b=hands(S,who),C=b.carry,w=G.st(S,'washer');
    if(C)return C.k==='clothes'?'washfirst':'full';
    if(s.state==='done')return[.4,()=>{basket(S,b,s);pass(S);if(w)fill(S,w)},'kneel'];
    if(canPass(w,s))return[.5,()=>{pass(S);fill(S,w)},'kneel'];
    return s.state==='run'?'wait':'nothing'}});
SN.station('wardrobe',{
  act(S,who,s){const b=hands(S,who),C=b.carry;
    if(C&&C.k==='basket')return[.7,()=>{const n=C.n;b.carry=null;E('drop',S,{carry:C,thing:s});G.chore(S,s,{who,n,pay:3*n})},'wipe'];
    return C?C.k==='clothes'?'washfirst':'full':'nothing'}});

/* ---------- rubbish ---------- */
SN.station('bin',{
  act(S,who,s){const b=hands(S,who),C=b.carry;
    if(C&&C.k==='trash')return[.3,()=>{const n=C.n;b.carry=null;E('drop',S,{carry:C,thing:s});G.chore(S,s,{who,n,pay:2*n})},'kneel'];
    return C?'full':'nothing'}});

/* ---------- coffee: works with full hands, that is the point of it ---------- */
SN.station('coffee',{
  init(S,s){s.state=S.spec.coffee?'done':'off'},
  act(S,who,s){if(s.state==='off')return null;if(s.state==='run')return'wait';
    return[.6,()=>{S.n.boost=T.coffee.sec+T.coffee.beans*G.level(S,'beans');S.stats.coffee=(S.stats.coffee||0)+1;G.run(S,s,T.coffee.refill)},'tea']}});
})(globalThis.SN=globalThis.SN||{});
