/* One frame: what hangs where in front of and behind the pane, and in which order. */
(function(SN){'use strict';
const G=SN.glass,R=SN.room,S=SN.play,P=SN.P,{depth,on}=SN.layers,H=SN.house,TAU=Math.PI*2;
const PANE=18*24*Math.cos(Math.PI/6);           // the depth that lies in the glass: the near corner of the garden stands out of it, the rest is behind
const DEEP=54;                                    // how far the wooden reveal goes back, units
const SHOW=[340,470];                             // units across a phone held upright, units down one held sideways
const CM=2.54/160;                                // of a CSS pixel on a phone, nominal
const st=SN.stage={load,size,draw,tap,sparks:[],PANE};

/* a room point as a point of space */
const at=(gx,gy,z=0)=>[...P(gx,gy,z),depth(gx+gy,z)];
const rgba=(c,a=1)=>(Math.round(a*255)<<24|parseInt(c.slice(5,7),16)<<16|parseInt(c.slice(3,5),16)<<8|parseInt(c.slice(1,3),16))>>>0;
/* an upright picture at a point of space, facing the pane. k size, rot turn */
function card([X,Y,D],r,k=1,rot=0,col){const[a,b,c,d]=r.box,s=Math.sin(rot)*k,o=Math.cos(rot)*k;G.quad([[a,b],[c,b],[c,d],[a,d]].map(([x,y])=>[X+x*o-y*s,Y+x*s+y*o,D]),r,col)}
const lie=(gx,gy,r,k,a)=>{const s=r*k;G.quad([at(gx-s,gy-s),at(gx+s,gy-s),at(gx+s,gy+s),at(gx-s,gy+s)],R.pics.shadow,rgba('#ffffff',a))};

/* ---------- what moves by itself ---------- */
const live=[];let she,dog,turn=0;
async function load(tell){const q=Math.min(3.2,Math.max(1.6,innerWidth/SHOW[0]*Math.min(3,devicePixelRatio||1))),l=R.steps(q);for(let i=0;i<l.length;i++){l[i]();tell((i+1)/l.length);await new Promise(f=>setTimeout(f))}
  G.upload();SN.layers.rest();R.solids.forEach(s=>{if(s.o&&SN.furn.live[s.kind]){const[box,f]={tv:[[-60,-58,12,24],on.R(.49)],fireplace:[[-4,-40,36,34],on.L(.9)],aquarium:[[-24,-32,50,38],on.L(.97)]}[s.kind];live.push({s,f,slot:G.slot(box,q),X:(s.x-s.y)*24,Y:(s.x+s.y)*12,D:depth(s.x+s.y,0)})}});
  she=G.slot([-36,-94,36,20],q);dog=G.slot([-32,-48,32,16],q);for(let i=0;i<live.length+2;i++)repaint(i)}
function repaint(i){const c=S.clock;if(i===live.length)dog.paint(x=>SN.pets.bagel(x,0,0,{a:S.dog.a,anim:S.dog.anim,ph:S.dog.ph,clock:c,z:0}));
  else if(i>live.length){const n=S.she;she.paint(x=>SN.people.draw(x,'dasha',0,0,{a:n.a,anim:n.anim,ph:n.ph,p:n.p,tool:n.tool,clock:c,face:'smile'}))}
  else live[i].slot.paint(x=>SN.furn.move(x,live[i].s.o,S,c))}
/* she is drawn on a card that is bent round her: her middle is nearer than her sides */
function figure(p,slot,r){const[l,t,e,b]=slot.box,[u0,v0,u1,v1]=slot.uv,X=(p.x-p.y)*24,Y=(p.x+p.y)*12,f=on.card(p.x+p.y),n=[-1,-.7,0,.7,1].map(k=>k*r);let a=null;
  for(const x of[l,...n,e]){const z=Math.abs(x)<r?r*.8*Math.sqrt(1-(x/r)**2):0,u=u0+(u1-u0)*(x-l)/(e-l),c=[[X+x,Y+t,f(X+x,Y+t)+z],[X+x,Y+b,f(X+x,Y+b)+z],u];if(a)G.poly([a[0],c[0],c[1],a[1]],[[a[2],v0],[c[2],v0],[c[2],v1],[a[2],v1]]);a=c}}

/* ---------- order: the rule of the game ----------
   A stands behind B if it ends where B begins, along gx or along gy. If both are true the other way round for the other one, they stand side by side */
function order(l){const n=l.length,out=[],seen=new Uint8Array(n),behind=(a,b)=>{const p=a.x+a.w<=b.x+.13||a.y+a.d<=b.y+.13,q=b.x+b.w<=a.x+.13||b.y+b.d<=a.y+.13;return p&&!q};
  const visit=i=>{if(seen[i])return;seen[i]=1;for(let j=0;j<n;j++)if(j!==i&&!seen[j]&&behind(l[j],l[i]))visit(j);out.push(l[i])};for(let i=0;i<n;i++)visit(i);return out}

/* ---------- air: places wander with the clock, nothing is kept ---------- */
const rnd=SN.rng('air'),many=(n,f)=>Array.from({length:n},(_,i)=>f(i));
const clouds=[[-190,-330,-560,0,1.5],[150,-420,-700,1,1.7],[40,-255,-420,1,.8],[-215,330,-240,1,1.15],[215,430,-330,0,1.5],[-60,560,-430,0,1.6],[-250,40,-650,0,1.4],[260,-150,-520,1,1.2]].map(([X,Y,d,k,s],i)=>({X,Y,D:PANE+d,k,s,i}));
const petals=many(16,i=>({X:rnd()*380-190,Y:rnd()*1000,D:PANE+(i<6?40+rnd()*150:-rnd()*300),v:16+rnd()*16,s:.8+rnd()*.5,p:rnd()*TAU}));
const motes=many(26,i=>({X:rnd()*320-160,Y:rnd()*520-260,D:PANE+(i%3?-rnd()*260:20+rnd()*170),p:rnd()*TAU,v:.2+rnd()*.3}));
const balloons=[[-112,-196,34],[-78,-232,60],[-60,-176,78]];

function size(w,h){const up=h>=w,dpr=Math.min(3,devicePixelRatio||1)*st.fine;G.half=[w*CM/2,h*CM/2];G.cm=up?w*CM/SHOW[0]:h*CM/SHOW[1];G.mid=[12,up?62:66,PANE];G.resize(Math.round(w*dpr),Math.round(h*dpr));st.up=up}
st.fine=1;

/* eye: [x,y,z] cm */
function draw(eye,dt){G.eye=eye;const c=S.clock,pics=R.pics,white='#ffffff';
  /* the pictures that move: she at once, the others in turn */
  turn=(turn+1)%(live.length+1);repaint(turn);if(S.she.anim!=='idle'||turn%2)repaint(live.length+1);
  G.begin();const far=PANE-900,[mx,my]=G.mid,[a,b]=G.atlas,u=(pics.sky.u+pics.sky.w/2)/a,v=(pics.sky.v+1)/b,w=(pics.sky.v+pics.sky.h-1)/b;G.quad([[mx-2200,my-900,far],[mx+2200,my-900,far],[mx+2200,my+900,far],[mx-2200,my+900,far]],[u,v,u,w]);
  for(const k of clouds)card([k.X+mx+Math.sin(c*.05+k.i)*14,k.Y+my,k.D],pics['cloud'+k.k],k.s,0,rgba(white,.92));
  for(const n of['earth','behind','ground','walls'])G.range(R[n]);
  const n=S.she;lie(n.x,n.y,.62,1,.55);lie(S.dog.x,S.dog.y,.55,1,.45);G.range(R.beds);
  const body=(p,r)=>({x:p.x-r,y:p.y-r,w:2*r,d:2*r,p}),l=order([...R.solids,body(n,.28),body(S.dog,.3)]);
  let ch=0;for(const o of l){if(o.p){if(o.p===n)figure(n,she,13);else figure(S.dog,dog,11);continue}
    const f=o.o&&S.f[o.id],m=f&&f.dirty&&o.mesh.dirty||o.mesh.clean;if(f&&f.dirty){const q=S.queue.includes(o.id);G.outline(m,ch++,q?[1,.86,.42,1]:[.94,.08,.12,.8+.2*Math.sin(c*4)])}G.range(m);
    const v=live.find(v=>v.s===o);if(v&&!(f.dirty&&o.kind==='tv')){const[a,b,e,d]=v.slot.box;G.quad([[a,b],[e,b],[e,d],[a,d]].map(([x,y])=>[x+v.X,y+v.Y,v.f(x,y)+v.D]),v.slot.uv)}}
  reveal();air(c,pics);
  st.sparks=st.sparks.filter(s=>(s.t+=dt)<s.life);for(const s of st.sparks){if(s.t<0)continue;const u=s.t/s.life;card([s.X+s.vx*s.t,s.Y+s.vy*s.t+60*s.t*s.t,s.D+s.vd*s.t],pics.star,s.s*Math.sin(Math.PI*Math.min(1,u*1.15+.08)),s.t*2+s.X,rgba(s.col,1-u*u))}
  G.flush()}

/* the pane sits in a frame as thick as a real one. It is what tells the eye where the glass is */
function reveal(){const[mx,my]=G.mid,x=G.half[0]/G.cm,y=G.half[1]/G.cm,z=PANE,b=PANE-DEEP,r=R.pics.wood,l=mx-x,e=mx+x,t=my-y,d=my+y,side=(p,q,c)=>{const uv=[r.u/G.atlas[0],r.v/G.atlas[1],(r.u+r.w)/G.atlas[0],(r.v+r.h)/G.atlas[1]];G.poly([[...p,z],[...p,b],[...q,b],[...q,z]],[[uv[0],uv[1]],[uv[2],uv[1]],[uv[2],uv[3]],[uv[0],uv[3]]],rgba(c))};
  side([l,t],[e,t],'#cfc4bb');side([l,t],[l,d],'#f4ece4');side([e,t],[e,d],'#ddd2c9');side([l,d],[e,d],'#ffffff')}

function air(c,pics){/* three balloons tied to the arm of the chair, drifting out through the glass */
  const knot=at(1.9,5.6,25);balloons.forEach(([X,Y,d],i)=>{const s=Math.sin(c*.7+i*2),p=[X+s*7,Y+Math.sin(c*.9+i)*5,PANE+d+Math.cos(c*.6+i)*9],q=[p[0],p[1]+24,p[2]];
    let a=knot;for(let j=1;j<=8;j++){const t=j/8,w=Math.sin(t*Math.PI)*(10+s*5),e=[0,1,2].map(m=>knot[m]+(q[m]-knot[m])*t+(m===1?w:0));G.quad([[a[0]-.45,a[1],a[2]],[a[0]+.45,a[1],a[2]],[e[0]+.45,e[1],e[2]],[e[0]-.45,e[1],e[2]]],pics.white,rgba('#8a6f7c',.8));a=e}card(p,pics['balloon'+i],.82,s*.09)});
  const[mx,my]=G.mid,H2=G.half[1]/G.cm;for(const p of petals){const y=(p.Y+c*p.v)%(2*H2+120)-H2-60;card([p.X+mx+Math.sin(c*.8+p.p)*22,my+y,p.D+Math.cos(c*.5+p.p)*18],pics.petal,p.s,c*.9+p.p+Math.sin(c+p.p),rgba('#ffffff',.95))}
  for(const m of motes)card([m.X+mx+Math.sin(c*m.v+m.p)*30,m.Y+my+Math.cos(c*m.v*.8+m.p*2)*24,m.D],pics.dot,.16,0,rgba('#fff3c4',.35+.35*Math.sin(c*1.3+m.p*3)));
  /* a butterfly, well in front of the glass */
  const a=c*.32,X=mx+Math.sin(a)*92+Math.sin(a*2.3)*20,Y=my-20+Math.sin(a*1.7)*120+Math.sin(c*2.1)*6,D=PANE+120+Math.cos(a*1.3)*50,w=Math.abs(Math.sin(c*9))*1.25+.12;for(const s of[-1,1]){const[l,t,r,b]=pics.wing.box,e=[r*Math.cos(w)*s,r*Math.sin(w)];G.quad([[X,Y+t,D],[X+e[0],Y+t-3,D+e[1]],[X+e[0],Y+b-3,D+e[1]],[X,Y+b,D]],pics.wing)}}

/* ---------- the finger ---------- */
function sparkle(o){const m=at(o.x+o.w/2,o.y+o.d/2,o.h*.7),r=Math.min(46,(o.w+o.d)*9),C=['#ffd84a','#ffffff','#fff3b0'];for(let i=0;i<34;i++){const a=Math.random()*TAU,k=Math.random();st.sparks.push({X:m[0]+Math.cos(a)*r*k,Y:m[1]+Math.sin(a)*r*.5*k,D:m[2]+20+Math.random()*30,vx:Math.cos(a)*36,vy:-50-Math.random()*50,vd:30+Math.random()*90,s:.5+Math.random()*.8,t:-Math.random()*.25,life:.7+Math.random()*.5,col:C[i%3]})}}
S.done=sparkle;
/* x,y: -1..1 on the pane. First what is dirty, a little generously, then the floor */
function tap(x,y){const g=[[0,0],[.03,0],[-.03,0],[0,.014],[0,-.014]];for(const[a,b]of g)for(const s of[...R.solids].reverse()){const f=s.o&&S.f[s.id];if(f&&f.dirty&&G.pick(s.mesh.dirty,x+a,y+b)){S.clean(s.id);return s.id}}
  const c=G.floor(x,y);if(c[0]<-.5||c[1]<-.5||c[0]>R.W+.4||c[1]>R.D+.4)return null;const ok=S.go(...c),p=at(...c);if(ok)for(let i=0;i<8;i++)st.sparks.push({X:p[0],Y:p[1],D:p[2]+2,vx:Math.cos(i*TAU/8)*26,vy:Math.sin(i*TAU/8)*13,vd:0,s:.4,t:0,life:.35,col:'#ffffff'});return ok?c:null}
})(globalThis.SN=globalThis.SN||{});
