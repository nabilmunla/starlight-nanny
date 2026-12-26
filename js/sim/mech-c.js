/* Mechanics three: the mutiny of day 15, and hide and seek wherever else a day asks for it. DESIGN 8, 9.

   HOW A DAY ASKS FOR IT, in spec.x
     mutiny:true          Max and Ruby have hats, the Captain sits somewhere, tied up loosely, until somebody unties him
                          (a chore like any other, no hurry), and there are two rounds of hide and seek
     seek:2 | {rounds:2, n:4, at:[.3,.7]}      only the hide and seek; at = shares of the day's work done
   A round: the children look at each other, run for it, and the small game `seek` opens (SN.minis; the house as it
   stands). Two coins for everybody found; the rest jump out by themselves. Whoever was a pirate a minute ago is
   so pleased that he helps: his hand is up at once (days with helpers).
   Every round and the Captain count as one thing to do each, so the day waits for them.

   COUNTERS  S.stats.seek (found in all)  seek1 (1 = everybody found in the first round)  untied
   TO DRAW   npc.hat 'pirate' (cast.js knows it), npc.tied 1 on the Captain (bubble 'hand', pose 'sit')
   EVENTS    'mutiny' {state:'hide'|'back'|'untied', npc}, and the usual 'mini' {id:'seek', opts:{n}} */
(function(SN){'use strict';
const T=SN.tune, G=SN.sim, W=SN.world, hyp=Math.hypot, E=(n,S,d)=>SN.emit(n,Object.assign({S},d));
const C=SN.tuneC={first:[.28,.68], n:4, run:1.7, speed:150, untie:1.4, pay:3, find:2};
const HIDERS=['max','ruby','coco','biscuit'];
const x=S=>S.spec.x||{}, crew=S=>S.npc.filter(p=>HIDERS.includes(p.who));
const calm=p=>G.isFree(p)||p.busy==='play';

SN.mech('seek',{on:spec=>!!spec.x&&!!(spec.x.seek||spec.x.mutiny)&&(spec.cast||[]).some(w=>HIDERS.includes(w)),
  init(S){const v=x(S).seek,o=typeof v==='object'?v:{rounds:typeof v==='number'?v:2};
    S.m.seek={left:o.rounds||2,at:o.at||C.first,n:o.n||C.n,round:0,st:'calm',t:0,l:[],want:0};
    if(x(S).mutiny)for(const p of S.npc)if(p.who==='max'||p.who==='ruby')p.hat='pirate'},
  left(S){const m=S.m.seek;return m.left+(m.st==='calm'?0:1)},
  later:S=>S.m.seek.left,
  hurry(S){const m=S.m.seek;if(m.st!=='calm')return true;if(!m.left)return false;m.want=1;return away(S)},
  evening(S){const m=S.m.seek;if(m.st!=='calm')back(S,m);for(const p of S.npc)if(p.hat==='pirate')p.hat=null},
  step(S,dt){const m=S.m.seek;if(S.phase!=='day')return;
    if(m.st==='calm'){if(!m.left)return;
      if(!m.want&&S.total&&1-S.left/S.total>=(m.at[m.round]==null?.6:m.at[m.round]))m.want=1;
      if(m.want)away(S);return}
    if(m.st==='run'){m.t-=dt;for(const p of m.l)if(!p.path.length)p.hidden=1;
      if(m.t>0||S.n.job)return;                                              // her hands are let finish what they do
      for(const p of m.l)p.hidden=1;m.st='seek';const n=Math.min(m.n,Math.max(2,m.l.length));
      G.show(S,'mini','seek',r=>{const all=r&&r.n||n,f=Math.min(all,r&&r.found!=null?r.found:Math.round((r&&r.score||0)*all));
        S.stats.seek=(S.stats.seek||0)+f;if(m.round===1&&f>=all)S.stats.seek1=1;G.pay(S,C.find*f,S.n);m.found=f;m.st='back';m.t=0},{n});return}
    if(m.st==='back')back(S,m)}});

/* everybody who can runs for a hiding place; needs come first, so nobody hides from a clean nappy */
function away(S){const m=S.m.seek,l=crew(S).filter(calm);if(l.length<2&&l.length<crew(S).length){m.want=1;return false}
  const dens=G.shuffle(S,(S.P.hides||[]).filter(h=>W.def(S.P,h.room)&&W.open(S,h.room)));if(!dens.length||!l.length){m.left--;m.want=0;return true}
  m.want=0;m.left--;m.round++;m.st='run';m.t=C.run;m.l=l;
  l.forEach((p,i)=>{const h=dens[i%dens.length];p.path=[];p.seat=null;p.play=0;p.pose=null;p.busy='hide';p.offer=0;if(p.bubble==='hand')p.bubble=null;p.ring=0;p.mood='joy';p.den=h;G.send(S,p,W.floor(S.P,h.x,h.y),p.who==='coco'?90:C.speed)});
  E('mutiny',S,{state:'hide',npc:l[0]});const max=l.find(p=>p.who==='max')||l[0];G.bark(S,x(S).mutiny?'pirate':'idle',max.who,true);return true}
/* out they come, where they were hiding, and they are in an excellent mood */
function back(S,m){let first=null;for(const p of m.l){if(!S.npc.includes(p))continue;const q=p.den?W.floor(S.P,p.den.x,p.den.y):p;p.x=q.x;p.y=q.y;p.room=W.room(S.P,p.x,p.y);p.path=[];p.hidden=0;p.den=null;
    if(p.busy==='hide')p.busy=null;p.pose='cheer';p.mood=null;p.wait=1.6;if(!first&&SN.has('bark.found.'+p.who))first=p;
    const h=S.m.helpers&&S.m.helpers.l.find(h=>h.p===p&&h.state==='rest');if(h&&S.phase==='day')h.t=Math.min(h.t,.4)}
  m.st='calm';m.l=[];E('mutiny',S,{state:'back',npc:first});if(first&&S.phase==='day')G.bark(S,'found',first.who,true)}

/* ---------- the Captain ---------- tied up, loosely, with a sandwich */
SN.mech('tied',{on:spec=>!!spec.x&&!!spec.x.mutiny&&(spec.cast||[]).includes('captain'),
  init(S){const p=G.npc(S,'captain'),l=(S.P.seats||[]).filter(s=>W.open(S,s.room)),s=l.find(s=>/barrel|deckchair/.test(s.id))||l[0];
    if(s){p.x=s.x;p.y=s.y;p.room=s.room;p.dir=s.dir||1}p.tied=1;p.own=1;p.path=[];p.pose='sit';p.anim='sit';p.face='flat';p.offer=1;p.bubble='hand';S.m.tied={p,t:9}},
  left:S=>S.m.tied.p.tied?1:0,
  evening(S){if(S.m.tied.p.tied)untie(S)},
  step(S,dt){const m=S.m.tied,p=m.p;if(!p.tied)return;p.anim='sit';p.mv=0;p.offer=1;p.bubble='hand';if(S.phase==='day'&&(m.t-=dt)<=0&&!m.said){m.said=1;G.bark(S,'pirate','captain')}},
  act(S,who,th){const m=S.m.tied;if(th!==m.p||!th.tied)return;if(G.who2body(S,who).carry)return'full';
    return[C.untie,()=>{if(!th.tied)return;untie(S);S.stats.untied=1;G.chore(S,th,{who,pay:C.pay});E('mutiny',S,{state:'untied',npc:th});G.bark(S,'pirate','ruby',true)},'kneel']}});
function untie(S){const p=S.m.tied.p;p.tied=0;p.own=0;p.offer=0;p.bubble=null;p.pose=null;p.wait=1;p.seat=null}
})(globalThis.SN=globalThis.SN||{});
