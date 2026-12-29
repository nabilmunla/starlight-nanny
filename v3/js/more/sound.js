/* Instruments and effects that only the houses 5 to 8 need: accordion, flute, tuba, cricket; bell, whistle, net, goat, ducks, chains. The tools: js/audio/synth.js and
   SN.audio.kit of js/audio/sfx.js. What sounds when stands in the tables at the end. */
(function(SN){'use strict';
const Y=SN.synth,{SR,TAU,NOISE,NN,noiseAt,ring,wave,held,fadeOut}=Y,K=SN.audio.kit,{P,O,noise,svf,tone,add,dec,hump,end,seam,clink,drops,throat,lp,buf,level,h1,LOOPS,MORE,WORK,RUN,WISH,CALL,hear,side}=K,fx=SN.audio.fx,sin=Math.sin,PI=Math.PI;
const amps=(f,n,fn)=>{const o=[];for(let k=1;k<=n;k++)o.push(k*f<9000?fn(k,k*f):0);return o};
Y.add({
  /* two reeds a little apart, the bellows open softly */
  accordion:{lo:52,hi:88,g:.42,rel:.09,far:.3,pan:-.15,hold:1,make(f){const full=wave(amps(f,12,(k,h)=>1/Math.pow(k,1.1)/(1+Math.pow(h/1900,3)))),soft=wave(amps(f,5,k=>1/(k*k)));
    return held(f,{L:1.6,A:.4,tabs:[soft,full],reeds:[{a:.6},{a:.42,c:9}],att:.07,air:.008,airF:1800})}},
  /* wooden flute: nearly a sine, a breath beside it */
  flute:{lo:57,hi:89,g:.5,rel:.08,far:.38,pan:.24,hold:1,make(f){return held(f,{L:.8,A:.5,tabs:[wave([1,.2,.07,.02])],reeds:[{a:1}],vib:{hz:5,cents:9,from:.3},trem:{hz:5,d:.1},att:.07,air:.06,airF:Math.min(3600,f*3)})}},
  tuba:{lo:31,hi:57,g:.5,rel:.05,far:.14,pan:0,hold:1,make(f){return held(f,{L:.8,A:.3,tabs:[wave([1,.7,.45,.25,.14,.07,.03])],reeds:[{a:1}],att:.035})}},
  cricket:{kit:3,g:.22,far:.3,pan:.4,make(m,v){const o=buf(.22);ring(o,[4100,4350,3900][v],1,.2);for(let i=0;i<o.length;i++){const p=i/SR/.055%1;o[i]*=p<.5?Math.sin(TAU*p):0}fadeOut(o,.05);return{d:o}}},
});

/* ---------- effects ---------- */
/* the ship's bell: a hit, a long hum with a beat in it, twice */
P('shipbell',.26,v=>{const o=buf(2.6);for(const[a,g]of[[0,1],[.42,.8]]){const b=buf(2.1);for(const[f,l,t]of[[587,.5,1.1],[590,.4,1.2],[1174,.5,.7],[1396,.32,.5],[1760,.3,.4],[2637,.16,.2],[3520,.08,.1]])ring(b,f*(1+v*.004),l,t);add(b,lp(noise(.03,dec(.005)),4200,1),0,.5);add(o,b,a,g)}return end(o,.2,.5)});
/* a warning: two strokes for the wave, three for the gangways */
const strokes=(n,v)=>{const l=[];for(let i=0;i<n;i++)for(const[f,g,t]of[[880+v*6,.5,.6],[886,.4,.55],[1760,.3,.3],[2640,.14,.12]])l.push([f,g,t,i*.46]);return end(clink(1.3+n*.46,l),.2,.3)};
P('belltwo',.22,v=>strokes(2,v));P('bellthree',.22,v=>strokes(3,v));
/* the horn of another ship, three pipes, across the water */
P('farhorn',.13,v=>{const s=1.9,o=buf(s);for(const[f,g]of[[146,1],[184,.7],[220,.6]])add(o,tone(s,t=>f*(1-.03*Math.exp(-t*7))*(1+v*.01),(t,u)=>Math.min(1,t*5)*Math.min(1,(1-u)*3.4),[1,.5,.3,.16,.08]),0,g);add(o,svf(noise(s,(t,u)=>sin(PI*u)),420,1,1),0,.25);return end(lp(o,1100),.2,.4)});
/* three short sighs of the steam whistle: the wave is coming */
P('swell',.24,v=>{const o=svf(noise(2.1,(t,u)=>Math.pow(sin(PI*Math.pow(u,.6)),1.6)),t=>260+v*20+900*sin(PI*Math.min(1,t/1.9)),.8,1);add(o,tone(1.5,t=>86-18*t,(t,u)=>.8*sin(PI*u),[1,.5]),.1,.7);add(o,drops(1.5,30,400,1500,v+4),.5,.55);return end(o,.2,.4)});
P('creak',.13,v=>{const o=svf(noise(.9,(t,u)=>Math.pow(Math.abs(sin(t*(30+v*4)+3*sin(t*5))),8)*sin(PI*u)),t=>520+260*sin(t*4),6,1);return end(lp(o,2200),.2,.12)});
/* the net: in, a wait, out again with water running from it */
P('net',.2,v=>{const o=buf(1);add(o,svf(noise(.3,(t,u)=>Math.pow(1-u,1.4)),t=>1500-2600*t,.8,1),.02,1);add(o,drops(.4,10,420,1300,v),.05,.7);add(o,svf(noise(.4,hump(.5)),t=>600+2200*t,.9,1),.55,.7);add(o,drops(.4,14,600,1700,v+3),.6,.8);return end(o,.2,.1)});
/* the stamp comes down on the pad, then on the paper */
P('stamp',.24,v=>{const o=buf(.42);for(const[a,g,f]of[[0,.55,190],[.2,1,140]]){add(o,tone(.12,t=>f+v*8-t*300,dec(.03),[1,.4]),a,g);add(o,lp(noise(.05,dec(.01)),1500,1),a,g)}return end(o)});
P('thud',.24,v=>end(add(add(lp(noise(.2,dec(.03)),700,2),tone(.2,t=>150-v*8-t*260,dec(.05),[1,.35]),0,.9),svf(noise(.12,hump(.6)),1800,.8,1),.02,.35)));
/* the goat: offended, content, caught */
const maa=(s,f,g,path)=>throat(s,{f:(t,u)=>f*(1+.12*sin(PI*Math.pow(u,.4))-.16*u)*(1+.028*sin(t*TAU*9.5)),path,amp:(t,u)=>Math.min(1,t*30)*Math.pow(1-u,.5)*(.68+.32*sin(t*TAU*9.5)),scale:1.12,breath:.1,q:5.5});
P('bleat',.17,v=>{const o=buf(.95);add(o,maa(.8,[330,352,318][v],1,'mAAe'),0,1);return end(lp(o,4200),.2,.08)});
P('bleatlow',.15,v=>end(lp(maa(.55,250+v*12,1,'mAe'),3600),.2,.08));
P('chew',.17,v=>{const o=buf(.8);for(let i=0;i<4;i++)add(o,svf(noise(.1,(t,u)=>sin(PI*u)*Math.pow(Math.abs(sin(t*(170+v*20))),3)),2300-i%2*700,1,1),i*.17,1);return end(lp(o,3800),.2,.05)});
const cheep=(o,at,f,g)=>add(o,tone(.085,t=>f*(1+.5*sin(PI*Math.min(1,t/.085))),(t,u)=>Math.pow(sin(PI*u),.8),[1,.18]),at,g);
P('cheep',.1,v=>{const o=buf(.4);for(let i=0;i<3;i++)cheep(o,i*.11+.01*h1(i,v),2100+v*140+i*90,1-.15*i);return end(o)});
P('quack',.17,v=>{const o=buf(.62);for(const[a,g]of[[0,1],[.19,.85],[.36,.7]])add(o,throat(.15,{f:(t,u)=>(300+v*14)*(1.1-.3*u),path:'eA',amp:(t,u)=>Math.min(1,t*60)*Math.pow(1-u,.8),scale:1.3,breath:.22,q:7}),a,g);return end(lp(o,3600))});
P('chains',.15,v=>{const o=buf(1.4);for(let i=0;i<16;i++)add(o,clink(.09,[[1500+500*h1(i,v),.4,.014],[2500+400*h1(i+.4,v),.2,.01],[520,.3,.02]]),i*.078+.01*h1(i+.2,v),.6+.4*h1(i+.7,v));return end(add(o,lp(noise(1.3,hump(.7)),300,1),0,.8),.2,.1)});
P('match',.15,v=>{const o=svf(noise(.62,(t,u)=>t<.05?t*20:Math.exp(-(t-.05)*6)),t=>3200-2400*Math.min(1,t*2),.8,1);return end(add(lp(o,4200),svf(noise(.4,hump(.5)),500,.8,1),.16,.7),.2,.12)});
P('river',.03,()=>level(seam(lp(add(svf(noise(4.6,t=>.6+.4*sin(TAU*t/2.05)),t=>420+180*sin(TAU*t/2.05),.9,1),drops(4.6,40,500,1400,17),0,.7),1700),.6)),{loop:1,make1:1,fade:.9});
P('paddle',.05,()=>level(seam(lp(add(noise(2.8,t=>Math.pow(Math.abs(sin(PI*t*2.5)),3)),tone(2.8,()=>62,t=>.5+.5*Math.pow(Math.abs(sin(PI*t*2.5)),4),[1,.4]),0,.5),620),.4)),{loop:1,make1:1,fade:.9});
O('lampon',(h,o)=>{const m=[72,76,79,84,88][(o.n|0)%5];h('celesta',m,.12,.6,.4);h('celesta',m+7,.24,.7,.3)});
O('ordernew',h=>{h('brass',67,0,.1,.3);h('brass',72,.12,.24,.34)});
O('orderok',h=>{h('brass',67,0,.09,.36);h('brass',67,.11,.09,.34);h('brass',72,.22,.32,.42);h('celesta',84,.3,.5,.3)});
O('orderstep',(h,o)=>h('vibes',[72,76,79][(o.n|0)%3],0,.3,.4));
O('chestopen',h=>{[72,76,79,84,88,91].forEach((m,i)=>h('celesta',m,i*.07,.5,.34));h('brass',72,.1,.4,.34);h('brass',79,.34,.6,.36)});
O('clue',h=>{h('pizz',67,0,.12,.42);h('pizz',71,.12,.12,.4);h('pizz',74,.24,.14,.42);h('box',86,.4,.5,.3)});
O('sevenhome',h=>{[72,74,76,79,81,84,88].forEach((m,i)=>h('box',m,i*.11,i===6?1:.2,.34));h('strings',60,.5,1.2,.3);h('strings',64,.55,1.2,.28)});

/* ---------- what sounds when ---------- */
Object.assign(WORK,{parcel:'caseup',rack:'thud',fetch:'caseup',hand:'parcel',letter:'net',spread:'stamp',cabbage:'crunch',pen:'latch',duck:'fabric',lamp:'match',clue:'pick',look:'fabric',chest:'latch'});
RUN.goat=['bleat','paper',null];CALL.gong=['farhorn','shipbell',null];WISH.claim=['doorbell','hug'];
hear('run',d=>{if(d.state==='bait')fx('bleatlow',{pan:side(d.ref)})});
hear('tail',d=>{if(d.k==='duck')fx(d.state==='join'?'cheep':d.all?'sevenhome':'quack',{pan:side(d.ref)});else fx(d.state==='join'?'bleatlow':'found')});
hear('munch',()=>fx('chew'));
hear('haul',d=>{if(d.state==='in'){fx('thud',{v:.7});if(!d.left)fx('chimeup',{at:.15})}});
hear('wave',d=>{if(d.state==='warn'){fx('belltwo');fx('creak',{at:1.2})}else if(d.state==='roll'){fx('swell');fx('creak',{at:.5})}});
hear('gate',d=>{if(d.id!==Object.keys(d.S.gates)[0])return;if(d.state==='warn')fx('bellthree');else fx('chains')});
hear('lamp',d=>fx('lampon',{n:d.n-1}));
hear('order',d=>{const s=d.state;if(s==='new')fx('ordernew',{at:d.i?1:0});else if(s==='step')fx('orderstep',{n:d.n-1});else if(s==='ok')fx('orderok');else if(s==='ease')fx('chimeup');else if(s==='glint')fx('glimmer',{at:.6});else if(s==='chest')fx('chestopen')});
hear('hunt',d=>{if(d.state==='clue')fx('clue',{at:.1});else if(d.state==='nobody')fx('notit');else{fx('found');fx('cake',{at:.7})}});
/* the river at the hull, and the wheel while she sails; in the lock and at the pier it stands still. The ducks do not walk in silence */
LOOPS.push('river','paddle');let peep=0;
MORE.push((S,live,want)=>{if(!live||S.house!=='steamer')return;want.river=1;if((S.lv.stage||'river')==='river')want.paddle=1;
  if(S.tail.some(p=>p.k==='duck'&&p.mv)&&S.t-peep>1.7||S.t<peep){peep=S.t;fx('cheep',{v:.45})}});
Y.prepare(['accordion']);
})(globalThis.SN=globalThis.SN||{});
