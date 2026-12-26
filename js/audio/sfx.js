/* Effects, murmurs, and the voice of the game to the outside: SN.audio.
   Effects are painted the first time they are needed, three variations each, or played on the
   instruments of the orchestra in the key of the music, so that work and music belong together.
   This file listens to the events of the simulation by itself. Before unlock() everything is silent
   and safe; where there is no sound at all, it stays that way without a word.

   Beyond ARCHITECTURE 8:
     track('credits') is the full arrangement for the album at the end;
     fx('gloria') is her fanfare, a semitone short; fx('gloriaRight') the one of day 40;
     fx('tim') stops half way, fx('timDone') is the same with Dasha's music box finishing it;
     fx('violetta'), fx('baron') announce the other two;
     mood({layers:1..10}) or calling track('finale') again adds one instrument to the finale. */
(function(SN){'use strict';
const Y=SN.synth,{SR,TAU,NOISE,NN,noiseAt,ring,lp,fadeIn,fadeOut,level,buf}=Y,F=Float32Array;
const clamp=(v,a,b)=>v<a?a:v>b?b:v, R=Math.random;

/* scattered but always the same: 0..1 from two numbers */
const h1=(i,v)=>{const x=Math.sin(i*12.9898+(v||0)*78.233+4.7)*43758.5453;return x-Math.floor(x)};

/* ---------- clay: noise and tones with moving filters ---------- */
const noise=(s,env)=>{const o=buf(s),st=noiseAt(),n=o.length;for(let i=0;i<n;i++)o[i]=NOISE[(st+i)&(NN-1)]*(env?env(i/SR,i/n):1);return o};
/* state-variable filter; fc may be a function of seconds. mode 0 low, 1 band, 2 high */
function svf(o,fc,q,mode){let l=0,b=0,f=0;const k=1/q,fn=typeof fc==='function';if(!fn)f=2*Math.sin(Math.PI*Math.min(fc,SR/6.5)/SR);
  for(let i=0;i<o.length;i++){if(fn&&!(i&31))f=2*Math.sin(Math.PI*clamp(fc(i/SR),30,SR/6.5)/SR);l+=f*b;const h=o[i]-l-k*b;b+=f*h;o[i]=mode===1?b*k:mode===2?h:l}return o}
/* a tone whose pitch and loudness are functions of seconds; h = partial amplitudes */
function tone(s,f,a,h){const o=buf(s);h=h||[1];let p=0;for(let i=0;i<o.length;i++){const t=i/SR,fr=typeof f==='function'?f(t):f;p+=fr/SR;if(p>1)p-=1;const e=a(t,t/s);if(e<1e-5)continue;let y=0;for(let k=0;k<h.length;k++)if(h[k]&&fr*(k+1)<9000)y+=h[k]*Y.SIN[((p*(k+1)*Y.TN)|0)&(Y.TN-1)];o[i]=y*e}return o}
const add=(a,b,at,g)=>{const s=Math.round((at||0)*SR);for(let i=0;i<b.length&&i+s<a.length;i++)a[i+s]+=b[i]*(g==null?1:g);return a};
const dec=t0=>t=>Math.exp(-t/t0), hump=(p)=>(t,u)=>Math.pow(Math.sin(Math.PI*Math.pow(u,p||1)),1.5);
const end=(o,rms,s)=>{fadeIn(o,.002);fadeOut(o,Math.min(s||.03,o.length/SR/3));return level(o,rms||.2)};
/* the tail is folded into the head, so a loop has no seam */
function seam(o,x){const n=Math.round(x*SR),m=o.length-n,r=new F(m);r.set(o.subarray(0,m));for(let i=0;i<n;i++){const u=i/n;r[i]=o[i]*Math.sqrt(u)+o[m+i]*Math.sqrt(1-u)}return r}
/* soft clinks: glass, china, metal */
const clink=(s,list)=>{const o=buf(s);for(const[f,a,t,at]of list)ring(o,f,a,t,0,Math.round((at||0)*SR));return o};

/* ---------- throats: a buzzing source through three moving formants ---------- */
const VOW={a:[780,1220,2600],o:[480,880,2450],u:[340,740,2300],e:[520,1750,2500],i:[320,2150,2850],y:[440,1350,2400],m:[260,980,2200],w:[300,620,2200],A:[900,1500,2800]};
const BUZZ=Y.wave(Array.from({length:22},(_,k)=>1/Math.pow(k+1,1.15)));
function throat(s,o){ // o: f(t) pitch, path 'aoi', amp(t,u), scale, breath, q
  const x=buf(s),n=x.length;let p=0;const st=noiseAt(),br=o.breath==null?.05:o.breath;
  for(let i=0;i<n;i++){const t=i/SR,f=o.f(t,t/s);p+=f/SR*2048;if(p>=2048)p-=2048;const a=o.amp(t,t/s);x[i]=(BUZZ[p|0]*(1-br)+NOISE[(st+i)&(NN-1)]*br*1.6)*a}
  const P=o.path.split('').map(c=>VOW[c]),sc=o.scale||1,out=new F(n),amps=[1,.62,.26];
  for(let j=0;j<3;j++){const y=x.slice();svf(y,t=>{const u=clamp(t/s,0,.9999)*(P.length-1),i=u|0,w=u-i,e=w*w*(3-2*w);return(P[i][j]+((P[i+1]||P[i])[j]-P[i][j])*e)*sc},(o.q||6)+j*2,1);for(let i=0;i<n;i++)out[i]+=y[i]*amps[j]}
  return lp(out,5200)}

/* ---------- the effects ----------
   make(v) paints variation v 0..2; play(e,o) uses the orchestra; g is loudness; loop marks loops */
const X={};
const P=(name,g,make,o)=>{X[name]=Object.assign({g,make},o)}, O=(name,play)=>{X[name]={play}};

/* feet and hands */
P('step_carpet',.16,v=>end(add(lp(noise(.11,dec(.022)),420+v*40,2),tone(.11,t=>95-t*200,dec(.02)),0,.25)));
P('step_wood',.17,v=>{const o=lp(noise(.12,dec(.012)),1500,1);ring(o,185+v*17,.5,.022);ring(o,410+v*31,.2,.012);return end(o)});
P('step_deck',.17,v=>{const o=lp(noise(.14,dec(.012)),1000,1);ring(o,140+v*12,.7,.032);ring(o,296+v*20,.3,.02);return end(o)});
P('step_snow',.16,v=>{const o=svf(noise(.17,(t,u)=>Math.pow(Math.sin(Math.PI*u),.7)*(.5+.5*Math.pow(Math.abs(Math.sin(t*(210+v*30))),6))),1900+v*200,1.1,1);return end(lp(o,3800))});
P('pick',.3,v=>{const o=svf(noise(.13,hump(.5)),t=>900+t*7000,1.2,1);return end(add(o,tone(.13,t=>330+v*30+t*900,dec(.035)),0,.35))});
P('drop',.32,v=>end(add(lp(noise(.18,dec(.03)),900,2),tone(.18,t=>210-v*12-t*380,dec(.04)),0,.5)));
P('fabric',.3,v=>end(svf(noise(.26,(t,u)=>Math.sin(Math.PI*Math.pow(u,.6))*(.6+.4*Math.sin(t*(60+v*9)))),t=>1300+v*150+900*Math.sin(t*12),.8,1)));
P('blanket',.38,v=>{const o=svf(noise(.62,(t,u)=>Math.pow(Math.sin(Math.PI*Math.min(1,u*1.6)),2)+.5*Math.pow(Math.sin(Math.PI*clamp((u-.55)*2.3,0,1)),2)),t=>500+v*60+1500*Math.sin(Math.min(1,t*3)*Math.PI),.7,1);return end(add(o,lp(noise(.12,dec(.03)),260,2),.3,1.5),.2,.1)});
P('mop',.3,v=>{const o=svf(noise(.72,(t,u)=>Math.pow(Math.abs(Math.sin(Math.PI*2*u)),1.4)),t=>620+v*70+420*Math.sin(t*TAU/.72),1.3,1);
  for(let i=0;i<3;i++)add(o,tone(.07,t=>420+i*90+v*30+t*1500,(t,u)=>Math.sin(Math.PI*u)),.1+i*.21,.1);return end(o,.2,.1)});
P('duster',.26,v=>{const o=buf(.5);for(let i=0;i<4;i++)add(o,svf(noise(.11,hump(.7)),1700+i%2*500+v*120,.9,1),i*.115,1-.12*i);return end(o)});
P('sweep',.3,v=>{const o=buf(.62);for(let i=0;i<2;i++)add(o,svf(noise(.28,hump(.5)),t=>2300+v*150-t*2600,.8,1),i*.31,1-.2*i);return end(lp(o,3800))});
P('paper',.28,v=>{const o=svf(noise(.34,(t,u)=>Math.sin(Math.PI*u)*Math.pow(Math.abs(Math.sin(t*(150+20*v)+3*Math.sin(t*37))),5)),2600,.8,1);return end(lp(o,5000))});
P('page',.32,v=>end(lp(svf(noise(.36,(t,u)=>Math.pow(u,1.4)*(1-u)*6*(u<.8?1:.5)),t=>900+v*90+5200*t,.8,1),5200)));

/* water, kitchen, machines */
const drops=(s,n,lo,hi,seed)=>{const o=buf(s);for(let i=0;i<n;i++){const r=h1(i,seed),q=h1(i+.5,seed+3),f=lo+(hi-lo)*r;add(o,tone(.05+.03*q,t=>f*(1+t*9),(t,u)=>Math.sin(Math.PI*Math.pow(u,.35))*Math.exp(-u*3)),q*(s-.09),.35+.5*r)}return o};
P('water',.32,v=>end(add(svf(noise(.8,hump(.6)),900+v*80,.7,1),drops(.8,14,420,1300,v),0,.8),.2,.15));
P('pour',.32,v=>{const o=svf(noise(.75,(t,u)=>Math.sin(Math.PI*Math.pow(u,.4))*.9),t=>700+v*60+900*t,2.2,1);return end(add(o,drops(.75,16,500,1100,v+5),0,.6),.2,.1)});
P('sip',.25,v=>end(svf(noise(.3,(t,u)=>Math.pow(u,1.5)*(1-u)*5),t=>1500+v*120+2600*t,3,1)));
P('hose',.42,v=>end(svf(noise(.95,(t,u)=>Math.min(1,t*14)*Math.pow(1-u,.5)*(.85+.15*Math.sin(t*50))),t=>1500+v*100+500*Math.sin(t*6),.6,1),.2,.25));
P('plate',.3,v=>end(clink(.4,[[1480+v*70,.5,.05],[2310+v*50,.35,.04],[3320,.16,.025],[1610+v*40,.35,.05,.075],[2520,.2,.03,.075]])));
P('cup',.26,v=>end(clink(.3,[[1980+v*90,.5,.06],[3150+v*40,.2,.03]])));
P('burn',.34,v=>end(add(svf(noise(.8,(t,u)=>Math.exp(-t*3.5)*Math.min(1,t*40)),t=>2700-1500*t,.8,1),tone(.8,t=>170-60*t,dec(.12)),0,.4),.2,.2));
P('kettle',.24,v=>{const o=tone(1.1,t=>980+260*Math.min(1,t*1.8)+7*Math.sin(t*36),(t,u)=>Math.pow(Math.sin(Math.PI*Math.min(1,u*1.02)),.7),[1,.12,.05]);return end(add(o,svf(noise(1.1,hump()),1900,1.4,1),0,.25),.2,.2)});
P('coffee',.32,v=>{const o=buf(.95);for(let i=0;i<7;i++)add(o,tone(.09,t=>150+((i*53+v*17)%70)+t*900,(t,u)=>Math.sin(Math.PI*u)),.05+i*.115+((i*31+v)%5)*.008,.7);return end(add(o,svf(noise(.95,hump()),1500,.7,1),0,.16),.2,.15)});
P('washer',.11,()=>{const o=buf(2.4),st=noiseAt();for(let i=0;i<o.length;i++){const t=i/SR,w=.55+.45*Math.sin(TAU*t/1.0);o[i]=NOISE[(st+i)&(NN-1)]*w}svf(o,t=>520+260*Math.sin(TAU*t),1,1);const h=buf(2.4);for(let i=0;i<h.length;i++){const t=i/SR;h[i]=.12*Math.sin(TAU*96*t)+.05*Math.sin(TAU*192*t)}add(o,h);add(o,drops(2.4,20,240,520,3),0,.35);return level(seam(o,.4))},{loop:1,make1:1});
P('dryer',.1,()=>{const o=lp(noise(2.4),520,2),n=o.length;for(let i=0;i<n;i++){const t=i/SR;o[i]=o[i]*1.4+.05*Math.sin(TAU*120*t)}for(let i=0;i<5;i++)add(o,lp(noise(.12,dec(.03)),240,2),.1+i*.4,2.6);return level(seam(o,.4))},{loop:1,make1:1});
P('sizzle',.1,()=>{const o=noise(2.2,t=>.55+.45*Math.pow(Math.abs(Math.sin(t*31+4*Math.sin(t*13))),3));return level(seam(lp(svf(o,2600,.6,1),4200),.4))},{loop:1,make1:1});
P('robot',.09,()=>{const o=tone(2.2,t=>146+3*Math.sin(TAU*t),()=>.5,[1,.5,.3,.2,.1]);add(o,svf(noise(2.2),900,.8,1),0,.5);return level(seam(o,.2))},{loop:1,make1:1});
P('fire',.13,()=>{const o=lp(noise(3.2,t=>.7+.3*Math.sin(t*7+2*Math.sin(t*3))),320,2);for(let i=0;i<o.length;i++)o[i]*=1.6;for(let i=0;i<20;i++){const a=h1(i,1);add(o,svf(noise(.03,dec(.004)),1200+a*1900,1.2,1),h1(i,2)*2.75,.3+a)}return level(seam(o,.4))},{loop:1,make1:1});

/* the sky, the sea, the road */
P('rain',.13,()=>{const o=svf(noise(3.4,t=>.85+.15*Math.sin(t*2.1)),2100,.45,1);add(o,drops(3.4,60,700,1700,9),0,.28);return level(seam(lp(o,4200),.6))},{loop:1,make1:1});
P('sea',.13,()=>{const s=8.4,o=noise(s,t=>.28+.72*Math.pow(.5+.5*Math.sin(TAU*t/4),2.2));svf(o,t=>380+620*Math.pow(.5+.5*Math.sin(TAU*t/4+.4),2),.6,1);return level(seam(o,.4))},{loop:1,make1:1});
P('wheels',.1,()=>{const s=2.5,o=lp(noise(s+.3,t=>.7),170,2);for(let i=0;i<o.length;i++)o[i]*=2;for(const[a,g]of[[.0,1],[.11,.7],[1.25,.9],[1.36,.65]]){add(o,lp(noise(.12,dec(.02)),700,1),a+.02,1.1*g);add(o,tone(.12,t=>120-t*200,dec(.03)),a+.02,.5*g)}return level(seam(o,.3))},{loop:1,make1:1});
P('wind',.24,v=>end(svf(noise(2.2,hump()),t=>360+v*40+240*Math.sin(t*2.4),2.6,1),.2,.5));
P('thunder',.5,v=>{const o=noise(2.6,t=>Math.exp(-t*1.5)*(.6+.4*Math.sin(t*11+3*Math.sin(t*5+v)))*Math.min(1,t*12));lp(o,190+v*25,2);return end(add(o,lp(noise(2.6,t=>Math.exp(-t*9)),900,1),.03,.35),.2,.8)});
P('horn',.22,v=>{const o=buf(.62);for(const a of[0,.26])add(o,tone(a?.3:.16,349,(t,u)=>Math.min(1,t*50)*Math.min(1,(1-u)*12),[1,.5,.42,.2,.1]),a),add(o,tone(a?.3:.16,440,(t,u)=>Math.min(1,t*50)*Math.min(1,(1-u)*12),[1,.5,.35,.15]),a,.8);return end(lp(o,2200))});
P('trainwhistle',.3,v=>{const o=buf(1.9);for(const[a,s]of[[0,.55],[.72,1.1]])for(const[f,g]of[[466,1],[554,.8],[698,.55]]){const d=1-.02*v;add(o,tone(s,t=>f*d*(1-.03*Math.exp(-t*18)-.02*clamp((t-s+.15)*7,0,1)),(t,u)=>Math.min(1,t*16)*Math.min(1,(1-u)*6),[1,.3,.1]),a,g)}return end(add(o,svf(noise(1.9,(t)=>t<.55||t>.72?.5:0),1500,.8,1),0,.3),.2,.3)});
P('firework',.4,v=>{const o=buf(1.7);add(o,tone(.45,t=>500+v*60+1500*t,(t,u)=>Math.sin(Math.PI*u)*.35,[1,.1]));add(o,lp(noise(.5,dec(.09)),420,2),.46,4);for(let i=0;i<26;i++){const a=h1(i,v),b=h1(i,v+9);add(o,svf(noise(.05,dec(.009)),1500+b*2100,1.4,1),.56+a*.95,.75*(1-a*.75)*(.5+b*.6))}return end(o,.2,.3)});

/* accidents and gadgets */
P('nudge',.3,v=>end(add(clink(.22,[[690+v*50,.5,.03],[1420,.2,.02]]),svf(noise(.16,hump(.5)),1100,1,1),0,.5)));
P('crash',.4,v=>{const o=add(buf(1.0),lp(noise(.3,dec(.03)),1500,1),0,1.1);for(let i=0;i<16;i++){const a=h1(i,v);ring(o,1100+a*2500,.45*(1-i/22),.03+.05*(1-a),0,Math.round((.01+Math.pow(i/16,1.6)*.55)*SR))}return end(lp(o,4800),.2,.2)});
P('flash',.3,v=>{const o=add(buf(.5),svf(noise(.06,dec(.012)),2400,.8,1));add(o,tone(.42,t=>1500+2600*t,(t,u)=>.22*Math.sin(Math.PI*u)),.06,.4);return end(o)});
P('shutter',.32,v=>{const o=buf(.2);add(o,svf(noise(.04,dec(.006)),2100,1,1));add(o,svf(noise(.05,dec(.008)),1500+v*100,1,1),.075,.9);ring(o,320,.3,.012);return end(o)});
P('tick',.22,v=>end(clink(.09,[[1290+v*60,.6,.01],[2600,.25,.006],[330,.35,.018]])));
P('lightoff',.3,v=>end(add(clink(.16,[[900,.6,.008],[1900,.3,.005]]),tone(.16,t=>160-t*300,dec(.03)),.012,.7)));
P('thud',.36,v=>{const o=buf(.7);for(const a of[0,.2,.4])add(o,lp(noise(.16,dec(.03)),260+v*20,2),a,1.4),add(o,tone(.16,t=>105-t*160,dec(.04)),a,.7);return end(o)});
P('clap',.34,v=>{const o=buf(.34);for(const a of[0,.17]){add(o,svf(noise(.09,dec(.014)),1250+v*90,.9,1),a);add(o,svf(noise(.05,dec(.008)),1900,1,1),a+.008,.6)}return end(o)});
P('feet',.3,v=>{const f=t=>t<.15?1180:t<.2?1180+(t-.15)*20*390:1570;const o=tone(.42,t=>f(t)*(1+.004*Math.sin(t*40)),(t,u)=>Math.min(1,t*40)*Math.min(1,(1-u)*7)*(t>.14&&t<.19?.35:1),[1,.05]);return end(add(o,svf(noise(.42,hump()),2300,1,1),0,.12))});

/* people without words */
const cry=(s,f0,wah,loud)=>v=>end(throat(s,{f:(t,u)=>f0*(1+.035*v)*(1+.24*Math.sin(Math.PI*Math.pow(u,.55))-.2*u)+6*Math.sin(t*38),path:wah,amp:(t,u)=>Math.min(1,t*18)*Math.pow(Math.sin(Math.PI*Math.pow(u,.62)),.6)*(.82+.18*Math.sin(t*38)),scale:1.32,breath:loud,q:5}),.2,.12);
P('cry',.22,v=>cry([.62,.5,.7][v],405,'mAam',.06)(v)); P('cryhungry',.24,v=>cry([.85,.75,.95][v],440,'wAAe',.08)(v));
const hee=(n,f0,sc,gap,path)=>v=>{const o=buf(n*gap+.16);for(let i=0;i<n;i++)add(o,throat(.13,{f:(t,u)=>f0*(1+.16*Math.sin(i*2.1+v*1.7)-.03*i)*(1+.18*Math.sin(Math.PI*u)),path,amp:(t,u)=>Math.pow(Math.sin(Math.PI*Math.pow(u,.6)),1.2),scale:sc,breath:.22,q:4}),i*gap*(1+.08*((i+v)%2)),1-.09*i);return end(o)};
P('babylaugh',.3,hee(4,430,1.34,.17,'eA')); P('giggle',.26,hee(4,370,1.2,.125,'ie'));
P('tantrum',.24,v=>{const o=buf(1.15);add(o,throat(.75,{f:(t,u)=>330*(1+.35*u+.03*Math.sin(t*44)),path:'yAAi',amp:(t,u)=>Math.min(1,t*12)*Math.min(1,(1-u)*7),scale:1.22,breath:.12,q:4}));for(const a of[.72,.93])add(o,lp(noise(.14,dec(.03)),240,2),a,1.6);return end(o,.2,.1)});
P('yawn',.24,v=>end(throat(1.15,{f:(t,u)=>(235+v*14)*(1+.3*Math.sin(Math.PI*Math.pow(u,.6))-.3*u),path:'yaAou',amp:hump(.7),scale:1.1,breath:.3,q:4}),.2,.2));
P('snore',.17,v=>{const o=svf(noise(1.7,(t,u)=>u<.45?Math.pow(Math.sin(Math.PI*u/.45),1.4)*(.45+.55*Math.pow(Math.abs(Math.sin(t*(74+v*5))),2)):.32*Math.pow(Math.sin(Math.PI*(u-.45)/.55),2)),t=>t<.75?430:900,1.8,1);return end(o,.2,.2)});
P('sneeze',.32,v=>{const o=buf(.75);add(o,throat(.24,{f:(t,u)=>250+110*u,path:'yA',amp:(t,u)=>u*u,scale:1.1,breath:.35}));add(o,svf(noise(.3,(t,u)=>Math.min(1,t*60)*Math.exp(-t*11)),t=>2600-3500*t,.8,1),.3,1.5);add(o,throat(.2,{f:t=>310-300*t,path:'iu',amp:dec(.06),scale:1.1}),.31,.8);return end(o)});
P('breath',.24,v=>end(svf(noise(.42,(t,u)=>Math.pow(u,1.2)*Math.min(1,(1-u)*14)),t=>900+2400*t,1.3,1)));

/* animals with opinions */
const woof=(f,s)=>throat(s,{f:(t,u)=>f*(1+.5*Math.sin(Math.PI*Math.pow(u,.35))-.35*u),path:'uAo',amp:(t,u)=>Math.min(1,t*70)*Math.pow(1-u,1.3),scale:.95,breath:.28,q:3});
P('bark',.32,v=>{const o=buf(.5);add(o,woof(265+v*22,.15));if(v!==1)add(o,woof(285+v*22,.17),.23,.9);return end(o)});
P('meow',.26,v=>end(throat([.62,.5,.8][v],{f:(t,u)=>(470+v*30)*(1+.38*Math.sin(Math.PI*Math.pow(u,.7))-.12*u),path:['miAou','mAo','miAAow'][v],amp:(t,u)=>Math.min(1,t*14)*Math.pow(Math.sin(Math.PI*Math.pow(u,.7)),.7),scale:1.24,breath:.05,q:6}),.2,.1));
P('purr',.14,v=>end(lp(noise(1.6,(t,u)=>Math.pow(.5+.5*Math.sin(TAU*25*t),3)*(t%.8<.42?1:.6)*Math.sin(Math.PI*u)),330,1),.2,.3));
P('parrot',.24,v=>{const o=buf(.62),n=[2,3,1][v];for(let i=0;i<n;i++)add(o,throat(n===1?.42:.17,{f:(t,u)=>(620+i*90)*(1+.2*Math.sin(t*95)*.4+.3*Math.sin(Math.PI*u)),path:'eAi',amp:(t,u)=>Math.min(1,t*50)*Math.pow(1-u,.6),scale:1.5,breath:.3,q:4}),i*.19);return end(lp(o,4300))});
P('gull',.22,v=>{const o=buf(1.25),n=[3,2,4][v];for(let i=0;i<n;i++)add(o,throat(.27,{f:(t,u)=>(1.02-.05*i)*(720+420*Math.sin(Math.PI*Math.pow(u,.45))-140*u),path:'iAe',amp:(t,u)=>Math.min(1,t*26)*Math.pow(Math.sin(Math.PI*Math.pow(u,.6)),.8),scale:1.45,breath:.14,q:4}),i*.3,1-.13*i);return end(lp(o,4200))});
P('hen',.26,v=>{const o=buf(.72),n=3+v%2;for(let i=0;i<n;i++){const L=i===n-1;add(o,throat(L?.26:.08,{f:(t,u)=>(L?420+260*Math.sin(Math.PI*u):390+v*20)*(1-.1*u),path:L?'oAe':'oy',amp:(t,u)=>Math.min(1,t*60)*Math.pow(1-u,.7),scale:1.36,breath:.18,q:4}),i*.135,L?1:.7)}return end(o)});

/* ---------- effects for the orchestra, in the key of the moment ---------- */
/* h(instrument, written note, seconds from now, length, loudness) */
O('tap',h=>h('pizz',77,0,.12,.4)); O('button',h=>{h('pizz',72,0,.12,.44);h('box',84,.02,.3,.24)});
O('queue',(h,o)=>{const m=[72,74,77,79,81,84][(o.n|0)%6];h('pizz',m,0,.14,.46)}); O('unqueue',h=>{h('pizz',72,0,.1,.38);h('pizz',69,.07,.12,.32)});
O('refuse',h=>{h('pizz',62,0,.1,.46);h('pizz',61,.11,.12,.4)});
O('coin',(h,o)=>{h('celesta',[84,86,81][o.i%3],0,.12,.4);h('celesta',[89,89,86][o.i%3],.07,.4,.44)});
O('sparkle',h=>[65,69,72,77,79,81,84,89,91,93].forEach((m,i)=>h(i%2?'celesta':'box',m,i*.052,.7,.3+.02*i)));
O('chain8',h=>[72,77,81,84].forEach((m,i)=>h('box',m,i*.085,.7,.42)));
O('chain16',h=>{[69,72,77,81,84,89].forEach((m,i)=>h('box',m,i*.075,.8,.42));[53,60,65].forEach(m=>h('strings',m,.1,.9,.34))});
O('chain33',h=>{const B=[[53,60,65,69],[55,62,65,70],[48,58,64,67],[53,60,65,69]];B.forEach((c,i)=>c.forEach((m,j)=>h('strings',m,i*.62,i===3?1.8:.66,.42)));
  [77,81,84,82,81,79,76,79,84,81,84,89].forEach((m,i)=>h('box',m,i*.207,.9,.5));[41,43,36,41].forEach((m,i)=>h('bass',m,i*.62,i===3?1.6:.55,.6));[77,84,89,93].forEach((m,i)=>h('celesta',m,2.55+i*.07,1.2,.36))});
O('washerbell',h=>{h('vibes',76,0,.25,.5);h('vibes',72,.2,.8,.5)}); O('dryerbell',h=>{h('celesta',77,0,.12,.46);h('celesta',81,.12,.12,.46);h('celesta',84,.24,.6,.48)});
O('stoveready',h=>{h('vibes',84,0,.7,.52);h('box',84,.005,.5,.3)}); O('bottle',h=>{h('box',79,0,.12,.44);h('box',84,.11,.4,.46)});
O('doorbell',h=>{h('vibes',77,0,.55,.56);h('vibes',72,.5,1.1,.56)}); O('cuckoo',h=>{for(const t of[0,.95]){h('clarinet',81,t,.17,.5);h('clarinet',77,t+.3,.3,.48)}});
O('disguise',h=>{h('pizz',57,0,.2,.6);h('accordion',69,.14,.13,.5);h('accordion',73,.27,.13,.5);h('accordion',76,.4,.32,.56);h('pizz',57,.4,.2,.56);h('accordion',74,.8,.13,.5);h('accordion',74,.8,.13,.4);h('pizz',50,.95,.4,.62);h('accordion',69,.95,.4,.5)});
O('beep',h=>{h('pad',84,0,.12,.4);h('pad',88,.16,.2,.4);h('vibes',84,0,.15,.2);h('vibes',88,.16,.4,.2)});
O('star',h=>{[72,76,79,84].forEach((m,i)=>h('celesta',m,i*.09,.5,.44));h('box',89,.4,1.4,.5);[65,69,72,77].forEach(m=>h('strings',m,.36,1.1,.38))});
O('heart',h=>{h('piano',65,0,.9,.46);h('piano',72,.12,.9,.42);h('piano',81,.26,1.3,.46);h('box',81,.27,1.3,.3)}); O('moon',h=>{h('vibes',69,0,1.2,.42);h('vibes',76,.22,1.2,.4);h('vibes',81,.44,1.8,.4)});
O('dayend',h=>{[[57,65,72],[58,65,74],[57,65,77]].forEach((c,i)=>c.forEach((m,j)=>h('piano',m,i*.55+j*.03,i===2?2.2:.7,.44)));[41,46,41].forEach((m,i)=>h('bass',m,i*.55,.6,.5));[77,81,84,89].forEach((m,i)=>h('box',m,1.2+i*.11,1.4,.4))});
O('strokes',h=>{for(let i=0;i<12;i++){h('vibes',53,i*1.25,1.2,.62);h('piano',41,i*1.25,1.2,.6);h('celesta',72,i*1.25,1,.26);h('vibes',68,i*1.25+.01,.7,.2)}});
O('freeze',h=>{h('strings',77,.04,.9,.24);h('strings',78,.04,.9,.18);h('pizz',53,0,.2,.5)}); O('stir',h=>{h('strings',60,0,.5,.3);h('strings',61,.1,.4,.26)});
O('win',h=>{[60,65,69,72,77].forEach((m,i)=>h('pizz',m,i*.07,.25,.5));h('celesta',84,.36,.7,.44)});
/* what the scenes call by another name */
const ALIAS={clock:'tick',step:'step_wood'};

/* ---------- voices: pitch, size of the throat, tempo, favourite vowels ---------- */
const V={dasha:[232,1.08,1,'aeoi',.06],gloria:[262,1.12,.86,'aoAe',.1],rex:[128,.94,.95,'oaAo',.05],max:[318,1.24,1.2,'eiay',.07],ruby:[338,1.26,.95,'ieae',.06],coco:[410,1.36,.9,'aAwu',.08],
  tim:[142,1.0,1.05,'yoeu',.12],violetta:[216,1.04,.78,'uoAa',.14],zoya:[186,1.02,.92,'oeay',.12],captain:[98,.9,.8,'oOaw'.replace('O','o'),.08],raisa:[196,1.05,.9,'eayo',.05],cameraman:[120,.96,1,'uyom',.08],editor:[172,1.02,1.25,'eyia',.06],robot:[220,1.0,1,'iuiu',0],peace:[246,1.1,.8,'aoiu',.18]};
V.granny=V.zoya;for(let i=1;i<8;i++)V['guest'+i]=[[150,1,1,'oaey',.08],[240,1.1,1,'aeio',.08],[112,.93,.9,'ouya',.08],[270,1.14,1.1,'eiao',.08],[165,1,1,'yaeo',.1],[225,1.07,.9,'oaeu',.1],[134,.96,1.1,'aoye',.08]][i-1];
const BEAST={biscuit:'bark',baron:'meow',oscar:'parrot',bosun:'gull',hen1:'hen',hen2:'hen',hen3:'hen',hen4:'hen',hen5:'hen',kittens:'meow'};
const said={};
function syllables(who){if(said[who])return said[who];const v=V[who]||V.guest1,w=v[3],S=[];Y.grain(who);for(let i=0;i<4;i++){const a=w[i],b=w[(i+1)%4],s=(.15+.035*(i%2))/v[2],on=i%3;
    S.push(end(throat(s,{f:(t,u)=>v[0]*(1+.07*Math.sin(Math.PI*u)-.04*u)+(who==='robot'?0:2*Math.sin(t*34)),path:on===0?'m'+a:on===1?'w'+a+b:a+b,amp:(t,u)=>Math.min(1,t*(on===2?28:45))*Math.pow(Math.sin(Math.PI*Math.pow(u,.62)),.75),scale:v[1],breath:v[4],q:4.5}),.2,.03))}
  return said[who]=S}

/* ---------- the live machine ---------- */
let ctx=null,E=null,PL=null,deck=null,timer=0,dead=false,want=null,wantO=null,sound={music:1,fx:1},setBy=0,S=null,sT=0,sAt=0,act=0,given={},givenAt=0,finaleN=0,recent=[],clockAt={},stepPh=0,looped={},made=false,heardT=-1,heardAt=0,askedAt=0;
const nowS=()=>ctx?ctx.currentTime:0, on=()=>!!(ctx&&E&&ctx.state==='running');
const MUSIC=.44; /* music sits about 8 dB under the effects */
const PREP=['box','guitar','bass','celesta','strings','clarinet','piano','pizz','swish','tap','vibes','accordion','pad','balalaika','block','bassoon','brass','shaker','sleigh','tick','thump','drum'];

function attach(context,o){ // also used by the tests with an offline context
  const e=new Y.Engine(context);e.mus.gain.value=MUSIC*(o&&o.music!=null?o.music:1);return e}
function gains(t){if(!E)return;const c=ctx.currentTime,m=sound.music?MUSIC*(+sound.music):0,f=sound.fx?+sound.fx:0;
  for(const[g,v]of[[E.mus.gain,m],[E.farMusOn.gain,sound.music?1:0],[E.fxOn.gain,f],[E.farFxOn.gain,sound.fx?1:0]]){g.cancelScheduledValues(c);g.setTargetAtTime(v,c,t==null?.06:t)}}
const key=()=>PL?PL.tr:0;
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
function rebuild(){const c=ctx,was=PL?PL.name:'none',loops=Object.keys(looped).filter(k=>!looped[k].own);
  clearInterval(timer);timer=0;ctx=E=PL=deck=null;quiet(()=>c.close());
  looped={};clockAt={};recent=[];askedAt=sAt=act=0;if(givenAt!==1e9)givenAt=0;want=was==='none'?null:was;wantO=null;
  unlock();if(E)for(const k of loops)looped[k]={voice:E.shot(painted(X[k],k,0),{v:X[k].g,loop:true,fade:.5}),own:false}}

/* what the state says, unless the game has just said otherwise */
function sense(){const m=PL.mood;if(S){const kids=S.npc?S.npc.filter(p=>p.k==='max'||p.k==='ruby'||p.k==='coco'||p.who==='max'||p.who==='ruby'||p.who==='coco'):[];
    m.tod=S.tod||0;m.dark=S.dark||0;m.cosy=S.cosy||null;m.coffee=S.n&&S.n.boost>0?1:0;m.busy=S.npc?S.npc.filter(p=>p.need&&p.need!=='bed'&&p.need!=='wish').length:0;m.asleep=S.phase==='bed'||S.phase==='over'?kids.filter(p=>p.asleep).length:0;
    m.idle=S.phase==='day'&&PL.cur&&PL.cur.T.place&&ctx.currentTime-act>8?1:0}else m.idle=0;
  if(!S||ctx.currentTime-givenAt<2.5)Object.assign(m,given)}

function tick(){if(!ctx||!PL)return;alive();if(ctx.state!=='running')return;
  try{PL.pump(ctx.currentTime+.25);watch()}catch(e){if(SN.fail){clearInterval(timer);timer=0;SN.fail(e,'audio')}else throw e}}
/* steps and everything that sounds as long as it lasts */
function watch(){const t=ctx.currentTime;if(!S)return;if(S.t!==sT||(S.n&&S.n.ph!==stepPh&&S.phase!=='day')){sT=S.t;sAt=t}const live=t-sAt<.6&&!S.held&&PL.cur&&(PL.cur.T.place||PL.name==='night');
  if(S.n&&S.n.mv&&live){const a=Math.floor(S.n.ph/Math.PI/2),b=Math.floor(stepPh/Math.PI/2);if(a!==b)fx(ground(),{v:.8})}if(S.n)stepPh=S.n.ph;
  const id=S.P&&S.P.id,day=S.phase==='day';const list={};if(live){if(S.rain>.3)list.rain=1;if(id==='yacht')list.sea=.7;if(id==='train'&&!S.halt&&!looped.halt)list.wheels=.55;if(id==='granny'&&day&&!S.rain)list.fire=.35;
      if(S.st)for(const k in S.st){const s=S.st[k];if(s.state==='run'||s.state==='on'||s.state==='cook')for(const[m,l]of[['wash','washer'],['dry','dryer'],['stove','sizzle'],['oven','sizzle']])if(String(s.k).startsWith(m)&&s.k!=='washtub')list[l]=1}
      if(S.npc&&S.npc.some(p=>(p.who==='robot'||p.who==='arkasha')&&p.mv))list.robot=.7}
  for(const k of['rain','sea','wheels','fire','washer','dryer','sizzle','robot'])if(!!list[k]!==!!(looped[k]&&looped[k].own)){if(list[k])loopOn(k,list[k],true);else if(looped[k]&&looped[k].own)loopOff(k)}}
const ground=()=>{const id=S&&S.P&&S.P.id;if(id==='yacht')return'step_deck';if(id==='granny'&&S.n.y>400&&S.spec&&S.spec.n>31)return'step_snow';if(id==='train')return'step_carpet';return S.n&&S.P&&S.P.rooms&&S.P.rooms.some(r=>/nurs|bed|liv/.test(r.id)&&S.n.x>r.x&&S.n.x<r.x+r.w&&S.n.y>r.y&&S.n.y<r.y+r.h)?'step_carpet':'step_wood'};

const painted=(x,name,v)=>{x.b=x.b||[];if(!x.b[v]){Y.grain(name,v);x.b[v]=x.make(v)}return x.b[v]};
/* the shared doing: engine e, deck d, key tr */
function perform(e,d,tr,name,o,t){const n=X[name]?name:ALIAS[name],x=X[n];if(!x)return false;o=o||{};const g=o.v==null?1:o.v;x.i=(x.i|0)+1;
  if(x.play){x.play((k,m,at,len,v)=>e.note(d,{k,m:m+tr+(o.semi||0),t:t+at,d:len,v:clamp(v*Math.pow(g,.67),.03,1)}),{i:x.i,n:o.n==null?x.i:o.n});return true}
  const v=x.make1?0:x.i%3;e.shot(painted(x,n,v),{t,v:x.g*g*(.93+.14*R()),rate:Math.pow(2,(o.semi||0)/12)*(x.loop?1:.975+.05*R()),pan:o.pan||0});return true}
function motif(e,d,tr,name,t,gain){const m=SN.score.M[name],q=60/m.bpm;m.n.forEach((n,i)=>{const k=m.from2!=null&&i>=m.from2?m.k2:m.k,v=.6*(gain||1);e.note(d,{k,m:n.m+tr,t:t+n.b*q,d:n.d*q*(Y.I[k].hold?.92:1.4),v,keep:1});
    if(m.k2&&m.from2==null)e.note(d,{k:m.k2,m:n.m+tr-(name==='violetta'?12:0),t:t+n.b*q,d:n.d*q*.9,v:v*.75})})}
function fx(name,o){if(!on()||!sound.fx)return;const t=ctx.currentTime;o=o||{};if(X[name]&&X[name].loop)return loopOn(name,o.v||1,false,1.6);
  /* a crowd of the same sound is one sound */
  if(t-(clockAt[name]||-1)<.045)return;clockAt[name]=t;recent=recent.filter(a=>t-a<.12);if(recent.length>7)return;recent.push(t);
  if(SN.score.M[name])return motif(E,deck,key(),name,t+.01,o.v);perform(E,deck,key(),name,o,t+.003)}
function loopOn(name,v,own,sec){if(!on())return;if(looped[name]&&looped[name].voice)return;const x=X[name]||X[ALIAS[name]];if(!x||!x.make)return;const vo=E.shot(painted(x,name,0),{v:x.g*(v||1),loop:true,fade:.5});looped[name]={voice:vo,own};if(sec)setTimeout(()=>loopOff(name),sec*1000)}
function loopOff(name){const l=looped[name];if(!l)return;delete looped[name];if(E&&l.voice)E.end(l.voice,.5)}

/* the chain: note i of the lullaby, with a friend from the chord that sounds just now */
function ring33(e,d,tr,i,chord,t,v){const L=SN.LULLABY,m=SN.score.midi(L[((i%33)+33)%33][0])+tr;v=v||1;e.note(d,{k:'box',m:m+12,t,d:.9,v:.6*v,keep:1});e.note(d,{k:'celesta',m,t:t+.004,d:.7,v:.46*v,keep:1});
  if(chord){let c=null;for(const iv of[3,4,8,9])if(chord.includes((m-iv+120)%12)){c=m-iv;break}if(c!=null)e.note(d,{k:'vibes',m:c,t:t+.03,d:.6,v:.3*v})}}
function chime(i,o){if(!on()||!sound.fx)return;ring33(E,deck,key(),i|0,PL.chordAt(ctx.currentTime),ctx.currentTime+.003,o&&o.v)}

function murmur(e,who,len,t,pan){if(BEAST[who]){perform(e,null,0,BEAST[who],{v:.9,pan},t);return .5}const b=syllables(who),n=clamp(Math.round((len||14)/7),2,5),ask=R()<.3;let at=t;
  for(let i=0;i<n;i++){const d=b[(R()*4)|0],u=n>1?i/(n-1):0,r=(1+.06*Math.sin(i*2.3+R())-.09*u*(ask?-1.4:1));e.shot(d,{t:at,v:(who==='coco'?.24:.3)*(.85+.3*R())*(i===n-1?.85:1),rate:r,pan});at+=d.length/SR/r*(.82+.16*R())+(R()<.18?.05:0)}
  return at-t}
function say(who,len){if(!on()||!sound.fx)return;const t=ctx.currentTime+.01;if(t-(clockAt['say'+who]||-9)<.35)return;clockAt['say'+who]=t;let pan=0;if(S&&S.npc){const p=who==='dasha'?S.n:S.npc.find(p=>p.who===who||p.k===who);if(p)pan=side(p)}
  const d=murmur(E,who,typeof len==='string'?len.length:len,t,pan),g=E.duck.gain;g.cancelScheduledValues(t);g.setTargetAtTime(.708,t,.05);g.setTargetAtTime(1,t+d+.1,.25)}
const side=p=>p&&p.x!=null?clamp((p.x-200)/200,-1,1)*.45:0;

/* ---------- the calls everybody uses ---------- */
SN.audio={unlock,
  track(name,o){if(!(name in SN.score.T)||name==='bridge')return;if(name==='finale'){finaleN=(want===name||(PL&&PL.name===name))?finaleN+1:0;if(finaleN)given.layers=finaleN+1;else delete given.layers;givenAt=1e9;if(PL)PL.mood.layers=given.layers||0}else if(givenAt===1e9)givenAt=0;
    if(!PL){want=name==='none'?null:name;wantO=o;return}PL.play(name,o||{})},
  mood(m){Object.assign(given,m);if(givenAt!==1e9||m.layers==null)givenAt=nowS();if(PL)Object.assign(PL.mood,m)},
  fx,loop(name,yes){if(yes)loopOn(name,1,false);else loopOff(name)},chime,say,
  set(o){setBy=1;if(o.music!=null)sound.music=+o.music;if(o.fx!=null)sound.fx=+o.fx;gains()},
  stats(){return{voices:E?E.live():0,late:E?E.late:0,peak:E?E.peak:0,dropped:E?E.dropped:0,state:ctx?ctx.state:'locked',track:PL?PL.name:want||'none',painted:Math.round(Y.work.ms)}},
  names:()=>Object.keys(X), _:{X,ALIAS,V,BEAST,attach,perform,motif,ring33,murmur,painted,MUSIC}};

/* ---------- listening to the game ---------- */
const hear=(name,fn)=>{if(SN.on)SN.on(name,d=>{if(d&&d.S){if(d.S!==S)return;act=nowS()}if(on())fn(d||{})})};
const HAND={toys:'pick',ball:'pick',puddle:'mop',sand:'sweep',mud:'mop',dust:'duster',cable:'fabric',shards:'sweep',bed:'blanket',vanity:'duster',tub:'water',bowl:'pour',perch:'pour',washer:'fabric',dryer:'fabric',wardrobe:'fabric',bin:'drop',warmer:'bottle',coffee:'coffee',stove:'plate',dishwasher:'plate',sink:'water',kettle:'pour',well:'water',washtub:'water',fridge:'cup',cupboard:'cup',fuse:'lightoff',hedge:'hose',woodpile:'drop',dish:'plate',sugar:'pour',shelf:'paper',seat:'blanket',fire:'drop',fireplace:'drop',kiosk:'coin',crib:'blanket',box:'pick',rug:'fabric',line:'fabric',lantern:'shutter'};
if(SN.on){
  SN.on('begin',d=>{S=d&&d.S||null;given={};givenAt=0;looped.halt=false;act=nowS();for(const k in looped)if(looped[k]&&looped[k].own)loopOff(k)});
  hear('queue',d=>{fx('queue',{n:S.q?S.q.length-1:0})});hear('unqueue',()=>fx('unqueue'));hear('refuse',()=>fx('refuse'));
  hear('start',d=>{const k=d.thing&&d.thing.k;if(HAND[k])fx(HAND[k],{pan:side(d.thing)})});
  hear('chore',d=>{if(d.note==null||d.note<0)fx('drop',{v:.5});else{const n=typeof d.note==='number'?d.note:S.chain?S.chain.n-1:0;chime(n)}if(d.coins>=4)fx('coin',{v:.8})});
  hear('chain',d=>{if(d.n===8)fx('chain8');if(d.n===16)fx('chain16')});hear('chainfull',()=>fx('chain33'));
  hear('pick',d=>fx(d.carry&&d.carry.k==='clothes'?'fabric':d.carry&&d.carry.k==='trash'?'paper':'pick'));hear('drop',()=>fx('drop'));hear('shine',()=>fx('sparkle'));
  hear('need',d=>{const w=d.npc&&(d.npc.who||d.npc.k);if(d.kind==='bed'||d.kind==='wish')return;if(d.npc&&d.npc.type==='station')fx('cup');else if(w==='coco')fx(d.kind==='bottle'?'cryhungry':'cry',{pan:side(d.npc)});else if(BEAST[w])fx(BEAST[w],{pan:side(d.npc),v:.8});else if(V[w])say(w,8)});
  hear('knock',()=>fx('thud'));hear('horn',()=>fx('horn'));
  /* warnings: the train, Violetta's heels, the twelve strokes, the cuckoo clock */
  hear('whistle',()=>fx('trainwhistle',{v:.5}));hear('steps',()=>{fx('step_wood');if(sound.fx)perform(E,deck,key(),'step_wood',{},nowS()+.3)});
  hear('midnight',()=>fx('strokes',{v:.5}));hear('soon',()=>fx('cuckoo'));hear('goal',()=>fx('win',{v:.7}));
  hear('soothed',d=>{const w=d.npc&&(d.npc.who||d.npc.k);fx(w==='coco'?'babylaugh':w==='max'||w==='ruby'?'giggle':w==='baron'?'purr':BEAST[w]||'heart',{pan:side(d.npc)})});
  hear('tantrum',d=>fx('tantrum',{pan:side(d.npc)}));
  hear('machine',d=>{const k=d.st&&d.st.k||'',s=String(d.state),done=/done|ready|full|dry/.test(s);if(done)fx(/^wash/.test(k)?'washerbell':/^dry|line/.test(k)?'dryerbell':/warm/.test(k)?'bottle':/coffee/.test(k)?'coffee':/kettle|samovar/.test(k)?'kettle':'stoveready',{pan:side(d.st)});else if(/warm|coffee/.test(k)&&/run|on/.test(s))fx('water',{v:.6})});
  hear('burn',()=>fx('burn'));hear('serve',()=>fx('plate'));hear('eat',()=>fx('cup'));
  hear('vase',d=>fx(d.state==='broken'?'crash':d.state==='saved'?'meow':'nudge'));hear('feet',d=>fx(d.self?'fabric':d.ok===false?'drop':'feet'));
  hear('pap',d=>{const s=String(d.state);fx(/flash|miss|shot/.test(s)?'flash':/wet|hit|soak/.test(s)?'hose':'fabric')});
  hear('disguise',d=>fx(/found|hit|gone|caught/.test(String(d.state))?'sneeze':/miss/.test(String(d.state))?'pick':'disguise'));
  hear('swell',()=>fx('stoveready',{semi:-5}));hear('gull',d=>fx('gull',{v:/gone|shoo/.test(String(d.state))?.6:1}));hear('rain',d=>{if(d.on)fx('thunder',{v:.7})});
  hear('dark',d=>fx(d.on?'lightoff':'moon'));hear('stop',d=>{looped.halt=!!d.on;fx('trainwhistle',{v:d.on?.8:1})});
  hear('inspect',d=>fx(d.ok==null?'doorbell':d.ok?'win':'refuse'));hear('robot',()=>fx('beep',{v:.7}));hear('correct',d=>fx(d.ok?'win':'beep'));hear('cosy',()=>fx('heart',{v:.8}));
  hear('guest',d=>fx(/ring|come|arriv|door/.test(String(d.state))?'doorbell':/tea|served|happy/.test(String(d.state))?'cup':'pick'));
  hear('stir',d=>fx(d.level>=100||d.level==='freeze'?'freeze':'stir'));hear('tree',d=>fx(/fall|fell/.test(String(d.state))?'crash':/sway|climb/.test(String(d.state))?'meow':'coin'));
  hear('hen',d=>fx(d.home?'win':'hen'));hear('helper',d=>{if(/salute|start|go/.test(String(d.state)))say(d.who,8)});hear('find',()=>fx('sparkle'));
  hear('bark',d=>say(d.who,d.text||(d.key&&SN.has&&SN.has(d.key)?16:14)));hear('faint',()=>{fx('fabric');fx('gloria')});
  SN.on('evening',d=>{if(d&&d.S&&d.S!==S)return;if(PL&&PL.name!=='none'||want)SN.audio.track('night')});
  hear('wish',d=>fx(d.done?'heart':'button',{v:.7}));hear('asleep',d=>{fx('lightoff');if(d.left)fx('yawn',{v:.6})});
  SN.on('over',d=>{if(d&&d.S&&d.S!==S)return;if(PL&&PL.name==='night')SN.audio.track('none',{fade:1.8})});
}
if(globalThis.document&&document.addEventListener){
  document.addEventListener('visibilitychange',()=>{if(ctx)quiet(()=>document.hidden?ctx.suspend():ctx.resume())});
  for(const n of['pointerdown','touchend','click','keydown'])document.addEventListener(n,()=>revive(n),{passive:true,capture:true});
  /* the first instruments are painted while the title is being looked at */
  const early=()=>setTimeout(()=>Y.prepare(PREP.slice(0,8)),900);if(document.readyState==='complete')early();else addEventListener('load',early);
}
})(globalThis.SN=globalThis.SN||{});
