/* The page of the houses with its four postcards, the present of a finished house, the invitation to the next one and the way there,
   "to be continued". DESIGN 8 and 10.
   A postcard is painted 342 x 150: sky, a view, the house standing in the game's own angle, something close by in front. The name lies on
   it as text of the page. A house that is not out yet lies under tracing paper; one corner of it is turned up. */
(function(SN){'use strict';
const T=SN.t,B=SN.screens,{el,card,btn,head,art,show,again,chip,star,glint,big,sum,trunk}=B.kit,TAU=Math.PI*2,W=342,H=150;
const{lt,dk,al,grad,poly,rr,box,onL,onR}=SN.iso,K=SN.kit,P=SN.P;

/* ---------- brushes of the postcards ---------- */
const sky=(x,...s)=>{x.fillStyle=grad(x,[0,0],[0,H],...s);x.fillRect(0,0,W,H)};
const sun=(x,X,Y,r,c,a)=>{const g=x.createRadialGradient(X,Y,r*.2,X,Y,r*5);g.addColorStop(0,al(c,a||.9));g.addColorStop(1,al(c,0));x.fillStyle=g;x.fillRect(0,0,W,H);x.beginPath();x.arc(X,Y,r,0,TAU);x.fillStyle='#FFFBE4';x.fill()};
const hill=(x,c,...p)=>{x.beginPath();x.moveTo(-5,H+5);x.lineTo(p[0][0],p[0][1]);for(let i=1;i<p.length;i++){const a=p[i-1],b=p[i],m=(a[0]+b[0])/2;x.bezierCurveTo(m,a[1],m,b[1],b[0],b[1])}x.lineTo(W+5,H+5);x.closePath();x.fillStyle=c;x.fill()};
const cloud=(x,X,Y,s,c)=>{x.beginPath();for(const[a,b,r]of[[-15,1,6],[-6,-3,9],[5,-5,10],[14,0,7]]){x.moveTo(X+(a+r)*s,Y+b*s);x.arc(X+a*s,Y+b*s,r*s,0,TAU)}x.rect(X-16*s,Y-1*s,31*s,8*s);x.fillStyle=c;x.fill()};
/* on the two sides of a box one sees: n windows a row, r rows; c lit panes */
const panes=(q,w,h,n,r,c,o={})=>{const g=o.gap||4,a=(w-g)/n-g,b=(h-g)/r-g;for(let j=0;j<r;j++)for(let i=0;i<n;i++){const u=g+i*(a+g),v=g+j*(b+g);q.fillStyle=typeof c==='function'?c(i,j):c;q.fillRect(u,v,a,b);if(o.edge){q.strokeStyle=o.edge;q.lineWidth=1.1;q.strokeRect(u,v,a,b)}q.fillStyle='rgba(255,255,255,.35)';q.fillRect(u+a*.12,v,a*.22,b)}};
const block=(x,X,Y,Z,w,d,h,o,left,right)=>{box(x,X,Y,Z,w,d,h,o);if(left)onL(x,X,Y+d,Z,h,q=>left(q,w*K.U,h));if(right)onR(x,X+w,Y+d,Z,h,q=>right(q,d*K.U,h))};
/* the ground plan of the game, its corner at X,Y, s times as large */
const plan=(x,X,Y,s,fn)=>{x.save();x.translate(X,Y);x.scale(s,s);fn();x.restore()};

const VIEW={
/* white walls over a warm sea, mimosa in the wind */
villa(x){sky(x,[0,'#2E9BE0'],[.42,'#A6E2F6'],[.5,'#DDF6F7'],[1,'#DDF6F7']);sun(x,96,24,10,'#FFF3B0',.8);cloud(x,150,26,.8,'#FFFFFF');cloud(x,40,42,.55,'rgba(255,255,255,.85)');
  hill(x,'#8CC5D8',[-5,66],[60,58],[130,67],[210,60],[347,66]);
  x.fillStyle=grad(x,[0,66],[0,H],[0,'#1C86C4'],[.45,'#35B7D8'],[.8,'#7FE3E2']);x.fillRect(0,66,W,H);x.strokeStyle='rgba(255,255,255,.6)';x.lineWidth=1.1;x.beginPath();const R=SN.rng('card sea');for(let i=0;i<44;i++){const X=R()*W,Y=70+R()*62,l=4+R()*9;x.moveTo(X,Y);x.quadraticCurveTo(X+l/2,Y-2.4,X+l,Y)}x.stroke();
  x.fillStyle='rgba(255,248,205,.55)';for(let i=0;i<14;i++)x.fillRect(96-12+((i*7)%22),68+i*3.4,6+i%4*3,1.2);
  for(const[X,Y,s,c]of[[62,78,1,'#FF7A45'],[126,72,.6,'#FFFFFF']]){x.save();x.translate(X,Y);x.scale(s,s);poly(x,[[-1,-22],[-1,-3],[-11,-3]]);x.fillStyle='#FFFFFF';x.fill();poly(x,[[1,-19],[1,-3],[11,-3]]);x.fillStyle=c;x.fill();poly(x,[[-13,-1],[14,-1],[9,5],[-9,5]],1);x.fillStyle='#8A4A2A';x.fill();x.restore()}
  /* the headland */hill(x,'#F6E2AE',[-5,150],[96,150],[150,128],[215,107],[347,96]);x.save();x.translate(0,4);hill(x,'#8FCB5C',[-5,152],[118,152],[168,127],[232,107],[347,95]);x.restore();
  plan(x,252,66,.56,()=>{K.palm(x,-1.6,2.8,84,1.15,3);
    K.quad(x,-2.4,5.4,5.6,9.6,'#F4ECDA',3);K.quad(x,-1.7,6,3.6,8.9,'#FFFFFF',5);K.quad(x,-1.35,6.3,3.25,8.6,'#46C8E6',4);K.segs(x,[[-.6,7,.7,7.3],[1,7.9,2.4,7.7],[.6,6.7,1.8,6.8]],'rgba(255,255,255,.85)',1.4);
    const glass=(q,w,h)=>panes(q,w,h,3,1,'#6CC6E6',{gap:5,edge:'#3D7C97'});
    block(x,0,0,0,5,5,44,{c:'#FFFDF6',right:'#E6DCCB'},glass,glass);box(x,-.35,-.35,44,5.7,5.7,5,{c:'#EE7F3E',top:'#F79C5C'});
    block(x,.5,.4,49,3.4,3.2,36,{c:'#FFFDF6',right:'#E6DCCB'},(q,w,h)=>panes(q,w,h,2,1,'#6CC6E6',{gap:6,edge:'#3D7C97'}),(q,w,h)=>panes(q,w,h,2,1,'#6CC6E6',{gap:6,edge:'#3D7C97'}));box(x,.15,.05,85,4.1,3.9,5,{c:'#EE7F3E',top:'#F79C5C'});
    onL(x,-.2,5.35,40,9,q=>{for(let i=0;i<14;i++){q.fillStyle=i%2?'#FFFFFF':'#FFC83A';q.fillRect(i*13.4,0,13.4,9)}});
    K.parasol(x,4.7,7.6,34,'#EF5F4A','#FFFFFF',1.2);K.palm(x,6.4,4.4,78,1.05,4);K.bush(x,...P(6.4,1.2),16,'#4FAE4E',3);K.bush(x,...P(5.6,6),10,'#F07AA6',5)});
  /* mimosa close by */const twig=(X,Y,a,l)=>{x.save();x.translate(X,Y);x.rotate(a);x.strokeStyle='#6E8F3A';x.lineWidth=1.6;x.beginPath();x.moveTo(0,0);x.quadraticCurveTo(l*.5,-6,l,2);x.stroke();for(let i=0;i<9;i++){const u=(i+1)/10;K.leaf(x,l*u,-4*Math.sin(u*3),l*u+8,(i%2?-13:11)-4*u,2.2,'#7FB04A',0,0)}
    for(let i=0;i<17;i++){const u=.2+i/21,r=3.1+(i*7%4)*.5,s=i%3-1;K.ball(x,l*u+s*2,s*7+(i%2?-4:3),r,'#FFD21F',1);x.beginPath();x.arc(l*u+s*2,s*7+(i%2?-4:3),r,0,TAU);x.strokeStyle='#D69A0A';x.lineWidth=.6;x.stroke()}x.restore()};
  twig(-8,14,.34,72);twig(8,-10,.5,58)},

/* the other houses: js/more/cards.js, fetched as soon as the title stands */
/* nobody knows yet where the next one stands: a road by night, and one lit window at the end of it */
next(x){sky(x,[0,'#1F2F74'],[.45,'#5A5CB4'],[.72,'#F2A08E'],[1,'#FFD79A']);const R=SN.rng('card next');x.fillStyle='#FFFFFF';for(let i=0;i<46;i++){x.globalAlpha=.35+R()*.6;x.beginPath();x.arc(R()*W,R()*70,.5+R()*.9,0,TAU);x.fill()}x.globalAlpha=1;
  hill(x,'#7E73B8',[-5,98],[70,82],[150,96],[236,78],[347,92]);hill(x,'#5A5698',[-5,112],[90,104],[180,112],[262,92],[347,106]);
  plan(x,206,78,.4,()=>{box(x,0,0,0,4,3.4,34,{c:'#4A4080',right:'#3A3068',top:'#5A4E92'});box(x,-.4,-.4,34,4.8,4.2,7,{c:'#3A3068',top:'#6A5CA4'});onL(x,0,3.4,0,34,q=>{q.fillStyle='#FFDF8A';q.fillRect(34,8,22,18)})});sun(x,198,103,2.4,'#FFD97A',.7);
  hill(x,'#3E4A86',[-5,128],[110,122],[230,116],[347,124]);poly(x,[[204,118],[211,118],[190,134],[196,155],[92,155],[150,134]],6);x.fillStyle='#E9C9A8';x.fill();
  for(const[X,Y,s]of[[30,140,1.1],[64,132,.8],[318,138,1.1],[296,128,.7]]){x.beginPath();x.moveTo(X,Y-44*s);x.bezierCurveTo(X+9*s,Y-20*s,X+8*s,Y,X,Y);x.bezierCurveTo(X-8*s,Y,X-9*s,Y-20*s,X,Y-44*s);x.fillStyle='#2A3468';x.fill()}
  /* she is on her way */x.save();x.translate(150,146);trunk(x,0,0,17);x.restore()}
};

const view=id=>VIEW[id]||VIEW.next;
/* postcards that come later. What is open is painted once more */
B.views=add=>{Object.assign(VIEW,add({sky,sun,hill,cloud,panes,block,plan,W,H}));again()};

/* ---------- a postcard ---------- */
/* the edge: small half rounds all the way round */
function deckle(x,w,h,r){const nx=Math.round((w-4)/(r*2)),ny=Math.round((h-6)/(r*2)),a=(w-4)/nx,b=(h-6)/ny;x.beginPath();x.moveTo(2,2);
  for(let i=0;i<nx;i++)x.arc(2+a*(i+.5),3,a*.42,Math.PI,0,true);for(let i=0;i<ny;i++)x.arc(w-3,2+b*(i+.5),b*.42,-Math.PI/2,Math.PI/2,true);
  for(let i=nx-1;i>=0;i--)x.arc(2+a*(i+.5),h-4,a*.42,0,Math.PI,true);for(let i=ny-1;i>=0;i--)x.arc(3,2+b*(i+.5),b*.42,Math.PI/2,-Math.PI/2,true);x.closePath()}
/* the stamp: number of the house, a postmark over it */
const INKS={next:'#5A5CB4',villa:'#E9702F',penthouse:'#7A3FA8',chalet:'#C2383C',court:'#1F8E94',steamer:'#2C6B57'};
function stamp(x,h){const X=W-46,Y=13,c=INKS[h.id];x.save();x.translate(X+16,Y+19);x.rotate(.06);x.fillStyle='rgba(40,20,40,.3)';x.fillRect(-15,-17.5,33,39);x.fillStyle='#FFFFFF';x.beginPath();x.rect(-16.5,-19.5,33,39);x.fill();for(let i=0;i<7;i++)for(const s of[-1,1]){x.beginPath();x.arc(-14+i*4.7,s*19.5,1.3,0,TAU);x.arc(s*16.5,-16.8+i*5.6,1.3,0,TAU);x.fillStyle='rgba(90,60,90,.35)';x.fill()}
  x.fillStyle=grad(x,[0,-16],[0,16],[0,lt(c,.25)],[1,dk(c,.15)]);x.fillRect(-13,-16,26,32);x.strokeStyle='rgba(255,255,255,.8)';x.lineWidth=.9;x.strokeRect(-11,-14,22,28);x.fillStyle='#FFFFFF';x.textAlign='center';x.textBaseline='middle';x.font='900 21px Rubik,"Trebuchet MS",sans-serif';x.fillText(h.n?String(h.n):'?',0,1.5);x.restore();
  x.strokeStyle='rgba(40,30,80,.55)';x.lineWidth=1.3;x.beginPath();x.arc(X-3,Y+30,12.5,0,TAU);x.moveTo(X+6,Y+30);x.arc(X-3,Y+30,9,0,TAU);for(let i=0;i<3;i++){x.moveTo(X-44,Y+25+i*5);for(let j=0;j<3;j++)x.quadraticCurveTo(X-41+j*9.4,Y+22+i*5+(j%2)*6,X-35+j*9.4,Y+25+i*5)}x.stroke()}
function postcard(x,w,h,house){x.scale(w/W,h/H);x.fillStyle='rgba(20,40,60,.28)';x.save();x.translate(0,2);deckle(x,W,H,4);x.fill();x.restore();deckle(x,W,H-1,4);x.fillStyle='#FFFFFF';x.fill();
  const frame=()=>rr(x,8,7.5,W-16,H-17,2),inner=q=>{q.save();q.translate(8,7.5);q.scale((W-16)/W,(H-17)/H);view(house.id)(q);q.restore()};
  x.save();frame();x.clip();inner(x);
  if(!house.out){/* under tracing paper: the picture small and enlarged again. Its lower right corner is turned up */const k=.55,c=document.createElement('canvas');c.width=W*k;c.height=H*k;const q=c.getContext('2d');q.scale(k,k);inner(q);
    x.save();poly(x,[[0,0],[W,0],[W,H-62],[W-88,H],[0,H]]);x.clip();x.imageSmoothingQuality='high';x.drawImage(c,0,0,W,H);x.fillStyle='rgba(255,255,255,.3)';x.fillRect(0,0,W,H);x.strokeStyle='rgba(255,255,255,.35)';x.lineWidth=1;x.beginPath();for(let i=0;i<9;i++){x.moveTo(i*46-30,0);x.lineTo(i*46-66,H)}x.stroke();x.restore();
    x.save();x.translate(2,3);poly(x,[[W-8,H-67],[W-94,H-9],[W-84,H-60]],7);x.fillStyle='rgba(40,40,70,.3)';x.fill();x.restore();poly(x,[[W-4,H-66],[W-92,H-5],[W-82,H-61]],7);x.fillStyle=grad(x,[W-82,H-61],[W-46,H-34],[0,'#FFFFFF'],[.7,'#E3EBF2'],[1,'#B9C8D6']);x.fill();x.strokeStyle='rgba(110,130,155,.6)';x.lineWidth=.9;x.stroke()}
  /* the words lie on the lower left */x.save();x.translate(60,H);x.scale(1,.46);const g=x.createRadialGradient(0,0,20,0,0,190);g.addColorStop(0,'rgba(12,22,48,.62)');g.addColorStop(.55,'rgba(12,22,48,.34)');g.addColorStop(1,'rgba(12,22,48,0)');x.fillStyle=g;x.fillRect(-60,-330,W,330);x.restore();x.restore();
  x.fillStyle='rgba(255,255,255,.18)';poly(x,[[8,7.5],[150,7.5],[70,H-9.5],[8,H-9.5]]);x.fill();stamp(x,house)}
/* with its name, and how many stars of it are won */
function front(to,h,d){const f=el('div','post'+(h.out?'':' later'),null,to);art(f,'view',(x,w,q)=>postcard(x,w,q,h));const n=el('div','name-of',null,f);if(h.n){el('h3',null,T('h2.'+h.id),n);el('p',null,T('place.'+h.id),n)}
  if(h.out){const p=el('p','tally',null,f);art(p,'coin',(x,w,q)=>star(x,w/2,q*.54,w*.42));el('span',null,T('ui.stars',{n:sum(d,h).m,m:h.to-h.from+1}),p)}else el('p','ribbon-of',T('ui.soon'),el('div','corner',null,f));return f}

Object.assign(B,{
  /* go(id): a level that is open was tapped. more: {text,go} the dedication again */
  map(back,go,more){const d=SN.save.d,s=card('map','tall'),list=SN.levels.order;head(s,T('ui.map'));const b=el('div','body',null,s),next=list.find(id=>!d.lv[id]),open=next?SN.houses.of(next):SN.house.id;let here=null;
    for(const h of SN.houses.list){const p=el('section','place',null,b);p.setAttribute('aria-label',T('ui.house',{n:h.n}));front(p,h,d);if(h.id===open)here=p;if(!h.out)continue;const g=el('div','nums',null,p);
      for(let n=h.from;n<=h.to;n++){const id='l'+n,l=d.lv[id],e=btn(String(n),()=>go(id),'num'+(l?' done':id===next?' next':''),g);e.disabled=!l&&id!==next;
        e.setAttribute('aria-label',T('ui.level',{n})+(id in SN.levels?': '+T(id+'.title'):''));if(l)art(e,'mini',(x,w,q)=>star(x,w/2,q*.54,w*.42,null,!l.star))}}
    if(more)btn(more.text,more.go,'btn again',b);
    btn(T('ui.back'),back,'btn big',el('div','foot',null,s));show();if(here)b.scrollTop=here.offsetTop-b.offsetTop-44},

  /* the present of a finished house: an apron and coins (the flow has put them into the save) */
  gift(id,done){const d=SN.save.d,[apron]=SN.tune.wear.apron.find(w=>w[1]===id),s=card('gift','won');head(s,T('ui.gift'));const stage=el('div','stage',null,s);el('i','rays',null,stage);
    art(stage,'hero whole',(x,w,h)=>{const P=SN.people,was=P.outfit;P.outfit={apron,band:d.wear.band};try{big(x,w,h,'dasha',{u:.5,v:.97,size:.94,anim:'cheer',face:'beaming',a:Math.PI*.25})}finally{P.outfit=was}
      for(const[u,v,r]of[[.2,.22,.08],[.8,.18,.1],[.13,.6,.05],[.88,.56,.06]])glint(x,w*u,h*v,h*r)});
    const b=el('div','body',null,s);el('p','verdict',T('wear.'+apron),b);el('p','words',T('h2.'+id),b);chip(b,'money',T('res.coins',{n:SN.tune.gift}),true);
    const f=el('div','foot',null,s);btn(T('ui.wear'),()=>{d.wear.apron=apron;d.seen['w-'+apron]=1;SN.save.write();SN.emit('setting',{k:'wear'});done()},'btn big',f);btn(T('ui.next'),done,'btn',f);show();SN.audio.fx('star')},

  /* a new house is open: its postcard has come */
  invite(id,go,back){const s=card('soon','won');B.open='invite';head(s,T('news.house',{t:T('h2.'+id)}));const b=el('div','body',null,s);el('i','rays',null,b);front(b,SN.houses.list.find(h=>h.id===id),SN.save.d);el('p','words',T('soon.2'),b);
    const f=el('div','foot',null,s);btn(T('ui.pack'),go,'btn big',f);btn(T('ui.back'),back,'btn',f);show();SN.audio.fx('star')},

  /* On the way: Karina and her suitcase before the postcard, a bar that fills while the pictures of the house come and are painted.
     go: "off we go", only the first time; back: as long as nothing has been put away; again: the line was too weak.
     -> tell(0..1), packed(): no way back now, ready(), lost() */
  travel(id,{go,back,again}){const s=card('way');head(s,T('h2.'+id));
    art(s,'scene',(x,w,h)=>{const k=Math.max(w/W,h/H);x.save();x.translate((w-W*k)*.85,(h-H*k)/2);x.scale(k,k);view(id)(x);x.restore();trunk(x,w*.4,h*.95,h*.62);big(x,w,h,'dasha',{u:.17,size:.92,anim:'wave',face:'beaming',a:Math.PI*.2})});
    const b=el('div','body',null,s),say=el('p','words',T(go?'way.1':'way.back'),b),bar=el('div','trip',null,b),i=el('i',null,null,bar),f=el('div','foot',null,s),off=go&&btn(T('ui.go'),go,'btn big',f),home=btn(T('ui.back'),back,'btn',f);say.setAttribute('role','status');if(off)off.disabled=true;show();
    const tell=u=>{i.style.transform='scaleX('+SN.clamp(u,0,1)+')'};
    return{tell,packed(){home.remove()},ready(){tell(1);if(off){off.disabled=false;say.textContent=T('way.2')}},
      lost(){say.textContent=T('way.lost');bar.remove();if(off)off.remove();f.prepend(btn(T('ui.again'),again,'btn big',f))}}},

  /* the end of what there is: the next house, not yet to be entered. If nobody has named one yet, a road */
  soon(done){const s=card('soon'),h=SN.houses.list.find(h=>!h.out)||{id:'next'};head(s,T('soon.1'));const b=el('div','body',null,s);front(b,h,SN.save.d);el('p','words',T('soon.2'),b);
    btn(T('ui.map'),done,'btn big',el('div','foot',null,s));show()}
});
})(globalThis.SN=globalThis.SN||{});
