/* Effects, the wake-up on the iPhone, and the voice of the game to the outside: SN.audio.
   Effects are painted the first time they are needed, three variations each, or played on the instruments of the orchestra.
   This file listens to the events of the rules (ARCHITECTURE 4) by itself; what lasts (steps, machines, the pan, the dust cloud)
   is read from the state, so that it stops with the game. Before unlock() everything is silent and safe; where there is no sound
   at all it stays that way without a word. Painting and wake-up are version 2's. */
(function(SN){'use strict';
const Y=SN.synth,{SR,TAU,NOISE,NN,noiseAt,ring,lp,fadeIn,fadeOut,level,buf}=Y,F=Float32Array;
const clamp=(v,a,b)=>v<a?a:v>b?b:v, R=Math.random;
const h1=(i,v)=>{const x=Math.sin(i*12.9898+(v||0)*78.233+4.7)*43758.5453;return x-Math.floor(x)};

/* ---------- clay: noise and tones with moving filters ---------- */
const noise=(s,env)=>{const o=buf(s),st=noiseAt(),n=o.length;for(let i=0;i<n;i++)o[i]=NOISE[(st+i)&(NN-1)]*(env?env(i/SR,i/n):1);return o};
/* state-variable filter; fc may be a function of seconds. mode 0 low, 1 band, 2 high */
function svf(o,fc,q,mode){let l=0,b=0,f=0;const k=1/q,fn=typeof fc==='function';if(!fn)f=2*Math.sin(Math.PI*Math.min(fc,SR/6.5)/SR);
  for(let i=0;i<o.length;i++){if(fn&&!(i&31))f=2*Math.sin(Math.PI*clamp(fc(i/SR),30,SR/6.5)/SR);l+=f*b;const h=o[i]-l-k*b;b+=f*h;o[i]=mode===1?b*k:mode===2?h:l}return o}
function tone(s,f,a,h){const o=buf(s);h=h||[1];let p=0;for(let i=0;i<o.length;i++){const t=i/SR,fr=typeof f==='function'?f(t):f;p+=fr/SR;if(p>1)p-=1;const e=a(t,t/s);if(e<1e-5)continue;let y=0;for(let k=0;k<h.length;k++)if(h[k]&&fr*(k+1)<9000)y+=h[k]*Y.SIN[((p*(k+1)*Y.TN)|0)&(Y.TN-1)];o[i]=y*e}return o}
const add=(a,b,at,g)=>{const s=Math.round((at||0)*SR);for(let i=0;i<b.length&&i+s<a.length;i++)a[i+s]+=b[i]*(g==null?1:g);return a};
const dec=t0=>t=>Math.exp(-t/t0), hump=p=>(t,u)=>Math.pow(Math.sin(Math.PI*Math.pow(u,p||1)),1.5);
const end=(o,rms,s)=>{fadeIn(o,.002);fadeOut(o,Math.min(s||.03,o.length/SR/3));return level(o,rms||.2)};
/* the tail is folded into the head, so a loop has no seam */
function seam(o,x){const n=Math.round(x*SR),m=o.length-n,r=new F(m);r.set(o.subarray(0,m));for(let i=0;i<n;i++){const u=i/n;r[i]=o[i]*Math.sqrt(u)+o[m+i]*Math.sqrt(1-u)}return r}
const clink=(s,list)=>{const o=buf(s);for(const[f,a,t,at]of list)ring(o,f,a,t,0,Math.round((at||0)*SR));return o};
const drops=(s,n,lo,hi,seed)=>{const o=buf(s);for(let i=0;i<n;i++){const r=h1(i,seed),q=h1(i+.5,seed+3),f=lo+(hi-lo)*r;add(o,tone(.05+.03*q,t=>f*(1+t*9),(t,u)=>Math.sin(Math.PI*Math.pow(u,.35))*Math.exp(-u*3)),q*(s-.09),.35+.5*r)}return o};

/* ---------- the baby's throat: a buzzing source through three moving formants ---------- */
const VOW={a:[780,1220,2600],e:[520,1750,2500],m:[260,980,2200],w:[300,620,2200],A:[900,1500,2800]};
let BUZZ=null;
function throat(s,o){ // o: f(t) pitch, path 'aAm', amp(t,u), scale, breath, q
  BUZZ=BUZZ||Y.wave(Array.from({length:22},(_,k)=>1/Math.pow(k+1,1.15)));
  const x=buf(s),n=x.length;let p=0;const st=noiseAt(),br=o.breath;
  for(let i=0;i<n;i++){const t=i/SR,f=o.f(t,t/s);p+=f/SR*2048;if(p>=2048)p-=2048;const a=o.amp(t,t/s);x[i]=(BUZZ[p|0]*(1-br)+NOISE[(st+i)&(NN-1)]*br*1.6)*a}
  const P=o.path.split('').map(c=>VOW[c]),out=new F(n),amps=[1,.62,.26];
  for(let j=0;j<3;j++){const y=x.slice();svf(y,t=>{const u=clamp(t/s,0,.9999)*(P.length-1),i=u|0,w=u-i,e=w*w*(3-2*w);return(P[i][j]+((P[i+1]||P[i])[j]-P[i][j])*e)*o.scale},o.q+j*2,1);for(let i=0;i<n;i++)out[i]+=y[i]*amps[j]}
  return lp(out,4600)}

/* ---------- the effects ----------
   make(v) paints variation v 0..2; play(h,o) uses the orchestra; g is loudness; loop marks loops */
const X={};
const P=(name,g,make,o)=>{X[name]=Object.assign({g,make},o)}, O=(name,play)=>{X[name]={play}};

/* feet and hands */
P('step_wood',.17,v=>{const o=lp(noise(.12,dec(.012)),1500,1);ring(o,185+v*17,.5,.022);ring(o,410+v*31,.2,.012);return end(o)});   // on tiles
P('step_deck',.17,v=>{const o=lp(noise(.14,dec(.012)),1000,1);ring(o,140+v*12,.7,.032);ring(o,296+v*20,.3,.02);return end(o)});     // on wood
P('pick',.22,v=>{const o=svf(noise(.13,hump(.5)),t=>900+t*7000,1.2,1);return end(lp(add(o,tone(.13,t=>330+v*30+t*900,dec(.035)),0,.35),4200))});
P('drop',.26,v=>end(add(lp(noise(.18,dec(.03)),900,2),tone(.18,t=>210-v*12-t*380,dec(.04)),0,.5)));
P('fabric',.2,v=>end(lp(svf(noise(.26,(t,u)=>Math.sin(Math.PI*Math.pow(u,.6))*(.6+.4*Math.sin(t*(60+v*9)))),t=>1200+v*130+700*Math.sin(t*12),.8,1),3400)));
P('blanket',.26,v=>{const o=svf(noise(.62,(t,u)=>Math.pow(Math.sin(Math.PI*Math.min(1,u*1.6)),2)+.5*Math.pow(Math.sin(Math.PI*clamp((u-.55)*2.3,0,1)),2)),t=>500+v*60+1500*Math.sin(Math.min(1,t*3)*Math.PI),.7,1);return end(add(lp(o,3400),lp(noise(.12,dec(.03)),260,2),.3,1.5),.2,.1)});
P('mop',.22,v=>{const o=svf(noise(.72,(t,u)=>Math.pow(Math.abs(Math.sin(Math.PI*2*u)),1.4)),t=>620+v*70+420*Math.sin(t*TAU/.72),1.3,1);
  for(let i=0;i<3;i++)add(o,tone(.07,t=>420+i*90+v*30+t*1500,(t,u)=>Math.sin(Math.PI*u)),.1+i*.21,.1);return end(o,.2,.1)});
P('duster',.19,v=>{const o=buf(.5);for(let i=0;i<4;i++)add(o,svf(noise(.11,hump(.7)),1700+i%2*500+v*120,.9,1),i*.115,1-.12*i);return end(lp(o,3600))});
P('paper',.2,v=>{const o=svf(noise(.34,(t,u)=>Math.sin(Math.PI*u)*Math.pow(Math.abs(Math.sin(t*(150+20*v)+3*Math.sin(t*37))),5)),2600,.8,1);return end(lp(o,3600))});

/* water, kitchen, machines */
P('water',.22,v=>end(add(svf(noise(.8,hump(.6)),900+v*80,.7,1),drops(.8,14,420,1300,v),0,.8),.2,.15));
P('pour',.22,v=>{const o=svf(noise(.75,(t,u)=>Math.sin(Math.PI*Math.pow(u,.4))*.9),t=>700+v*60+900*t,2.2,1);return end(add(o,drops(.75,16,500,1100,v+5),0,.6),.2,.1)});
P('drip',.2,v=>{const o=buf(.22);add(o,tone(.09,t=>620+v*60+6500*t,(t,u)=>Math.sin(Math.PI*Math.pow(u,.4))*(1-u)));add(o,tone(.07,t=>900+v*60+7000*t,(t,u)=>Math.sin(Math.PI*u)),.11,.3);return end(o)});
P('plate',.2,v=>end(clink(.4,[[1480+v*70,.5,.05],[2310+v*50,.35,.04],[3320,.1,.025],[1610+v*40,.35,.05,.075],[2520,.2,.03,.075]])));
P('cup',.18,v=>end(clink(.3,[[1980+v*90,.5,.06],[3150+v*40,.12,.03]])));
P('slurp',.2,v=>end(svf(noise(.38,(t,u)=>Math.pow(u,1.5)*(1-u)*5*(.7+.3*Math.sin(t*(190+v*20)))),t=>1300+v*120+2400*t,3,1)));
P('dishwasher',.17,v=>{const o=add(svf(noise(1.4,(t,u)=>Math.sin(Math.PI*u)*(.6+.4*Math.sin(TAU*3*t))),t=>700+v*60+300*Math.sin(TAU*3*t),.9,1),drops(1.4,18,300,800,v+2),0,.5);
  add(o,clink(.2,[[1500+v*60,.5,.04],[2350,.25,.03]]),.02,1.2);return end(o,.2,.25)});
P('burn',.22,v=>end(lp(add(svf(noise(.8,(t,u)=>Math.exp(-t*3.5)*Math.min(1,t*40)),t=>2700-1500*t,.8,1),tone(.8,t=>170-60*t,dec(.12)),0,.4),3600),.2,.2));
P('washer',.07,()=>{const o=buf(2.4),st=noiseAt();for(let i=0;i<o.length;i++){const t=i/SR,w=.55+.45*Math.sin(TAU*t/1.0);o[i]=NOISE[(st+i)&(NN-1)]*w}svf(o,t=>520+260*Math.sin(TAU*t),1,1);const h=buf(2.4);for(let i=0;i<h.length;i++){const t=i/SR;h[i]=.12*Math.sin(TAU*96*t)+.05*Math.sin(TAU*192*t)}add(o,h);add(o,drops(2.4,20,240,520,3),0,.35);return level(seam(o,.4))},{loop:1,make1:1});
P('dryer',.065,()=>{const o=lp(noise(2.4),520,2),n=o.length;for(let i=0;i<n;i++){const t=i/SR;o[i]=o[i]*1.4+.05*Math.sin(TAU*120*t)}for(let i=0;i<5;i++)add(o,lp(noise(.12,dec(.03)),240,2),.1+i*.4,2.6);return level(seam(o,.4))},{loop:1,make1:1});
P('sizzle',.055,()=>{const o=noise(2.2,t=>.55+.45*Math.pow(Math.abs(Math.sin(t*31+4*Math.sin(t*13))),3));return level(seam(lp(svf(o,2100,.6,1),3200),.4))},{loop:1,make1:1});

/* mischief */
const cloud=()=>{const o=lp(noise(1.0),230,2);for(let i=0;i<o.length;i++)o[i]*=1.3;
  for(const[a,g,f]of[[.07,1,190],[.36,.7,230],[.63,.9,170]]){add(o,tone(.16,t=>f-t*420,dec(.04)),a,.5*g);add(o,lp(noise(.14,dec(.03)),700,2),a,1.3*g)}return o};
P('dust',.1,()=>level(seam(cloud(),.1)),{loop:1,make1:1,fade:.06});
P('quarrel',.12,()=>{const o=cloud();for(const[a,f]of[[.2,820],[.55,980]])add(o,tone(.13,t=>f+420*Math.sin(Math.PI*t/.13),(t,u)=>Math.sin(Math.PI*u),[1,.25,.08]),a,.32);return level(seam(o,.1))},{loop:1,make1:1,fade:.06});
/* a whistle that goes up, then "tsk" */
P('caught',.2,v=>{const o=buf(.4);add(o,tone(.19,t=>680+v*30+900*Math.pow(t/.19,1.4),(t,u)=>Math.min(1,u*8)*Math.min(1,(1-u)*5),[1,.06]));
  add(o,lp(svf(noise(.07,dec(.011)),3400,.8,2),5200),.27,.8);return end(o)});
/* the baby */
const cry=(s,f0,wah,br)=>v=>end(throat(s,{f:(t,u)=>f0*(1+.035*v)*(1+.24*Math.sin(Math.PI*Math.pow(u,.55))-.2*u)+6*Math.sin(t*38),path:wah,amp:(t,u)=>Math.min(1,t*18)*Math.pow(Math.sin(Math.PI*Math.pow(u,.62)),.6)*(.82+.18*Math.sin(t*38)),scale:1.32,breath:br,q:5}),.2,.12);
P('cry',.15,v=>cry([.62,.5,.7][v],405,'mAam',.06)(v)); P('cryhungry',.16,v=>cry([.85,.75,.95][v],440,'wAAe',.08)(v));
P('babylaugh',.2,v=>{const o=buf(4*.17+.16);for(let i=0;i<4;i++)add(o,throat(.13,{f:(t,u)=>430*(1+.16*Math.sin(i*2.1+v*1.7)-.03*i)*(1+.18*Math.sin(Math.PI*u)),path:'eA',amp:(t,u)=>Math.pow(Math.sin(Math.PI*Math.pow(u,.6)),1.2),scale:1.34,breath:.22,q:4}),i*.17*(1+.08*((i+v)%2)),1-.09*i);return end(o)});
P('tick',.16,v=>end(clink(.09,[[1290+v*60,.6,.01],[2600,.15,.006],[330,.35,.018]])));

/* ---------- effects on the instruments of the orchestra. h(instrument, note, seconds from now, length, loudness) ---------- */
const SCALE=[72,74,76,79,81,84];
O('tap',h=>h('pizz',76,0,.12,.36));
O('queue',(h,o)=>{const n=o.n|0;h('pizz',SCALE[n<6?n:4+(n&1)],0,.14,.42)});
O('unqueue',h=>{h('pizz',72,0,.1,.34);h('pizz',67,.07,.12,.3)});
O('refuse',h=>{h('pizz',60,0,.1,.42);h('pizz',56,.12,.14,.38)});
O('buy',h=>{h('celesta',84,0,.12,.4);h('celesta',88,.07,.4,.42)});
/* the vacuum: a motor, its whine, air; it goes back and forth over the floor. Grains that rattle up the hose */
P('vacuum',.075,()=>{const o=svf(noise(2.4,t=>.8+.2*Math.sin(TAU*t/.8)),t=>950+260*Math.sin(TAU*t/.8),.8,1);for(let i=0;i<o.length;i++){const t=i/SR,w=1+.012*Math.sin(TAU*t/.8);o[i]+=.16*Math.sin(TAU*118*w*t)+.09*Math.sin(TAU*236*w*t)+.05*Math.sin(TAU*590*w*t)}return level(seam(lp(o,3800),.4))},{loop:1,make1:1,fade:.1});
P('grains',.13,v=>{const o=buf(.42);for(let i=0;i<34;i++){const q=h1(i,v),f=1300+2300*h1(i+.5,v);add(o,tone(.012,f,dec(.003)),Math.pow(q,.7)*.38,.3+.7*h1(i+.2,v))}return end(lp(add(o,svf(noise(.42,(t,u)=>Math.sin(Math.PI*u)),t=>700+2600*t,1.6,1),0,.5),4600))});
/* the front door and who stands there */
P('latch',.2,v=>{const o=clink(.34,[[620+v*40,.6,.018],[1480+v*60,.25,.012],[410+v*20,.7,.03,.09]]);return end(add(o,lp(svf(noise(.24,hump(.8)),t=>420+500*t,2.4,1),1800),.08,.5))});
P('bark',.2,v=>{const o=buf(.52);for(const[a,f,g]of[[0,330,1],[.24+.02*v,300,.85]])add(o,throat(.15,{f:(t,u)=>(f+v*14)*(1+.45*Math.sin(Math.PI*Math.pow(u,.5))-.25*u),path:'wAw',amp:(t,u)=>Math.min(1,t*70)*Math.pow(1-u,1.1),scale:.92,breath:.3,q:3.4}),a,g);return end(o,.2,.04)});
P('paws',.05,v=>{const o=buf(.2);for(const[a,g]of[[0,1],[.055,.7],[.11,.85]])add(o,add(lp(noise(.03,dec(.006)),2100,1),tone(.03,240+v*20,dec(.008)),0,.4),a,g);return end(o)});
P('shake',.18,v=>{const o=svf(noise(.85,(t,u)=>Math.sin(Math.PI*Math.pow(u,.7))*Math.pow(Math.abs(Math.sin(TAU*(6.5+v*.4)*t)),1.6)),t=>900+500*Math.sin(TAU*6.5*t),.8,1);return end(lp(add(o,drops(.85,12,700,1900,v+7),0,.35),3800),.2,.12)});
P('parcel',.22,v=>end(add(svf(noise(.4,(t,u)=>Math.sin(Math.PI*u)*Math.pow(Math.abs(Math.sin(t*(90+11*v))),3)),1700,.8,1),tone(.16,t=>170-v*8-t*260,dec(.04)),.2,1.1)));
/* the photographer */
P('shutter',.22,v=>{const o=buf(.62);for(const[a,g]of[[0,1],[.075,.8]])add(o,add(lp(noise(.03,dec(.005)),3600,1),tone(.03,900+v*50,dec(.006)),0,.5),a,g);return end(add(o,tone(.42,t=>1100+900*t,(t,u)=>.5*Math.sin(Math.PI*u)*(.7+.3*Math.sin(TAU*31*t)),[1,.2]),.15,.18))});
P('blind',.2,v=>{const o=buf(.6);for(let i=0;i<11;i++)add(o,add(lp(noise(.03,dec(.007)),2600-i*90,1),tone(.03,(760-i*34)*(1+.03*v),dec(.007)),0,.4),i*.036+.004*h1(i,v),.55+.45*i/10);return end(add(o,tone(.14,t=>210-t*320,dec(.035)),.42,.9),.2,.05)});
/* children */
P('giggle',.13,v=>{const o=buf(.62);for(let i=0;i<4;i++)add(o,throat(.095,{f:(t,u)=>(470+(i%2)*46+v*22)*(1+.12*Math.sin(Math.PI*u)-.04*i),path:'em',amp:(t,u)=>Math.pow(Math.sin(Math.PI*Math.pow(u,.6)),1.3),scale:1.22,breath:.36,q:4}),i*.135*(1+.1*((i+v)%2)),1-.12*i);return end(o)});
P('sob',.14,v=>{const o=buf(1.15);for(const[a,f,l]of[[0,430,.3],[.36,450,.26],[.68,410,.42]])add(o,throat(l,{f:(t,u)=>(f+v*12)*(1+.1*Math.sin(Math.PI*Math.pow(u,.5))-.16*u)+5*Math.sin(t*44),path:'wAm',amp:(t,u)=>Math.min(1,t*16)*Math.pow(Math.sin(Math.PI*Math.pow(u,.6)),.8),scale:1.14,breath:.16,q:4.4}),a,1);return end(o,.2,.12)});
/* rain on the garden; a drop that falls into the bucket */
P('rain',.034,()=>level(seam(lp(add(noise(2.8,t=>.8+.2*Math.sin(TAU*t/1.4)),drops(2.8,40,900,2200,9),0,.5),2600),.5)),{loop:1,make1:1});
P('plink',.12,v=>end(add(clink(.4,[[880+v*50,.4,.05],[1330+v*70,.22,.035]]),tone(.07,t=>720+v*60+5200*t,(t,u)=>Math.sin(Math.PI*Math.pow(u,.4))*(1-u)),.02,.6)));
/* the penthouse: the lift arrives; the red telephone, and the parrot who can do it as well; his wings; steam; foam */
O('lift',h=>{h('vibes',88,0,.9,.46);h('box',88,.004,.7,.24);h('bass',36,.1,.5,.3)});
const trill=(o,at,n,f,g)=>{for(let i=0;i<n;i++)add(o,clink(.05,[[f*(i%2?1.19:1),.5,.03],[f*(i%2?2.38:2),.16,.018]]),at+i*.042,g)};
P('phone',.13,v=>{const o=buf(1.25);trill(o,0,11,1180+v*12,1);trill(o,.58,11,1180+v*12,.9);return end(o,.2,.12)});
P('receiver',.2,v=>end(add(clink(.2,[[540+v*30,.6,.02],[1260+v*50,.3,.012]]),lp(noise(.06,dec(.014)),1500,1),.02,.8)));
const beak=(s,f,g)=>throat(s,{f,path:'eAe',amp:(t,u)=>Math.min(1,t*60)*Math.pow(1-u,.6)*(.7+.3*Math.sin(t*(g||210))),scale:1.5,breath:.3,q:4});
P('squawk',.15,v=>{const o=buf(.62);for(const[a,l,f]of[[0,.2,700+v*40],[.27,.3,820-v*30]])add(o,beak(l,(t,u)=>f*(1+.35*Math.sin(Math.PI*Math.pow(u,.5))-.3*u)),a,1);return end(lp(o,4400))});
P('mimic',.11,v=>{const o=buf(1.15);for(const a of[0,.6])for(let i=0;i<5;i++)add(o,beak(.085,()=>(i%2?1130:960)+v*20,90),a+i*.088,1);return end(lp(o,4200))});
P('wings',.09,v=>{const o=buf(.42);for(const a of[0,.2])add(o,lp(svf(noise(.17,hump(.6)),t=>380+v*40+1500*t,.9,1),2200),a,1-a);return end(o)});
P('steam',.13,v=>{const o=svf(noise(1.7,(t,u)=>Math.sin(Math.PI*Math.min(1,u*5)*.5)*(.35+.65*Math.pow(Math.abs(Math.sin(Math.PI*2.2*t)),2))*Math.min(1,(1-u)*5)),t=>2300+v*120+700*Math.sin(TAU*1.1*t),.7,1);return end(add(lp(o,4600),lp(noise(.16,dec(.04)),300,2),.02,1.6),.2,.15)});
P('hanger',.17,v=>{const o=clink(.5,[[2140+v*90,.4,.05],[2890+v*60,.2,.04],[2330,.25,.05,.11]]);return end(add(o,lp(svf(noise(.34,hump(.7)),1500,.8,1),3000),.12,.9))});
P('foam',.13,v=>{const o=drops(.95,30,260,900,v+11);return end(add(o,lp(noise(.95,(t,u)=>Math.sin(Math.PI*u)),1100,1),0,.35),.2,.2)});
/* the high note: up it goes, and stays there, and a glass begins to sing. He stops with a cough */
P('aria',.17,()=>{const s=7.2,o=throat(s,{f:t=>196*Math.pow(2,Math.min(1,t/1.5)*Math.min(1,t/1.5)*(3-2*Math.min(1,t/1.5)))*(1+Math.min(.022,t*.008)*Math.sin(TAU*5.4*t)),path:'maaaaAA',amp:(t,u)=>Math.min(1,t*5)*(.45+.55*u)*Math.min(1,(s-t)*4),scale:.82,breath:.03,q:6});
  for(const[f,g]of[[1568,1],[2351,.4],[3136,.16]])add(o,tone(s,()=>f,(t,u)=>Math.pow(Math.max(0,u-.3)/.7,1.7)*(.7+.3*Math.sin(TAU*6.1*t))*Math.min(1,(s-t)*4)),0,.16*g);return level(lp(o,4400),.2)},{loop:1,make1:1,fade:.05});
/* a film star has nothing to wear */
P('sigh',.15,v=>end(throat(.62,{f:(t,u)=>(430+v*14)*(1+.12*Math.sin(Math.PI*Math.pow(u,.4))-.3*u),path:'mAa',amp:(t,u)=>Math.pow(Math.sin(Math.PI*Math.pow(u,.5)),1.2),scale:1.06,breath:.3,q:4})));
P('cough',.2,v=>{const o=buf(.5);for(const[a,g]of[[0,1],[.22,.8]])add(o,add(lp(noise(.13,dec(.03)),1300,2),throat(.12,{f:()=>150+v*9,path:'Aa',amp:(t,u)=>Math.pow(1-u,1.3),scale:.84,breath:.5,q:3}),0,.8),a,g);return end(o)});
/* the chalet: snow under the mop; wood on wood; the fire takes a log, and goes on crackling; dog food; the lever and what hangs on it; the storm */
P('crunch',.19,v=>{const o=buf(.5);for(let i=0;i<26;i++){const q=h1(i,v);add(o,svf(noise(.035,dec(.007)),900+2100*h1(i+.4,v),1.4,1),Math.pow(q,.8)*.42,.4+.8*h1(i+.7,v))}return end(lp(o,3800),.2,.06)});
P('logs',.22,v=>{const o=clink(.36,[[290+v*22,.8,.03],[610+v*31,.3,.016],[244+v*18,.7,.034,.12],[520,.25,.018,.12]]);return end(add(o,lp(noise(.2,dec(.025)),900,1),.01,.6))});
P('blaze',.2,v=>{const o=svf(noise(1.1,(t,u)=>Math.pow(Math.sin(Math.PI*Math.pow(u,.45)),1.3)),t=>360+v*40+900*Math.sin(Math.PI*Math.min(1,t/1.1)),.7,1);for(let i=0;i<12;i++)add(o,lp(noise(.02,dec(.004)),3000,1),.12+h1(i,v)*.9,.9);return end(o,.2,.25)});
P('fire',.03,()=>{const o=lp(noise(3,t=>.7+.3*Math.sin(TAU*t/1.5)),420,2);for(let i=0;i<26;i++)add(o,lp(noise(.022,dec(.003+.004*h1(i,2))),2900,1),h1(i,1)*2.7,.5+2.2*Math.pow(h1(i,3),2));return level(seam(o,.4))},{loop:1,make1:1,fade:.7});
P('kibble',.18,v=>{const o=buf(.55);for(let i=0;i<20;i++){const q=h1(i,v);add(o,clink(.05,[[1500+1500*h1(i+.3,v),.4,.007],[640+300*q,.5,.012]]),Math.pow(q,.8)*.45,.4+.6*h1(i+.6,v))}return end(lp(o,4200))});
P('munch',.16,v=>{const o=buf(1.1);for(let i=0;i<5;i++)add(o,svf(noise(.11,(t,u)=>Math.sin(Math.PI*u)*Math.pow(Math.abs(Math.sin(t*(130+v*12))),2)),1100+i%2*400,1,1),i*.2+.02*h1(i,v),1);return end(lp(o,3600),.2,.05)});
P('powerout',.22,v=>end(add(add(tone(.95,t=>210*Math.exp(-t*1.9)+34,(t,u)=>Math.min(1,t*60)*Math.pow(1-u,1.2),[1,.4,.2]),lp(noise(.1,dec(.02)),1800,1),0,1.1),clink(.1,[[420+v*20,.6,.02]]),.01,.8),.2,.1));
P('powerup',.22,v=>end(add(add(tone(.85,t=>70+150*Math.min(1,t*2.2),(t,u)=>.8*Math.sin(Math.PI*Math.pow(u,.6)),[1,.4,.2]),clink(.12,[[360+v*20,.8,.025],[980,.3,.012]]),0,1.4),lp(noise(.05,dec(.01)),2400,1),0,.9),.2,.12));
P('whistle',.1,v=>{const f=t=>(980+v*14)*(1+.42*Math.min(1,t*1.8))*(1+.008*Math.sin(TAU*24*t));return end(add(tone(1.05,f,(t,u)=>Math.min(1,t*3)*Math.min(1,(1-u)*6),[1,.12]),svf(noise(1.05,(t,u)=>.6*Math.sin(Math.PI*u)),2600,.8,1),0,.3),.2,.12)});
P('storm',.05,()=>level(seam(add(svf(noise(5,t=>.55+.45*Math.sin(TAU*t/4.5)),t=>420+210*Math.sin(TAU*t/2.25)+90*Math.sin(TAU*t/1.5),3.2,1),lp(noise(5),240,1),0,.5),.5)),{loop:1,make1:1,fade:.8});
/* the court: his lordship calls; the lever of the press; ice in a glass; a suitcase goes up and goes home; the fountain, and more of it than there should be; Rafi's robot, and how it stops; something glitters; not the ring */
P('peacock',.13,v=>{const o=buf(1.1);for(const[a,l,f]of[[0,.34,560+v*16],[.42,.52,600-v*14]])add(o,throat(l,{f:(t,u)=>f*(1+.42*Math.sin(Math.PI*Math.pow(u,.42))-.22*u),path:'maAe',amp:(t,u)=>Math.min(1,t*26)*Math.pow(1-u,.5),scale:1.2,breath:.12,q:5}),a,1);return end(lp(o,3800),.2,.1)});
P('lever',.18,v=>{const o=svf(noise(.62,(t,u)=>Math.pow(Math.abs(Math.sin(t*(58+v*5))),6)*Math.sin(Math.PI*u)),t=>620+520*t,5,1);add(o,lp(svf(noise(.3,hump(.7)),t=>900-1500*t,1.2,1),2600),.3,1.3);return end(lp(add(o,drops(.3,7,500,1300,v+3),.32,.45),3600),.2,.06)});
P('glassful',.16,v=>{const o=buf(.72);add(o,drops(.42,11,520,1500,v+5),0,.8);return end(add(o,clink(.4,[[2380+v*70,.45,.05],[3170+v*50,.2,.035],[2620,.35,.045,.09],[2210,.25,.05,.2]]),.3,.8),.2,.1)});
P('caseup',.2,v=>end(add(clink(.3,[[760+v*30,.35,.012],[980,.25,.01,.07]]),lp(noise(.2,hump(.6)),900,1),.05,.9),.2,.06));
P('caseon',.24,v=>{const o=buf(.5);add(o,lp(noise(.14,hump(.6)),700,1),0,.7);add(o,tone(.16,t=>150-v*7-t*190,dec(.045),[1,.4]),.14,1.2);return end(add(o,clink(.12,[[330+v*20,.6,.02]]),.15,.8),.2,.05)});
P('fountain',.026,()=>level(seam(lp(add(noise(3.2,t=>.7+.3*Math.sin(TAU*t/1.6)),drops(3.2,60,700,1900,21),0,1.1),2300),.6)),{loop:1,make1:1,fade:.7});
P('gush',.075,()=>level(seam(add(svf(noise(2.6,t=>.75+.25*Math.sin(TAU*t/1.3)),t=>760+240*Math.sin(TAU*t/1.3),.8,1),drops(2.6,46,380,1100,33),0,.9),.5)),{loop:1,make1:1,fade:.5});
P('whirr',.055,()=>level(seam(lp(add(tone(1.7,t=>118+9*Math.sin(TAU*t/.6),(t,u)=>.8+.2*Math.sin(TAU*t*11),[1,.6,.4,.3,.2]),noise(1.7,t=>Math.pow(Math.abs(Math.sin(TAU*2.5*t)),8)),0,.5),2200),.2)),{loop:1,make1:1,fade:.2});
P('windown',.2,v=>end(lp(add(tone(.6,t=>(150+v*6)*Math.exp(-t*2.6)+30,(t,u)=>Math.pow(1-u,.8),[1,.6,.4,.3]),clink(.1,[[700,.7,.014]]),0,1.2),2600),.2,.08));
O('glimmer',h=>[91,96,88].forEach((m,i)=>h('celesta',m,i*.13,.4,.26-.04*i)));
O('notit',h=>{h('marimba',67,0,.1,.4);h('marimba',63,.13,.2,.36)});
O('ringfound',h=>{[79,84,88,91,96].forEach((m,i)=>h('celesta',m,i*.07,.5+i*.2,.34+.02*i));h('vibes',76,.32,1.2,.36);h('vibes',84,.36,1.3,.34)});
O('droop',h=>{h('pizz',67,0,.16,.36);h('pizz',64,.15,.16,.32);h('pizz',60,.3,.3,.3)});
O('bauble',(h,o)=>{const m=[84,88,91,96][(o.n|0)%4];h('celesta',m,0,.5,.4);h('box',m+7,.09,.6,.24)});
O('lullaby',h=>[79,76,79,76,72].forEach((m,i)=>h('box',m,i*.24,i===4?1.2:.34,.34-.02*i)));
O('beetle',h=>{h('marimba',88,0,.08,.3);h('marimba',93,.09,.12,.34);h('marimba',88,.2,.1,.24)});
O('washerbell',h=>{h('vibes',76,0,.25,.46);h('vibes',72,.2,.8,.46)});
O('dryerbell',h=>{h('celesta',77,0,.12,.4);h('celesta',81,.12,.12,.4);h('celesta',84,.24,.6,.42)});
O('stoveready',h=>{h('vibes',84,0,.7,.46);h('box',84,.005,.5,.26)});
O('bottle',h=>{h('box',79,0,.12,.38);h('box',84,.11,.4,.4)});
O('chimeup',h=>{h('vibes',67,0,.3,.42);h('vibes',72,.09,.3,.44);h('vibes',76,.18,.7,.46)});
O('shimmer',h=>[76,79,84,88].forEach((m,i)=>h('celesta',m,i*.07,.9,.26+.02*i)));
O('coffee',h=>{h('celesta',84,.34,.2,.36);h('celesta',88,.42,.5,.38);h('box',91,.5,.5,.24)});
/* three rising notes of the chord that sounds just now, and two links that clink */
O('chain',(h,o)=>{const c=o.chord||[0,4,7],l=[];for(let m=72;l.length<3&&m<90;m++)if(c.includes(m%12))l.push(m);l.forEach((m,i)=>h('marimba',m,i*.085,.3,.46+.03*i));h('celesta',96,.27,.12,.22);h('celesta',91,.31,.3,.2)});
O('allgone',h=>[60,64,67,69,72,74,76,79].forEach((m,i)=>h('marimba',m,i*.065,i===7?.6:.2,.36+.02*i)));
/* the trombone: two short falls */
O('mess',h=>{h('brass',58,0,.16,.45,{gl:60,gt:.14});h('brass',53,.2,.42,.43,{gl:57,gt:.34})});
O('penalty',h=>{h('clarinet',55,0,.16,.46);h('clarinet',52,.2,.32,.44)});
/* ding, dong: a clean third down, long */
O('doorbell',h=>{h('vibes',83,0,.7,.5);h('box',83,.004,.5,.26);h('vibes',79,.42,1.3,.5);h('box',79,.424,.9,.24)});
O('found',h=>[72,76,79,84].forEach((m,i)=>{h('pizz',m,i*.075,.16,.42+.03*i);if(i===3)h('celesta',88,.3,.5,.3)}));
O('hug',h=>{h('strings',60,0,1.1,.36);h('strings',64,.02,1.1,.34);h('clarinet',72,.12,.3,.36);h('clarinet',76,.44,.7,.36)});
O('cake',h=>{[79,76,79,84].forEach((m,i)=>h('box',m,i*.15,.3,.36));h('celesta',88,.62,.7,.32);h('celesta',91,.7,.7,.28)});
O('peace',h=>{h('vibes',76,0,.2,.4);h('vibes',79,.12,.7,.42)});

/* ---------- the live machine ---------- */
let ctx=null,E=null,PL=null,deck=null,timer=0,dead=false,want=null,wantO=null,sound={music:1,fx:1},setBy=0,S=null,sT=-1,sAt=-9,stepN=0,pawN=0,plinkN=0,flapN=0,said={},shone=0,given={},recent=[],clockAt={},looped={},made=false,heardT=-1,heardAt=0,askedAt=0,heard=null;
const on=()=>!!(ctx&&E&&ctx.state==='running');
const MUSIC=.44; /* music sits well under the effects */
const PREP=['marimba','guitar','bass','pizz','vibes','shaker','block','clarinet','strings','box','celesta','piano','brass'];

function attach(context){ // also used by the tests with an offline context
  const e=new Y.Engine(context);e.mus.gain.value=MUSIC;return e}
function gains(t){if(!E)return;const c=ctx.currentTime,m=sound.music?MUSIC*(+sound.music):0,f=sound.fx?+sound.fx:0;
  for(const[g,v]of[[E.mus.gain,m],[E.farMusOn.gain,sound.music?1:0],[E.fxOn.gain,f],[E.farFxOn.gain,sound.fx?1:0]]){g.cancelScheduledValues(c);g.setTargetAtTime(v,c,t==null?.06:t)}}
const hidden=()=>!!(globalThis.document&&document.hidden);
const quiet=fn=>{try{const p=fn();if(p&&p.catch)p.catch(()=>{})}catch(e){}};

function unlock(){if(dead)return;
  try{if(!ctx){const C=globalThis.AudioContext||globalThis.webkitAudioContext;if(!C){dead=true;return}ctx=new C({latencyHint:'interactive'});E=attach(ctx);if(!setBy&&SN.save&&SN.save.d){if(SN.save.d.music!=null)sound.music=SN.save.d.music;if(SN.save.d.fx!=null)sound.fx=SN.save.d.fx}
      gains(.001);PL=new SN.score.Player(E);PL.sense=sense;deck={g:E.fxIn,f:E.farFx,strips:{},mix:{}};
      /* a silent grain: older iPhones wake up only when something is played inside the tap */
      const b=ctx.createBufferSource();b.buffer=ctx.createBuffer(1,1,22050);b.connect(ctx.destination);b.start(0);
      made=true;heardT=-1;heardAt=Date.now();timer=setInterval(tick,60);Y.prepare(PREP);for(const k in X)if(X[k].make)for(let v=0;v<(X[k].make1?1:3);v++)Y.job(()=>painted(X[k],k,v))}
    if(ctx.state!=='running'&&!hidden())quiet(()=>ctx.resume());
    if(want&&PL.name==='none'&&!PL.cur){const w=want;want=null;PL.play(w,Object.assign({at:ctx.currentTime+.3},wantO))}}
  /* a phone that never made a sound stays mute; one that did may try again at the next touch */
  catch(e){if(!made)dead=true;const c=ctx;ctx=null;E=null;PL=null;if(c)quiet(()=>c.close());if(timer)clearInterval(timer);timer=0}}

/* iOS: a call, the lock screen or pulled headphones leave the context 'suspended' or 'interrupted', or 'running'
   with a clock that stands still. A touch asks it to go on; if that did not help, a later one builds a new one. */
function alive(){const w=Date.now();if(ctx.currentTime!==heardT){heardT=ctx.currentTime;heardAt=w}const ok=ctx.state==='running'&&w-heardAt<1000;if(ok)askedAt=0;return ok}
function revive(type){if(hidden())return;if(!ctx){if(made)unlock();return}
  if(alive())return;
  const tap=type!=='pointerdown'; /* on iOS a finger going down does not yet count */
  if(tap&&askedAt&&Date.now()-askedAt>1000)return rebuild();
  if(tap&&!askedAt)askedAt=Date.now();
  if(ctx.state==='running')quiet(()=>ctx.suspend());
  quiet(()=>ctx.resume())}
function rebuild(){const c=ctx,was=PL?PL.name:'none',slow=PL?PL.slow:0,loops=Object.keys(looped).filter(k=>!looped[k].own);
  clearInterval(timer);timer=0;ctx=E=PL=deck=null;quiet(()=>c.close());
  looped={};clockAt={};recent=[];askedAt=0;sAt=-9;want=was==='none'?null:was;wantO={slow};
  unlock();if(E)for(const k of loops)loopOn(k,1,false)}

/* how busy the music is: many open messes or coffee; SN.audio.mood() may say otherwise */
function sense(){const play=S&&S.phase==='play'&&S.t>0;Object.assign(PL.mood,{busy:play&&S.left>12?1:0,coffee:play&&S.n.boost>0?1:0},given)}

function tick(){if(!ctx||!PL)return;alive();if(ctx.state!=='running')return;
  try{PL.pump(ctx.currentTime+.25);watch()}catch(e){clearInterval(timer);timer=0}} // silence, never a broken game

/* who waits goes on calling: [sound, seconds between]. The first time comes with the event */
const AGAIN={dog:['bark',9],tantrum:['sob',3.6],seek:['giggle',7],phone:['phone',2.4]},GLITTER=['glimmer',5.5];   // in a search nobody giggles: it glitters
const GRUFF=.62;                       // the voice of the big dog: lower
/* the dog that wants in is the big one */
const voice=()=>{const p=S.pets[0];return p&&SN.house.pets[p.who]&&SN.house.pets[p.who].in?GRUFF:1};
/* steps, and everything that sounds as long as it lasts. A game that stands still is silent. In the court most floors are tiles */
const WOOD=/^(hall2?|pass|passage|nursery|bedroom|salon|dining|terrace|margo|closet|kids|grands|parents|shop)$/,PLANKS=/^(atelier|studio)$/;
function watch(){const t=ctx.currentTime;if(!S)return;if(S.t!==sT){if(S.t>sT)sAt=t;sT=S.t}const live=t-sAt<.3&&S.phase==='play',n=S.n;
  if(n){const a=Math.floor((n.ph||0)/TAU);if(live&&n.mv&&a!==stepN){const room=SN.nav&&SN.nav.room(Math.floor(n.x),Math.floor(n.y));fx((S.house==='court'?PLANKS:WOOD).test(room)?'step_deck':'step_wood',{v:.4})}stepN=a}
  if(live)for(const p of S.pets){const a=Math.floor((p.ph||0)/TAU);if(p.mv&&!p.out&&a!==pawN)fx('paws',{v:p.fast?1:.6});pawN=a}
  if(live)for(const p of S.runs){const a=Math.floor(S.t*1.7);if(p.anim==='fly'&&a!==flapN)fx('wings',{pan:side({type:'who',id:p.who})});flapN=a}
  if(live)for(const c of S.calls){const a=c.kind==='seek'&&S.lv.ring?GLITTER:AGAIN[c.kind];if(!a)continue;if(said[c.id]==null)said[c.id]=S.t;else if(S.t-said[c.id]>=a[1]){said[c.id]=S.t;fx(a[0],{v:.7,pan:side(c.ref),rate:c.kind==='dog'?voice():1})}}
  if(live&&S.bucket){const a=Math.floor(S.t/2.4);if(a!==plinkN)fx('plink',{v:.55});plinkN=a}
  const want={};if(live){const f=S.f||{};if(f.washer&&f.washer.state==='run')want.washer=1;if(f.dryer&&f.dryer.state==='run')want.dryer=1;if(f.stove&&f.stove.state==='cook')want.sizzle=1;if(n.job&&n.job.group==='vac')want.vacuum=1;if(S.lv.mood==='rain')want.rain=1;if(S.lv.mood==='storm')want.storm=1;if(f.hearth&&f.hearth.state!=='low')want.fire=1;if(f.fount)want[S.leaks.fount?'gush':'fountain']=1;if(S.runs.some(p=>p.who==='robot'&&p.anim!=='shake'))want.whirr=1;
    if(S.ppl.some(p=>p.dust&&p.dust.song))want.aria=1;else if(S.fight)want.quarrel=1;else if(S.ppl&&S.ppl.some(p=>p.dust))want.dust=1}
  for(const f of SN.audio.kit.MORE)f(S,live,want);
  for(const k of SN.audio.kit.LOOPS){if(want[k])loopOn(k,1,true);else if(looped[k]&&looped[k].own)loopOff(k)}}

const painted=(x,name,v)=>{x.b=x.b||[];if(!x.b[v]){Y.grain(name,v);x.b[v]=x.make(v)}return x.b[v]};
/* the shared doing: engine e, deck d. A sound never comes twice at quite the same pitch */
function perform(e,d,name,o,t){const x=X[name];if(!x)return false;o=o||{};const g=o.v==null?1:o.v;x.i=(x.i|0)+1;
  if(x.play){const det=(R()-.5)*.16;x.play((k,m,at,len,v,more)=>e.note(d,Object.assign({k,m:m+det,t:t+at,d:len,v:clamp(v*Math.pow(g,.67),.03,1)},more,more&&more.gl!=null?{gl:more.gl+det}:null)),{n:o.n==null?x.i:o.n,chord:o.chord});return true}
  const v=x.make1?0:x.i%3;e.shot(painted(x,name,v),{t,v:x.g*g*(.93+.14*R()),rate:x.loop?1:(o.rate||1)*(.965+.07*R()),pan:o.pan||0});return true}
/* a jingle steps in front of the music */
function jingle(e,d,j,t,gain){for(const n of j.n)e.note(d,{k:n.k,m:n.m,t:t+n.t,d:n.d,v:n.v*.85*(gain==null?1:gain),keep:1})}
function fx(name,o){try{if(!on()||!sound.fx)return;const t=ctx.currentTime;o=o||{};
  if(X[name]&&X[name].loop){loopOn(name,o.v||1,false,1.8);return}
  const j=SN.score.J[name];
  /* a crowd of the same sound is one sound */
  if(!j){if(t-(clockAt[name]==null?-1:clockAt[name])<.045)return;recent=recent.filter(a=>t-a<.12);if(recent.length>7)return;clockAt[name]=t;recent.push(t)}
  const at=t+(j?.02:.003)+(o.at||0);
  if(j){jingle(E,deck,j,at,o.v);const g=E.duck.gain;g.cancelScheduledValues(t);g.setTargetAtTime(j.duck,t,.06);g.setTargetAtTime(1,at+j.sec,.5)}
  else if(!perform(E,deck,name,name==='chain'?Object.assign({chord:PL.chordAt(t)},o):o,at))return;
  if(heard)heard.push(name)}catch(e){}}
function loopOn(name,v,own,sec){try{if(!on()||!sound.fx||looped[name])return;const x=X[name];if(!x||!x.make)return;
  const vo=E.shot(painted(x,name,0),{v:x.g*(v||1),loop:true,fade:x.fade||.35});const l=looped[name]={voice:vo,own};if(heard)heard.push(name);
  if(sec)setTimeout(()=>{if(looped[name]===l)loopOff(name)},sec*1000)}catch(e){}}
function loopOff(name){try{const l=looped[name];if(!l)return;delete looped[name];if(E&&l.voice)E.end(l.voice,X[name].fade?X[name].fade*2.5:.4)}catch(e){}}

/* ---------- the calls everybody uses ---------- */
SN.audio={unlock(){unlock()},                   // inside the first tap
  track(name,o){try{if(!SN.score.T||!(name in SN.score.T))return;if(!PL){want=name==='none'?null:name;wantO=o;return}PL.play(name,o||{})}catch(e){}},   // 'title' | 'sunny' | 'tender' | the piece of a house | 'none', {fade:seconds, slow:1 behind the title}
  mood(m){Object.assign(given,m)},              // {busy:0|1, coffee:0|1}
  fx,                                           // {v:loudness, n:step of the scale}
  loop(name,yes){if(yes)loopOn(name,1,false);else loopOff(name)},
  set(o){try{setBy=1;if(o.music!=null)sound.music=+o.music;if(o.fx!=null)sound.fx=+o.fx;gains();if(!sound.fx)for(const k in looped)loopOff(k)}catch(e){}},   // {music:0|1, fx:0|1}
  stats(){return{voices:E?E.live():0,late:E?E.late:0,peak:E?E.peak:0,dropped:E?E.dropped:0,state:ctx?ctx.state:'locked',track:PL?PL.name:want||'none',loops:Object.keys(looped),painted:Math.round(Y.work.ms)}},
  names:()=>Object.keys(X).concat(Object.keys(SN.score.J)),
  _:{X,attach,perform,jingle,painted,MUSIC,hear:a=>{heard=a}},
  kit:{P,O,noise,svf,tone,add,dec,hump,end,seam,clink,drops,throat,lp,buf,level,h1,LOOPS:['washer','dryer','sizzle','dust','quarrel','vacuum','rain','aria','storm','fire','fountain','gush','whirr'],MORE:[]}};

/* ---------- listening to the game ---------- */
const hear=(name,fn)=>{if(SN.on)SN.on(name,d=>{try{if(!d||d.S&&d.S!==S)return;if(on())fn(d)}catch(e){}})};
/* what the work sounds like, by job; furniture by its group */
const WORK={rubbish:'paper',puddle:'mop',clothes:'fabric',toy:'pick',wash:'fabric',wet:'fabric',dry:'fabric',dryout:'fabric',washswap:'fabric',dryswap:'fabric',fold:'fabric',
  food:'cup',cook:'plate',dish:'plate',serve:'plate',clear:'plate',load:'plate',warm:'pour',bottle:'cup',feed:'pick',nappy:'fabric',cuddle:'blanket',fix:'water',
  paws:'mop',foam:'mop',drip:'drop',photo:'blind',tantrum:'blanket',seek:'fabric',cake:'cup',slice:'plate',phone:'receiver',gown:'hanger',iron:'steam',give:'fabric',valve:'water',bird:'wings',
  snow:'crunch',wood:'logs',stoke:'logs',sack:'grains',fill:'kibble',boil:'pour',cup:'cup',tea:'cup',press:'lever',glass:'glassful',juice:'cup',case:'caseup',stow:'caseon',peacock:'fabric',robot:'latch',box:'paper',hang:'bauble',fuse:'latch'};
const GROUP={wipe:'duster',dust:'duster',scrub:'water',water:'pour'};
/* a little to the left or right of the nanny, as the picture has it */
function side(ref){if(!S||!ref||!S.n)return 0;let x,y;if(ref.type==='f'){const o=SN.house&&SN.house.byId[ref.id];if(o){x=o.x+o.w/2;y=o.y+o.d/2}}
  else{const i=ref.type==='item'?S.items.find(i=>i.id===ref.id):S.ppl.find(p=>p.who===ref.id)||S.runs.find(p=>p.who===ref.id);if(i){x=i.x;y=i.y}}
  return x==null?0:clamp(((x-y)-(S.n.x-S.n.y))/16,-.4,.4)}
if(SN.on){
  SN.on('begin',d=>{S=d&&d.S||null;given={};said={};shone=0;sT=-1;sAt=-9;for(const k in looped)if(looped[k].own)loopOff(k)});
  hear('queue',d=>fx('queue',{n:(d.n||1)-1}));hear('unqueue',()=>fx('unqueue'));hear('clear',()=>fx('unqueue'));hear('refuse',()=>fx('refuse'));
  hear('start',d=>{const r=d.ref,o=r&&r.type==='f'&&SN.house&&SN.house.byId[r.id],g=d.kind==='mess'&&o&&o.mess&&o.mess.group,
    name=d.kind==='mess'?g==='fluff'?/^bed/.test(r.id)?'blanket':'fabric':GROUP[g]:WORK[d.kind];if(name)fx(name,{pan:side(r)})});
  hear('done',d=>{if(d.group==='vac')fx('grains')});
  hear('drop',d=>{if(d.k==='bag'||d.k==='nappy')fx('drop')});
  hear('lastcloth',()=>fx('chimeup'));
  hear('chain',()=>fx('chain'));
  hear('all',()=>fx('allgone',{at:.42}));
  hear('penalty',()=>fx('penalty'));
  hear('settle',d=>fx('mess',{pan:side(d.ref)}));
  hear('catch',d=>{/* never wake a sleepwalker */if(!S.ppl.some(p=>p.who===d.who&&p.sleep))fx('caught')});
  hear('fight',d=>{if(d.state==='peace')fx('peace');else if(d.state==='lost')fx('mess')});
  /* soft calling, then crying; 'late' is heard as the penalty */
  hear('need',d=>{/* twins: the second has a voice of his own */const o={rate:S.babies.findIndex(b=>b.id===d.who)>0?1.14:1},call=d.kind==='bottle'?'cryhungry':'cry';if(d.state==='on')fx(call,Object.assign({v:.55},o));else if(d.state==='cry')fx(call,o);else if(d.state==='ok')fx('babylaugh',o)});
  hear('machine',d=>{if(d.state==='ready')fx(d.id==='washer'?'washerbell':d.id==='dryer'?'dryerbell':d.id==='kettle'?'whistle':'bottle');else if(d.state==='run'&&d.id==='dishw')fx('dishwasher',{at:.2})});
  hear('meal',d=>{if(d.state==='ready')fx('stoveready');else if(d.state==='smoke')fx('burn');else if(d.state==='eat')fx('cup');else if(d.state==='dishes')fx('plate');else if(d.state==='cake')fx('cake',{at:.5})});
  hear('coffee',d=>{if(d.state==='full')fx('cup',{v:.7});else if(d.state==='drink'){fx('slurp');fx('coffee')}});
  hear('leak',d=>{if(d.src==='washer'){if(d.state!=='fixed')fx('foam')}else if(d.state==='on'||d.state==='drip')fx('drip');else if(d.src==='roof')fx('plink')});
  /* on: he calls; ok: she was there; late: too late (the photographer costs seconds, which are heard as the penalty) */
  const CALL={dog:['bark','latch','mess'],fuse:['powerout','powerup'],bell:['doorbell','parcel','mess'],photo:['fabric',null,'shutter'],tantrum:['sob','hug','mess'],seek:[S=>S.lv.ring?'glimmer':'giggle','found'],phone:['phone',null,'receiver']};
  const FOUND={sock:'found',ring:'ringfound'};
  /* no courier is at the door: then it is guests who come, in the penthouse by the lift */
  hear('call',d=>{const l=CALL[d.kind],q=d.find?FOUND[d.find]||'notit':d.kind==='bell'&&!S.visitor&&d.state!=='late'?d.state==='on'?S.house==='penthouse'?'lift':'doorbell':'latch':l&&l[d.state==='on'?0:d.state==='ok'?1:2],n=typeof q==='function'?q(S):q;if(n)fx(n,{pan:side(d.ref),rate:n==='bark'?voice():1});
    /* the parrot has been listening */if(d.kind==='phone'&&d.state==='ok'&&!S.runs.length)fx('mimic',{at:2.2,v:.8})});
  const RUN={bird:['squawk','squawk','found'],peacock:['peacock','wings','found'],robot:['beetle','grains','windown']};
  hear('run',d=>fx(RUN[d.kind][['out','drop','home'].indexOf(d.state)],{pan:side(d.ref),v:d.state==='drop'?.6:1}));
  /* who or what waits, and when it has come. The dog says himself that his bowl is empty */
  const WISH={dress:['sigh','hug'],tea:['sigh','hug'],log:['burn','blaze'],bowl:['bark'],trim:['bauble','shimmer'],juice:['sigh','hug']},DEEP=/^(amir|zakhar)$/;
  hear('wish',d=>{const n=d.state==='ready'?'chimeup':(WISH[d.kind]||[])[d.state==='on'?0:d.state==='ok'?1:2];if(n)fx(n,{pan:side(d.ref),rate:n==='bark'?voice():n==='sigh'&&DEEP.test(d.ref.id)?.74:1,n:d.n||0});if(d.n===4)fx('cake',{at:.6})});
  Object.assign(SN.audio.kit,{WORK,RUN,WISH,CALL,hear,side});
  hear('melt',d=>fx('drip',{v:.45,pan:side(d.ref)}));
  hear('stow',d=>{if(!d.left)fx('chimeup',{at:.2})});
  hear('wilt',d=>fx('droop',{pan:side(d.ref)}));
  hear('sleep',d=>{if(d.state==='bed')fx('lullaby',{at:.2})});
  hear('robot',()=>fx('beetle'));
  hear('song',d=>{if(d.state==='stop')fx('cough',{at:.12});else if(d.state==='lost')fx('plate',{at:.2})});
  hear('guest',()=>fx('peace',{v:.7}));
  hear('pet',d=>{if(d.state==='in')fx('latch',{v:.7});else if(d.state==='shake')fx('shake',{at:.05});else if(d.state==='eat')fx('munch',{at:.1})});
  hear('help',()=>fx('pick',{v:.7}));
  /* the needle reaches "order": once a level */
  hear('left',d=>{if(!shone&&d.n>0&&d.S&&d.S.order>=.75){shone=1;fx('shimmer',{at:.25})}});
  hear('over',d=>{for(const k in looped)loopOff(k);fx(d.won?'win':'over',{at:.15})});
}
if(globalThis.document&&document.addEventListener){
  document.addEventListener('visibilitychange',()=>{if(ctx)quiet(()=>document.hidden?ctx.suspend():ctx.resume())});
  for(const n of['pointerdown','touchend','click','keydown'])document.addEventListener(n,()=>revive(n),{passive:true,capture:true});
  /* the first instruments are painted while the title is being looked at */
  const early=()=>setTimeout(()=>Y.prepare(PREP.slice(0,7)),900);if(document.readyState==='complete')early();else addEventListener('load',early);
}
})(globalThis.SN=globalThis.SN||{});
