/* Every screen that is not the game itself: title, clock, day card, evening paper, room, postcards, shop,
   album, pause, settings, tips. They only show and ask; what happens next is decided in main.js (SN.flow).

   SN.screens.<name>(...)   opens it; hide() closes whatever is open
   SN.screens.draw(x,clock) paints what lies on the big canvas behind the title and the room
   Dasha's room: SN.home.room(x,save,{clock}) paints 400 x 620 units, hung from the top edge of the phone. The drawer with
   the buttons covers everything below y 400 on the smallest phone and below 640 on the tallest: keep what matters above. */
(function(SN){'use strict';
const U=SN.ui,{el,canvas,icon,btn,skin,bin,time,drawIcon}=U,K=SN.kit,{lin,rad,path,rd,rr,soft,contact,inside,grain,shape,metal}=K,oval=K.el,al=SN.alpha,dk=SN.dk,lt=SN.lt,mix=SN.mix,T=SN.t,clamp=SN.clamp;
const INK='#4A1F3D',root=document.getElementById('screen'),d=()=>SN.save.d,fx=(n,o)=>SN.audio.fx(n,o),L=()=>SN.lang==='en'?1:0;
const chapterOf=s=>s.ch||1,half=id=>/h$/.test(id);

/* ================= opening and closing ================= */
let cur=null,timers=[];
const after=(ms,f)=>timers.push(setTimeout(f,ms));
/* A page after a page, a card after a card: the new one stands there in the same frame and the old one is gone. If one faded while
   the other appeared, the bright picture behind would shine through both for a moment. A page over anything else fades in over what is there */
const kind=c=>c&&(/\b(full|dim)\b/.exec(c)||[])[0];
function hide(next){for(const t of timers)clearTimeout(t);timers=[];const o=cur,k=kind(next);cur=null;if(!o)return;if(k&&k===kind(o.className))return bin(o);o.classList.add('out');if(k==='full')o.classList.add('under');
  for(const e of o.querySelectorAll('[id]'))e.removeAttribute('id');o.inert=true;setTimeout(()=>bin(o),SN.calm?0:k==='full'?320:210)}
function open(name,cls){const k=kind(cls),stay=k&&cur&&k===kind(cur.className);hide(cls);cur=el('div','scr '+cls+(stay?' stay':''));cur.dataset.name=name;root.append(cur);return cur}
/* pictures on a page: those in sight are there from the first frame, the others follow one by one */
function gallery(p,l){const from=p.scrollTop,to=from+(p.clientHeight||900);let i=0;for(const[e,paint]of l)if(e.offsetTop<to&&e.offsetTop+e.offsetHeight>from)paint();else after(60*++i,paint)}
/* full screens have a coloured ground that runs under everything */
function page(name,title,ground,o){const s=open(name,'full');skin(s,ground,o||{});const t=el('div','top',s);el('h2','',t,title);const p=el('div','page',s);p.head=t;return p}
const purse=parent=>{const p=el('div','purse',parent);skin(p,'tag');p.append(icon('coin',28));p.n=el('b','',p,d().coins);return p};
function foot(back,tabs,now,go){const f=el('div','foot2',cur);skin(f,'plank',{flat:1});f.append(btn('',back,{cls:'back',icon:'arrow',px:26,say:T('ui.btn.back'),id:'bBack'}));f.firstElementChild.nextElementSibling.querySelector('.ic').style.transform='rotate(90deg)';
  for(const[k,l]of tabs||[])f.append(btn(l,()=>k!==now&&go(k),{cls:k===now?'on':'',id:'tab-'+k}));return f}
const face=(who,f,px,o)=>{const[c]=canvas(px,px,null,'face');if(SN.animals&&SN.animals.portrait&&SN.tune.H[who]<30&&who!=='coco'){SN.animals.portrait(c,who,{face:f})}else if(ICON_OF[who]&&!(SN.cast.rig&&SN.cast.rig[who])){const x=c.getContext('2d');drawIcon(x,ICON_OF[who],px/2,px/2,px*.8)}else SN.cast.portrait(c,who,Object.assign({face:f,outfit:{kerchief:d().kerchief}},o));return c};
const ICON_OF={baron:'cat',biscuit:'dog',oscar:'parrot',bosun:'gull',peace:'panel',robot:'robot',letter:'letter',telegram:'letter',tv:'onair',moustache:'mous2',tree:'tree'};
const COL={gloria:'#C2304A',rex:'#B4641A',max:'#25804A',ruby:'#7B4FA8',coco:'#2B8A6E',dasha:'#C2305F',tim:'#54703F',violetta:'#5B3A8C',zoya:'#A63A3F',captain:'#2E4A78',raisa:'#34495E',baron:'#5E6480'};

/* ================= signs that nobody else paints ================= */
const S1=(x,p,b,c,o)=>shape(x,p,b[0],b[1],b[2],b[3],{col:c,ink:1,lw:1.35,...o}),ln=(x,p,c=INK,w=1)=>path(x,p,null,c,w),B=()=>SN.items.brush;
const sock=(x,c,pat)=>{const p='M-4.4 -9H3.6V.6Q8.8 1 8.6 5Q8.4 8.6 3.6 8.6H-1.6Q-5 8.4 -4.6 4z';S1(x,p,[-5,-9,14,18],c,{side:true});inside(x,p,()=>{if(pat==='stripe')for(let i=-8;i<9;i+=3.4){x.fillStyle='rgba(255,250,235,.9)';x.fillRect(-6,i,16,1.5)}if(pat==='spot')for(const[a,b]of[[-2.6,-5],[1.6,-3],[-2.4,0],[1.8,2],[-1.6,5],[5.6,5]])oval(x,a,b,1.1,1.1,'#FFF6E6');if(pat==='gloss')soft(x,'M-2 -8V4','#fff',3,.8);if(pat==='felt')ln(x,'M-4 3h12M-1 -8v11','rgba(74,31,61,.35)',.8);if(pat==='bite')for(const[a,b]of[[3.8,-4],[3.8,-1.4]])oval(x,a,b,1.4,1,'#E9DFF0')});ln(x,p,INK,1.35);ln(x,'M-4.4 -6.4H3.6',INK,.9)};
const MORE={
  geran:x=>{S1(x,'M-5 1H5L3.6 9H-3.6z',[-5,1,10,8],'#D9774A');for(const[a,b]of[[-5.4,-1],[5.4,-1],[0,0],[-3,-3],[3.4,-3]])oval(x,a,b,3.4,2.4,'#5AA85C',INK,1);for(const[a,b]of[[-3.6,-6.4],[3,-7],[0,-4.6]]){for(let i=0;i<5;i++){const t=i*1.257;oval(x,a+Math.cos(t)*1.7,b+Math.sin(t)*1.7,1.5,1.5,'#E9425E',INK,.5)}oval(x,a,b,1,1,'#FFE08A')}},
  radio:x=>{ln(x,'M3 -6L7.4 -10',INK,1.2);S1(x,rd(-9.4,-6,18.8,13.6,3),[-9.4,-6,18.8,13.6],'#C4683F');K.rr(x,-7.4,-3.8,9.4,9,1.6,'#F6DDB0',INK,1);for(const y of[-1.8,.6,3])ln(x,`M-6 ${y}H.6`,'#A9763E',.9);oval(x,5.6,-.8,2.4,2.4,'#FFF6E6',INK,1);ln(x,'M5.6 -.8l1 -1.4',INK,.9);oval(x,5.6,4.6,1.1,1.1,'#FFC936',INK,.8)},
  cuckoo:x=>{for(const a of[-2.6,2.6]){ln(x,`M${a} 5V9`,INK,.9);S1(x,rd(a-1.1,7.4,2.2,3,1),[a-1,7,2,3],'#8E5A38',{lw:.8,under:0})}S1(x,'M-6.6 -3H6.6V6H-6.6z',[-7,-3,14,9],'#C98350');S1(x,'M0 -10L9.6 -2L7 -1L0 -6.6L-7 -1L-9.6 -2z',[-9.6,-10,19,9],'#8E4E30',{under:0});oval(x,0,1.8,3.6,3.6,'#FFFDF6',INK,1);ln(x,'M0 -.4V1.8L1.6 3',INK,.9);oval(x,0,-4.6,1.3,1.5,'#4A2A38')},
  rocker:x=>{ln(x,'M-8 8.6Q0 11 9 6',INK,3);ln(x,'M-8 8.6Q0 11 9 6','#C98350',1.4);ln(x,'M-4 2V8.8M5 2V8',INK,2.4);S1(x,'M-7 -9.4Q-4 -10.6 -2.6 -9L-1.6 .4H-5.6z',[-7,-10,6,10],'#D9925A');S1(x,rd(-5.6,-.4,12.4,4,1.6),[-5.6,0,12,4],'#F45F8A',{under:.1});ln(x,'M-2 -4H6.4V0',INK,2.2);ln(x,'M-2 -4H6.4','#D9925A',.9)},
  sewing:x=>{S1(x,rd(-9.4,4.6,18.8,4.4,1.2),[-9.4,4.6,18.8,4.4],'#C98350');S1(x,'M-7.4 4.6V-3Q-7.4 -7 -3 -7H7V-3H1.4Q1 -.6 1.4 4.6z',[-7.4,-7,15,12],'#3E4657',{light:.35});ln(x,'M5 -3V3.6',INK,1.4);oval(x,8.4,-4.6,2,3,'#D9A441',INK,1);ln(x,'M-5 -4.6H3','#FFC936',1);K.rr(x,-1.8,-10,3.6,3,.6,'#F45F8A',INK,.9)},
  catbed:x=>{S1(x,'M-10 2Q-10 9 0 9T10 2Q10 -2 0 -2T-10 2z',[-10,-2,20,11],'#8A6FB8');oval(x,0,1.6,7.4,3,'#FFE3EC',INK,1);x.save();x.translate(0,-3.4);x.scale(.56,.56);SN.items.ICONS.cat(x);x.restore()},
  wall:x=>{for(const[X,Y,w,h,c]of[[-9,-9,9,8,'#A9DDEB'],[1.6,-8,7.4,9.6,'#F7C6D3'],[-7,.8,7,8,'#F6DFA0'],[2,3.4,7,5.6,'#BFE0B0']]){S1(x,rd(X,Y,w,h,.8),[X,Y,w,h],'#C98350',{under:0,lw:1.1});x.fillStyle=c;x.fillRect(X+1.5,Y+1.5,w-3,h-3);x.fillStyle=dk(c,.3);x.beginPath();x.arc(X+w/2,Y+h-1.5,w*.26,3.14,0);x.fill()}},
  button:x=>{oval(x,0,0,8.8,8.8,rad(x,-3,-3,15,[0,'#FFE9AE'],[.5,'#E8B23A'],[1,'#A8701E']),INK,1.35);oval(x,0,0,6.4,6.4,null,'rgba(90,50,10,.5)',1);path(x,B().star(0,0,4.4,.5),'#FFF6D8','#A8701E',.6);for(const[a,b]of[[-1.3,-1.2],[1.3,-1.2],[-1.3,1.4],[1.3,1.4]])oval(x,a,b,.7,.7,INK)},
  programme:x=>{x.rotate(-.12);S1(x,rd(-6.6,-9,13.2,18,.8),[-6.6,-9,13,18],'#A63A4E');K.rr(x,-4.8,-7.2,9.6,14.4,.4,null,'#F2C777',.8);path(x,B().star(0,-2.6,3.2,.48),'#F2C777');for(const y of[2.6,4.6])ln(x,`M-3 ${y}h6`,'#F2C777',.8)},
  script:x=>{S1(x,'M-8 -8.6H8.4V.6L5.4 -.6L3 2.6L.4 1.4L-2 5L-5 4.2L-8 7z',[-8,-9,16,16],'#FFFDF6',{dark:.1});for(const y of[-5.6,-3,-.4])ln(x,`M-5.4 ${y}h${y<-1?10.4:6}`,'#8E7A9C',1)},
  sock1:x=>sock(x,'#E9425E','stripe'),sock2:x=>sock(x,'#2FA9AE','spot'),sock3:x=>sock(x,'#7B5AA6','gloss'),sock5:x=>sock(x,'#A98A6A','felt'),sock6:x=>{x.scale(.8,.8);sock(x,'#F2A93A','bite')},
  shell:x=>{S1(x,'M0 8.4L-3 6.4Q-10.6 2 -9 -3.6Q-6.4 -9.4 0 -9Q6.4 -9.4 9 -3.6Q10.6 2 3 6.4z',[-10,-9,20,18],'#F7B79C');for(const a of[-7,-3.8,0,3.8,7])ln(x,`M0 7.4Q${a*.7} 0 ${a} ${-7.4+Math.abs(a)*.45}`,'rgba(168,74,60,.6)',.9)},
  plug:x=>{ln(x,'M0 -4Q5 -10 9 -6',INK,1.6);ln(x,'M0 -4Q5 -10 9 -6','#D9E0E8',.7);S1(x,'M-6.4 -1Q-6 -5 0 -5T6.4 -1L4.4 7.6H-4.4z',[-6,-5,13,13],'#4B5468',{light:.4});oval(x,0,-3,6.4,2,'#7A869C',INK,1)},
  compass:x=>{oval(x,0,1,8.4,8.4,rad(x,-3,-2,14,[0,'#FFE9AE'],[.6,'#D9A441'],[1,'#8E5E1E']),INK,1.35);oval(x,0,1,6,6,'#FFFDF6',INK,.8);S1(x,rd(-1.6,-10,3.2,3,1),[-2,-10,4,3],'#D9A441',{under:0});for(let i=0;i<4;i++){const a=i*1.5708;oval(x,Math.cos(a)*4.4,1+Math.sin(a)*4.4,.7,.7,i===3?'#E9425E':INK)}oval(x,0,1,.9,.9,INK)},
  crown1:x=>{S1(x,'M-9 6L-9.4 -5L-4.4 -.6L0 -8L4.4 -.6L9.4 -5L9 6z',[-9,-8,18,14],'#D7DEE6',{light:.6});for(const[a,b]of[[-6,2],[-1,0],[4,3]])ln(x,`M${a} ${b}l2.6 -3l1.6 3.4`,'rgba(255,255,255,.95)',.9);ln(x,'M-8.6 3.6H8.6','#8E9BB0',.9)},
  leaf1:x=>{x.rotate(-.5);S1(x,'M0 9.4Q-8.6 3 -5.4 -4Q-3 -9 0 -9.6Q3 -9 5.4 -4Q8.6 3 0 9.4z',[-7,-9.6,14,19],'#B8955E');ln(x,'M0 -7V9M0 -2L-3 -4.4M0 2L3.6 -.6M0 5L-3.4 2.6','rgba(74,31,61,.6)',.9);ln(x,'M-4.6 .6q9 -3 9 1','rgba(255,240,205,.8)',.7)},
  crumb:x=>{S1(x,rd(-7,-8,14,13.6,4),[-7,-8,14,14],'#E4F6FA',{dark:.1});S1(x,rd(-8.6,5,17.2,3.8,1),[-8.6,5,17,4],'#8E5A38',{under:0});S1(x,'M-1.8 4.6q-1.2 -2.6 1 -3q2.6 -.6 2.8 1.4q.6 1.4 -.8 1.6z',[-2,1,5,4],'#FFFDF6',{lw:.9,under:0});ln(x,'M-4.6 -5q1.6 -1.4 3 -1.2','#fff',1.4)},
  film:x=>{S1(x,rd(-8.6,-7,9,14.6,1.6),[-8.6,-7,9,15],'#F2A93A');S1(x,rd(-6.6,-9.4,5,2.6,.6),[-6.6,-9,5,3],'#4B5468',{under:0});S1(x,'M.4 -5H9.4V6H.4z',[0,-5,9,11],'#4A3A4E',{under:0});for(const y of[-3.6,-1,1.6,4])for(const a of[1.6,7.4]){x.fillStyle='#FFF6E6';x.fillRect(a,y,1.2,1.4)}},
  glove:x=>S1(x,'M-5 9V3.6Q-9.6 1 -8.4 -1.4Q-6.8 -2.8 -4.8 -.2V-7Q-3.4 -9 -2 -7V-8Q-.6 -10 .8 -8V-7.4Q2.2 -9 3.6 -7V-5Q5 -6.4 6 -4.4V3L5 9z',[-9,-9,15,18],'#8E3F6A',{light:.4}),
  tooth:x=>{S1(x,rd(-9,-1,18,9.6,1.4),[-9,-1,18,10],'#5C9BD8');K.rr(x,-6.6,.6,13.2,6.2,.6,'#FFF1D0',INK,.8);S1(x,'M-3.4 -8Q0 -9.6 3.4 -8Q5.2 -5 3 -.4Q2 3.6 1.2 -.6Q0 -2.4 -1.2 -.6Q-2 3.6 -3 -.4Q-5.2 -5 -3.4 -8z',[-4.4,-9,9,12],'#FFFFFA',{dark:.1})},
  cone:x=>{S1(x,'M0 9.4Q-8 5 -6.4 -2Q-4.6 -8.6 0 -9.4Q4.6 -8.6 6.4 -2Q8 5 0 9.4z',[-7,-9,14,19],'#9A6238');for(let j=0;j<5;j++)for(let i=-2;i<3;i++){const a=i*3+(j%2)*1.5,b=-6+j*3.2;if(Math.abs(a)<6-Math.abs(j-2.4))ln(x,`M${a-1.4} ${b}q1.4 2.4 2.8 0`,'rgba(255,226,176,.8)',.9)}},
  peel:x=>{S1(x,B().star(0,.6,9.8,.46),[-10,-9,20,19],'#F58A2C',{light:.4});oval(x,0,.6,2.6,2.6,'#FFE3B8','#B85A14',.7)},
  wish:x=>{S1(x,'M-8 -6.6L6 -8.4L8.4 2Q6.4 2.6 6.6 4.4Q4.6 3.6 4 6Q2 5 1 7L-6.4 7.6z',[-8,-8,16,16],'#FFF6DC',{dark:.12});ln(x,'M8 1.6Q6.4 2.6 6.6 4.4Q4.6 3.6 4 6Q2 5 1 7','#5B3A2A',2);for(const y of[-4,-1.4,1.2])ln(x,`M-5 ${y}l8.4 -1`,'#5B7FD0',.9)},
  key:x=>{x.rotate(.7);ln(x,'M0 -2V8.6M0 8H3.6M0 5.4H2.8',INK,4);ln(x,'M0 -2V8.6M0 8H3.6M0 5.4H2.8','#D9A441',1.8);oval(x,0,-5,4.2,4.2,null,INK,4);oval(x,0,-5,4.2,4.2,null,'#D9A441',1.9)}
};
const NAME={crown:'crown1',leaf:'leaf1',holder:'glass',novel:'book',bell:'bell',lamp:'lamp',mug:'mug',quilt:'blanket',rug:'rug',curtains:'curtain',garland:'garland',books:'books',shoes:'shoe',mop:'mop',wash:'washer',cook:'stove',arms:'basketIcon',beans:'coffee',rocket:'activity',cushion:'cushion',jam:'jam',notch:'door',kittens:'cat'};
function pic(name,px,find){const n=(find||!NAME[name]||MORE[name])&&MORE[find&&NAME[name]&&MORE[NAME[name]]?NAME[name]:name]?(find&&NAME[name]&&MORE[NAME[name]]?NAME[name]:name):null;if(!n)return icon(NAME[name]||name,px);
  const[c,x]=canvas(px,px,null,'ic');c.style.width=c.style.height=px+'px';x.translate(px/2,px/2);x.scale(px/23,px/23);MORE[n](x);return c}

/* ================= paintings behind the title and the room ================= */
let bg=null;
function wipe(){if(bg)bg.c.width=0;bg=null}
/* one picture for the whole stage, 400 units wide */
function ground(kind,paint){const V=SN.view,k=V.vw/400,h=V.lay/k,key=kind+Math.round(V.vw)+'/'+Math.round(V.lay/6)+SN.lang+(kind==='room'?JSON.stringify(d().home)+d().done:'');
  if(!bg||bg.key!==key){wipe();const q=Math.min(V.dpr,2.4),c=document.createElement('canvas');c.width=Math.round(V.vw*q);c.height=Math.round(V.lay*q);const x=c.getContext('2d');x.scale(q*k,q*k);bg={key,c,k,h,info:{}};paint(x,h,bg.info)}return bg}
const starry=(x,R,n,w,h)=>{for(let i=0;i<n;i++){const a=R()*w,b=Math.pow(R(),1.4)*h,r=.35+R()*R()*1.3;oval(x,a,b,r,r,`rgba(255,248,222,${.4+R()*.6})`)}};
const cloud=(x,X,Y,k,c1,c2)=>{for(const[a,b,r]of[[-26,3,8],[-14,-2,12],[2,-6,14],[17,-1,11],[29,4,7]])oval(x,X+a*k,Y+b*k,r*k,r*k*.62,lin(x,0,Y-13*k,0,Y+9*k,[0,c1],[1,c2]))};
const roofs=(x,p,X,Y,w,h,c,R,th=5.6,tw=8.4)=>{inside(x,p,()=>{x.fillStyle=dk(c,.3);x.fillRect(X,Y,w,h);for(let j=0;j*th<h+th;j++)for(let i=-1;i*tw<w+tw;i++){const a=X+i*tw+(j%2)*tw/2,b=Y+j*th,q=mix(dk(c,R()*.22),lt(c,.3),R()*.5);path(x,`M${a} ${b-1}h${tw}v${th*.72}q0 ${th*.62} ${-tw/2} ${th*.62}t${-tw/2} ${-th*.62}z`,lin(x,0,b-1,0,b+th*1.3,[0,dk(q,.3)],[.4,q],[1,lt(q,.2)]),al(dk(c,.6),.5),.35)}x.fillStyle=lin(x,0,Y,0,Y+h,[0,'rgba(255,236,196,.25)'],[.5,'rgba(255,236,196,0)'],[1,'rgba(58,18,56,.25)']);x.fillRect(X,Y,w,h)});path(x,p,null,dk(c,.5),.8)};
/* a window seen from outside. o: arch, round, lit 0..1, who(x) inside, col frame, bars */
function pane(x,X,Y,w,h,o={}){const c=o.col||'#FFF3DF',f=o.f||3,p=(g)=>o.round?`M${X-g} ${Y+h/2}a${w/2+g} ${h/2+g} 0 1 0 ${w+2*g} 0a${w/2+g} ${h/2+g} 0 1 0 ${-w-2*g} 0z`:o.arch?`M${X-g} ${Y+h+g}V${Y+w/2}a${w/2+g} ${w/2+g} 0 0 1 ${w+2*g} 0V${Y+h+g}z`:rd(X-g,Y-g,w+2*g,h+2*g,g?(o.r||1.6):0);
  x.save();x.translate(.6,1.8);soft(x,p(f),'#3a1238',3,.3);x.restore();shape(x,p(f),X-f,Y-f,w+2*f,h+2*f,{col:c,lw:.8,dark:.16});const li=o.lit==null?1:o.lit;
  inside(x,p(0),()=>{x.fillStyle=li?rad(x,X+w/2,Y+h*.36,Math.max(w,h),[0,mix('#3B3F78','#FFF3B8',li)],[.5,mix('#32366C','#FFCE70',li)],[1,mix('#262A58','#E08A3C',li)]):lin(x,X,Y,X+w,Y+h,[0,o.dark||'#5D6496'],[1,'#2E335F']);x.fillRect(X-1,Y-1,w+2,h+2);if(o.who)o.who(x);
    if(!li)path(x,`M${X+w*.1} ${Y+h}L${X+w*.5} ${Y}h${w*.18}L${X+w*.28} ${Y+h}z`,'rgba(220,230,255,.13)');
    if(o.curtain)for(const s of[0,1]){const a=s?X+w:X,z=s?-1:1,q=o.curtain;path(x,`M${a} ${Y-1}h${z*w*.42}q${-z*w*.04} ${h*.42} ${-z*w*.3} ${h*.62}q${z*w*.06} ${h*.2} ${z*w*.02} ${h*.42}H${a}z`,lin(x,a,0,a+z*w*.44,0,[0,q],[.5,lt(q,.35)],[1,dk(q,.1)]),dk(q,.45),.6);for(const u of[.12,.24])soft(x,`M${a+z*w*u} ${Y}q0 ${h*.4} ${-z*w*.08} ${h*.7}`,dk(q,.4),1.1,.35)}
    x.fillStyle=lin(x,0,Y,0,Y+h*.16,[0,'rgba(43,16,48,.4)'],[1,'rgba(43,16,48,0)']);x.fillRect(X,Y,w,h*.16);
    if(o.bars!==0){const m=o.m||1.5,b=(a,q,W,H)=>rr(x,a,q,W,H,.2,lt(c,.2),dk(c,.35),.4);b(X+w/2-m/2,Y-1,m,h+2);if(o.bars!==1)b(X-1,Y+h*.4,w+2,m)}});
  path(x,p(0),null,dk(c,.5),.7);if(!o.round&&o.sill!==0)shape(x,rd(X-f-2,Y+h+f-.6,w+2*f+4,3.4,.9),X-f-2,Y+h+f,w+2*f+4,3.4,{col:c,lw:.7,dark:.2})}
const doll=(x,who,X,Y,k,o)=>{SN.cast.draw(x,who,X,Y,{k,anim:'idle',t:1,shadow:false,face:'smile',...o})};

/* the house from the street, on the evening of the first day. Middle of the doorstep at 0,0; 236 wide, 236 high */
function house(x,glass,lit){const R=SN.rng('front'),W='#F3E1C6',H=-150;
  if(!glass){
    for(const[a,h]of[[-74,30],[70,36]]){K.brick(x,a-8,-204-h+30,16,h+20,{col:'#B9705A',size:[6,3.4],rnd:R});rr(x,a-8,-204-h+30,16,h+20,0,null,'#6E3A33',.8);shape(x,rd(a-10,-206-h+30,20,5,1),a-10,-206-h+30,20,5,{col:'#E2CBB2',lw:.7})}
    roofs(x,`M-122 ${H+2}L-92 -196H92L122 ${H+2}z`,-122,-196,244,50,'#C46C50',R);shape(x,rd(-93,-199,186,5,2.4),-93,-199,186,5,{col:'#B85F46',lw:.7});
    const body=`M-108 0V${H}H108V0z`;path(x,body,lin(x,-108,0,108,0,[0,dk(W,.1)],[.2,W],[.6,lt(W,.4)],[1,dk(W,.16)]));inside(x,body,()=>{x.save();x.scale(1,1);for(let i=0;i<9;i++){const a=-108+R()*216,b=H+R()*150;x.fillStyle=rad(x,a,b,30,[0,'rgba(200,150,120,.14)'],[1,'rgba(200,150,120,0)']);x.fillRect(a-30,b-30,60,60)}grain(x,-110,H,220,152,.6);x.restore();x.fillStyle=lin(x,0,H,0,H+14,[0,'rgba(58,18,56,.4)'],[1,'rgba(58,18,56,0)']);x.fillRect(-110,H,220,14)});
    for(const s of[-1,1])for(let i=0;i<10;i++)shape(x,rd(s<0?-110:99,-15*i-14.4,11,13.6,1.4),s<0?-110:99,-15*i-14.4,11,13.6,{col:i%2?'#E9D2B4':'#F0DCC0',lw:.6,line:dk(W,.34)});
    shape(x,rd(-112,-80,224,5,1),-112,-80,224,5,{col:'#FFF3DF',lw:.6});K.brick(x,-109,-8,218,8,{col:'#A9968C',col2:'#D2C2B4',size:[12,4],rnd:R});shape(x,rd(-125,H-1,250,6,2),-125,H-1,250,6,{col:'#FFF3DF',lw:.8});
    /* gable with the carved comet */
    const g=`M-42 ${H+1}V-186L0 -226L42 -186V${H+1}z`;path(x,g,lin(x,-42,-226,42,H,[0,'#FBEFDA'],[1,'#E6CDAE']));inside(x,g,()=>{K.boards(x,-42,-226,84,78,{flat:'h',n:12,col:'#EED9BC',rnd:R});x.fillStyle=lin(x,0,-226,0,-190,[0,'rgba(58,18,56,.3)'],[1,'rgba(58,18,56,0)']);x.fillRect(-42,-226,84,40)});path(x,g,null,'#A8866A',.8);
    for(const s of[-1,1]){const p=`M0 -236L${s*56} -181v8L0 -225z`;shape(x,p,s<0?-56:0,-236,56,64,{col:'#FFF3DF',lw:.8})}
    path(x,B().star(-3,-205,7,.48),rad(x,-5,-208,12,[0,'#FFE9AE'],[.5,'#E2B45C'],[1,'#A87632']),'#8A5A2A',.7);for(const b of[-3,0,3])ln(x,`M4 ${-205+b}q6 ${b*.2-1} 12 ${b-3}`,'#E2B45C',1.3);
    /* porch */
    shape(x,`M-34 -72L0 -92L34 -72z`,-34,-92,68,20,{col:'#FFF3DF',lw:.8});shape(x,rd(-37,-73,74,6,1.4),-37,-73,74,6,{col:'#FFF3DF',lw:.8});for(const s of[-1,1]){K.metal(x,s*27-4,-67,8,60,{col:'#EFE0CC',r:.6,lw:.7});shape(x,rd(s*27-6,-68,12,4,1),s*27-6,-68,12,4,{col:'#FFF3DF',lw:.6});shape(x,rd(s*27-6,-9,12,4,1),s*27-6,-9,12,4,{col:'#FFF3DF',lw:.6})}
    shape(x,'M-15 -5V-46Q-15 -58 0 -58T15 -46V-5z',-15,-58,30,53,{col:'#A8455F',ink:0,lw:1});for(const[a,b]of[[-11,-26],[2,-26]])K.inset(x,a,b,9,17,{col:'#A8455F'});K.metal(x,8,-28,2.6,5,{col:'#E2B45C',r:1,lw:.5});
    for(let i=0;i<3;i++){const q=36+i*7;shape(x,rd(-q,-5+i*5,q*2,5.4,1),-q,-5+i*5,q*2,5.4,{col:'#DCCBB4',lw:.7})}
    return}
  const C=['#E98AA2','#7FB6D0','#E9B44C'],wd=(X,Y,w,h,o)=>pane(x,X,Y,w,h,{curtain:C[0],...o});
  wd(-88,-136,28,36,{curtain:C[1],lit,who:g=>doll(g,'max',-73,-93,.62,{anim:'wave',face:'joy'})});
  /* the previous nanny did not use the door */
  wd(-46,-136,28,36,{lit:lit*.12,curtain:0,bars:0,who:g=>{for(const s of[0,1])shape(g,s?'M-18 -138L-23 -134V-98L-18 -100z':'M-46 -138L-41 -134V-98L-46 -100z',s?-23:-46,-138,5,40,{col:'#FFF3DF',lw:.6})}});wd(18,-136,26,36,{lit,curtain:C[2],who:g=>doll(g,'coco',31,-99,.8,{face:'smile'})});wd(60,-136,28,36,{lit,who:g=>doll(g,'gloria',73,-84,.68,{anim:'wave',face:'joy'})});
  wd(-90,-62,38,40,{lit,curtain:C[2],who:g=>doll(g,'rex',-70,-8,.72,{face:'sly'})});wd(52,-62,38,40,{lit,curtain:C[1],who:g=>{for(let i=0;i<4;i++){path(g,`M60 ${-28}h22`,null,'#A9683E',2)}SN.items.icon(g,'cat',72,-34,17)}});
  pane(x,-9,-184,18,18,{round:1,lit:lit*.2,col:'#D9A441',f:3.4,bars:2});
  path(x,'M-11 -50Q-11 -54 0 -54T11 -50V-42H-11z',lin(x,0,-54,0,-42,[0,mix('#4A4E84','#FFE9A0',lit)],[1,mix('#3A3E74','#FFB95A',lit)]),'#6E2A40',.8);ln(x,'M0 -54V-42M-6 -53V-42M6 -53V-42','#6E2A40',.7);
  /* knotted sheets */
  let y=-96,a=-32;const cols=['#F4F2FA','#CFE0F4','#F6D3DC','#F4F2FA','#D8EBCF'];shape(x,rd(-44,-99,26,4,1),-44,-99,26,4,{col:'#FFF3DF',lw:.6});for(let i=0;i<5;i++){const b=y+18,q=-32+Math.sin(i*2.1)*2.4,c=cols[i];shape(x,`M${a-1.4} ${y}Q${a-6} ${y+8} ${q-1.4} ${b}H${q+1.4}Q${a+6} ${y+8} ${a+1.4} ${y}z`,a-5,y,10,18,{col:c,lw:.7,line:'#7A7098'});oval(x,q,b,2.3,2,c,'#7A7098',.7);y=b;a=q}}

/* the moon is a button too, so both places ask here; units */
const moonY=h=>(SN.view.st||0)*400/SN.view.vw+(h<680?58:clamp(h*.262,170,232)-(SN.view.st?40:0)),low=()=>(SN.view.sb||0)*400/SN.view.vw;
function titleArt(x,h,info){const R=SN.rng('title'),G=h-206-low(),snow=d().done>=36&&d().done<40,k=clamp((h-330)/250,1.02,1.34);
  x.fillStyle=lin(x,0,0,0,G+20,[0,'#1F2559'],[.34,'#4A4A93'],[.62,'#93699F'],[.82,'#E28F8C'],[1,'#FFCB8F']);x.fillRect(0,0,400,h);starry(x,R,110,400,G*.7);
  const mx=info.mx=322,my=info.my=moonY(h);
  for(const[r,a]of[[96,.2],[56,.3]]){x.fillStyle=rad(x,mx,my,r,[0,`rgba(255,240,196,${a})`],[1,'rgba(255,240,196,0)']);x.fillRect(mx-r,my-r,2*r,2*r)}
  oval(x,mx,my,29,29,rad(x,mx-9,my-10,46,[0,'#FFFEF2'],[.55,'#FFF0C0'],[1,'#E9BE84']));for(const[a,b,r]of[[-9,-7,5],[7,6,7],[-5,12,3.4],[12,-11,3.4],[-15,5,2.6]]){oval(x,mx+a,my+b,r,r*.9,'rgba(214,166,120,.32)');oval(x,mx+a+.7,my+b+.9,r*.8,r*.7,'rgba(255,248,220,.35)')}
  cloud(x,70,G*.46,1.5,'rgba(196,150,190,.55)','rgba(240,170,160,.12)');cloud(x,250,G*.58,1.1,'rgba(230,160,170,.5)','rgba(255,200,170,.1)');cloud(x,372,G*.7,1.4,'rgba(250,180,160,.5)','rgba(255,210,170,.1)');
  const hill=(b,am,c,s)=>{x.beginPath();x.moveTo(0,h);for(let q=0;q<=400;q+=5)x.lineTo(q,b+Math.sin(q*s+b)*am+Math.sin(q*s*2.7)*am*.3);x.lineTo(400,h);x.fillStyle=c;x.fill()};
  hill(G-26,13,'#9A6E9E',.017);hill(G-10,9,'#75588E',.026);for(let i=0;i<22;i++){const a=R()*400,b=G-14+R()*8;K.rr(x,a,b-6,5+R()*6,9,.4,'#5E4A80');if(R()<.6){x.fillStyle='#FFD98A';x.fillRect(a+1.6,b-3.6,1.5,1.8)}}
  /* the garden, painted by day and then dusk is laid over it */
  const day=document.createElement('canvas'),q=x.getTransform().a;day.width=x.canvas.width;day.height=x.canvas.height;const g=day.getContext('2d');g.scale(q,q);
  K.grass(g,0,G-4,400,h-G+4,{col:snow?'#E6ECF6':'#7FAE66',flowers:snow?0:'#F3D9E2',rnd:SN.rng('lawn')});
  const p=`M${200-30*k} ${G+4}C${200-34*k} ${G+50} 128 ${G+90} 96 ${h}H304C272 ${G+90} ${200+34*k} ${G+50} ${200+30*k} ${G+4}z`;g.save();g.translate(0,2);path(g,p,'rgba(58,18,56,.25)');g.restore();path(g,p,lin(g,0,G,0,h,[0,'#CDB79E'],[1,'#E6D3B8']),'#9A8070',1);
  inside(g,p,()=>{for(let j=0;j<16;j++)for(let i=-9;i<10;i++){const s=1+j*.11,a=200+(i+(j%2)*.5)*12*s,b=G+8+j*13.4*(.7+j*.03),c=mix('#BFA68E','#F0E0C8',R());rr(g,a-5.5*s,b-5,11*s,10.4,4,lin(g,0,b-5,0,b+6,[0,lt(c,.35)],[1,dk(c,.16)]),al('#7E6458',.5),.6)}});
  g.save();g.translate(200,G+6);g.scale(k,k);contact(g,0,2,132,9,.5);house(g,false);g.restore();
  for(const[a,b,w,H]of[[2,G+14,74,42],[328,G+14,78,44],[-22,G+34,64,46],[364,G+38,66,44]])K.bush(g,a,b-H+14,w,H,{col:snow?'#C9D8E6':'#5E9458',flowers:snow?0:'#F7C6D3',rnd:R,step:6});
  if(!snow)cherry(g,G);
  for(const s of[-1,1]){const X=200+s*150;for(let i=0;i<8;i++){const a=X+s*(i*13-14);shape(g,`M${a-4} ${G+72}v-26l4 -5.6 4 5.6v26z`,a-4,G+41,8,32,{col:'#F3E9DA',side:true,lw:.8})}for(const y of[G+52,G+64])shape(g,rd(s<0?0:X-18,y,s<0?X+18:400-X+18,3.4,.6),0,y,400,3.4,{col:'#EADCC8',lw:.6});
    const P=200+s*124;contact(g,P,G+76,13,4,.5);shape(g,rd(P-6.5,G+22,13,54,1.6),P-6.5,G+22,13,54,{col:'#E2D2BC',side:true,lw:.9});shape(g,rd(P-9,G+18,18,6,1.6),P-9,G+18,18,6,{col:'#F4E8D4',lw:.8});K.lamp(g,P-8,G-5,16,23,{kind:'lantern',shadow:false,col2:'#5E4A50'})}
  g.globalCompositeOperation='source-atop';g.fillStyle='rgba(255,255,255,0)';g.globalCompositeOperation='multiply';
  /* dusk: only where something is painted */
  const m=document.createElement('canvas');m.width=day.width;m.height=day.height;const n=m.getContext('2d');n.scale(q,q);n.fillStyle=lin(n,0,G-260,0,h,[0,'#AE97C2'],[.5,'#B08AA8'],[.8,'#94729E'],[1,'#6E588C']);n.fillRect(0,0,400,h);n.globalCompositeOperation='screen';
  const spot=(X,Y,r,c)=>{n.fillStyle=rad(n,X,Y,r,[0,c],[.5,al(c,.45)],[1,al(c,0)]);n.fillRect(X-r,Y-r,2*r,2*r)};
  for(const[a,b]of[[-74,-118],[31,-118],[74,-118],[-71,-42],[71,-42],[0,-40]])spot(200+a*k,G+6+b*k,52*k,'#D9914E');spot(200,G+34,110,'#E9A45C');spot(200,G+100,130,'#B9784E');for(const s of[-1,1])spot(200+s*124,G+8,62,'#E9A45C');
  n.globalCompositeOperation='destination-in';n.setTransform(1,0,0,1,0,0);n.drawImage(day,0,0);g.setTransform(1,0,0,1,0,0);g.drawImage(m,0,0);m.width=0;
  x.save();x.setTransform(1,0,0,1,0,0);x.drawImage(day,0,0);x.restore();day.width=0;
  x.save();x.translate(200,G+6);x.scale(k,k);house(x,true,1);x.restore();
  x.save();x.globalCompositeOperation='screen';const gl=(X,Y,r,c,a)=>{x.fillStyle=rad(x,X,Y,r,[0,al(c,a)],[.4,al(c,a*.34)],[1,al(c,0)]);x.fillRect(X-r,Y-r,2*r,2*r)};
  for(const[a,b,r]of[[-74,-118,40],[31,-118,36],[74,-118,40],[-71,-42,46],[71,-42,46],[0,-48,34]])gl(200+a*k,G+6+b*k,r*k,'#FFA850',.5);for(const s of[-1,1]){gl(200+s*124,G+8,46,'#FFB45A',.75);gl(200+s*124,G+8,13,'#FFF3C8',.95)}x.restore();
  x.fillStyle=lin(x,0,h-150,0,h,[0,'rgba(43,16,48,0)'],[1,'rgba(43,16,48,.62)']);x.fillRect(0,h-150,400,150);x.fillStyle=lin(x,0,0,0,150,[0,'rgba(24,20,66,.5)'],[1,'rgba(24,20,66,0)']);x.fillRect(0,0,400,150);
  info.G=G;info.k=k;info.snow=snow}
function cherry(x,G){const R=SN.rng('ch'),br=(p,w)=>{path(x,p,null,'#4E3034',w+1.2);path(x,p,null,'#8A5648',w);x.save();x.translate(-.6,-w*.22);path(x,p,null,'rgba(255,220,190,.35)',w*.25);x.restore()};
  br(`M-14 ${G+70}C-10 ${G} -20 ${G-60} -2 ${G-120}`,15);br(`M-8 ${G-70}C10 ${G-110} 30 ${G-116} 52 ${G-128}`,6);br(`M-4 ${G-112}C6 ${G-150} 22 ${G-168} 38 ${G-180}`,5);
  const puff=[[52,-128,17],[30,-122,20],[6,-128,24],[38,-178,20],[14,-160,24],[-10,-176,26],[60,-152,13],[-8,-96,20],[26,-196,14]];
  for(const s of[0,1,2])for(const[X,Y,r]of puff)for(let i=0;i<r*(s===2?1.5:2.1);i++){const t=R()*6.283,q=Math.sqrt(R())*r,a=X+Math.cos(t)*q,b=G+Y+Math.sin(t)*q*.74+(s?s===1?0:-2:3),c=s?s===1?mix('#F0B4C4','#F7CBD6',R()):mix('#FBDCE2','#FFF1F0',R()):mix('#D98AA0','#C97A98',R()),z=s===2?3.1:3.5;for(let j=0;j<5;j++){const u=j*1.257+a;oval(x,a+Math.cos(u)*z*.56,b+Math.sin(u)*z*.56,z*.56,z*.5,c)}oval(x,a,b,z*.26,z*.26,'#E58AA0')}}
const O={},opt=(sx,rot,a)=>{O.sx=O.sy=sx;O.rot=rot;O.a=a;return O},dollO={};
function liveTitle(x,b,t){const{G,k,snow}=b.info,h=b.h;
  /* stars that breathe */
  for(let i=0;i<9;i++){const a=(i*83+27)%400,y=(i*47+18)%(G*.42),z=Math.pow(.5+.5*Math.sin(t*(.7+i*.13)+i*2),3);SN.put(x,K.glow(9,'#FFF6DC'),a,y,opt(.4+z*.6,0,z*.8))}
  /* smoke, and somebody still up */
  for(let i=0;i<4;i++){const u=(t*.09+i/4)%1;SN.put(x,SN.spr('ui/smoke',30,30,15,15,g=>{g.fillStyle=rad(g,0,0,14,[0,'rgba(255,236,226,.55)'],[1,'rgba(255,236,226,0)']);g.fillRect(-15,-15,30,30)}),200+70*k+Math.sin(u*5+i)*5+u*16,G+6-214*k-u*62,opt(.35+u,0,(1-u)*Math.min(1,u*6)*.8))}
  x.save();x.globalCompositeOperation='screen';for(const[a,s,q]of[[-74,-118,0],[74,-118,2],[-71,-42,4],[71,-42,1]])SN.put(x,K.glow(46,'#FF9A45'),200+a*k,G+6+s*k,opt(1,0,.13+.07*Math.sin(t*2.1+q)+.05*Math.sin(t*5.3+q*2)));x.restore();
  const X=238,Y=h-168-low();contact(x,X+4,Y+1,34,8,.5);contact(x,X+58,Y+1,24,6,.5);SN.put(x,SN.spr('ui/case',34,34,17,17,g=>{drawIcon(g,'suitcase',0,0,33)}),X+56,Y-20,opt(1.36,0,1));
  Object.assign(dollO,{k:1.86,dir:1,anim:t%11>8.4?'wave':'idle',face:t%11>8.4?'joy':'smile',shadow:false,outfit:{kerchief:d().kerchief}});SN.cast.draw(x,'dasha',X,Y,dollO);
  for(let i=0;i<9;i++){const u=t*.22+i*1.7,a=200+Math.sin(u*1.3+i)*180,y=G+40+Math.sin(u+i*2.4)*56+(i%3)*22,z=Math.pow(.5+.5*Math.sin(t*1.6+i*1.9),2);if(snow){const f=(t*.05+i/9)%1;SN.put(x,K.glow(5,'#FFFFFF'),(i*47+Math.sin(t*.6+i)*22)%400,f*h,opt(1,0,.9));continue}SN.put(x,K.glow(8,'#E9F58A'),a,y,opt(.9,0,z*.9))}}

/* until E2 has painted the attic: a bed, a window, a suitcase by the door */
const bare=()=>!SN.home||!SN.home.room||String(SN.home.room).length<300;
function attic(x,h){const R=SN.rng('attic');K.boards(x,0,0,400,330,{flat:'v',n:17,col:'#E2C9A6',rnd:R});x.fillStyle=lin(x,0,0,0,330,[0,'rgba(74,31,61,.4)'],[.4,'rgba(74,31,61,0)']);x.fillRect(0,0,400,330);
  for(const s of[-1,1]){const p=s<0?'M0 0H150L0 176z':'M400 0H250L400 176z';path(x,p,'#CFAE86');inside(x,p,()=>{K.boards(x,s<0?0:250,0,150,176,{flat:'h',n:12,col:'#D9B98E',rnd:R});x.fillStyle='rgba(74,31,61,.18)';x.fillRect(0,0,400,176)});const b=s<0?'M156 0L0 183V166L142 0z':'M244 0L400 183V166L258 0z';shape(x,b,s<0?0:244,0,156,183,{col:'#A9743F',lw:1})}
  K.boards(x,0,322,400,Math.max(330,h-322),{col:'#C98F5A',rnd:R});shape(x,rd(-4,314,408,10,1),-4,314,408,10,{col:'#B98255',lw:.9});
  pane(x,166,92,68,68,{round:1,lit:0,col:'#D9A441',f:7,bars:2,m:3,who:g=>{g.fillStyle=lin(g,0,92,0,160,[0,'#2A3170'],[1,'#8A74B4']);g.fillRect(160,88,80,80);starry(g,R,26,400,170);oval(g,216,112,9,9,'#FFF3CC');oval(g,186,164,22,12,'#4E5A92');oval(g,218,166,24,12,'#3E4A80')}});
  contact(x,96,418,96,12,.5);K.box(x,18,268,12,146,{col:'#A9683E',r:3,lw:1});shape(x,'M22 330H176V398H22z',22,330,154,68,{col:'#A9683E',lw:1});shape(x,rd(26,318,150,40,14),26,318,150,40,{col:'#FFF6EA',lw:1});K.cloth(x,58,322,120,80,{pattern:'check',col:'#B98AA8',col2:'#F6E3EC'});shape(x,rd(30,298,50,30,12),30,298,50,30,{col:'#FFFDF6',lw:1});K.box(x,172,300,10,114,{col:'#A9683E',r:3,lw:1});
  K.lamp(x,184,0,32,58,{kind:'bulb'});K.box(x,302,190,78,204,{col:'#7F9AA6',mat:'paint',doors:1,r:2,lw:1});contact(x,340,396,48,8,.4);
  const day=SN.spr('ui/case2',34,34,17,17,g=>drawIcon(g,'suitcase',0,0,33));contact(x,268,412,40,9,.5);SN.put(x,day,268,384,{sx:2.1,sy:2.1});
  x.fillStyle=lin(x,0,0,0,h,[0,'#8F86B8'],[.6,'#A992AE'],[1,'#8A76A4']);x.globalCompositeOperation='multiply';x.fillRect(0,0,400,h);x.globalCompositeOperation='screen';x.fillStyle=rad(x,200,50,300,[0,'rgba(255,180,96,.75)'],[.4,'rgba(255,160,80,.3)'],[1,'rgba(255,160,80,0)']);x.fillRect(0,0,400,h);x.globalCompositeOperation='source-over'}
function roomArt(x,h){if(bare()){attic(x,h);return}SN.home.room(x,d(),{clock:0});if(h>620){x.fillStyle='#7A5038';x.fillRect(0,620,400,h-620)}}
function liveRoom(x,b,t){if(bare()){SN.cast.draw(x,'dasha',212,424,Object.assign(dollO,{k:1.9,dir:1,anim:'idle',face:'smile',shadow:true,outfit:{kerchief:d().kerchief}}));return}if(SN.home.live)SN.home.live(x,d(),t,b.h)}
function draw(x,mode,t){const V=SN.view,vh=V.vh;V.vh=V.lay;   // the painters measure by the height the picture is laid out for
  try{const b=ground(mode,mode==='title'?titleArt:roomArt),s=b.k*V.dpr,W=x.canvas.width,H=Math.round(V.lay*V.dpr),more=x.canvas.height-H;x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;x.globalCompositeOperation='source-over';
    /* where Safari's bar was: the ground once more, upside down */
    if(more>0){const u=Math.min(b.c.height,Math.ceil(more*b.c.height/H));x.setTransform(1,0,0,-1,0,H+more);x.drawImage(b.c,0,b.c.height-u,b.c.width,u,0,0,W,more);x.setTransform(1,0,0,1,0,0)}
    x.drawImage(b.c,0,0,W,H);x.setTransform(s,0,0,s,0,0);(mode==='title'?liveTitle:liveRoom)(x,b,t);return b}finally{V.vh=vh}}

/* ================= title ================= */
function title(o){const s=open('title','clear title'),words=T('ui.name').split(' '),g=el('div','logo v',s);for(const w of words)el('span','',g,w);if(o.note)el('p','note2',g,o.note);
  const m=el('div','',s);m.id='moon';s.fit=()=>{const V=SN.view,k=V.vw/400;m.style.left=322*k+'px';m.style.top=moonY(V.lay/k)*k+'px'};s.fit();m.setAttribute('role','button');m.setAttribute('aria-label',T('ui.aria.moon'));
  let held=0;const up=()=>{clearTimeout(held);m.classList.remove('held')};m.addEventListener('pointerdown',()=>{SN.audio.unlock();m.classList.add('held');held=setTimeout(()=>{up();fx('moon');ded()},3000)});for(const e of['pointerup','pointerleave','pointercancel'])m.addEventListener(e,up);
  const f=el('div','foot',s);f.append(btn(T('ui.btn.play'),o.play,{cls:'sun',id:'bPlay'}));const r=el('div','row',f);
  const snd=btn('',()=>{const on=!(d().music||d().fx);d().music=d().fx=on?1:0;SN.audio.set({music:d().music,fx:d().fx});SN.save.write();snd.style.opacity=on?1:.55;snd.setAttribute('aria-pressed',on)},{cls:'round',icon:'note',px:30,say:T('ui.aria.sound'),id:'bSound'});snd.style.opacity=d().music||d().fx?1:.55;
  r.append(snd);if(o.code)r.append(btn(T('ui.btn.havecode'),o.code,{cls:'slim',id:'bCode'}));r.append(btn(SN.dict['ui.lang'][1-L()],()=>{o.lang();title(o)},{cls:'slim',id:'bLang'}))}

/* one line, for one person, kept on this phone */
function ded(){const s=open('ded','dim'),c=el('div','sheet',s);skin(c,'card');el('h2','',c,T('ui.ded.title'));el('p','small',c,T('ui.ded.text'));const i=el('input','field',c);i.maxLength=60;i.value=d().ded||'';i.placeholder=T('ui.ded.place');i.setAttribute('aria-label',T('ui.ded.title'));i.autocomplete='off';i.enterKeyHint='done';
  const done=()=>{d().ded=i.value.replace(/\s+/g,' ').trim().slice(0,60);SN.save.write();i.blur();SN.flow.title()};i.addEventListener('keydown',e=>{if(e.key==='Enter')done()});c.append(btn(T('ui.btn.keep'),done,{cls:'sun',id:'bKeep'}))}

/* ================= two questions of the first evening ================= */
function clock(pick){const s=open('clock','dim'),c=el('div','sheet',s);skin(c,'card');el('h2','',c,T('ui.clock.title'));
  for(const[k,ic,v]of[['on','star',false],['off','moon',true]]){const b=btn('',()=>pick(v),{cls:'choice',id:'bClock-'+k});b.append(icon(ic,52));const w=el('div','',b);el('b','',w,T('ui.clock.'+k));el('p','small',w,T('ui.clock.'+k+'.line'));c.append(b)}
  el('p','small',c,T('ui.clock.later'))}
function old(o){const s=open('old','dim'),c=el('div','sheet',s);skin(c,'card');el('h2','',c,T('ui.old.title'));const l=el('div','say',c);l.append(face('dasha','joy',64));el('p','',l,T('ui.old.text'));el('p','small',c,T('ui.old.keep'));c.append(btn(T('ui.btn.first'),o.first,{cls:'sun',id:'bFirst'}),btn(T('ui.btn.goon',{n:o.n}),o.on,{id:'bOn'}))}

/* ================= day card ================= */
const faceOf=(id,i)=>{const v=SN.dict['day.'+id+'.open'];return v&&v[i]&&v[i][3]||'smile'};
const NOVEL={d6:'photographer',d7:'bored',d8:'vase',d10:'onair',d18:'photo',d24:'lamp',d29:'kettle'};
function day(spec,o){const id=spec.id,key=/^e/.test(id)?'day.endless':'day.'+id,s=open('card','dim'),c=el('div','sheet day',s),mark=d().days[id];skin(c,'card',{seed:SN.hash(id)%99});
  const top=el('div','',c),ch='chapter.'+(/^e/.test(id)&&HOUSE[spec.place]||chapterOf(spec))+'.title';el('p','over',top,(half(id)?T('ui.day.half'):/^e/.test(id)?T('ui.tue.best',{n:d().best[spec.place]||0}):T('ui.day',{n:spec.n}))+' · '+(SN.has(ch)?T(ch):''));el('h2','',top,SN.has(key+'.title')?T(key+'.title'):T('ui.day',{n:spec.n}));
  const lines=SN.has(key+'.open')?SN.lines(key+'.open'):[];if(lines.length){const l=el('div','says'+(lines.length>2?' many':''),c),small=lines.length>2;lines.forEach((q,i)=>{const r=el('div','say',l);r.append(face(q.who,faceOf(key.slice(4),i),small?50:64));const p=el('p','',r);const n=el('b','',p,T('name.'+q.who));n.style.color=COL[q.who]||'#7A5068';p.append(q.text)})}
  const mods=spec.mods||[],help=(SN.words.help&&SN.words.help[id])||[];
  if(mods.length){const n=el('div','novel mods',c);skin(n,'slip',{r:7,col:'#FFF9EC'});el('b','',n,T('ui.tue.mods'));for(const m of mods){const q=el('div','',n);q.append(icon(MOD[m]||'star',32));el('p','',q,T('mod.'+m))}}
  else if(SN.has(key+'.new')&&!/^e/.test(id)){const n=el('div','novel',c);skin(n,'slip',{r:7,col:'#FFF9EC'});n.append(icon(id==='d1'?'broom':NOVEL[id]||SN.hud.sign[help[0]]||'star',40));const p=el('p','',n);el('b','',p,T('ui.new')+'. ');p.append(T(key+'.new'))}
  const a=el('div','aims',c),A=el('div','',a),still=!!d().relaxed||!spec.star;A.append(icon(still?'moon':'star',32));el('p','',A,still?T('ui.moon.by'):T('ui.star.by',{t:time(spec.star)}));
  if(spec.heart&&SN.has(key+'.heart')){const h=el('div','',a);h.append(icon('heart',32));el('p','',h,T(key+'.heart'))}
  if(mark&&(mark.s||mark.m||mark.h)){for(const e of a.children)if((e===A?mark.s||mark.m:mark.h)){const k=icon('check',20);k.style.cssText+=';position:absolute;left:-7px;top:-8px';e.append(k)}}
  const go=btn(T('ui.btn.go'),o.go,{cls:'sun',id:'bGo'});c.append(go);const r=el('div','row',c);r.append(btn(T('ui.btn.back'),o.back,{cls:'plain',id:'bBack'}));if(spec.star)r.append(btn(T(still?'ui.btn.clockon':'ui.btn.clockoff'),o.clock,{cls:'plain',id:'bClock'}))}
/* what makes one Tuesday different from another (SN.day.mods), as pictures */
const MOD={rain:'rain',tired:'mug',coffee:'coffee',guests:'doorbell',cats:'vase',dark:'candle',hands:'hand',hush:'shh',hens:'hen',air:'onair',paps:'photographer',cake:'cake',swell:'swell',tea:'tea',seek:'eye',fire:'fire'},HOUSE={mansion:1,yacht:2,villa:3,train:4,granny:5};

/* ================= the evening paper ================= */
/* who gets photographed. Dasha is always there too: a sleeve, an elbow, half a plait */
const STAR={d1:['gloria','joy','wave'],d2:['gloria','flat','idle'],d3:['gloria','love','wave','coco'],d4:['rex','sly','wave'],d5:['rex','chew','idle','max'],d6:['gloria','o','wave'],d7:['ruby','sly','wave'],d8:['gloria','smile','wave','max'],d9:['gloria','sly','wave'],d10:['violetta','joy','wave']};
function shot(c,spec,o={}){const w=c.clientWidth||300,h=c.clientHeight||150,q=U.dpr();c.width=Math.round(w*q);c.height=Math.round(h*q);const x=c.getContext('2d');x.scale(q,q);const R=SN.rng(spec.id),snap=o.snap,k=h/47;
  /* the house behind them, out of focus: a tiny copy of what was on the screen that day, enlarged */
  if(snap&&snap.width){x.imageSmoothingQuality='high';const r=w/h,sw=Math.min(snap.width,snap.height*r),sh=sw/r;x.drawImage(snap,(snap.width-sw)/2,(snap.height-sh)*.4,sw,sh,-4,-4,w+8,h+8)}
  else{K.wall(x,0,0,w,h*.72,{col:'#CBB79E',motif:'damask',step:[30,26],rnd:R});K.boards(x,0,h*.72,w,h*.3,{col:'#B98A5E',rnd:R})}
  for(let i=0;i<9;i++){const a=R()*w,b=R()*h*.6,r=6+R()*13;x.fillStyle=rad(x,a,b,r,[0,'rgba(255,246,216,.30)'],[.8,'rgba(255,246,216,.2)'],[1,'rgba(255,246,216,0)']);x.fillRect(a-r,b-r,2*r,2*r)}
  const e=STAR[spec.id],cast=spec.cast||[],main=e&&(cast.includes(e[0])||e[0]==='violetta')?e:[['gloria','rex','captain','violetta','zoya'].filter(n=>cast.includes(n))[(R()*3)|0]||cast.find(n=>SN.cast.rig&&SN.cast.rig[n])||'gloria',['joy','sly','smile'][(R()*3)|0],'wave'],put=(who,X,z,f,an,dir)=>SN.cast.draw(x,who,X,h*.5+(SN.cast.H(who)-15)*k*z,{k:k*z,anim:an||'idle',face:f,dir:dir||1,t:1.2+R()*2,shadow:false,outfit:{kerchief:d().kerchief}});
  if(spec.n===40){put('gloria',w*1.02,1.02,'smile','idle',-1);put('dasha',w*.44,1.02,'love','idle')}
  else{put('dasha',w+k*8.2,1.02,'o','wave',-1);if(main[3])put(main[3],w*.2,1.12,'joy');put(main[0],w*(main[3]?.5:.42),1.04,main[1],main[2])}
  /* newsprint: ink and paper only */
  x.globalCompositeOperation='saturation';x.fillStyle='#808080';x.fillRect(0,0,w,h);x.globalCompositeOperation='multiply';x.fillStyle='#F2E2CC';x.fillRect(0,0,w,h);x.globalCompositeOperation='screen';x.fillStyle='#3A2038';x.fillRect(0,0,w,h);
  x.globalCompositeOperation='multiply';x.fillStyle='rgba(74,31,61,.16)';for(let j=0;j*2.6<h;j++)for(let i=0;i*2.6<w;i++){x.fillRect(i*2.6+(j%2)*1.3,j*2.6,1,1)}x.fillStyle=rad(x,w*.45,h*.4,w*.75,[0,'rgba(255,255,255,1)'],[.6,'rgba(255,255,255,1)'],[1,'rgba(150,120,140,1)']);x.fillRect(0,0,w,h);x.globalCompositeOperation='source-over'}
/* «41-й» stays on one line */
const whole=s=>s.replace(/(\d)-/g,'$1\u2011');
/* r: result; o: {news,elbow,tea,complaint,snap,photo,next} */
function evening(spec,r,o){const s=open('evening','dim'),c=el('div','eve'+(o.complaint?' full':''),s),id=spec.id,n=el('div','news',c);skin(n,'news',{seed:SN.hash(id)%77});
  el('div','mast',n,T('name.paper'));const i=el('div','issue',n);el('span','',i,/^e/.test(id)?T('ui.news.issue'):half(id)?T('ui.news.issue'):T('ui.day',{n:spec.n}));el('span','',i,T('ui.news.price'));el('h2','',n,T(o.news));const f=el('div','shot',n),pc=el('canvas','',f);el('p','elbow',n,T(o.elbow));
  const m=el('div','marks',c);skin(m,'slip',{r:9,stitch:5});const won=r.star||r.moon,ms=el('div','m',m),t=el('div','t',m),sum=r.coins+r.bonus,cn=el('div','n',m);
  el('div','',t,r.star?T('ui.eve.star'):r.moon?T('ui.eve.moon'):r.time&&spec.star?T('ui.eve.time',{t:time(r.time)}):T('ui.eve.calm'));if(won&&spec.star&&!r.moon)el('div','small',t,T('ui.eve.time',{t:time(r.time)}));else if(r.heart&&SN.has('day.'+id+'.heart'))el('div','small',t,T('day.'+id+'.heart'));
  cn.append(icon('coin',28));const num=el('span','',cn,'0');
  if(o.complaint){const p=el('div','pin',c);p.style.animationDelay='1.5s';skin(p,'note');el('span','',p,whole(T(o.complaint)))}
  const got=el('div','got',c);for(const[ic,k,v]of[['star','find',r.find&&T('find.'+r.find+'.name')],['disguise','mask',r.disguise&&SN.has('disguise.'+r.disguise+'.name')&&T('disguise.'+r.disguise+'.name')]])if(v){const e=el('div','extra rise',got);e.style.animationDelay='1.2s';e.append(k==='find'?pic(r.find,30,1):icon(ic,28));el('span','',e,r.find&&r.disguise?v:T('ui.eve.'+k,{x:v}))}
  if(o.photo){const e=el('div','extra rise',got);e.append(icon('photo',28));el('span','',e,T('ui.eve.photo'))}
  if(o.tea){const e=el('div','tea rise',c);e.style.animationDelay='1.7s';e.append(icon(spec.n===40?'tea':'mug',28));el('span','',e,T(o.tea))}
  const b=btn(T('ui.btn.next'),o.next,{cls:'sun',id:'bNext'});c.append(b);
  shot(pc,spec,o);fx('paper');
  const put=(name,on,snd,ms0)=>{const e=icon(on?name:name==='heart'?'heartOff':'starOff',46);e.style.visibility='hidden';ms.append(e);after(ms0,()=>{e.style.visibility='';if(on){e.classList.add('stamp');fx(snd)}else e.classList.add('pop')})};
  put(r.moon?'moon':'star',won,r.moon?'moon':'star',650);if(spec.heart&&spec.heart.k)put('heart',r.heart,'heart',1050);
  /* the coins run in; a tap on Next never has to wait for them */
  const steps=Math.min(18,sum);for(let j=1;j<=steps;j++)after(1350+j*38,()=>{num.textContent=Math.round(sum*j/steps);if(j%3===0)fx('coin',{v:.35})})}

/* ================= Dasha's room ================= */
function room(o){const s=open('room','clear room'),h=el('div','head',s);purse(h);h.append(btn('',()=>settings(()=>SN.flow.room()),{cls:'round',icon:'radioKnob',px:1,id:'bSet',say:T('ui.set.title')}));const g=h.lastElementChild;g.querySelector('.ic').remove();g.append(gear(30));
  if(o.whisper){const w=el('div','whisper',s);skin(w,'slip',{r:9});el('span','',w,o.whisper)}
  const dr=el('div','drawer',s);skin(dr,'plank',{flat:1,col:'#C08A5C'});const go=btn('',o.go,{cls:'sun',id:'bGoDay'});el('span','',go,o.title);el('small','',go,o.sub);dr.append(go);
  if(o.side)dr.append(btn(o.side.title,o.side.go,{cls:'slim',icon:'moon',id:'bSide'}));
  const n=el('div','nav',dr);for(const[k,ic,f]of[['map','postcard',o.map],['shop','bag',o.shop],['album','photo',o.album]]){const b=btn(T('ui.btn.'+k),f,{icon:ic,px:36,id:'b-'+k});if(o.dots&&o.dots[k])el('i','dot',b);n.append(b)}}
function gear(px){const[c,x]=canvas(px,px,null,'ic');c.style.width=c.style.height=px+'px';x.translate(px/2,px/2);x.scale(px/22,px/22);let p='';for(let i=0;i<8;i++){const a=i*.7854,f=(r,t)=>`${(Math.cos(a+t)*r).toFixed(2)} ${(Math.sin(a+t)*r).toFixed(2)}`;p+=(i?'L':'M')+f(6.6,-.3)+'L'+f(9.4,-.2)+'L'+f(9.4,.2)+'L'+f(6.6,.3)}shape(x,p+'z',-9,-9,18,18,{col:'#D9A441',ink:1,lw:1.4});oval(x,0,0,3,3,'#FFF6E6',INK,1.4);return c}

/* ================= postcards: every window is a day ================= */
const CH=[null,
  {w:[[44,78],[107,78],[170,78],[233,78],[296,78],[44,140],[107,140],[170,140],[233,140],[296,140]],h:[170,27],size:[34,38],H:186},
  {w:[[92,62],[152,62],[212,62],[38,128],[98,128],[158,128],[218,128],[278,128]],size:[34,34],round:1,H:186},
  {w:[[104,60],[170,60],[236,60],[60,132],[130,132],[200,132]],h:[290,42],size:[46,40],H:180},
  {w:[[42,92],[106,92],[170,92],[234,92],[298,92]],size:[42,40],H:158},
  {w:[[122,62],[188,62],[62,128],[122,128],[188,128],[250,128],[310,128]],size:[34,36],H:178},
  {w:[[62,94],[134,94],[206,94],[278,94]],size:[42,48],H:166}];
const SKY=[0,['#8FD0EE','#DFF3EE','#FDEEC8'],['#6FC4E6','#BFE8F2','#FFF3D0'],['#C6D2E0','#E6E4E6','#F6E6D4'],['#1B2350','#3A4580','#8A6A9E'],['#A9CBE2','#DDE6EC','#F4E6CC'],['#202A5C','#4A4F94','#C48AA8']];
/* the building of a chapter: w x H css pixels, windows are painted afterwards */
function front(x,ch,w,h){const R=SN.rng('card'+ch),s=SKY[ch];x.fillStyle=lin(x,0,0,0,h,[0,s[0]],[.6,s[1]],[1,s[2]]);x.fillRect(0,0,340,h);if(ch===4||ch===6)starry(x,R,40,340,h*.6);else{cloud(x,60,22,.9,'#FFFFFF','rgba(255,255,255,.2)');cloud(x,286,16,.7,'#FFFFFF','rgba(255,255,255,.2)')}
  const ground=(y,c,o)=>K.grass(x,0,y,340,h-y,{col:c,rnd:R,...o});
  if(ch===1||ch===6){const n=ch===6,T=n?36:46;ground(h-20,n?'#E6ECF6':'#8FBF6A',{flowers:n?0:'#F3D3DA'});const W='#F3E1C6';
    roofs(x,`M6 ${T+8}L34 8H306L334 ${T+8}z`,6,8,328,T,'#C46C50',R,8,12);const g=`M128 ${T+8}V26L170 -4L212 26V${T+8}z`;path(x,g,'#EED9BC','#A8866A',1);inside(x,g,()=>K.boards(x,128,-4,84,T+12,{flat:'h',n:7,col:'#EED9BC',rnd:R}));
    x.save();x.beginPath();x.rect(14,T+6,312,h-T-14);x.clip();x.fillStyle=lin(x,14,0,326,0,[0,dk(W,.1)],[.3,W],[.7,lt(W,.4)],[1,dk(W,.14)]);x.fillRect(14,T,312,h);grain(x,14,T,312,h,.6);x.fillStyle=lin(x,0,T+6,0,T+20,[0,'rgba(58,18,56,.35)'],[1,'rgba(58,18,56,0)']);x.fillRect(14,T+6,312,14);x.restore();
    shape(x,rd(2,T+2,336,7,3),2,T+2,336,7,{col:'#FFF3DF',lw:1});if(ch===1)shape(x,rd(12,107,316,6,1),12,107,316,6,{col:'#FFF3DF',lw:.8});K.brick(x,14,h-16,312,8,{col:'#B9A79A',col2:'#D9CBBB',size:[16,5],rnd:R});
    if(n){for(const[a,b,q]of[[2,-2,336],[126,-10,90]])K.snow(x,a,b+(q<100?0:6),q,q<100?14:10,{kind:'cap',rnd:R});K.snow(x,-6,h-20,352,24,{kind:'drift',rnd:R});path(x,'M40 50Q100 64 170 52T302 50',null,'#2F6B52',4);for(let i=0;i<17;i++){const a=42+i*16.2,c=['#FFD34E','#F45F8A','#7CC0E8','#FFF3C8'][i%4],y=52+Math.sin(i*.75)*4;oval(x,a,y+4,5,5,rad(x,a,y+4,8,[0,al(c,.8)],[1,al(c,0)]));oval(x,a,y+4,2.2,2.6,c,INK,.6)}for(const a of[6,318]){for(const[y,q]of[[h-14,16],[h-30,13],[h-44,9]])shape(x,`M${a+8-q} ${y}L${a+8} ${y-24}L${a+8+q} ${y}z`,a-8,y-24,32,24,{col:'#2F6B52',lw:.9});K.snow(x,a-2,h-72,20,9,{kind:'cap',rnd:R})}}
    else{for(const[a,q]of[[-10,40],[312,44]])K.bush(x,a,h-36,q,30,{col:'#5E9458',flowers:'#F7C6D3',rnd:R,step:5})}}
  if(ch===2){K.water(x,0,h-44,340,46,{rnd:R});const hull='M6 98H334Q322 150 296 166H52Q18 150 6 98z';shape(x,rd(60,38,186,52,8),60,38,186,52,{col:'#FBF4E6',lw:1});shape(x,rd(52,32,202,9,4),52,32,202,9,{col:'#FFFFFF',lw:1});x.fillStyle='#F0705C';x.fillRect(61,82,184,5);shape(x,rd(20,86,300,14,4),20,86,300,14,{col:'#C98F56',lw:1});for(let i=0;i<16;i++)ln(x,`M${26+i*19} 86v-13`,'#EFE6D6',1.6);ln(x,'M22 74H54M252 74H318','#FFFFFF',2);
    path(x,hull,lin(x,0,98,0,168,[0,'#3F6094'],[.5,'#2E4A78'],[1,'#1E3358']),'#1B2A48',1.3);inside(x,hull,()=>{grain(x,0,96,340,74,.6);x.fillStyle='#FBF4E6';x.fillRect(0,100,340,5);x.fillStyle='#F0705C';x.fillRect(0,154,340,14);x.fillStyle=rad(x,110,104,200,[0,'rgba(190,220,255,.3)'],[1,'rgba(190,220,255,0)']);x.fillRect(0,96,340,74)});
    shape(x,'M262 86V8L264 8V86z',262,8,2,78,{col:'#E9DDCB',lw:.8});path(x,'M264 10Q292 18 314 12Q300 24 316 34Q290 40 264 32z','#F45F8A',INK,1);path(x,B().star(282,22,6,.48),'#FFF3C8');for(let j=0;j<3;j++){const y=h-24+j*9;path(x,`M0 ${y}q14 -7 28 0t28 0 28 0 28 0 28 0 28 0 28 0 28 0 28 0 28 0 28 0 28 0 28 0`,al(['#5FC0CE','#3FA6B8','#2F8CA4'][j],.9),'rgba(230,250,255,.75)',1.4);x.fillStyle=['#4FB4C4','#3A9CB0','#2F8CA4'][j];x.fillRect(0,y+1,340,30)}}
  if(ch===3){ground(h-22,'#C2C98A');for(const[a,c]of[[14,'#D9803A'],[326,'#B9502F'],[306,'#E3A93B']]){ln(x,`M${a} ${h-16}V${h-66}`,'#6E4A3A',4);K.bush(x,a-24,h-104,48,48,{col:c,rnd:R,step:5,shadow:false})}
    const bx=(X,Y,W,H)=>{contact(x,X+W/2,Y+H,W*.55,6,.3);x.save();x.beginPath();x.rect(X,Y,W,H);x.clip();x.fillStyle=lin(x,X,Y,X+W,Y+H,[0,'#FFFFFF'],[.5,'#EEF1F4'],[1,'#CBD4DE']);x.fillRect(X,Y,W,H);grain(x,X,Y,W,H,.5);x.restore();rr(x,X,Y,W,H,1,null,'#8E9BB0',1);shape(x,rd(X-6,Y-6,W+12,8,1.4),X-6,Y-6,W+12,8,{col:'#F7F9FB',lw:.9});x.fillStyle='rgba(43,40,80,.16)';x.fillRect(X,Y+2,W,6)};bx(66,30,210,70);bx(24,102,262,60);shape(x,rd(236,112,34,50,1),236,112,34,50,{col:'#8E9BB0',lw:1});oval(x,263,138,2,2,'#F2C777',INK,.7);for(let i=0;i<4;i++)K.bush(x,26+i*56,h-32,30,16,{col:'#7E9460',square:1,rnd:R,step:4})}
  if(ch===4){const g=x;path(g,'M0 86L46 40L78 70L120 26L170 78L220 44L262 76L304 36L340 70V130H0z','#3E4680');path(g,'M120 26l13 14l-8 3l-6 -5l-8 6zM304 36l10 13l-8 0l-5 -4l-7 5z','#C9CDEB');K.grass(x,0,h-30,340,34,{col:'#4E5A86',rnd:R});x.fillStyle='#6E5A5A';x.fillRect(0,h-16,340,16);for(let i=0;i<22;i++)shape(x,rd(i*16-3,h-14,9,5,.6),i*16-3,h-14,9,5,{col:'#7E5A44',lw:.6});K.metal(x,0,h-18,340,4,{col:'#B9C4CE',r:0,lw:.6});
    shape(x,'M-6 52Q-6 40 12 40H328Q346 40 346 52V58H-6z',-6,40,352,18,{col:'#4B5468',lw:1.1});shape(x,rd(-8,54,356,82,4),-8,54,356,82,{col:'#2F6A5C',lw:1.3,line:'#17362F'});x.fillStyle='#E3C27A';x.fillRect(-8,62,356,2.4);x.fillRect(-8,120,356,2.4);x.save();x.fillStyle='rgba(255,240,205,.12)';x.fillRect(-8,56,356,5);x.restore();for(const a of[32,86,254,308]){oval(x,a,h-24,10.5,10.5,'#3E3A50',INK,1.4);oval(x,a,h-24,4,4,'#B9C4CE',INK,1)}for(const a of[59,281])shape(x,rd(a-34,h-37,68,7,2),a-34,h-37,68,7,{col:'#4B5468',lw:1})}
  if(ch===5){path(x,'M172 60L222 12L240 28L262 6L330 62z','#A9B8D8','#8A9AC0',1);path(x,'M222 12l-22 22l12 -4l8 8l10 -10l8 6zM262 6l-20 22l12 -5l9 9l12 -9l10 4z','#FFFFFF');K.grass(x,0,h-26,340,30,{col:'#B4A862',rnd:R});
    roofs(x,`M18 100L74 28H246L322 100z`,18,28,304,74,'#8A6A5A',R,8,12);const g='M92 100V44L156 14L220 44V100z';path(x,g,'#B98254','#6E4630',1);inside(x,g,()=>K.log(x,92,10,128,92,{size:13,rnd:R}));for(const q of[-1,1])shape(x,`M156 6L${156+q*76} 42v8L156 17z`,q<0?80:156,6,76,44,{col:'#F4EDE0',lw:.9});K.log(x,30,100,280,h-116,{size:13,rnd:R});rr(x,30,100,280,h-116,1,null,'#6E4630',1);x.fillStyle=lin(x,0,100,0,112,[0,'rgba(58,18,56,.4)'],[1,'rgba(58,18,56,0)']);x.fillRect(30,100,280,12);K.brick(x,262,14,20,40,{col:'#B9705A',size:[7,4],rnd:R});ln(x,`M36 ${h-16}H318`,'#8E6A44',5);for(let i=0;i<5;i++){const a=[12,24,330,318,336][i];oval(x,a,h-12-(i%2)*7,6,6,rad(x,a-2,h-15-(i%2)*7,9,[0,'#FF9C80'],[.5,'#D84B3E'],[1,'#8E2A2A']),INK,1)}}
}
const CUR=['','#E98AA2','#F0705C','#E3A93B','#A8455F','#FFFFFF','#D84B3E'];
function postcard(p,ch,o){const list=SN.days.filter(s=>chapterOf(s)===ch&&/^d\d+$/.test(s.id)).sort((a,b)=>a.n-b.n),first=FIRST[ch],openCh=d().done>=first-1,c=el('div','card3'+(openCh?'':' locked'),p),name='chapter.'+ch;skin(c,'photo',{seed:ch+2});
  if(!openCh){c.append(icon('postcard',52));const w=el('div','',c);el('h3','',w,T(name+'.when'));el('p','small',w,T('ui.map.locked'));return c}
  const F=CH[ch],b=el('div','pic',c);b.style.aspectRatio='340 / '+F.H;const n=F.w.length,days=[];for(let i=0;i<n;i++)days.push('d'+(first+i));if(F.h&&ch===1)days.push('d8h');if(F.h&&ch===3)days.push('d20h');
  const info=days.map((id,i)=>{const s=SN.day.get(id),h=half(id),m=d().days[id],num=h?0:first+i,done=h?!!d().half[id]:d().done>=num,can=!!s&&(done||(h?d().done>=(id==='d8h'?8:20):num===d().done+1));return{id,s,h,m,num,done,can,x:h?F.h[0]:F.w[i][0],y:h?F.h[1]:F.w[i][1]}});
  const cv=el('canvas','',b);c.paint=()=>{const w=b.offsetWidth;if(!w||cv.width>400)return;const q=U.dpr(),k=w/340;cv.width=Math.round(w*q);cv.height=Math.round(w*F.H/340*q);const x=cv.getContext('2d');x.scale(q*k,q*k);front(x,ch,340,F.H);
    for(const t of info){const[W,H]=t.h?[28,28]:F.size,X=t.x-W/2,Y=t.y-H/2,m=t.m||{},gold=t.done&&(m.s||m.m);
      if(t.done){x.save();x.globalCompositeOperation='screen';const r=gold?W*1.5:W*1.1;x.fillStyle=rad(x,t.x,t.y,r,[0,gold?'rgba(255,196,80,.95)':'rgba(255,170,90,.6)'],[1,'rgba(255,170,90,0)']);x.fillRect(t.x-r,t.y-r,2*r,2*r);x.restore()}
      pane(x,X,Y,W,H,{round:F.round||t.h,lit:t.done?gold?1:.72:0,curtain:t.done&&!F.round&&!t.h?CUR[ch]:0,col:ch===2?'#E3B85A':ch===4?'#D9A441':ch===3?'#F7F9FB':ch===5?'#5E9BC4':'#FFF6E6',bars:t.done||t.can?0:undefined,f:F.round?4.4:3.4,sill:F.round?0:undefined,m:2});
      if(t.h){drawIcon(x,'moon',t.x,t.y,t.can?21:14);if(!t.can){x.fillStyle='rgba(46,51,95,.62)';oval(x,t.x,t.y,14,14,'rgba(46,51,95,.62)')}continue}
      if(gold)drawIcon(x,m.s?'star':'moon',t.x,t.y-H*.2,20);if(m.h)drawIcon(x,'heart',t.x+W*.34,t.y-H*.3,13);
      x.font='900 17px Rubik,"Trebuchet MS",sans-serif';x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';const ny=t.y+(gold?H*.24:1);x.lineWidth=4;x.strokeStyle=t.done?INK:t.can?INK:'rgba(30,24,66,.8)';x.strokeText(t.num,t.x,ny);x.fillStyle=t.done?'#FFF6D8':t.can?'#FFE08A':'#AEB4DA';x.fillText(t.num,t.x,ny)}
    x.fillStyle=lin(x,0,0,340,F.H,[0,'rgba(255,240,210,.18)'],[.5,'rgba(255,240,210,0)'],[1,'rgba(74,31,61,.18)']);x.fillRect(0,0,340,F.H);grain(x,0,0,340,F.H,.4)};
  for(const t of info)if(t.can){const a=btn('',()=>o.day(t.id),{cls:'',say:t.h?T('day.'+t.id+'.title'):T('ui.day',{n:t.num}),id:'day-'+t.id});a.className='win'+(t.h?' r':F.round?' r':'')+(!t.done?' now':'');a.style.left=t.x/3.4+'%';a.style.top=t.y/F.H*100+'%';b.append(a)}
  const l=el('div','legend',c);el('b','',l,T(name+'.title'));const st=info.filter(t=>!t.h&&t.m&&(t.m.s||t.m.m)).length;const e=el('span','over',l);e.append(st+'/'+n);const ic=icon('star',18);ic.style.display='inline-block';ic.style.verticalAlign='-3px';ic.style.marginLeft='3px';e.append(ic);el('p','wish',c,T(name+'.card'));return c}
const FIRST=[0,1,11,19,25,30,37];
function map(o){const p=page('map',T('ui.map.title'),'wall',{col:'#7FAFBE',motif:'star'});el('p','hint',foot(o.back),T('ui.map.hint'));const cards=[];let now=null;for(let ch=1;ch<=6;ch++){const c=postcard(p,ch,o);if(c.paint){cards.push(c);now=c}}
  if(now&&now!==cards[0])p.scrollTop=Math.max(0,now.offsetTop-20);gallery(p,cards.map(c=>[c,c.paint]))}

/* ================= shop ================= */
let tab='tools';
function shop(o,t){if(t)tab=t;const D=d(),p=page('shop',T('ui.shop.title'),'table');const purseE=purse(p.head),tabs=[['tools',T('ui.shop.tools')],['home',T('ui.shop.home')]];if(D.home.sewing)tabs.push(['kerchiefs',T('ui.shop.kerchiefs')]);else if(tab==='kerchiefs')tab='tools';foot(o.back,tabs,tab,k=>shop(o,k));
  const pay=(price,row,buy)=>{if(D.coins<price){row.classList.remove('shake');void row.offsetWidth;row.classList.add('shake');fx('refuse');return}D.coins-=price;buy();SN.save.write();fx('coin');fx('win');const y=p.scrollTop;shop(o);cur.style.animation='none';cur.querySelector('.page').scrollTop=y};
  const row=(pc,name,line)=>{const r=el('div','item',p);skin(r,'slip',{r:9,stitch:5,seed:p.children.length});r.append(pc);const w=el('div','w',r);el('h3','',w,name);if(line)el('p','small',w,line);r.w=w;return r};
  const price=(r,n,buy,id)=>{const b=btn('',()=>pay(n,r,buy),{id});b.append(icon('coin',22),el('span','',null,n));if(D.coins<n)b.style.opacity=.6;else b.classList.add('sun');b.style.minHeight='50px';b.style.fontSize='18px';r.append(b)},have=(r,s)=>{const h=el('div','have',r);h.append(icon('check',26));el('span','',h,s)};
  if(tab==='tools')for(const k in SN.shop.tools){const l=D.tools[k]||0,r=row(pic(k,52),T('shop.'+k+'.name'),T('shop.'+k+'.line')),P=SN.shop.tools[k],g=el('div','pips',r.w);for(let i=0;i<P.length;i++)el('i',i<l?'on':'',g);if(l<P.length)price(r,P[l],()=>{D.tools[k]=l+1},'buy-'+k);else have(r,T('ui.shop.max'))}
  if(tab==='home'){const TR={lamp:1,geran:1,mug:1,garland:1,catbed:1,radio:1,cuckoo:1},ks=Object.keys(SN.shop.home).sort((a,b)=>!!D.home[a]-!!D.home[b]);for(const k of ks){const r=row(pic(k,54),T('shop.'+k+'.name'),T('shop.'+k+'.line'));if(TR[k])el('p','trav',r.w,T('ui.shop.travels'));if(D.home[k])have(r,T('ui.shop.have'));else price(r,SN.shop.home[k],()=>{D.home[k]=1},'buy-'+k)}}
  if(tab==='kerchiefs')for(const k in SN.shop.kerchiefs){const f=face('dasha','smile',64,{outfit:{kerchief:k}});f.className='ic mug';f.style.width=f.style.height='64px';const r=row(f,T('kerchief.'+k)),own=k==='dots'||D.kerchiefs[k];if(D.kerchief===k)have(r,T('ui.shop.worn'));else if(own)r.append(btn(T('ui.shop.wear'),()=>{D.kerchief=k;SN.save.write();SN.spr.free('');fx('fabric');shop(o)},{id:'wear-'+k}));else price(r,SN.shop.kerchiefs[k],()=>{D.kerchiefs[k]=1;D.kerchief=k;SN.spr.free('')},'buy-'+k)}}

/* ================= album ================= */
let leafNow='photos';
const MASKS='palm light figurehead sail buoy wave hatstand scarecrow snowman floorlamp'.split(' ');
function album(o,t){if(t)leafNow=t;const D=d(),p=page('album',T('ui.album.title'),'cover');foot(o.back,[['photos',T('ui.album.photos')],['finds',T('ui.album.finds')],['papers',T('ui.album.papers')],['masks',T('ui.album.masks')]],leafNow,k=>album(o,k));cur.querySelector('.foot2').classList.add('four4');
  if(leafNow==='photos'){if(D.ded&&D.flags.end)el('p','verse',p,D.ded);const g=el('div','grid photos',p);for(let i=1;i<=12;i++){const has=!!D.photos[i]||!!D.photos['p'+i],b=el(has?'button':'div','ph'+(has?'':' off'),g);if(has)b.type='button';skin(b,'photo',{seed:i});b.style.transform=`rotate(${((i*37)%5-2)*.5}deg)`;const w=(Math.min(SN.view.vw-28,360)-12)/2-14,[c,x]=canvas(w,w*2/3,b,'p');c.style.width='100%';
      if(has){x.save();SN.scene.photo(x,i,w,w*2/3,{full:D.flags.end?1:0});x.restore();b.addEventListener('click',()=>{fx('paper');look(o,i)})}else{x.fillStyle=lin(x,0,0,w,w*.66,[0,'#6A6478'],[1,'#3E394C']);x.fillRect(0,0,w,w*.67);x.globalAlpha=.5;drawIcon(x,'camera',w/2,w/3,38)}}
    if(!Object.keys(D.photos).length)el('p','none',p,T('ui.album.nophoto')).style.marginTop='22px'}
  if(leafNow==='finds'){let any=0;SN.words.finds.forEach((set,i)=>{const ch=i+1;if(D.done<FIRST[ch]-1)return;any=1;const s=el('div','set',p);skin(s,'sheet',{stitch:5,seed:ch});const l=el('div','legend',s);el('span','',l,T('chapter.'+ch+'.title'));const n=set.filter(f=>D.finds[f]).length;el('span','over',l,n+'/4');const g=el('div','four',s),say=el('p','small c',s,n?'':T('ui.album.nofind'));say.style.marginTop='8px';
      for(const f of set){const on=!!D.finds[f],c=el(on?'button':'div','cell'+(on?' on':''),g);if(on){c.type='button';c.append(pic(f,50,1));c.setAttribute('aria-label',T('find.'+f+'.name'));c.addEventListener('click',()=>{fx('tap');say.textContent='';el('b','',say,T('find.'+f+'.name')+'. ');say.append(T('find.'+f+'.line'))})}else{const q=icon('question',30);q.style.opacity=.3;c.append(q)}}
      if(n===4){const late=ch===6&&!D.flags.end;say.textContent=T(late?'ui.album.later':'ui.album.set');if(!late){const b=btn(T('ui.btn.remember'),()=>o.mem('m'+ch),{icon:'story',id:'mem-'+ch});b.style.marginTop='10px';b.style.width='100%';s.append(b)}}});if(!any)el('p','none',p,T('ui.album.nofind'))}
  if(leafNow==='papers'){const l=D.papers.slice().reverse();if(!l.length)el('p','none',p,T('ui.album.nopaper'));for(const id of l){const q=/^c(\d+)$/.exec(id);if(q){if(!SN.has('complaint.'+q[1]))continue;const c=el('div','clip hand',p);skin(c,'note');el('span','',c,whole(T('complaint.'+q[1])));continue}if(!SN.has('news.'+id))continue;const c=el('div','clip',p);skin(c,'news',{seed:SN.hash(id)%60});const n=/^d(\d+h?)$/.exec(id);el('p','over',c,T('name.paper')+(n&&!half(id)?' · '+T('ui.day',{n:n[1]}):''));el('h3','',c,T('news.'+id));if(n&&SN.has('elbow.'+n[1]))el('p','elbow',c,T('elbow.'+n[1])).style.marginTop='4px'}}
  if(leafNow==='masks'){const g=el('div','grid photos',p);MASKS.forEach((m,i)=>{const on=!!D.tricks[m],b=el('div','ph'+(on?'':' off'),g);skin(b,'photo',{seed:i+20});b.style.padding='8px 8px 10px';const f=on?face('violetta',['sly','flat','smile'][i%3],86):icon('disguise',86);f.className='';f.style.cssText='';f.style.width=f.style.height='86px';f.style.margin='0 auto 4px';if(!on)f.style.opacity=.3;b.append(f);const h=el('h3','c',b,on?T('disguise.'+m+'.name'):T('ui.album.nomask'));h.style.fontSize='15px';if(on)el('p','small c',b,T('disguise.'+m+'.line'))})}}
/* one photograph, close */
function look(o,i){const s=open('look','dim'),c=el('div','sheet',s);skin(c,'photo');c.style.padding='14px 14px 16px';const w=Math.min(352,SN.view.vw-28)-28,[cv,x]=canvas(w,w*2/3,c);cv.style.width='100%';cv.style.height='auto';SN.scene.photo(x,i,w,w*2/3,{full:d().flags.end?1:0});el('p','hand',c,T('photo.'+i+(d().photos[i]===2||d().photos['p'+i]===2?'.heart':'.line')));c.append(btn(T('ui.btn.back'),()=>album(o),{id:'bBack'}))}

/* ================= pause, settings, tips ================= */
function opts(c,again){const D=d(),g=el('div','opts',c),b=(k,v,f)=>{const e=btn('',()=>{f();SN.save.write();again()},{cls:'opt',id:'set-'+k});el('small','',e,T('ui.set.'+k));el('span','',e,v);g.append(e)},s=()=>SN.audio.set({music:D.music,fx:D.fx});
  b('music',T(D.music?'ui.on':'ui.off'),()=>{D.music=D.music?0:1;s()});b('fx',T(D.fx?'ui.on':'ui.off'),()=>{D.fx=D.fx?0:1;s()});b('clock',T(D.relaxed?'ui.off':'ui.on'),()=>SN.flow.relax(!D.relaxed));b('lang',T('ui.lang'),()=>SN.flow.lang(SN.lang==='ru'?'en':'ru'));
  if(D.home.radio){const l=['auto','mansion','yacht','villa','train','granny','winter','night'].filter(k=>k==='auto'||k==='mansion'||k==='night'||D.done>=FIRST[['','mansion','yacht','villa','train','granny','winter'].indexOf(k)]),k=l.includes(D.seen.radio)?D.seen.radio:'auto';b('radio',T('ui.radio.'+k),()=>{D.seen.radio=l[(l.indexOf(k)+1)%l.length];SN.flow.tune()});g.lastElementChild.style.gridColumn='1 / -1'}}
const still=()=>{if(cur){cur.style.animation='none';for(const e of cur.querySelectorAll('.sheet'))e.style.animation='none'}};
function pause(o,again){const s=open('pause','dim'),c=el('div','sheet',s);skin(c,'card');el('h2','',c,T('ui.pause'));el('p','small',c,T('ui.pause.line'));c.append(btn(T('ui.btn.resume'),o.resume,{cls:'sun',id:'bResume'}));opts(c,()=>pause(o,1));const r=el('div','row',c);r.append(btn(T('ui.btn.help'),()=>tips(o.id,()=>pause(o,1)),{cls:'slim',id:'bHelp'}));let sure=0;const q=btn(T('ui.btn.leave'),()=>{if(sure++)o.quit();else{q.querySelector('span').textContent=T('ui.btn.leave2');q.classList.add('on')}},{cls:'slim',id:'bQuit'});r.append(q);if(again)still()}
function settings(back,again){const s=open('settings','dim'),c=el('div','sheet',s);skin(c,'card');el('h2','',c,T('ui.set.title'));opts(c,()=>settings(back,1));const r=el('div','row',c);r.append(btn(T('ui.btn.help'),()=>tips(null,()=>settings(back,1)),{cls:'slim',id:'bHelp'}),btn(T('ui.btn.title'),()=>SN.flow.title(),{cls:'slim',id:'bTitle'}));c.append(btn(T('ui.btn.move'),()=>move({back:()=>settings(back,1)}),{cls:'slim',id:'bMove'}),btn(T('ui.btn.ok'),back,{cls:'sun',id:'bOk'}));if(again)still()}
/* everything explained so far, today first */
function tips(id,back){const s=open('tips','dim'),c=el('div','sheet tall',s);skin(c,'card');el('h2','',c,T('ui.help.title'));const l=el('div','tips',c),W=SN.words.help||{},seen=new Set(),add=k=>{if(seen.has(k)||!SN.has('help.'+k))return;seen.add(k);const r=el('div','tip',l);r.append(icon(SN.hud.sign[k]||'star',38));el('p','',r,T('help.'+k))};
  for(const k of W[id]||[])add(k);for(const q in W){const n=parseInt(q.slice(1));if(n<=d().done+1&&(!half(q)||d().half[q]))W[q].forEach(add)}c.append(btn(T('ui.btn.back'),back,{cls:'sun',id:'bBack'}))}

/* ================= the game moves to another phone =================
   o: {back, icon} icon: the code is for the same phone, for the game on the Home Screen */
function move(o){const s=open('move','dim'),c=el('div','sheet move',s),V=SN.save,mine=V.begun();skin(c,'card');el('h2','',c,T('ui.move.title'));const say=el('p','small',c,T(!mine?'ui.move.into':o.icon?'ui.move.icon':'ui.move.text'));say.setAttribute('aria-live','polite');
  if(mine){const t=el('textarea','field code',c);t.readOnly=true;t.rows=1;t.value=V.code();t.id='mvOut';t.spellcheck=false;t.setAttribute('aria-label',T('ui.move.code'));t.style.height=Math.min(112,t.scrollHeight+2)+'px';
    const all=()=>{try{t.focus({preventScroll:true});t.select();t.setSelectionRange(0,t.value.length)}catch(e){}};t.addEventListener('click',all);
    const b=btn(T('ui.btn.copy'),()=>{const w=b.querySelector('span'),yes=()=>{if(!b.isConnected)return;w.textContent=T('ui.btn.copied');after(2200,()=>{w.textContent=T('ui.btn.copy')})},
        /* no clipboard: the old way, and if that is forbidden too, the code lies there selected */
        hand=()=>{if(!b.isConnected)return;all();let ok=false;try{ok=document.execCommand('copy')}catch(e){}if(ok)yes();else say.textContent=T('ui.move.hand')};
      try{const p=navigator.clipboard&&navigator.clipboard.writeText&&navigator.clipboard.writeText(t.value);if(p&&p.then)p.then(yes,hand);else hand()}catch(e){hand()}},{cls:'sun',id:'bCopy'});c.append(b);
    const h=el('p','small part',c,T('ui.move.have'));h.id='mvSay'}
  const no=mine?c.lastElementChild:say,i=el('input','field code',c);i.type='text';i.id='mvIn';i.placeholder=T('ui.move.place');i.setAttribute('aria-label',T('ui.move.place'));for(const[k,v]of[['autocomplete','off'],['autocapitalize','off'],['autocorrect','off'],['spellcheck','false'],['enterkeyhint','done']])i.setAttribute(k,v);
  const go=()=>{const r=V.read(i.value),why=r.why||(mine&&V.code(r.d)===V.code()?'same':null);if(why){no.textContent=T('ui.move.'+why);no.classList.add('no');i.classList.remove('shake');void i.offsetWidth;i.classList.add('shake');fx('refuse');return}
    i.blur();const f=()=>{V.bring(r.d);SN.flow.moved()};if(mine)bring(r.d,{go:f,back:()=>move(o)});else f()};
  i.addEventListener('input',()=>{if(no.classList.contains('no')){no.classList.remove('no');no.textContent=T(mine?'ui.move.have':'ui.move.into')}});i.addEventListener('keydown',e=>{if(e.key==='Enter')go()});
  c.append(btn(T('ui.btn.bring'),go,{cls:mine?'slim':'sun',id:'bBring'}));const r=el('div','row',c);r.append(btn(T('ui.btn.back'),o.back,{cls:'plain',id:'bBack'}));
  if(V.kept()){let sure=0;const u=btn(T('ui.btn.undo'),()=>{if(sure++){V.undo();SN.flow.moved(1)}else u.querySelector('span').textContent=T('ui.btn.undo2')},{cls:'plain',id:'bUndo'});r.append(u)}}
/* what comes and what is here, side by side, before one takes the place of the other */
function bring(n,o){const s=open('bring','dim'),c=el('div','sheet',s);skin(c,'card');el('h2','',c,T('ui.bring.title'));const w=el('div','opts',c);
  for(const[k,v]of[['here',d()],['from',n]]){const e=el('div','novel two',w);skin(e,'slip',{r:7,col:k==='from'?'#FFF3C8':'#FFF9EC',seed:k.length});el('b','',e,T('ui.bring.'+k));el('p','',e,T('ui.bring.days',{n:v.done}));el('p','',e,T('ui.bring.coins',{n:v.coins}))}
  el('p','small',c,T('ui.bring.text'));c.append(btn(T('ui.btn.replace'),o.go,{cls:'sun',id:'bReplace'}),btn(T('ui.btn.leaveit'),o.back,{cls:'plain',id:'bLeave'}))}
function moved(o){const k=o.undone?'undone':'moved',s=open('moved','dim'),c=el('div','sheet',s);skin(c,'card');el('h2','',c,T(`ui.${k}.title`));const l=el('div','say',c);l.append(face('dasha','joy',64));el('p','',l,T(`ui.${k}.text`));c.append(btn(T('ui.btn.go'),o.go,{cls:'sun',id:'bOk'}));fx('win')}

/* ================= an icon on the Home Screen ================= */
/* the sign of the Share button (a sheet and an arrow out of it) and of "add" */
function sign(px,f){const[c,x]=canvas(px,px,null,'ic');c.style.width=c.style.height=px+'px';x.scale(px/24,px/24);x.lineCap=x.lineJoin='round';rr(x,1,1,22,22,6,'#FFFDF6','rgba(74,31,61,.45)',1);f(x);return c}
const share=x=>path(x,'M9 9.4H6.6V19.4H17.4V9.4H15M12 14.4V4.6M8.8 7.4L12 4.4L15.2 7.4',null,'#2E7BD6',1.7),plus=x=>{rr(x,5.4,5.4,13.2,13.2,3.4,null,INK,1.6);path(x,'M12 8.8V15.2M8.8 12H15.2',null,INK,1.7)};
function home(o){const s=open('home','dim'),c=el('div','sheet',s);skin(c,'card');el('h2','',c,T('ui.home.title'));el('p','small',c,T('ui.home.why',{b:'Safari'}));
  for(const[k,i]of[['share',sign(38,share)],['add',sign(38,plus)],['code',icon('suitcase',38)]]){const r=el('div','tip',c);r.style.textAlign='left';r.append(i);el('p','',r,T('ui.home.'+k))}
  c.append(btn(T('ui.btn.getcode'),()=>move({icon:1,back:()=>home(o)}),{cls:'sun',id:'bGetCode'}),btn(T('ui.btn.notnow'),o.go,{cls:'plain',id:'bNotNow'}))}

/* ================= an ordinary Tuesday ================= */
function tuesday(o){const all=[],p=page('tuesday',T('day.endless.title'),'wall',{col:'#C9A08A',motif:'leaf'});foot(o.back);el('p','verse',p,T('ui.tue.where'));o.places.forEach(([place,ch],i)=>{const c=el('button','card3',p);c.type='button';c.id='tue-'+place;skin(c,'photo',{seed:i+3});const b=el('div','pic',c);b.style.aspectRatio='340 / 150';const cv=el('canvas','',b);all.push([c,()=>{const w=b.offsetWidth,q=U.dpr();cv.width=w*q;cv.height=w*150/340*q;const x=cv.getContext('2d'),F=CH[ch];x.scale(q*w/340,q*w/340);x.translate(0,150-F.H);front(x,ch,340,F.H);for(const[a,y]of F.w)pane(x,a-F.size[0]/2,y-F.size[1]/2,F.size[0],F.size[1],{lit:1,round:F.round,curtain:F.round?0:CUR[ch]})}]);
    const l=el('div','legend',c);el('b','',l,T('chapter.'+ch+'.title'));el('span','over',l,T('ui.tue.best',{n:d().best[place]||0}));c.addEventListener('click',()=>{fx('button');o.go(place)})});gallery(p,all)}

/* something broke: say so, and offer a way on */
function oops(go){const s=open('oops','dim'),c=el('div','sheet',s);skin(c,'card');c.append(icon('shards',64));c.lastElementChild.style.margin='0 auto';el('p','',c,T('ui.oops'));c.append(btn(T('ui.btn.ok'),go,{cls:'sun',id:'bOk'}))}

SN.screens={title,ded,clock,old,day,evening,room,map,shop,album,look,pause,settings,tips,move,bring,moved,home,tuesday,oops,hide:()=>hide(),fit(){if(cur&&cur.fit)cur.fit()},draw,wipe,FIRST,get open(){return cur&&cur.dataset.name}};
})(globalThis.SN=globalThis.SN||{});
