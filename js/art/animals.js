/* Animals (and one robot). The same paper-puppet method as js/art/cast.js, whose brushes are borrowed.
   SN.animals.draw(x, who, X, Y, {anim, ph, p, dir, k, wear, face, look, id, t})
     who: biscuit | baron | kitten1..kitten4 | cat (Raisa Lvovna's, with a real moustache) | oscar | bosun |
          hen1..hen5 | fish1..fish4 | robot (Quiet) | arkasha (the same one, adopted: a bow tie)
     anim: idle walk run sit sleep push ride jump shake eat fly talk freeze wag (hens: eat = peck; robot: idle walk angry sleep)
     wear: {moustache:1..5, hat:'santa'.., sock:1, scarf:colour, bow:colour} */
(function(SN){'use strict';
const K=SN.kit,B=SN.cast.brush,{S,L,F,skin,hair,bead,star,heart,puffs,flower,part,put,tierOf,shadow,HAT,TACHE,sm,INK,LW}=B,{path,soft,lin,rad,el,rr}=K,{dk,lt,mix,alpha}=SN;
const {sin,cos,abs,PI,min,max,hypot}=Math,TAU=PI*2,NONE={};
const now=B.now,off=w=>(SN.hash(w)%1000)/260;

/* ================= eyes ================= */
function pet(x,cx,cy,s,st,o){const w=o.w||1.75,h=o.h||2.3;
  if(st==='shut'){L(x,`M${cx-w} ${cy}Q${cx} ${cy+h*.7} ${cx+w} ${cy}`,INK,1);return}
  if(st==='joy'){L(x,`M${cx-w} ${cy+h*.4}Q${cx} ${cy-h*.8} ${cx+w} ${cy+h*.4}`,INK,1.15);return}
  if(st==='wide'){el(x,cx,cy,w*1.35,h*1.15,'#fffdf6',INK,.9);el(x,cx,cy,w*.5,h*.45,'#2b1026');el(x,cx-w*.15,cy-h*.2,w*.2,h*.15,'#fff');return}
  x.save();const half=st==='half';if(half){const p=new Path2D(`M${cx-6} ${cy-h*.1}H${cx+6}V${cy+9}H${cx-6}z`);x.clip(p)}
  if(o.iris){el(x,cx,cy,w,h,rad(x,cx,cy+h*.4,h*1.5,[0,lt(o.iris,.4)],[.6,o.iris],[1,dk(o.iris,.35)]),INK,.8);el(x,cx,cy,w*(half?.34:.5),h*.78,'#241022');el(x,cx-w*.35,cy-h*(half?-.12:.42),w*.3,h*.18,'#fff')}
  else{el(x,cx,cy,w,h,lin(x,0,cy-h,0,cy+h,[0,'#241022'],[.6,'#43203a'],[1,'#8A5236']));el(x,cx-w*.3,cy-h*.38,w*.42,h*.28,'#fff');el(x,cx+w*.35,cy+h*.45,w*.2,h*.14,'rgba(255,255,255,.9)')}
  x.restore();if(half){L(x,`M${cx-w*1.2} ${cy-h*.12}L${cx+w*1.2} ${cy-h*.12}`,INK,1.05)}}

/* ================= four legs ================= */
const paw=(c,c2,l,r,o={})=>x=>{const d=`M${-r} -1.4C${-r*1.04} ${l*.5} ${-r*.8} ${l-3} ${-r*.9} ${l-1.6}Q${-r} ${l} ${-r*.6} ${l}H${r*1.5}C${r*2.1} ${l} ${r*2} ${l-3} ${r*1.1} ${l-3.2}C${r*.9} ${l*.5} ${r} 0 ${r} -1.4z`;
  S(x,d,[-r,-1.4,r*3.1,l+1.4],c,{line:0,side:1,rim:0,tex(){if(c2)F(x,`M-9 ${l-(o.sock||4)}L-4 ${l-(o.sock||4)+1}L-1 ${l-(o.sock||4)-.6}L3 ${l-(o.sock||4)+.8}L9 ${l-(o.sock||4)}V${l+2}H-9z`,c2)}});
  L(x,`M${-r} .4C${-r*1.04} ${l*.5} ${-r*.8} ${l-3} ${-r*.9} ${l-1.6}Q${-r} ${l} ${-r*.6} ${l}H${r*1.5}C${r*2.1} ${l} ${r*2} ${l-3} ${r*1.1} ${l-3.2}C${r*.9} ${l*.5} ${r} 2 ${r} .4`,INK,LW);L(x,`M${r*.8} ${l-1.4}v1M${r*1.4} ${l-1.3}v.9`,alpha(INK,.7),.5)};
/* a cat; c main, w white parts, f big fluff 0..1, stripes */
function catArt(o){const c=o.c,w=o.w,fl=o.f||0;return{
  hip:9,front:6.4,back:-7.4,leg:9.2,hx:9.2,hy:-19.4,sx:-1.4,tx:-10.4,ty:-13.6,iris:o.iris||'#E3A93B',eye:o.eye||'half',lie:-6.4,
  pawF:paw(c,w,9.2,2.5),pawB:paw(dk(c,.06),w,9.2,2.7),
  tail(x){hair(x,'M1.6 1.8C-3 3.6 -8.4 1 -9.6 -4C-10.8 -9 -9 -13.6 -6 -16C-3.6 -17.4 -1 -15.4 -2 -12.6C-3.4 -10 -4.6 -7.6 -3.6 -5C-2.8 -3 -.4 -2.4 2 -2.8z',[-10.6,-17,13,20],c,{hot:o.hot||'#ffffff',lw:LW,dark:o.stripes?['M-9.4 -9L-4 -8','M-9 -4L-3.6 -4.6','M-6 1L-3 -2.6']:['M-8 -8Q-8.6 -2 -3 .6'],light:['M-6 -14Q-8.4 -10 -7.6 -6']});if(w&&!o.plainTail)K.inside(x,'M1.6 1.8C-3 3.6 -8.4 1 -9.6 -4C-10.8 -9 -9 -13.6 -6 -16C-3.6 -17.4 -1 -15.4 -2 -12.6C-3.4 -10 -4.6 -7.6 -3.6 -5C-2.8 -3 -.4 -2.4 2 -2.8z',()=>F(x,'M-12 -18H2V-12.6L-2 -14L-5 -11.4L-8 -13.4L-12 -11.6z',alpha(w,.92)))},
  body(x){hair(x,`M-11 -16C-6 -18.4 3 -18.4 8 -17.4C12 -16 12.4 -10 9.4 -6.4C7.6 -4.6 5 -4.8 ${3} -5.4C0 -4 -4 -4 -6.4 -5.2C-10 -4.6 -13 -7 -12.8 -11.4C-12.8 -13.6 -12.2 -15.2 -11 -16z`,[-13,-18.4,25.4,14.4],c,{hot:o.hot||'#fff',light:['M-8 -15.4Q-1 -17 6 -15.6'],dark:o.stripes?['M-7 -17Q-6 -12 -8 -8','M-2 -17.6Q-1 -12 -3 -8','M3 -17.6Q4 -13 2.4 -9']:['M-10 -8Q-8.6 -5.6 -6 -6']});
    if(w)S(x,'M4.6 -17.6C2.6 -13 3.4 -8.4 6.4 -5.2C10 -5 12.4 -9 11.6 -14.4C10.6 -17.4 7 -18.6 4.6 -17.6z',[3,-18,9.4,13],w,{lw:.01,line:0,dark:.16})},
  sit(x){ /* seen from the front: chest up, tail round the feet */
    hair(x,'M-7 -18C-10 -13 -12.6 -8 -11.6 -3.4C-11 -.8 -8.6 0 -6 0H7C10 0 12 -1.4 11.8 -4.4C11.6 -9 8.6 -14 7 -18z',[-12.6,-18,25,18],c,{hot:o.hot||'#fff',dark:o.stripes?['M-9 -11L-5 -10','M-10.4 -7L-6 -6.6','M9 -10L5.4 -9.4','M10.6 -6L6.4 -6']:['M-6 -8Q-9 -4 -7 -1','M6.4 -8Q9.4 -4 7.4 -1'],light:['M-7 -14Q-9.6 -9 -9.8 -5']});
    if(w)S(x,'M-5.6 -18.6C-6.6 -14 -5 -9.6 -2.4 -7.6L-.4 -8.6L1.6 -7.4C4.6 -9.6 6.2 -14 5.4 -18.6z',[-6.6,-18.6,13,11.4],w,{lw:.9,dark:.16});
    for(const s of[-1,1]){S(x,`M${s*.4} -10V-2C${s*.2} .6 ${s*5.4} .8 ${s*5.4} -1.8C${s*5.4} -4 ${s*4.4} -7 ${s*4.6} -10z`,[s>0?0:-5.4,-10,5.4,10.4],c,{lw:.95,side:1,line:0});if(w)F(x,`M${s*.4} -4.4L${s*1.8} -5.4L${s*3.2} -4.2L${s*4.9} -5V-1.6C${s*5} .4 ${s*.4} .4 ${s*.4} -2z`,w);L(x,`M${s*.4} -8V-2C${s*.2} .6 ${s*5.4} .8 ${s*5.4} -1.8C${s*5.4} -4 ${s*4.6} -6 ${s*4.6} -8.4`,INK,.95);L(x,`M${s*2} -1.2v1M${s*3.5} -1.2v1`,alpha(INK,.7),.5)}},
  curl(x){hair(x,'M-13 -4C-14 -10 -8 -14.6 0 -14.6C9 -14.6 15 -10.4 14.4 -4.6C14 -1 10 0 4 0H-6C-10 0 -12.6 -1.4 -13 -4z',[-14,-14.6,28.6,14.6],c,{hot:o.hot||'#fff',dark:o.stripes?['M-6 -14Q-5 -9 -8 -5','M0 -14.6Q1 -10 -1 -6','M6 -14Q7 -10 5.6 -7']:['M-2 -10Q4 -12 9 -8'],light:['M-9 -10Q-4 -13.4 3 -13']});
    hair(x,'M14 -6C15.4 -1.6 10 1.4 3 1C-1 .8 -3.6 0 -3.4 -2C-3 -3.8 0 -3.6 3 -3.2C7 -2.8 10 -3.4 11 -6z',[-3.6,-6,18.4,7],c,{hot:o.hot||'#fff',lw:1});if(w)F(x,'M-3 -2C-3 -3.6 -1 -3.4 1 -3.2L0 .6C-2 .4 -3 -.4 -3 -2z',w)},
  headC:[0,0],
  head(x){const d=`M-9 -.4C-9.4 -4 -9.8 -9 -8.8 -12.4C-6.6 -11.6 -4.2 -9.8 -3 -8.2Q0 -9 3 -8.2C4.2 -9.8 6.6 -11.6 8.8 -12.4C9.8 -9 9.4 -4 9 -.4L${10.6+fl} .8L${9.2+fl*.6} 2.4L${10.4+fl} 4.4L${8+fl*.6} 5C6 8 3 8.8 0 8.8C-3 8.8 -6 8 -${8+fl*.6} 5L-${10.4+fl} 4.4L-${9.2+fl*.6} 2.4L-${10.6+fl} .8z`;
    hair(x,d,[-11.6,-12.4,23.2,21.2],c,{hot:o.hot||'#fff',dark:o.stripes?['M-3 -8L-2.4 -4.4','M0 -8.6V-4.4','M3 -8L2.4 -4.4','M-9.4 1.4L-6.6 1.8','M9.4 1.4L6.6 1.8']:[],light:['M-6 -7Q-7.6 -3 -7 1']});
    for(const s of[-1,1])F(x,`M${s*7.8} -10C${s*6} -9 ${s*4.8} -7.8 ${s*4.4} -6.8L${s*7.6} -5C${s*8} -7 ${s*8} -8.6 ${s*7.8} -10z`,'#F0A9A8');
    if(w)S(x,'M0 -1.4C1.8 1 6 2 6 5C5.6 7.8 3 8.4 0 8.4C-3 8.4 -5.6 7.8 -6 5C-6 2 -1.8 1 0 -1.4z',[-6,-1.4,12,10],w,{lw:.01,line:0,dark:.12,rim:.2});
    F(x,'M-1.5 1.9H1.5L0 3.5z',o.nose||'#E98AA2');L(x,'M-1.5 1.9H1.5L0 3.5zM0 3.5V4.5',INK,.55);if(o.sad!==0)L(x,'M-2.5 5.7Q-1.2 4.3 0 4.6Q1.2 4.3 2.5 5.7',INK,.8);else L(x,'M-2.4 4.2Q-1.2 5.9 0 4.5Q1.2 5.9 2.4 4.2',INK,.8);
    for(const s of[-1,1])for(const q of[0,1.6])L(x,`M${s*6} ${3+q}L${s*(12.6)} ${2+q*1.6}`,'rgba(255,255,255,.95)',.45);
    if(o.tache){hair(x,'M0 3.4C-2 2.6 -4.6 3 -6 4.4C-7.4 5.8 -9 5.4 -10 4C-10 7 -7 8.6 -4 7.4C-2 6.8 -.8 5.8 0 5C.8 5.8 2 6.8 4 7.4C7 8.6 10 7 10 4C9 5.4 7.4 5.8 6 4.4C4.6 3 2 2.6 0 3.4z',[-10,2.6,20,6],'#5A3322',{lw:.8})}},
  eyes(x,st){for(const s of[-1,1])pet(x,s*4.3,-1,s,st==='open'?(o.eye==='open'?'open':'half'):st==='round'?'open':st,{iris:o.iris||'#E3A93B',w:o.ew||2.15,h:o.eh||2.35});if(st==='open'&&o.eye!=='open')L(x,'M-6.6 -3.9L-2.6 -3.3M6.6 -3.9L2.6 -3.3',alpha(INK,.55),.7)}}}
const Q={
  biscuit:{H:36,hip:10.4,front:7,back:-8,leg:10.6,hx:10.4,hy:-22.6,sx:-.6,tx:-11.4,ty:-15.6,iris:null,lie:-7.6,wag:1,w:1.05,
    pawF:paw('#E0A25C','#FFF1DA',10.6,2.9,{sock:3.6}),pawB:paw('#CF8E4B','#FFF1DA',10.6,3.1,{sock:3.4}),
    tail(x){hair(x,'M2 2C-2 2.4 -6 0 -7.6 -4L-10.6 -4.6L-8.4 -7L-10.4 -10L-7 -10L-6.8 -13L-3.8 -10.6C-1.6 -9 .6 -5 2.4 -2.6z',[-10.6,-13,13,15],'#E0A25C',{light:['M-6 -9Q-4 -5 -1 -2'],dark:['M-7 -5Q-4 -1 0 0']})},
    body(x){hair(x,'M-11.6 -18C-6 -20.4 3 -20 8.4 -19.6C13 -18.6 13.6 -12 11 -7.4L8.8 -8L8 -5.6L5.4 -7L3.4 -4.8L1 -6.6L-1.6 -4.6L-4 -6.6L-7 -4.8C-11.4 -5.2 -14 -9 -13.4 -13.4C-13.2 -15.6 -12.6 -17.2 -11.6 -18z',[-13.6,-20,27,16],'#E0A25C',{dark:['M-9 -9Q-7 -6.4 -4 -7.6'],light:['M-9 -17Q-1 -19 6 -17.8']});
      F(x,'M7 -17C5.4 -12 6 -8.6 8 -6.6L9 -8.4L11 -7.8C12.6 -12 12.4 -15.4 11 -18z','#FFF1DA');F(x,'M-9 -18.6C-10.4 -15 -7 -11.8 -3.4 -12.8C-.4 -13.8 -1.4 -18.4 -3.6 -19.4z',alpha('#B8703A',.75))},
    sit(x){hair(x,'M-7.4 -20C-10 -14 -13 -9 -12 -3.6C-11.4 -.8 -9 0 -6 0H7C10.4 0 12.4 -1.4 12 -4.4C11.8 -9.6 9 -15 7.4 -20z',[-13,-20,25.4,20],'#E0A25C',{dark:['M-6 -9Q-9.4 -4 -7.4 -1','M6.4 -9Q9.8 -4 7.8 -1'],light:['M-7.6 -15Q-10 -9 -10 -5']});
      S(x,'M-5.6 -20C-7 -14 -5.6 -11 -3.6 -8.4L-1.8 -10.4L0 -7.6L1.8 -10.4L3.8 -8.4C5.8 -11 7 -14 5.6 -20z',[-7,-20,14,12.6],'#FFF1DA',{lw:.01,line:0});
      for(const s of[-1,1]){S(x,`M${s*.4} -11V-2C${s*.2} .8 ${s*6.4} .8 ${s*6.4} -2C${s*6.4} -4.4 ${s*5} -7 ${s*5.2} -11z`,[s>0?0:-6.4,-11,6.4,11.6],'#E0A25C',{lw:.01,line:0,side:1});F(x,`M${s*.4} -4L${s*2} -5L${s*3.6} -3.8L${s*5.8} -4.6L${s*6} -1.8C${s*6} .4 ${s*.4} .4 ${s*.4} -2z`,'#FFF1DA');L(x,`M${s*.4} -8.6V-2C${s*.2} .8 ${s*6.4} .8 ${s*6.4} -2C${s*6.4} -4.4 ${s*5.2} -6.6 ${s*5.2} -9`,INK,1);L(x,`M${s*2.4} -1.4v1.1M${s*4.2} -1.4v1.1`,alpha(INK,.7),.55)}},
    curl(x){hair(x,'M-14 -4.4C-15 -11 -8 -15.4 0 -15.2C10 -15 16 -10.6 15 -4.4C14.4 -.8 10 0 4 0H-6C-11 0 -13.6 -1.4 -14 -4.4z',[-15,-15.4,30.6,15.4],'#E0A25C',{dark:['M2 -11Q9 -11 11 -5'],light:['M-10 -10Q-4 -14 4 -13.4']});F(x,'M-3 -14.6C-5 -10 1 -8 5 -10C8 -11.6 6 -14.4 3 -15z',alpha('#B8703A',.75))},
    behind(x){},
    head(x){ /* cheeks, muzzle, nose, tongue; the ears are separate */
      hair(x,'M-9.4 -3C-10 -9 -6 -12.6 -1.6 -12.6L-.4 -14.8L1 -12.8C6 -12.8 10 -9 9.4 -3L11 0L9 1.4L9.6 4.2L6.8 5C5 9 2.8 10 0 10C-2.8 10 -5 9 -6.8 5L-9.6 4.2L-9 1.4L-11 0z',[-11,-14.8,22,24.8],'#E0A25C',{light:['M-5 -9.6Q-7.4 -6 -7 -2']});
      F(x,'M.6 -9.6C4 -10.6 8 -8 8.4 -3.6C8 1 3.6 2 1.6 -1C.4 -3.4 -.6 -8.6 .6 -9.6z',alpha('#B8703A',.8));
      S(x,'M-.2 -9C1.4 -6 1.2 -2 2.4 .4C5.6 .6 7.2 3 6.4 5.6C5.2 8.4 2.6 9.2 0 9.2C-2.6 9.2 -5.2 8.4 -6.4 5.6C-7.2 3 -5.6 .6 -2.4 .4C-1.4 -2 -1.6 -6 -.2 -9z',[-7,-9,14,18.4],'#FFF1DA',{lw:.01,line:0,dark:.14});
      S(x,'M-2.6 .9C-2.6 -1.1 2.6 -1.1 2.6 .9C2.6 2.6 1 3.4 0 3.4C-1 3.4 -2.6 2.6 -2.6 .9z',[-2.6,-1,5.2,4.4],'#4A2A3C',{lw:.7});el(x,-.9,.4,.8,.4,'rgba(255,255,255,.85)');L(x,'M0 3.4V4.8',INK,.8)},
    ear(x){hair(x,'M-2 -2.4C2 -3.6 4.6 -.6 5 3.6C5.4 8 4.4 11.4 1.8 11.6C-1.4 11.6 -3.6 7 -3.8 3C-4 .4 -3.4 -1.8 -2 -2.4z',[-4,-3.4,9.4,15],'#B8703A',{light:['M-1 0Q-1.6 4 0 8'],dark:['M3 2Q3.4 6 2 9']})},
    mouth(x,k){if(k==='open'){const d='M-4.4 4.6Q-2 6.2 0 4.7Q2 6.2 4.4 4.6C4.2 8 2.4 9.4 0 9.4C-2.4 9.4 -4.2 8 -4.4 4.6z';F(x,d,'#7c1f3c');K.inside(x,d,()=>el(x,.2,9,2.6,3,'#ff8a94'));L(x,d,INK,.8);S(x,'M-1.6 7.8C-1.8 11.8 -.8 13 .4 13C1.8 13 2.4 11.6 2 7.8z',[-2,7.8,4.4,5.4],'#ff8a94',{lw:.75});L(x,'M.2 8.2V11','#d85f74',.5)}else L(x,'M-4.2 4.7Q-2 6.6 0 4.8Q2 6.6 4.2 4.7',INK,.95)},
    eyes(x,st){for(const s of[-1,1]){pet(x,s*4.5,-2.4,s,st==='open'||st==='round'?'open':st,{w:1.95,h:2.6});if(st!=='shut')L(x,`M${s*3.2} -6.6q${s*1.4} -1 ${s*2.8} 0`,'#8A4E26',1)}}},
  baron:Object.assign({H:33,w:1.05},catArt({c:'#878CA3',w:'#FBF7FF',f:1.6,iris:'#E3A93B'})),
  cat:Object.assign({H:27,k:.86,w:.95},catArt({c:'#E0914A',hot:'#ffe0a0',w:'#FFF3E0',stripes:1,tache:1,plainTail:1,iris:'#7FAE5A',f:.4})),
  kitten1:catArt({c:'#878CA3',w:'#FBF7FF',eye:'open',iris:'#7CB8E0',ew:2.6,eh:2.9,sad:0}),
  kitten2:catArt({c:'#E6A45C',hot:'#ffe0a0',w:'#FFF3E0',stripes:1,eye:'open',iris:'#7CB8E0',ew:2.6,eh:2.9,sad:0,plainTail:1}),
  kitten3:catArt({c:'#5A5468',hot:'#b8a8e0',w:null,eye:'open',iris:'#9CD08A',ew:2.6,eh:2.9,sad:0}),
  kitten4:catArt({c:'#F4EAE2',hot:'#ffffff',w:'#FFFFFF',eye:'open',iris:'#7CB8E0',ew:2.6,eh:2.9,sad:0})
};
for(let i=1;i<5;i++)Object.assign(Q['kitten'+i],{H:18,k:.52,w:.9,big:1.28,face:'round'});
const P={};
function quad(x,who,X,Y,o){const R=Q[who],t=o.t!=null?o.t:o.clock!=null?o.clock:now(),tt=t+off(who),k=(o.k||1)*(R.k||1),dir=o.dir<0?-1:1,wear=o.wear||NONE,M=x.getTransform(),q=tierOf(hypot(M.a,M.b)*k),ph=(o.ph||0)/(R.k||1),an=o.anim||'idle',g=(key,w,h,ax,ay,f)=>part(who,q,key,w,h,ax,ay,f);
  const c=ph*1.15,moving=an==='walk'||an==='run',s=sin(c),kit=!!R.big;
  let mode='stand',by=0,rot=0,hx=0,hy=0,hr=0,eyes=o.face==='shut'?'shut':'open',mo='shut',tail=.12*sin(tt*1.6),up=0,sy=1+.012*sin(tt*2.3),bx=0,jump=0;const lg=[0,0,0,0],ly=[0,0,0,0];
  if(an==='walk'||an==='run'){const run=an==='run',len=44/1.15*(run?.3:.42)*1,d=run?.3:.42,O=run?[0,.12,.5,.62]:[0,.5,.75,.25];for(let i=0;i<4;i++){const u=((c/TAU+O[i])%1+1)%1;if(u<d)lg[i]=len*(.5-u/d);else{const v=(u-d)/(1-d);lg[i]=len*(sm(v)-.5);ly[i]=-(run?4.4:3)*sin(v*PI)}}
    by=-(run?2.4:.8)*abs(cos(c));rot=(run?.09:.025)*sin(2*c);hy=.8*sin(2*c+1);hr=.04*sin(2*c);tail=R.wag?.35*sin(tt*13):-.2+.1*sin(c);mo=R.wag?'open':'shut'}
  else if(an==='sit'||an==='idle'&&(o.sit||!R.wag&&!kit)){mode='sit';hr=.05*sin(tt*.8);tail=R.wag?.3*sin(tt*12):.1*sin(tt*1.3)}
  else if(an==='ride'){mode='sit';hr=-.05;eyes='half';by=.2*sin(tt*20)}
  else if(an==='sleep'){mode='curl';sy=1+.03*sin(tt*1.6);eyes='shut'}
  else if(an==='push'){mode='sit';const u=o.p?sm(min(1,o.p*1.2)):.5+.5*sin(tt*2.4);bx=.6*u;hr=.03;P.reach=u;eyes='open'}
  else if(an==='jump'){const u=o.p||(tt*.9)%1;jump=-24*4*u*(1-u);rot=-.5+1*u;for(let i=0;i<4;i++)lg[i]=(i<2?5:-5)*sin(u*PI);tail=-.6+.9*u;mo=R.wag?'open':'shut';eyes=R.wag?'joy':'round'}
  /* up a tree or a curtain, all claws */
  else if(an==='climb'){const w=sin(tt*9);up=-1.2+.05*w;hr=1;lg[0]=5+2*w;lg[1]=5-2*w;lg[2]=-2-2*w;lg[3]=-2+2*w;tail=.7*sin(tt*3);eyes='wide'}
  else if(an==='shake'){const w=sin(tt*34);rot=.05*w;hr=.3*w;hy=.4;eyes='shut';tail=.5*w;bx=.8*w}
  else if(an==='eat'){hy=12+.8*abs(sin(tt*9));hx=2.6;hr=.42;rot=.12;by=1;eyes='shut';tail=R.wag?.3*sin(tt*14):.1*sin(tt*2)}
  else if(an==='freeze'){if(R.wag){jump=-7;rot=-.25;for(let i=0;i<4;i++)lg[i]=i<2?6:-6;mo='open'}eyes='wide';tail=-.4}
  else{hr=.06*sin(tt*.9);hy=.5*sin(tt*2.3);tail=R.wag?.42*sin(tt*11):tail;mo=R.wag&&(tt%5)<3.4?'open':'shut'}
  if(o.face==='joy'||an==='wag'){eyes='joy';mo='open'}if(o.face==='o')eyes='wide';if(eyes==='open'&&kit)eyes='round';
  if(eyes==='open'||eyes==='round'||eyes==='half'){if((tt%4.1)<.12)eyes='shut'}
  if(o.shadow!==false)SN.put(x,shadow(),X,Y,{sx:k*(R.w||1)*(mode==='stand'?.92:.8),sy:k*.62,a:1+jump*.022});
  x.save();x.translate(X+bx*dir*k,Y);x.scale(k*dir,k);
  const head=(hX,hY)=>{x.save();x.translate(hX+hx,hY+hy);x.rotate(hr);if(R.big)x.scale(R.big,R.big);const lx=o.look?o.look[0]*dir*.9:.5,lk=o.look?o.look[1]*.7:0;
    if(R.ear){const f=an==='run'||an==='jump'?-.9:an==='shake'?sin(tt*34+1)*.9:.06*sin(tt*2.2)+(moving?.18*sin(2*c-1):0);put(x,g('ear',16,22,7,6,R.ear),-8.4,-8,.3-f*.8,.92,.92);SN.put(x,g('head',44,44,22,24,R.head),0,0);put(x,g('ear',16,22,7,6,R.ear),9.2,-8.2,-.3+f*.8,-.84,.88);SN.put(x,g('mo'+mo,20,20,10,4,z=>R.mouth(z,mo)),lx*.6,lk*.5)}
    else SN.put(x,g('head',44,44,22,24,R.head),0,0);
    SN.put(x,g('ey'+eyes,30,20,15,10,z=>R.eyes(z,eyes)),lx,lk);
    if(wear.moustache){const n=wear.moustache===true?1:min(5,max(1,wear.moustache|0));put(x,part('tool',q,'tache'+n,24,14,12,6,TACHE[n]),lx*.6,4.4,0,.86,.86)}
    if(wear.sock)put(x,part('tool',q,'sock',18,18,8,5,sock),1.4,5.4,.3,1,1);
    if(wear.hat&&HAT[wear.hat])put(x,part('tool',q,'hat'+wear.hat,54,48,24,34,HAT[wear.hat]),0,-2.4,0,.74,.74);x.restore()};
  const neck=(nx,ny)=>{const col=wear.scarf||(R.wag?'#2FA9AE':0);if(wear.bow){const b=wear.bow===true?'#D8344F':wear.bow;put(x,part('tool',q,'nbow'+b,18,12,9,6,z=>bowtie(z,b)),nx+1,ny+1.4,0,1,1)}else if(col)put(x,part('tool',q,'collar'+col,26,18,13,6,z=>collar(z,col,!wear.scarf)),nx,ny,0,1,1)};
  if(mode==='stand'){x.translate(0,jump);if(up){x.translate(3,-11);x.rotate(up);x.translate(0,9)}const dy=ly;
    for(const i of[1,3]){put(x,g(i===1?'pB':'pBb',18,18,7,4,i===1?R.pawF:R.pawB),(i===1?R.front:R.back)+2.2+lg[i],-R.leg+dy[i]+.0,-lg[i]*.02,1,1)}
    x.save();x.translate(0,by-R.hip);x.rotate(rot);x.scale(1,sy);x.translate(0,R.hip);put(x,g('tail',34,36,20,26,R.tail),R.tx+1.4,R.ty,tail,1,1);SN.put(x,g('body',36,30,18,24,R.body),0,0);x.restore();
    for(const i of[0,2])put(x,g(i===0?'pF':'pFb',18,18,7,4,i===0?R.pawF:R.pawB),(i===0?R.front:R.back)-1.6+lg[i],-R.leg+dy[i],-lg[i]*.02,1,1);
    const a=rot,nx=R.front+2,ny=-18;x.translate(0,by);neck(nx+1,ny+1+sin(a)*8);head(R.hx,R.hy+sin(a)*9)}
  else if(mode==='sit'){put(x,g('tail',34,36,20,26,R.tail),-7.4,-3.6,-.35+tail,1,1);x.save();x.scale(1,sy);SN.put(x,g('sit',36,30,18,24,R.sit),0,by);x.restore();
    if(an==='push'){const u=P.reach;put(x,g('pF',18,18,7,4,R.pawF),4.6,-12,-1.5*u-.1,1,1)}
    neck(0,-17.4+by);head(.8,(R.wag?-24:-22)+by-(sy-1)*20)}
  else{x.save();x.scale(1,sy);SN.put(x,g('curl',38,24,19,20,R.curl),0,0);x.restore();hr=.12;hy=0;head(-7,-7.4-(sy-1)*30)}
  x.restore()}
const sock=x=>{S(x,'M-3 -2.6H2.4L3 5.4C4.6 6.6 7 6.4 7.4 9C7.4 11.4 5 11.8 2.6 11.4C-1 11 -3.4 9 -3.2 5.4z',[-3.4,-2.6,11,14.4],'#8ED0D6',{lw:1,tex(){for(let i=0;i<5;i++)L(x,`M-5 ${i*2.6}H9`,'#F45F8A',1)}})};
const bowtie=(x,c)=>{for(const s of[-1,1])S(x,`M0 0L${s*5.6} -3.4Q${s*7} 0 ${s*5.6} 3.4z`,[s>0?0:-6.4,-3.4,6.4,6.8],c,{lw:.95});rr(x,-1.4,-1.7,2.8,3.4,1,lt(c,.15),INK,.85)};
const collar=(x,c,tag)=>{S(x,'M-7.4 -2.4Q0 1.6 7.4 -2.4L7.4 .8Q0 4.8 -7.4 .8z',[-7.4,-2.4,14.8,6],c,{lw:.95});if(tag){bead(x,.6,4.4,1.7,'#F2C14E')}else S(x,'M2 1.4L6 8L2.6 9L-.6 2.6z',[-.6,1.4,7,8],c,{lw:.95})};

/* a head that grows out of the neck: the lower edge is feathers without a line */
const nk=(x,d,end,b,c)=>{S(x,d+end,b,c,{line:0,dark:.12,under:0});L(x,d,INK,LW)};
/* ================= birds =================
   body, wing, tail, head (with beak), leg; measures from the ground */
const beak=(x,X,Y,l,h,c)=>S(x,`M${X} ${Y-h}Q${X+l*.7} ${Y-h*.8} ${X+l} ${Y+h*.3}Q${X+l*.4} ${Y+h} ${X} ${Y+h*.8}z`,[X,Y-h,l,2*h],c,{lw:.9});
const birdLeg=(c,l)=>x=>{L(x,`M0 -1V${l-1}M0 ${l-1}L3.4 ${l}M0 ${l-1}L-1.8 ${l}M0 ${l-1}L1 ${l+.4}`,INK,2.3);L(x,`M0 -1V${l-1}M0 ${l-1}L3.4 ${l}M0 ${l-1}L-1.8 ${l}M0 ${l-1}L1 ${l+.4}`,c,1.1)};
function hen(o){const c=o.c;return{H:26,nc:o.h||c,leg:6,lc:'#E8912D',lx:[-1.6,2.6],hx:7.4,hy:-18,wx:-1,wy:-12,tx:-8.6,ty:-13,k:o.k||.92,w:.72,
  tail(x){for(const[a,l]of o.tail||[[-.9,9],[-.45,11],[0,10]]){x.save();x.rotate(a);S(x,`M2 2C-2 0 -4 ${-l*.6} -1.6 ${-l}C1.6 ${-l*.9} 4 ${-l*.4} 4 1z`,[-4,-l,8,l+2],o.t||dk(c,.2),{lw:1});x.restore()}},
  body(x){S(x,'M-10 -13C-10 -8 -6.4 -4.6 0 -4.6C6.4 -4.6 10 -8 10.4 -13C10.6 -17 8 -19 5.4 -18C2 -13 -4 -15 -10 -13z',[-10,-19,20.6,14.4],c,{tex(){const R=SN.rng(o.seed||2);for(let i=0;i<22;i++){const a=R()*18-8,b=-14+R()*9;path(x,`M${a-1.3} ${b}q1.3 1.7 2.6 0`,null,o.speck||'rgba(255,240,215,.45)',.7)}if(o.bib)F(x,'M4 -18C3 -12 5 -8 8 -7L11 -12V-19z',o.bib)}})},
  wing(x){S(x,'M-6 -2C-3 -4.4 4 -4 5 -.6C4.4 3 0 4.4 -3 4L-6.4 5.4L-6.2 3L-8.6 2.6L-7.4 .6z',[-8.6,-4,13.6,9.4],mix(c,'#fff3d6',.12),{lw:.95});L(x,'M-4 1Q0 2.4 3 .6M-4.6 -.6Q-1 .4 2.4 -1',alpha(dk(c,.5),.5),.6)},
  head(x){if(o.crest)o.crest(x);else S(x,'M-3.4 -4C-4.4 -7.4 -2.2 -7.6 -1.6 -6C-1.4 -8.8 1 -8.8 1.2 -6.4C2.2 -8 4.2 -7 3.4 -4z',[-4,-8.4,8,4.6],'#E4475D',{lw:.9});
    S(x,'M2.6 1.6C2 4 2.4 5.6 3.6 5.6C4.8 5.4 4.8 3.4 4.2 1.4z',[2,1.4,3,4.4],'#E4475D',{lw:.75});nk(x,'M-5.4 7.4C-4.4 6.2 -3.8 5.4 -4 4C-5.4 0 -4.6 -4.8 0 -5C4 -5 5.4 -1.6 4.4 1.4C3.6 3.4 3.4 5 4 7','L2.6 9L1 7.4L-.8 9.4L-2.6 7.6L-4.2 9z',[-5.4,-5,10.4,14],o.h||c);beak(x,3.9,-.4,4,1.5,'#F2B632');if(o.face)o.face(x)},
  eye:[1.4,-1.4,o.lash]}}
const BIRD={
  hen1:hen({c:'#3E3850',seed:1,speck:'rgba(242,193,78,.75)',t:'#2FA9AE',h:'#3E3850',bib:'#F2C14E',crest(x){S(x,'M-4 -3.4L-4.4 -7.6L-1.8 -5.6L0 -8.6L1.8 -5.6L4.4 -7.6L4 -3.4z',[-4.4,-8.6,8.8,5.2],'#F2C14E',{lw:.9});bead(x,0,-8.6,.7,'#E4475D')},face(x){L(x,'M-.4 -1.4L-3.4 -.6M.2 -3.2Q1.6 -4 3 -3','#8ED0D6',.7)}}),
  hen2:hen({c:'#F7E3C8',seed:2,speck:'rgba(200,120,80,.35)',tail:[[-1.2,12],[-.75,14.6],[-.3,15],[.15,13]],t:'#E9A8B4',crest(x){puffs(x,-3,-5.8,3,-5.8,3,2.3,'#F7C6D3',.3)},face(x){for(let i=0;i<4;i++)bead(x,-3+i*2.2,6+(i%3?.5:0),.8,'#FFFDF8')}}),
  hen3:hen({c:'#B5653C',seed:3,k:1.06,speck:'rgba(255,240,215,.75)',bib:'#D98A5A'}),
  hen4:hen({c:'#FBFBFF',seed:4,speck:'rgba(120,150,210,.35)',t:'#CFE0F4',crest(x){S(x,'M-3.4 -4C-4.4 -7.4 -2.2 -7.6 -1.6 -6C-1.4 -8.8 1 -8.8 1.2 -6.4C2.2 -8 4.2 -7 3.4 -4z',[-4,-8.4,8,4.6],'#F07F8E',{lw:.9});flower(x,-3.6,-3.4,1.5,'#8CCBEA','#fff',6)}}),
  hen5:hen({c:'#D9A05C',seed:5,k:.86,speck:'rgba(140,80,40,.3)'}),
  oscar:{H:30,nc:'#4FAE5B',nr:6,k:.95,leg:3.4,lc:'#8A8494',lx:[-1.4,2.2],hx:3,hy:-20.4,wx:-2.6,wy:-12,tx:-4,ty:-6,w:.55,upright:1,talks:1,
    tail(x){for(const[a,c,l]of[[.36,'#3F7FC4',15],[.16,'#E4475D',17],[-.04,'#3E9A56',14]]){x.save();x.rotate(a);S(x,`M-2.4 0L-1.6 ${l}Q0 ${l+1.6} 1.6 ${l}L2.4 0z`,[-2.4,0,4.8,l+1],c,{lw:.95});x.restore()}},
    body(x){S(x,'M-5 -18C-8 -13 -7.6 -7 -4.4 -4.4C-1 -2.4 4 -2.8 6.4 -6.4C8.4 -10.4 7.4 -15 5.4 -18z',[-8,-18,16,15.4],'#4FAE5B',{tex(){F(x,'M6 -18C3 -14 2.4 -8 4.4 -4C8 -6 9 -12 6 -18z','#FFD95E');for(let i=0;i<9;i++)path(x,`M${3.4+(i%3)*1.6} ${-14+(i/3|0)*3}q.8 1 1.6 0`,null,'rgba(200,130,20,.5)',.5)}})},
    wing(x){S(x,'M2 -5C4.6 -2 4 4 .6 8.6C-1.6 10.6 -4 10 -4 7.4C-5.4 3 -4 -2.6 2 -5z',[-5,-5,9.4,15],'#3E9A56',{lw:1.05});F(x,'M-3.6 5.4C-3.4 8.6 -1.6 9.6 .2 8L2 5z','#3F7FC4');F(x,'M-4 2.4L-3.6 5.4L2.2 4.8L3.2 1.8z','#FFD95E');L(x,'M-2.6 1Q-2.4 5 -1 8M.4 0Q.6 4 .2 6.6',alpha(INK,.4),.5)},
    head(x){for(const[a,c]of[[-.7,'#FFD95E'],[-.35,'#F07F5A'],[0,'#FFD95E']]){x.save();x.translate(-1.4,-5.6);x.rotate(a);S(x,'M-1.2 1C-1.8 -3 -.6 -6 .6 -6.4C1.6 -4 1.6 -1 1.2 1z',[-1.6,-6.4,3.2,7.4],c,{lw:.8});x.restore()}
      nk(x,'M-6 5.4C-7.4 -.6 -5.6 -6.4 0 -6.6C5.6 -6.6 7 -2.4 6.2 1.4C5.8 3.4 6 4.2 6.2 5','L4.4 7L2.6 5.6L.6 7.6L-1.6 5.8L-4 7.4z',[-7,-6.6,14,14],'#4FAE5B');el(x,1.8,-.4,3.6,3.7,'#FFFDF4');el(x,-1.6,3,1.8,1.2,'rgba(240,90,90,.4)');
      S(x,'M4.6 -2.8C8.4 -3.6 10.6 -.4 9.4 4C8.6 3 7.4 2.2 5 2z',[4.6,-3.4,6,7.4],'#4A4258',{lw:.95});L(x,'M6 -1.6Q7.8 -1.8 8.6 0','rgba(255,255,255,.6)',.6)},
    jaw(x){S(x,'M0 0Q2.6 -.4 3.6 .8Q2.4 2.8 .2 2.4z',[0,-.4,3.6,3],'#5E5470',{lw:.8})},jx:5,jy:2.4,eye:[2.2,-.6,0,1.5]},
  bosun:{H:34,peck:.5,nc:'#FFFFFF',nr:5.6,k:1.05,leg:6.4,lc:'#F2A03C',lx:[-1.4,3],hx:7,hy:-22.4,wx:-2,wy:-13.4,tx:-10,ty:-11,w:.8,talks:1,sway:1,
    tail(x){S(x,'M4 -3L-6.4 -2.4L-5 0L-7 2L3.4 3z',[-7,-3,11,6],'#3A3A50',{lw:1})},
    body(x){S(x,'M-11.4 -12C-10 -7 -5 -5 1 -5.2C8 -5.4 11 -10 10.6 -15.4C10.4 -19 10.6 -21 11 -22.6L3 -22.6C2.6 -18 0 -16.4 -4 -15.6C-7 -15 -10 -14 -11.4 -12z',[-11.4,-22.6,22.4,17.6],'#FFFFFF',{dark:.2})},
    wing(x){S(x,'M7 -3C3 -5.4 -4 -4.4 -8 -1C-11 1.4 -14 2 -15 3.6C-10 5.6 -2 5.4 3 3C6 1.4 8 -.6 7 -3z',[-15,-5,22,10.4],'#B4BFD0',{lw:1.05});F(x,'M-15 3.6C-12 2.2 -10.4 1.4 -8.6 -.4L-5.6 4.4C-9 5 -12 4.8 -15 3.6z','#3A3A50');L(x,'M-5 1.6Q0 2.6 4 0',alpha('#5B6480',.7),.6)},
    head(x){nk(x,'M-6.2 7C-5.8 6.4 -5.6 5.6 -5.8 4.6C-7.4 0 -5.6 -6.4 0 -6.6C5.4 -6.6 7.2 -2 6 2C5.4 3.8 5.6 5.4 6 6.6','L4 9L2 7.2L0 9.4L-2 7.4L-4.4 9.2z',[-7,-6.6,14,16],'#FFFFFF');L(x,'M-6.4 -3.6L6 -3',INK,1.1);S(x,'M-2.4 -3.4C-2.6 .6 -1.4 2 .2 1.8C1.8 1.6 2.4 -.4 2.2 -3.2z',[-2.6,-3.4,5,5.4],'#3A3550',{lw:.7});
      S(x,'M4.6 -1C8 -1.6 12 -1 14.4 1C15.4 2 15.2 4.4 14 5C13.6 3.4 12.4 2.6 10.6 2.4L4.6 2.2z',[4.6,-1.4,10.8,6.4],'#F2B632',{lw:1});F(x,'M11.4 2L13.4 2.4L13.2 3.6z','#D8344F')},
    jaw(x){S(x,'M0 0L6.4 .6Q5.6 2.4 0 2z',[0,0,6.4,2.4],'#D9942A',{lw:.85})},jx:5,jy:2.2,eye:[4.2,-1.4,0,1.35,1]}
};
const beye=(x,E,st)=>{const r=E[3]||1.25;if(st==='shut')L(x,`M${-r} 0Q0 ${r} ${r} 0`,INK,.9);else if(st==='wide'){el(x,0,0,r*1.35,r*1.35,'#fff',INK,.75);el(x,.1,.1,r*.45,r*.45,INK)}else{el(x,0,0,r,r*1.15,'#2b1026');el(x,-r*.3,-r*.4,r*.42,r*.36,'#fff');if(E[4])L(x,`M${-r*1.3} ${-r*1.4}L${r*1.4} ${-r*.8}`,INK,1.1)}if(E[2]&&st!=='wide')L(x,`M${r} ${-r*.4}l1.1 -.9M${r*.7} ${-r}l.8 -1.1`,INK,.55)};
function bird(x,who,X,Y,o){const R=BIRD[who],t=o.t!=null?o.t:o.clock!=null?o.clock:now(),tt=t+off(who),k=(o.k||1)*(R.k||1),dir=o.dir<0?-1:1,M=x.getTransform(),q=tierOf(hypot(M.a,M.b)*k),ph=(o.ph||0)/(R.k||1),an=o.anim||'idle',g=(key,w,h,ax,ay,f)=>part(who,q,key,w,h,ax,ay,f),wear=o.wear||NONE;
  const c=ph*1.6,go=an==='walk'||an==='run',s=sin(c);let up=0,rot=0,hx=0,hy=0,hr=0,wing=0,wsy=1,eyes='open',open=0,sy=1+.014*sin(tt*2.6),sit=0;const f=[0,0],fy=[0,0];
  if(go){const d=.5,len=44/1.6*d;for(const i of[0,1]){const u=((c/TAU+i*.5)%1+1)%1;if(u<d)f[i]=len*(.5-u/d);else{const v=(u-d)/(1-d);f[i]=len*(sm(v)-.5);fy[i]=-2.6*sin(v*PI)}}up=-.8*abs(cos(c));const j=((c/PI)%1+1)%1;hx=2.6*(j<.3?j/.3:1-(j-.3)/.7)-1;if(R.sway)rot=.07*s;if(an==='run'){wing=.8+.6*sin(tt*30);rot+=.16;up-=1}}
  else if(an==='fly'||an==='jump'||an==='shake'){wing=an==='shake'?.5+.5*sin(tt*30):1.5+.9*sin(tt*16);up=an==='shake'?0:-6-2.4*sin(tt*16+1);rot=R.upright?-.1:-.12;if(an!=='shake'){f[0]=f[1]=-2;fy[0]=fy[1]=-3-6}if(an==='jump'){const u=o.p||(tt%1);up=-22*4*u*(1-u);fy[0]=fy[1]=up}open=1}
  else if(an==='eat'||an==='push'){const j=abs(sin(tt*7));hx=1+2*j;hy=1.5+1.5*j;hr=.12;rot=R.upright?1.15:(R.peck||.8)+.12*j}
  else if(an==='sleep'){sit=1;hy=3;hx=-3;hr=.2;eyes='shut';sy=1+.03*sin(tt*1.6)}
  else if(an==='sit'){sit=1}
  else if(an==='talk'){open=.5+.5*sin(tt*20);hr=.12*sin(tt*7);hy=-abs(sin(tt*7));wing=.2*abs(sin(tt*7))}
  else if(an==='freeze'){eyes='wide';wing=.8}
  else{const j=tt%4;hr=j<.5?.35:j<1.1?-.2:0;hy=.4*sin(tt*2.6)}
  if(o.p&&an==='talk')open=.5+.5*sin(tt*20);if(eyes==='open'&&(tt%3.6)<.1)eyes='shut';if(o.face==='o')eyes='wide';
  if(o.shadow!==false)SN.put(x,shadow(),X,Y,{sx:k*(R.w||.8),sy:k*.55,a:1+min(0,up)*.02});
  x.save();x.translate(X,Y);x.scale(k*dir,k);const l=sit?0:R.leg;
  if(!sit)for(const i of[1,0])put(x,g('leg',12,R.leg+8,5,4,birdLeg(R.lc,R.leg)),R.lx[i]+f[i],-R.leg+fy[i]+(i?-.6:0),fy[i]<-6?.6:0,1,1);
  x.translate(0,up+R.leg-l);x.translate(0,-9);x.rotate(rot);x.scale(1,sy);x.translate(0,9);
  put(x,g('tail',44,44,22,22,R.tail),R.tx,R.ty,.06*sin(tt*2)-(R.upright?0:wing*.12),1,1);
  if(wing>.6)put(x,g('wing',36,28,20,12,R.wing),R.wx+2,R.wy-1,wing*.9,1,1);
  SN.put(x,g('body',34,34,17,28,R.body),0,0);
  put(x,g('wing',36,28,20,12,R.wing),R.wx,R.wy,R.upright?wing*1.1:wing*.85,1,1);
  const bxx=R.nx==null?R.hx-1.6:R.nx,byy=R.ny||R.hy+7,qx=R.hx+hx-sin(hr)*-3-bxx,qy=R.hy+hy+cos(hr)*3-byy,nl=hypot(qx,qy);
  if(nl>4.6)put(x,g('neck',26,20,8,10,z=>{const d=R.nr||4.6;S(z,`M0 ${-d}H10V${d*.92}H0A${d} ${d} 0 0 1 0 ${-d}z`,[-d,-d,14,2*d],R.nc,{line:0,rim:0,under:0,dark:.14});L(z,`M0 ${-d}H10M10 ${d*.92}H0`,INK,LW)}),bxx,byy,Math.atan2(qy,qx),nl/10,1);
  x.save();x.translate(R.hx+hx,R.hy+hy);x.rotate(hr);if(R.jaw)put(x,g('jaw',14,10,4,4,R.jaw),R.jx,R.jy,.12+open*.42,1,1);SN.put(x,g('head',40,36,18,18,R.head),0,0);put(x,g('ey'+eyes,12,12,6,6,z=>beye(z,R.eye,eyes)),R.eye[0],R.eye[1],0,1,1);
  if(wear.hat&&HAT[wear.hat])put(x,part('tool',q,'hat'+wear.hat,54,48,24,34,HAT[wear.hat]),0,-1.4,0,.46,.46);if(wear.moustache)put(x,part('tool',q,'tache1',24,14,12,6,TACHE[1]),4,3.4,0,.5,.5);x.restore();x.restore()}

/* ================= fish ================= */
const FISH={fish1:['#F07F5A','#FFF1DA',1],fish2:['#5C9BD8','#FFE27F',.85],fish3:['#F2C14E','#E4475D',.7],fish4:['#9A7BC4','#8ED0D6',1.1]};
function fish(x,who,X,Y,o){const f=FISH[who]||FISH.fish1,t=(o.t!=null?o.t:o.clock!=null?o.clock:now())+off(who),k=(o.k||1)*f[2],dir=o.dir<0?-1:1,M=x.getTransform(),q=tierOf(hypot(M.a,M.b)*k),w=sin(t*(o.anim==='run'?16:6));
  x.save();x.translate(X,Y+sin(t*1.7)*1.4);x.scale(k*dir,k);x.rotate(.05*w);
  put(x,part(who,q,'tail',16,18,13,9,z=>S(z,'M1 0C-3 -2 -7 -7 -10 -6.4C-8.4 -2 -8.4 2 -10 6.4C-7 7 -3 2 1 0z',[-10,-7,11,14],f[1],{lw:1})),-6.6,0,0,1-.35*abs(w),1);
  SN.put(x,part(who,q,'body',30,24,15,12,z=>{S(z,'M-3 -5Q1 -10.4 5 -5.4z',[-3,-9,8,4],f[1],{lw:.95});S(z,'M-8 0C-5 -6.4 3 -7.6 8 -4C10.6 -2 11 1.6 8.6 4C3 7.4 -5 6 -8 0z',[-8,-7,19,14],f[0],{tex(){for(const a of[-3,1.4])path(z,`M${a} -8Q${a+2.4} 0 ${a} 8`,null,f[1],1.8);for(let i=0;i<8;i++)path(z,`M${-5+(i%4)*2.4} ${-2+(i>>2)*3}q1 1.2 0 2.2`,null,'rgba(255,255,255,.35)',.5)}});el(z,6,-1.6,1.9,2.1,'#fff',INK,.7);el(z,6.4,-1.4,.95,1.2,'#2b1026');el(z,6.1,-1.9,.35,.4,'#fff');L(z,'M9.2 1.6Q8 2.6 7 2.2',INK,.8);el(z,4.4,2,1.2,.7,'rgba(255,98,112,.45)')}),0,0);
  put(x,part(who,q,'fin',12,12,8,3,z=>S(z,'M1 -1C-2 0 -5 2 -5.4 5C-2.4 5.6 1.4 3 2 0z',[-5.4,-1,7.4,6.4],f[1],{lw:.9})),1.4,2,.3*w,1,1);x.restore()}

/* ================= the robot: Quiet, later Arkasha ================= */
function robot(x,who,X,Y,o){const t=(o.t!=null?o.t:o.clock!=null?o.clock:now()),k=o.k||1,dir=o.dir<0?-1:1,M=x.getTransform(),q=tierOf(hypot(M.a,M.b)*k),an=o.anim||'idle',home=who==='arkasha',wear=o.wear||NONE,go=an==='walk'||an==='run'||an==='angry',mad=an==='angry'||o.face==='angry',
    jig=go?.35*sin(t*(mad?46:24)):0,face=an==='sleep'||o.face==='sleep'?'sleep':an==='freeze'?'o':mad?'angry':o.face==='joy'||o.face==='love'?'joy':o.face==='o'?'o':(t%4.3)<.13?'blink':'smile';
  const g=(key,w,h,ax,ay,f)=>part('robot',q,key,w,h,ax,ay,f);
  if(o.shadow!==false)SN.put(x,shadow(),X,Y+.4,{sx:k*.98,sy:k*.8});x.save();x.translate(X+(go?jig*.5:0),Y+(go?abs(jig)*-.5:0));x.scale(k*dir,k);
  /* brushes turn at both front corners */
  for(const s of[-1,1])put(x,g('brush',14,14,7,7,z=>{for(let i=0;i<5;i++){const a=i*TAU/5;L(z,`M0 0L${cos(a)*5.4} ${sin(a)*5.4}`,INK,1.5);L(z,`M0 0L${cos(a)*5.2} ${sin(a)*5.2}`,'#8ED0D6',.7)}el(z,0,0,1.3,1.3,'#5E6880',INK,.6)}),s*11.4,-1.6,go?t*14*s:.4*s,1,.42);
  SN.put(x,g('shell',40,30,20,24,z=>{S(z,'M-14.6 -7.4C-14.6 -2.6 -10 0 0 0C10 0 14.6 -2.6 14.6 -7.4z',[-14.6,-7.6,29.2,7.6],'#5E6880',{});S(z,'M-15 -8.6C-15 -3.4 -9.4 -2.2 0 -2.2C9.4 -2.2 15 -3.4 15 -8.6z',[-15,-8.6,30,6.4],'#AEB9CA',{lw:1});
    S(z,'M-15 -8.8C-15 -14.6 -8.6 -17.6 0 -17.6C8.6 -17.6 15 -14.6 15 -8.8C15 -4.6 8.6 -3.4 0 -3.4C-8.6 -3.4 -15 -4.6 -15 -8.8z',[-15,-17.6,30,14.2],'#F4F6FA',{dark:.18,fill:rad(z,-5,-14,24,[0,'#fff'],[.6,'#EEF1F6'],[1,'#B4BCD4'])});
    S(z,'M-6 -16.4C-6 -19.8 6 -19.8 6 -16.4C6 -15.2 -6 -15.2 -6 -16.4z',[-6,-19.4,12,4.4],'#D7DEE6',{lw:.95});
    S(z,'M-10.6 -10C-10.6 -13.4 -6 -14.4 0 -14.4C6 -14.4 10.6 -13.4 10.6 -10C10.6 -6 6 -5 0 -5C-6 -5 -10.6 -6 -10.6 -10z',[-10.6,-14.4,21.2,9.4],'#2E2A48',{lw:1,rim:.3,under:0});L(z,'M-8.6 -11.6Q-7 -13.2 -3 -13.4','rgba(255,255,255,.45)',.8)}),0,0);
  const c=mad?'#FF7A6A':'#8FF0E4';SN.put(x,g('face'+face,26,16,13,8,z=>{const E=(d,w=1.3)=>{soft(z,d,c,2.4,.4);L(z,d,c,w)};
    if(face==='smile'||face==='o'){for(const s of[-1,1]){el(z,s*4,-.4,1.5,2,alpha(c,.3));el(z,s*4,-.4,1.05,1.6,c)}if(face==='o')el(z,0,2,1,1.1,null,c,.9);else E('M-1.6 1.7Q0 3 1.6 1.7',.9)}else if(face==='joy')E('M-5.6 .6Q-4 -2.4 -2.4 .6M2.4 .6Q4 -2.4 5.6 .6M-1.6 1.7Q0 3.2 1.6 1.7',1);else if(face==='angry')E('M-6 -2.4L-2.4 -.6M6 -2.4L2.4 -.6M-2 2.6Q0 1 2 2.6',1.2);else E('M-5.4 0H-2.6M2.6 0H5.4M-1 2.2H1',1)}),dir*.4+(o.look?o.look[0]*dir*.8:0),-9.6);
  if(face==='joy')for(const s of[-1,1])el(x,s*7.6,-7.2,1.5,.8,'rgba(255,120,150,.75)');
  el(x,0,-17.4,1,.7,mad?'#FF5A5A':(t%2)<1?'#8FF0A8':'#4FA868');
  if(home||wear.bow){const b=typeof wear.bow==='string'?wear.bow:'#D8344F';put(x,part('tool',q,'nbow'+b,18,12,9,6,z=>bowtie(z,b)),0,-2.6,0,.95,.95)}
  if(wear.moustache)put(x,part('tool',q,'tache1',24,14,12,6,TACHE[1]),0,-6.6,0,.6,.6);if(wear.hat&&HAT[wear.hat])put(x,part('tool',q,'hat'+wear.hat,54,48,24,34,HAT[wear.hat]),0,-9.4,0,.72,.72);x.restore()}

const kind=w=>Q[w]?quad:BIRD[w]?bird:FISH[w]?fish:w==='robot'||w==='arkasha'?robot:null;
/* words that only people know, said to an animal */
const BOX={},BLANK={k:1,dir:1,ph:0,p:0,t:null,clock:null,wear:null,face:null,look:null,id:null,shadow:true},SAME={
  quad:{carry:'walk',tiptoe:'walk',cheer:'wag',clap:'wag',dance:'wag',wave:'wag',kneel:'push',wipe:'push',doze:'sleep',inbed:'sleep',faint:'sleep',shiver:'shake'},
  bird:{climb:'walk',carry:'walk',tiptoe:'walk',cheer:'fly',clap:'fly',dance:'talk',wave:'fly',shout:'talk',doze:'sleep',inbed:'sleep',kneel:'eat',shiver:'shake'},
  robot:{climb:'walk',mop:'walk',wipe:'walk',sweep:'walk',carry:'walk',tiptoe:'walk',doze:'sleep'}};
const NAME={hen:'hen5',kitten:'kitten1',fish:'fish1',quiet:'robot',gull:'bosun',parrot:'oscar',dog:'biscuit'};
SN.animals={names:[...Object.keys(Q),...Object.keys(BIRD),...Object.keys(FISH),'robot','arkasha'],
  /* what each kind can act; anything else looks like idle */
  anims:{quad:'idle walk run sit sleep push ride jump shake eat freeze climb wag talk'.split(' '),bird:'idle walk run sit sleep push jump shake eat fly talk freeze'.split(' '),robot:'idle walk run sleep angry freeze'.split(' ')},
  is:w=>!!kind(NAME[w]||w),
  H:w=>{w=NAME[w]||w;return Q[w]?Q[w].H:BIRD[w]?BIRD[w].H:FISH[w]?12:20},
  draw(x,who,X,Y,o){const w=NAME[who]||who,f=kind(w)||quad,n=o&&SAME[f===quad?'quad':f===bird?'bird':'robot'][o.anim];
    if(!n)f(x,kind(w)?w:'biscuit',X,Y,o||NONE);else{Object.assign(BOX,BLANK,o);BOX.anim=n;f(x,w,X,Y,BOX)}},
  portrait(cv,who,o={}){const x=cv.getContext('2d'),h=cv.height,H=SN.animals.H(who),k=(o.k||1)*h/(H*1.16);x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,cv.width,h);SN.animals.draw(x,who,cv.width/2,h*.96,{shadow:false,t:1,...o,k})}};
})(globalThis.SN=globalThis.SN||{});
