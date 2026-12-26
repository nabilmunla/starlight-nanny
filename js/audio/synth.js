/* Instruments, voices and the mixer.
   Every instrument is painted once into short buffers by plain arithmetic, one per four semitones,
   and then played like a sampler: a note is one buffer source and one gain. Nothing here needs an
   AudioContext to be painted, so the painting can start before the first tap.
   The composer lives in score.js, the effects in sfx.js; both speak to an Engine from this file. */
(function(SN){'use strict';
const SR=32000, TAU=Math.PI*2, F=Float32Array;
const hz=m=>440*Math.pow(2,(m-69)/12);
const clamp=(v,a,b)=>v<a?a:v>b?b:v;

/* ---------- raw material: one sine table, one second of noise ---------- */
const TN=8192, SIN=new F(TN+1); for(let i=0;i<=TN;i++)SIN[i]=Math.sin(TAU*i/TN);
let ns=0x2F6E2B1;
const rnd=()=>{ns^=ns<<13;ns^=ns>>>17;ns^=ns<<5;return(ns>>>0)/4294967296};
const NN=32768, NOISE=new F(NN); for(let i=0;i<NN;i++)NOISE[i]=rnd()*2-1;
let nAt=0; const noiseAt=()=>nAt=(nAt+7919)&(NN-1);
/* every sound starts from its own place in the noise, so it is the same whatever was painted before it */
const grain=(name,v)=>{let h=17;for(let i=0;i<name.length;i++)h=(h*31+name.charCodeAt(i))|0;nAt=(h*7+(v||0)*4099)&(NN-1)};

/* ---------- small tools on arrays ---------- */
/* a decaying sine as a two-term recursion: the cheapest honest partial there is */
function ring(o,f,a,tau,ph,from){
  if(f>SR*.42||a===0)return; const w=TAU*f/SR, r=Math.exp(-1/(tau*SR)), c=2*r*Math.cos(w), d=-r*r, n=o.length;
  const s0=from||0; let y1=a*Math.sin((ph||0)-w)/r, y2=a*Math.sin((ph||0)-2*w)/(r*r), y;
  const end=Math.min(n,s0+Math.ceil(tau*SR*9));
  for(let i=s0;i<end;i++){y=c*y1+d*y2;y2=y1;y1=y;o[i]+=y}}
function lp(o,fc,times){const k=1-Math.exp(-TAU*fc/SR);for(let j=0;j<(times||1);j++){let y=0;for(let i=0;i<o.length;i++){y+=k*(o[i]-y);o[i]=y}}return o}
function hp(o,fc,times){const k=1-Math.exp(-TAU*fc/SR);for(let j=0;j<(times||1);j++){let y=0;for(let i=0;i<o.length;i++){y+=k*(o[i]-y);o[i]-=y}}return o}
/* resonant band-pass, unity at the peak; returns a new array */
function bp(o,fc,q,out,gain){const w=TAU*fc/SR,al=Math.sin(w)/(2*q),a0=1+al,b=al/a0,a1=-2*Math.cos(w)/a0,a2=(1-al)/a0,g=gain==null?1:gain;
  let x1=0,x2=0,y1=0,y2=0;const r=out||new F(o.length);
  for(let i=0;i<o.length;i++){const x=o[i],y=b*(x-x2)-a1*y1-a2*y2;x2=x1;x1=x;y2=y1;y1=y;r[i]+=y*g}return r}
function fadeIn(o,s){const n=Math.min(o.length,Math.round(s*SR));for(let i=0;i<n;i++)o[i]*=.5-.5*Math.cos(Math.PI*i/n);return o}
function fadeOut(o,s){const n=Math.min(o.length,Math.round(s*SR)),e=o.length;for(let i=0;i<n;i++)o[e-1-i]*=.5-.5*Math.cos(Math.PI*i/n);return o}
/* every zone leaves the workshop equally loud: loudest 100 ms at rms .2 */
function level(o,rms){const w=Math.min(3200,o.length>>1||1);let best=1e-9;for(let s=0;s+w<=Math.min(o.length,SR);s+=w>>1){let e=0;for(let i=s;i<s+w;i++)e+=o[i]*o[i];if(e>best)best=e}
  const g=(rms||.2)/Math.sqrt(best/w);let p=0;for(let i=0;i<o.length;i++){o[i]*=g;const a=Math.abs(o[i]);if(a>p)p=a}
  if(p>1.6){const q=1.6/p;for(let i=0;i<o.length;i++)o[i]*=q}return o}
const buf=s=>new F(Math.round(s*SR));

/* one cycle of a wave from its partial amplitudes, with scattered phases so it does not spike */
function wave(amps){const n=2048,o=new F(n+1);
  amps.forEach((a,k)=>{if(!a)return;const h=k+1,ph=(h*h*.37)%1*TN;for(let i=0;i<n;i++)o[i]+=a*SIN[(i*h*(TN/n)+ph)&(TN-1)]});
  o[n]=o[0];return o}
/* amplitudes of partials 1..n for a formula of number and frequency, silent above 9 kHz */
const amps=(f,n,fn)=>{const a=[];for(let k=1;k<=n;k++)a.push(k*f<9000?fn(k,k*f):0);return a};

/* ---------- held instruments ----------
   Every frequency in the loop is a whole number of cycles per loop, so the loop closes by itself
   and needs no crossfade. The true pitch is written on the zone, the player corrects the rest. */
function held(f,o){ // o: L loop s, A attack part s, tabs [soft,bright], reeds [{c cents,a}], vib{hz,cents,from}, trem{hz,d}, att, air
  const L=o.L,A=o.A,f0=Math.round(f*L)/L,n=Math.round((A+L)*SR),out=new F(n),A0=Math.round(A*SR),M=2048;
  const soft=o.tabs[0],full=o.tabs[1]||soft, nr=o.reeds.length;
  const vOff=o.vib?Math.round(o.vib.hz*L)/L:0, tOff=o.trem?Math.round(o.trem.hz*L)/L:0;
  o.reeds.forEach((r,ri)=>{
    let k=Math.round((f*(r.mul||1)*Math.pow(2,(r.c||0)/1200)-f0*(r.mul||1))*L); const fr=f0*(r.mul||1)+k/L;
    const inc=fr/SR*M, vh=o.vib?vOff+(ri&&nr>2?Math.round((ri%2?.5:-.5)*L)/L:0):0, D=o.vib?fr*(Math.pow(2,o.vib.cents/1200)-1)/(TAU*vh)*M:0, vi=vh/SR*TN;
    let p=((ri*.31+.17)%1)*M, vp=(ri*.23%1)*TN; const vf=o.vib?o.vib.from*SR:0, a=r.a;
    /* vibrato bends the phase; it is worked out every 32 samples and drawn straight between */
    const bend=i=>{let e=(i-vf)/(.2*SR);e=e<0?0:e>1?1:e;return D*e*SIN[(vp+i*vi)&(TN-1)]};let w0=D?bend(0):0;p+=w0+M;
    for(let s0=0;s0<n;s0+=32){const s1=Math.min(n,s0+32),w1=D?bend(s1):0,st=inc+(w1-w0)/(s1-s0);w0=w1;const mixing=s0<A0&&soft!==full;
      for(let i=s0;i<s1;i++){const j=p|0,u=p-j,z=j&(M-1);let y=full[z]+(full[z+1]-full[z])*u;
        if(mixing){const s=soft[z]+(soft[z+1]-soft[z])*u;let m=i/(o.att*1.5*SR);m=m>1?1:m*m;y=s+(y-s)*m}
        out[i]+=y*a;p+=st}
      if(p>=4*M)p-=2*M}
  });
  if(o.air){const g=o.air,LN=Math.round(L*SR),b=new F(LN*2),s=noiseAt();for(let i=0;i<LN;i++)b[i]=b[i+LN]=NOISE[(s+i)&(NN-1)];
    const e=bp(b,o.airF||2200,.8);for(let i=0;i<n;i++)out[i]+=e[LN+((i-A0)%LN+LN)%LN]*g*(1+1.5*Math.exp(-i/(.05*SR)))}
  if(o.trem){const d=o.trem.d;for(let i=0;i<n;i++)out[i]*=1-d*.5+d*.5*SIN[((i-A0)*tOff/SR*TN+TN*64)&(TN-1)]}
  const at=Math.round(o.att*SR);for(let i=0;i<at;i++)out[i]*=.5-.5*Math.cos(Math.PI*i/at);
  return{d:out,f:f0,loop:[A,A+L]}}

/* ---------- plucked strings: Karplus-Strong with a shaped finger and a wooden body ---------- */
function pluck(f,o){ // o: s seconds, t60, dull 0..5, pick 0..5, soft Hz of the finger, noise 0..1, body [[f,q,g]]
  const s=o.dull,N=Math.max(8,Math.round(SR/f-s)),n=Math.round(o.s*SR),y=new F(n+N+1);
  const g=Math.pow(10,-3*(N+s)/SR/o.t60),pk=Math.max(1,Math.round(N*o.pick)),e=new F(N),st=noiseAt();
  for(let i=0;i<N;i++){const tri=i<pk?i/pk:(N-i)/(N-pk);e[i]=(tri*2-1)*(1-o.noise)+NOISE[(st+i)&(NN-1)]*o.noise}
  const kk=1-Math.exp(-TAU*o.soft/SR);let z=e[N-1];for(let r=0;r<2;r++)for(let i=0;i<N;i++){z+=kk*(e[i]-z);if(r)e[i]=z}
  let mean=0;for(let i=0;i<N;i++)mean+=e[i];mean/=N;
  for(let i=0;i<N;i++)y[i]=e[i]-mean;
  const a=g*(1-s),b=g*s;for(let i=N;i<n;i++)y[i]=a*y[i-N]+b*(i>N?y[i-N-1]:y[N-1]);
  const d=y.slice(0,n);
  if(o.body){const w=d.slice();for(const[bf,q,bg]of o.body)bp(w,bf,q,d,bg)}
  fadeIn(d,.0015);fadeOut(d,o.s*.25);return{d,f:SR/(N+s)}}

/* ---------- the orchestra ----------
   zones: lowest and highest written note; make(f,m) paints one zone.
   g mixes the instruments against each other, rel is how the note dies when it is let go,
   far is the share sent to the room, pan its chair. */
const I={
  box:{lo:60,hi:96,g:.5,rel:.35,far:.42,pan:.28,make(f){const t=Math.pow(440/f,.45),o=buf(clamp(2*t,.9,2.2));
    ring(o,f,1,.6*t);ring(o,f*1.0016,.22,.75*t,1);ring(o,f*2.003,.07,.3*t);ring(o,f*4.01,.24,.17*t);if(f*10.1<9500)ring(o,f*10.1,.05,.05*t);
    for(let i=0,s=noiseAt();i<140;i++)o[i]+=NOISE[(s+i)&(NN-1)]*.09*(1-i/140);
    fadeIn(o,.0012);fadeOut(o,.3);return{d:o,f}}},
  celesta:{lo:60,hi:96,g:.42,rel:.4,far:.4,pan:-.3,make(f){const t=Math.pow(440/f,.4),o=buf(clamp(1.8*t,.9,2.2));
    ring(o,f,1,.55*t);ring(o,f*.9988,.35,.7*t,.7);ring(o,f*2.001,.16,.35*t);ring(o,f*3.98,.17,.16*t);ring(o,f*6.1,.03,.05*t);
    fadeIn(o,.005);fadeOut(o,.3);return{d:o,f}}},
  piano:{lo:40,hi:88,g:.62,rel:.16,far:.25,pan:-.1,layers:1,make(f){const T=2*Math.pow(261/f,.5),len=clamp(1.5*T,1,2.4),o=buf(len),B=.00035;
    for(let n=1;n<=10;n++){const fn=n*f*Math.sqrt(1+B*n*n);if(fn>6000)break;
      const a=Math.pow(n,-1.55)*(Math.abs(Math.sin(n*Math.PI/7.6))/.4)/(1+Math.pow(fn/2600,2)),t=T/Math.pow(n,.75);
      ring(o,fn*.99913,a*.6,t*.22,n);ring(o,fn*1.00087,a*.45,t*.6,n+1.3)}
    const h=buf(.05),s=noiseAt();for(let i=0;i<h.length;i++)h[i]=NOISE[(s+i)&(NN-1)]*Math.exp(-i/(.009*SR));lp(h,700,2);for(let i=0;i<h.length;i++)o[i]+=h[i]*.8;
    fadeIn(o,.006);fadeOut(o,len*.35);return{d:o,f}}},
  guitar:{lo:47,hi:83,g:.62,rel:.12,far:.2,pan:-.35,make:f=>pluck(f,{s:clamp(1.9*Math.pow(200/f,.3),1.1,2.2),t60:clamp(2.6*Math.pow(200/f,.5),.9,3.4),dull:.42,pick:.31,soft:2000+f*1.5,noise:.22,body:[[118,1.6,.35],[205,2,.5],[400,2.2,.35]]})},
  balalaika:{lo:57,hi:93,g:.45,rel:.09,far:.22,pan:.3,make:f=>pluck(f,{s:1.05,t60:clamp(1.25*Math.pow(440/f,.4),.6,1.7),dull:.3,pick:.13,soft:3600,noise:.3,body:[[330,2,.5],[720,2.4,.45]]})},
  pizz:{lo:43,hi:88,g:.66,rel:.08,far:.32,pan:.12,make:f=>pluck(f,{s:.8,t60:clamp(.62*Math.pow(330/f,.45),.32,.95),dull:.5,pick:.22,soft:2100+f,noise:.2,body:[[240,1.8,.5],[480,2,.4]]})},
  bass:{lo:28,hi:57,g:.92,rel:.09,far:.06,pan:0,make(f){const p=pluck(f,{s:1.6,t60:clamp(2.1*Math.pow(80/f,.4),1,2.4),dull:.5,pick:.28,soft:900,noise:.15,body:[[105,1.2,.35]]}),d=p.d;
    lp(d,1000,1);level(d,.2);const s=buf(1.6);ring(s,p.f,.16,.55);ring(s,p.f*2,.07,.35,1);ring(s,p.f/2,.05,.4);fadeIn(s,.012);for(let i=0;i<d.length;i++)d[i]+=s[i];fadeOut(d,.4);return p}},
  clarinet:{lo:50,hi:88,g:.5,rel:.07,far:.3,pan:.2,hold:1,make(f){const c=clamp((f-300)/500,0,1);
    const full=wave(amps(f,11,(k,h)=>(k%2?[1,.42,.2,.085,.03,.015][(k-1)/2]:[.05,.05,.035,.02,.01][k/2-1]*(1+3*c))*(k%2&&k>1?1-.35*c:1)/(1+Math.pow(h/3600,3)))),
      soft=wave(amps(f,5,k=>[1,.02,.12,0,.02][k-1]));
    return held(f,{L:.8,A:.5,tabs:[soft,full],reeds:[{a:1}],vib:{hz:5,cents:7,from:.25},trem:{hz:5,d:.07},att:.045,air:.035,airF:2000})}},
  accordion:{lo:48,hi:86,g:.4,rel:.06,far:.24,pan:-.22,hold:1,make(f){
    const full=wave(amps(f,14,(k,h)=>1/Math.pow(k,.9)/(1+Math.pow(h/1700,2.4))*(k===2?1.25:1))),soft=wave(amps(f,8,(k,h)=>1/(k*k)/(1+Math.pow(h/1200,2))));
    return held(f,{L:1,A:.25,tabs:[soft,full],reeds:[{a:.55},{a:.5,c:8},{a:.16,c:-6}],trem:{hz:4,d:.1},att:.055,air:.008,airF:1800})}},
  strings:{lo:50,hi:88,g:.5,rel:.28,far:.42,pan:-.05,hold:1,make(f){
    const full=wave(amps(f,14,(k,h)=>1/k/(1+Math.pow(h/(1400+.5*f),2.2)))),soft=wave(amps(f,6,(k,h)=>1/Math.pow(k,1.7)/(1+Math.pow(h/1100,2))));
    return held(f,{L:1.6,A:.35,tabs:[soft,full],reeds:[{a:.3},{a:.24,c:-7},{a:.24,c:7},{a:.2,c:-3},{a:.2,c:4}],vib:{hz:5,cents:6,from:.15},att:.22,air:.01,airF:2500})}},
  brass:{lo:48,hi:86,g:.42,rel:.09,far:.36,pan:.1,hold:1,make(f){
    const full=wave(amps(f,16,(k,h)=>(.25/Math.pow(k,.6)+.9*Math.exp(-Math.pow((h-900)/520,2))+.25*Math.exp(-Math.pow((h-2000)/500,2)))/(1+Math.pow(h/2600,4)))),soft=wave(amps(f,5,k=>1/(k*k)));
    return held(f,{L:1,A:.4,tabs:[soft,full],reeds:[{a:.7},{a:.35,c:5}],vib:{hz:5,cents:8,from:.18},trem:{hz:5,d:.06},att:.05,air:.012,airF:1500})}},
  bassoon:{lo:34,hi:69,g:.55,rel:.06,far:.22,pan:-.15,hold:1,make(f){
    const full=wave(amps(f,20,(k,h)=>(.3/Math.pow(k,.5)+Math.exp(-Math.pow((h-480)/230,2))+.32*Math.exp(-Math.pow((h-1180)/300,2)))/(1+Math.pow(h/2300,4)))),soft=wave(amps(f,6,k=>1/Math.pow(k,1.3)));
    return held(f,{L:1,A:.35,tabs:[soft,full],reeds:[{a:1}],vib:{hz:5,cents:6,from:.14},trem:{hz:5,d:.08},att:.032,air:.012,airF:1200})}},
  vibes:{lo:52,hi:91,g:.48,rel:.3,far:.4,pan:.32,make(f){const t=Math.pow(440/f,.35),o=buf(clamp(2.2*t,1.2,2.4));
    ring(o,f,1,.95*t);ring(o,f*4,.17,.24*t);ring(o,f*9.9,.03,.04);
    fadeIn(o,.003);const w=5/SR*TN;for(let i=0;i<o.length;i++)o[i]*=.84+.16*SIN[(i*w+TN/4)&(TN-1)];fadeOut(o,.6);return{d:o,f}}},
  pad:{lo:50,hi:86,g:.42,rel:.7,far:.5,pan:0,hold:1,make(f){const w=wave([1,.16,.05,.02]);
    return held(f,{L:2,A:.6,tabs:[w],reeds:[{a:.5},{a:.4,c:5},{a:.4,c:-5}],trem:{hz:.5,d:.12},att:.55})}},
  /* noise people: one zone, always the same pitch */
  swish:{kit:3,g:1.1,far:.16,pan:.18,make(m,v){const o=buf(.34),s=noiseAt();for(let i=0;i<o.length;i++){const t=i/o.length;o[i]=NOISE[(s+i)&(NN-1)]*Math.pow(Math.sin(Math.PI*Math.pow(t,.55)),2)*(1-.4*t)}
    const r=bp(o,2500+v*350,.7);bp(o,5200,.9,r,.3);return{d:lp(r,5200)}}},
  tap:{kit:3,g:1.15,far:.14,pan:.18,make(m,v){const o=buf(.12),s=noiseAt();for(let i=0;i<o.length;i++)o[i]=NOISE[(s+i)&(NN-1)]*Math.exp(-i/((.018+.004*v)*SR));
    const r=bp(o,1900+v*260,.9);bp(o,4200,1,r,.4);ring(r,210+v*8,.12,.02);fadeIn(r,.001);return{d:lp(r,5600)}}},
  shaker:{kit:3,g:.8,far:.12,pan:-.42,make(m,v){const o=buf(.11),s=noiseAt();for(let i=0;i<o.length;i++){const t=i/o.length;o[i]=NOISE[(s+i)&(NN-1)]*Math.pow(t<.3?t/.3:1-(t-.3)/.7,2)}
    const r=bp(o,4300+v*300,1.1);return{d:lp(r,6000)}}},
  sleigh:{kit:3,g:.6,far:.3,pan:.4,make(m,v){const o=buf(.42);for(let j=0;j<11;j++)ring(o,2300+j*347+((j*j*97+v*53)%190),.5/(1+j*.25),.06+.03*((j*5+v)%4),j,Math.round(((j*7+v*3)%5)*.004*SR));
    const s=noiseAt(),h=buf(.42);for(let i=0;i<h.length;i++)h[i]=NOISE[(s+i)&(NN-1)]*Math.exp(-i/(.05*SR));bp(h,4600,1.2,o,1.4);fadeIn(o,.002);fadeOut(o,.12);return{d:lp(o,6500)}}},
  block:{kit:3,g:.62,far:.22,pan:-.38,make(m,v){const o=buf(.16),f=[620,740,560][v];ring(o,f,1,.022);ring(o,f*1.51,.45,.014);ring(o,f*2.6,.12,.008);for(let i=0,s=noiseAt();i<90;i++)o[i]+=NOISE[(s+i)&(NN-1)]*.12*(1-i/90);fadeIn(o,.001);return{d:lp(o,3800)}}},
  tick:{kit:2,g:.36,far:.3,pan:-.25,make(m,v){const o=buf(.09);ring(o,v?1130:1360,1,.009);ring(o,v?2510:2890,.3,.005);ring(o,310,.35,.018);fadeIn(o,.0008);return{d:lp(o,4200)}}},
  thump:{kit:2,g:.95,far:.08,pan:0,make(m,v){const o=buf(.3);let p=0;for(let i=0;i<o.length;i++){const t=i/SR,f=62+60*Math.exp(-t/.03);p+=f/SR;o[i]=Math.sin(TAU*p)*Math.exp(-t/(.07+.02*v))}
    const s=noiseAt();const h=buf(.03);for(let i=0;i<h.length;i++)h[i]=NOISE[(s+i)&(NN-1)]*(1-i/h.length)*.25;lp(h,500);for(let i=0;i<h.length;i++)o[i]+=h[i];fadeIn(o,.004);fadeOut(o,.05);return{d:o}}},
  drum:{kit:2,g:.85,far:.4,pan:.05,make(m,v){const o=buf(.9);let p=0;for(let i=0;i<o.length;i++){const t=i/SR,f=74+22*Math.exp(-t/.06);p+=f/SR;o[i]=Math.sin(TAU*p)*Math.exp(-t/.2)+.35*Math.sin(TAU*p*1.59+1)*Math.exp(-t/.1)}
    const h=buf(.25),s=noiseAt();for(let i=0;i<h.length;i++)h[i]=NOISE[(s+i)&(NN-1)]*Math.exp(-i/(.05*SR));lp(h,420,2);for(let i=0;i<h.length;i++)o[i]+=h[i]*1.2;fadeIn(o,.005);fadeOut(o,.2);return{d:o}}}
};
for(const k in I){const q=I[k];q.zones=[];q.k=k;if(q.kit){for(let v=0;v<q.kit;v++)q.zones.push({m:60,v,d:null})}else for(let m=q.lo+1;m-2<=q.hi;m+=4)q.zones.push({m,d:null})}

const paint=(q,z)=>{if(z.d)return z;grain(q.k,z.m*3+(z.v||0));const r=q.make(q.kit?z.m:hz(z.m),z.v);z.f=r.f||hz(z.m);z.loop=r.loop||null;z.d=level(r.d,q.kit?.16:.2);
  const w=synth.work;w.n++;w.samples+=z.d.length;return z};
const zone=(q,m,v)=>q.kit?q.zones[(v||0)%q.kit]:q.zones[clamp(Math.round((m-q.lo-1)/4),0,q.zones.length-1)];

/* ---------- painting in idle slices ---------- */
const jobs=[];let busy=0;
const now=()=>(typeof performance!=='undefined'?performance:Date).now();
function slice(){busy=0;const t0=now();while(jobs.length&&now()-t0<6)jobs.shift()();synth.work.ms+=now()-t0;if(jobs.length)wake()}
function wake(){if(busy||typeof setTimeout==='undefined')return;busy=1;if(typeof requestIdleCallback==='function')requestIdleCallback(slice,{timeout:300});else setTimeout(slice,24)}
const synth=SN.synth={SR,I,hz,TAU,NOISE,NN,SIN,TN,noiseAt,grain,rnd,ring,lp,hp,bp,fadeIn,fadeOut,level,buf,wave,amps,held,pluck,work:{ms:0,n:0,samples:0},
  job(fn){jobs.push(fn);wake()},
  prepare(names){for(const k of names){const q=I[k];if(q)for(const z of q.zones)if(!z.d)jobs.push(()=>paint(q,z))}wake()},
  paintAll(names){const t=now();for(const k of names||Object.keys(I))for(const z of I[k].zones)paint(I[k],z);return now()-t},
  paint,zone};

/* ---------- the room: 1.7 s of decaying noise that gets darker as it dies ---------- */
function room(ctx){grain('room');const sr=ctx.sampleRate,n=Math.round(1.7*sr),b=ctx.createBuffer(2,n,sr);
  for(let c=0;c<2;c++){const d=b.getChannelData(c);let y=0,z=0,s=noiseAt(),e=0;
    for(let i=0;i<n;i++){const t=i/n;if(!(i&63))e=Math.exp(-6.2*t)*(i<.012*sr?i/(.012*sr):1);const k=.42*(1-t)*(1-t)+.05;
      y+=k*(NOISE[(s+i+((i>>15)*7001))&(NN-1)]-y);z+=k*(y-z);d[i]=z*e*(1+2*t)}
    [[.013,.5],[.021,-.4],[.034,.32],[.047,-.22]].forEach(([t,a],j)=>{d[Math.round((t+c*.0037*(j+1))*sr)]+=a*.5});
    let p=0;for(let i=0;i<n;i++)p+=d[i]*d[i];const g=.9/Math.sqrt(p);for(let i=0;i<n;i++)d[i]*=g}
  return b}

/* ---------- the engine: mixer and voices for one context, real or offline ---------- */
const MAXV=28;
class Engine{
  constructor(ctx){const G=v=>{const g=ctx.createGain();g.gain.value=v;return g},LP=f=>{const b=ctx.createBiquadFilter();b.type='lowpass';b.frequency.value=f;b.Q.value=.5;return b};
    this.ctx=ctx;this.voices=[];this.late=0;this.dropped=0;this.peak=0;this.bufs=new Map();this.log=null;
    /* sum -> compressor -> gentle top -> gain -> rounded ceiling at .93 */
    const sum=this.sum=G(1),comp=ctx.createDynamicsCompressor();comp.threshold.value=-18;comp.ratio.value=3;comp.knee.value=12;comp.attack.value=.012;comp.release.value=.22;
    const top=LP(11000),out=G(.8),cap=ctx.createWaveShaper(),cu=new F(4097);
    for(let i=0;i<4097;i++){const x=(i/2048-1),a=Math.abs(x),k=.62;cu[i]=Math.sign(x)*(a<k?a:k+(.93-k)*Math.tanh((a-k)/(.93-k)))}cap.curve=cu;
    sum.connect(comp);comp.connect(top);top.connect(out);out.connect(cap);cap.connect(ctx.destination);
    /* music: tone (evening) -> duck (voices) -> switch. effects: switch */
    this.tone=LP(16000);this.duck=G(1);this.mus=G(1);this.fxOn=G(1);
    const air=ctx.createBiquadFilter(),low=ctx.createBiquadFilter();air.type='highshelf';air.frequency.value=1700;air.gain.value=5;low.type='lowshelf';low.frequency.value=130;low.gain.value=-2.5;this.tone.connect(air);air.connect(low);low.connect(this.duck);this.duck.connect(this.mus);this.mus.connect(sum);this.fxOn.connect(sum);
    this.fxIn=G(2.5);const fxTop=LP(6500);this.fxIn.connect(fxTop);fxTop.connect(this.fxOn);
    const rev=ctx.createConvolver();rev.normalize=false;rev.buffer=room(ctx);const back=G(1);rev.connect(back);back.connect(sum);
    this.farMus=G(.62);this.farFx=G(.4);this.farTone=LP(5200);this.farMusOn=G(1);this.farFxOn=G(1);
    this.farMus.connect(this.farTone);this.farTone.connect(this.farMusOn);this.farMusOn.connect(rev);this.farFx.connect(this.farFxOn);this.farFxOn.connect(rev);
    this.G=G;this.LP=LP}
  buffer(z,q){let b=this.bufs.get(z);if(!b){if(!z.d)paint(q,z);b=this.ctx.createBuffer(1,z.d.length,SR);b.getChannelData(0).set(z.d);this.bufs.set(z,b)}return b}
  wrap(d){let b=this.bufs.get(d);if(!b){b=this.ctx.createBuffer(1,d.length,SR);b.getChannelData(0).set(d);this.bufs.set(d,b)}return b}
  panner(p){if(!this.ctx.createStereoPanner)return this.G(1);const n=this.ctx.createStereoPanner();n.pan.value=clamp(p,-1,1);return n}
  /* a deck holds one piece of music; two decks exist only while they cross */
  deck(gain){const g=this.G(gain),f=this.G(1);g.connect(this.tone);f.connect(this.farMus);const dk={g,f,strips:{},mix:{},dead:false};return dk}
  strip(dk,k){let s=dk.strips[k];if(!s){const q=I[k],mx=dk.mix[k]==null?1:dk.mix[k],bright=this.G(1),soft=this.LP(q.hold?2300:2600),g=this.G(q.g*mx),p=this.panner(q.pan||0),w=this.G(q.far);
      bright.connect(g);soft.connect(g);g.connect(p);p.connect(dk.g);g.connect(w);w.connect(dk.f);s=dk.strips[k]={bright,soft,g,w,p,k}}return s}
  fade(dk,to,t,sec){for(const g of[dk.g,dk.f]){g.gain.cancelScheduledValues(t);g.gain.setValueAtTime(g.gain.value,t);g.gain.linearRampToValueAtTime(to*(g===dk.f?1:1),t+sec)}}
  drop(dk){dk.dead=true;try{dk.g.disconnect();dk.f.disconnect()}catch(e){}}
  /* room for one more voice at time t: finished ones leave, then the oldest quiet one is let go */
  room(t){const V=this.voices;for(let i=V.length-1;i>=0;i--)if(V[i].end<=Math.min(t,this.ctx.currentTime||t)-.01||V[i].end<=t-3)V.splice(i,1);
    let live=[];for(const v of V)if(v.t<=t+.001&&v.end>t)live.push(v);
    while(live.length>=MAXV){let w=null,ws=1e9;for(const v of live){const s=v.a*Math.exp(-(t-v.t)*(v.hold?.3:1.6))*(v.keep?4:1);if(s<ws){ws=s;w=v}}
      w.g.gain.cancelScheduledValues(t);w.g.gain.setTargetAtTime(0,t,.012);try{w.s.stop(t+.07)}catch(e){}w.end=t;live=live.filter(v=>v!==w);this.dropped++}
    if(live.length+1>this.peak)this.peak=live.length+1}
  /* the one way to make a sound. n:{k instrument, m midi, t, d seconds, v 0..1, gl from midi, to node|deck} */
  note(dk,n){const c=this.ctx,q=I[n.k];if(!q)return null;let t=n.t;if(t<c.currentTime){if(c.currentTime-t>.02)this.late++;t=c.currentTime+.002}
    const z=zone(q,n.m,n.z),b=this.buffer(z,q),s=c.createBufferSource(),g=c.createGain(),st=dk.strips?this.strip(dk,n.k):null;this.room(t);
    s.buffer=b;const rate=q.kit?(n.rate||1):hz(n.m)/z.f;s.playbackRate.value=rate;
    if(n.gl!=null&&!q.kit){const r0=hz(n.gl)/z.f;s.playbackRate.setValueAtTime(r0,t);s.playbackRate.exponentialRampToValueAtTime(rate,t+(n.gt||.13))}
    const a=Math.pow(clamp(n.v,0,1),1.5),d=Math.max(.04,n.d||.2),rel=n.rel||q.rel||.1;let end;
    if(q.hold){if(z.loop){s.loop=true;s.loopStart=z.loop[0];s.loopEnd=z.loop[1]}
      /* a held note breathes: it blooms a little, then leans back before it is let go */
      g.gain.setValueAtTime(a*(n.d>.7?.82:.95),t);if(n.d>.7){g.gain.linearRampToValueAtTime(a,t+Math.min(d*.45,1));g.gain.linearRampToValueAtTime(a*.8,t+d)}
      g.gain.setTargetAtTime(0,t+d,rel);end=t+d+rel*4.5}
    else{g.gain.setValueAtTime(a,t);const full=b.duration/rate;if(q.kit||full<=d+.02)end=t+full;else{g.gain.setValueAtTime(a,t+d);g.gain.setTargetAtTime(0,t+d,rel);end=Math.min(t+full,t+d+rel*5)}}
    s.connect(g);const into=st?(n.v<.5?st.soft:st.bright):dk;g.connect(into);
    let off=0;s.start(t);s.stop(end+.02);const v={t,end,a,g,s,hold:q.hold,keep:n.keep};this.voices.push(v);
    s.onended=()=>{try{g.disconnect()}catch(e){}};return v}
  /* play a finished effect buffer. o:{t,v,rate,pan,loop,dry} */
  shot(d,o){const c=this.ctx;o=o||{};const t=Math.max(o.t||0,c.currentTime);this.room(t);const s=c.createBufferSource(),g=c.createGain(),p=this.panner(o.pan||0);
    s.buffer=this.wrap(d);s.playbackRate.value=o.rate||1;if(o.bend)s.playbackRate.exponentialRampToValueAtTime((o.rate||1)*o.bend,t+d.length/SR);
    const a=o.v==null?1:o.v;s.connect(g);g.connect(p);p.connect(this.fxIn);if(!o.dry)g.connect(this.farFx);
    let end=t+d.length/SR/(o.rate||1);if(o.loop){s.loop=true;end=1e9;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(a,t+(o.fade||.35))}else g.gain.setValueAtTime(a,t);
    s.start(t);if(!o.loop)s.stop(end+.02);const v={t,end,a,g,s,p,hold:!!o.loop,keep:!!o.loop};this.voices.push(v);
    s.onended=()=>{try{g.disconnect();p.disconnect()}catch(e){}};return v}
  end(v,sec){if(!v||v.end<this.ctx.currentTime)return;const t=this.ctx.currentTime;v.end=t+(sec||.3)+.1;v.g.gain.cancelScheduledValues(t);v.g.gain.setTargetAtTime(0,t,(sec||.3)/3);try{v.s.stop(t+(sec||.3)+.1)}catch(e){}}
  live(){const t=this.ctx.currentTime;let n=0;for(const v of this.voices)if(v.t<=t&&v.end>t)n++;return n}
}
synth.Engine=Engine;synth.MAXV=MAXV;
})(globalThis.SN=globalThis.SN||{});
