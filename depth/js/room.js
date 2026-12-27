/* The room: the villa's living room, drawn a little closer together so that it fits a phone held upright, with the wall that the villa leaves
   open towards the kitchen, on its piece of garden. Furniture, floor, garden and people are the drawings of ../v3; only walls, window holes
   and the ground are put together here. */
(function(SN){'use strict';
const W=9,D=8,WH=108,TH=.35,P=SN.P,{lt,dk,grad,poly,rr,el}=SN.iso,K=SN.kit,U=K.U,{group,record}=SN.layers;

const villa=SN.house,garden=SN.shell.steps,skin=id=>villa.byId[id].skin;
SN.houses.add({id:'glass',wall:{L:D,R:W},rooms:[['living',0,0,W-1,D-1]],low:[],front:[['x',W,0,D],['y',D,0,W]],stroll:[],views:[],family:{},
  f:[['tv','tv',0,1,1,3,58,'E',[1,2],[1,1],[1,3]],
    ['corner','plant',0,0,1,1,60,'S',[1,1],[1,0],{skin:skin('lplant')}],
    ['sofa','sofa',2,0,4,2,34,'S',[3,2],[4,2],[2,2],[5,2]],
    ['fire','fireplace',6,0,3,1,64,'S'],
    ['lamp1','sidetable',0,4,1,1,50,'S'],
    ['arm','armchair',0,5,2,2,34,'E'],
    ['ctable','coffeetable',2,3,3,2,16,'S',[3,5],[2,5],[4,5],[5,3],[5,4],[3,2]],
    ['piano','piano',6,4,3,2,34,'S'],['pstool','stool',7,3,1,1,16,'S'],
    ['aqua','aquarium',3,7,3,1,46,'S',[4,6],[3,6],[5,6],[6,7]],
    ['palm','plant',2,7,1,1,70,'S',{skin:skin('palm')}]],
  mess:{sofa:['fluff',1.8,50],ctable:['wipe',1.4,40],aqua:['wipe',2.4,70],corner:['water',1.4,40]},seats:{}});
SN.at('glass');const H=SN.house;

/* ================= walls and ground ================= */
/* windows: along the wall from a, w cells wide, v units down from its top, h high */
const WIN={L:{a:5,w:1.9,v:15,h:44},R:{a:2.35,w:3.3,v:15,h:58}};
const stripes=(q,a,w,c)=>{q.fillStyle=grad(q,[0,0],[0,WH],[0,lt(c,.14)],[1,dk(c,.06)]);q.fillRect(a,0,w,WH);q.fillStyle='rgba(255,255,255,.13)';for(let i=0;i<w;i+=22)q.fillRect(a+i,0,11,WH);
  q.fillStyle='#F4F7F6';q.fillRect(a,74,w,34);q.fillStyle='#FFFFFF';q.fillRect(a,72,w,3);q.strokeStyle='rgba(90,120,140,.35)';q.lineWidth=.8;for(let i=0;i<w/U;i++){rr(q,a+4+i*U,79,U-8,18,1);q.stroke()}
  q.fillStyle='#FFFDF7';q.fillRect(a,0,w,5);q.fillRect(a,100,w,8);q.strokeStyle='rgba(120,95,80,.4)';q.lineWidth=.6;q.strokeRect(a,0,w,5);q.strokeRect(a,100,w,8)};
/* a window of the game with its panes taken out: what is behind it really is behind it */
const hole=(q,u,{w,v,h},o)=>{const n=o.n,l=w*U;K.win(q,u,v,l,h,o);q.save();q.globalCompositeOperation='destination-out';q.fillStyle='#000';for(let i=0;i<n;i++)q.fillRect(u+l*i/n+(i?1.4:.4),v+.4,l/n-(i?1.4:.4)-(i<n-1?1.4:.4),h-.8);q.restore();K.shine(q,u,v,l,h,.2)};
const shade=(q,a,w)=>{q.fillStyle=grad(q,[a,0],[a+w,0],[0,'rgba(70,45,80,.20)'],[1,'rgba(70,45,80,0)']);q.fillRect(Math.min(a,a+w),0,Math.abs(w),WH)};
/* what is seen in the depth of the wall through the hole: the sill and the side of it */
const reveal=(x,side,{a,w,v,h})=>{const z=WH-v-h,sill=(...r)=>group(x,{k:'T',v:z},x=>{x.save();x.translate(0,-z);K.quad(x,...r,'#FFFDF7',0);x.restore()});if(side==='R'){sill(a,-TH,a+w,0);group(x,{k:'R',v:a},x=>{poly(x,[P(a,0,z+h),P(a,-TH,z+h),P(a,-TH,z),P(a,0,z)]);x.fillStyle='#D9CDC2';x.fill()})}
  else{sill(-TH,a,0,a+w);group(x,{k:'L',v:a},x=>{poly(x,[P(-TH,a,z+h),P(0,a,z+h),P(0,a,z),P(-TH,a,z)]);x.fillStyle='#EFE6DB';x.fill()})}};
/* the two curtains and their rail, a hand's breadth before the wall */
function curtains(q,u,l,v,h,c){for(const s of[0,1]){const a=s?u+l+7:u-7,d=s?-1:1,w=20;q.beginPath();q.moveTo(a,v-8);q.lineTo(a+d*w*1.2,v-8);q.quadraticCurveTo(a+d*w*1.1,v+h*.45,a+d*w*.45,v+h*.62);q.quadraticCurveTo(a+d*w*.75,v+h*.8,a+d*w*.8,v+76);q.lineTo(a-d*2,v+76);q.closePath();
    q.fillStyle=grad(q,[a,0],[a+d*w,0],[0,dk(c,.12)],[.35,lt(c,.25)],[.6,c],[.8,lt(c,.18)],[1,dk(c,.12)]);q.fill();K.line(q,dk(c,.5),.8);q.beginPath();for(const t of[.3,.62,.9]){q.moveTo(a+d*w*t,v-7);q.quadraticCurveTo(a+d*w*t*.95,v+h*.4,a+d*w*(.1+t*.32),v+h*.6);q.lineTo(a+d*w*t*.7,v+75)}K.line(q,SN.iso.al(dk(c,.4),.4),.8);
    rr(q,a+(s?-w*.55:-1),v+h*.59,w*.55+1,3.6,1.5);q.fillStyle='#F2B632';q.fill();K.line(q,'#8a641a',.6)}
  rr(q,u-14,v-11,l+28,3.4,1.7);q.fillStyle='#A8683A';q.fill();K.line(q,'#5b3b28',.7);for(const a of[u-14,u+l+14]){q.beginPath();q.arc(a,v-9.3,3,0,7);q.fillStyle='#D79A5B';q.fill();K.line(q,'#5b3b28',.7)}}

function walls(x){const wl=WIN.L,wr=WIN.R,end='#EFE4D6';
  reveal(x,'L',wl);group(x,{k:'box',a:[-TH,-TH,0,TH,D+TH,WH]},x=>{SN.iso.box(x,-TH,-TH,0,TH,D+TH,WH,{c:end,top:'#FFFDF7',line:'#B7A896'});K.R(x,q=>{stripes(q,0,D*U,'#F6D79A');shade(q,D*U,-20);K.art(q,K.uR(4.55),16,34,28,3,'#D79A5B');hole(q,K.uR(wl.a+wl.w),wl,{view:'garden',val:'#E3452F',n:2})})});
  reveal(x,'R',wr);group(x,{k:'box',a:[0,-TH,0,W,TH,WH]},x=>{SN.iso.box(x,0,-TH,0,W,TH,WH,{c:end,top:'#FFFDF7',line:'#B7A896'});K.L(x,q=>{stripes(q,0,W*U,'#8CCBDD');shade(q,0,20);K.art(q,18,17,34,42,2,'#FFFFFF');hole(q,wr.a*U,wr,{view:'garden',n:3})})});
  group(x,{k:'L',v:.16},x=>SN.iso.onL(x,0,.16,0,WH,q=>curtains(q,wr.a*U,wr.w*U,wr.v,wr.h,'#2FA3BF')));
  /* the breast over the fire, with the painting of the sea */
  SN.iso.box(x,6.25,0,58,2.5,.42,WH-58,{c:'#E9E1D6',top:'#FFFDF7'});SN.iso.onL(x,6.25,.42,58,WH-58,q=>{q.fillStyle='#FFFDF7';q.fillRect(0,0,2.5*U,5);const S=SN.rng('ch');q.strokeStyle='rgba(140,115,95,.4)';q.lineWidth=.7;for(let r=0;r<6;r++)for(let i=0;i<5;i++)if(S()<.6){rr(q,2+i*17+(r%2)*6,7+r*7.4,15,6,1);q.stroke()}K.art(q,17,9,51,30,0,'#D9A62E')})}

const tiles=K.floor(H.rooms[0],['tile','#DDB47E']);
function ground(x){group(x,{k:'T',v:0},x=>{for(const f of[tiles,rugs,K.foot,x=>K.sun(x,2.8,2.1,3.3,3.4,.7,3,1),x=>K.sun(x,2.2,4.9,3,1.9,.6,2,0),...K.shades]){x.save();f(x);x.restore()}})}
function rugs(x){K.rug(x,1.5,2.2,4.3,3.8,'#8FA6C4','#5F7BA3','#DDE6F1');const dia=(u,v,r,c)=>{poly(x,[P(u-r,v),P(u,v-r),P(u+r,v),P(u,v+r)]);x.fillStyle=c;x.fill()};for(let i=0;i<5;i++)for(let j=0;j<4;j++){const u=2.1+i*.78,v=2.9+j*.8;dia(u,v,.36,(i+j)%2?'#A9BDD6':'#7F98BA');dia(u,v,.15,(i+j)%2?'#E9EFF6':'#F2D9A0')}
  const ring=(r,c)=>{poly(x,K.oval(7.35,5,r*.7,r*.95,44).map(p=>P(...p)));x.fillStyle=c;x.fill()};ring(2.36,'rgba(60,35,50,.16)');ring(2.28,'#1d4f4a');ring(2.24,'#2F7D74');ring(2.05,'#E9DDBE');ring(1.94,'#4FA397');ring(1.2,'#E9DDBE');ring(1.1,'#3E8E84')}

/* the garden is an island: the villa's own terrace and pool behind the house, lawn round it, earth below */
const ISLE=[-5.5,-14.6,W+2.2,D+2.2],SX=11;
const square=(x,[a,b,c,d])=>poly(x,[P(a,b),P(c,b),P(c,d),P(a,d)]);
function earth(x){const[a,b,c,d]=ISLE,w=c-a,e=d-b;const under=[[[a+.7,b+.7],[c-.7,b+.7],[c-.7,d-.7],[a+.7,d-.7]],-170,148,.3];
  group(x,{k:'prism',a:under},x=>{K.prism(x,under[0],under[1],under[2],{c:'#94664B',taper:under[3],line:'#4b2f22'});const R=SN.rng('rock');x.save();x.globalCompositeOperation='source-atop';
    for(let i=0;i<5;i++){x.beginPath();for(let X=-640;X<=640;X+=16)x[X>-640?'lineTo':'moveTo'](X,(c+d)*12+18+i*27-Math.abs(X-24)*(.5-i*.035)+Math.sin(X*.05+i*2)*4);K.line(x,i%2?'rgba(255,225,190,.2)':'rgba(60,30,25,.28)',i%2?7:4)}
    for(let i=0;i<150;i++){const X=24+(R()-.5)*760,Y=(c+d)*12+16+R()*130-Math.abs(X-24)*.42,r=4+R()*9;rr(x,X,Y,r*1.7,r,3);x.fillStyle=i%3?'rgba(60,30,30,.16)':'rgba(255,225,190,.22)';x.fill()}x.restore()});
  group(x,{k:'box',a:[a,b,-24,w,e,24]},x=>{SN.iso.box(x,a,b,-24,w,e,24,{c:'#A9744F',top:'#8CC75A',line:'#4b2f22'});const R=SN.rng('isle');
    for(const[on,l]of[[f=>SN.iso.onL(x,a,d,-24,24,f),w*U],[f=>SN.iso.onR(x,c,d,-24,24,f),e*U]])on(q=>{for(let i=0;i<l/16;i++){q.fillStyle=i%2?'rgba(70,40,25,.35)':'rgba(255,235,200,.3)';rr(q,R()*l,11+R()*9,5+R()*7,3+R()*2,2);q.fill()}
      q.beginPath();q.moveTo(-2,0);q.lineTo(-2,6);for(let i=0;i<l;i+=9)q.quadraticCurveTo(i+4.5,9+R()*5,i+9,5+R()*2);q.lineTo(l+12,0);q.closePath();q.fillStyle='#6FAF45';q.fill();K.line(q,'#3f7a2c',.8);q.fillStyle='#8CC75A';q.fillRect(-2,-1,l+14,3)});
    square(x,[a,b,c,d]);x.save();x.clip();for(let j=b;j<d;j+=4)K.quad(x,a,j,c,j+2,'#9AD367',0);
    x.beginPath();for(let i=0;i<620;i++){const g=P(a+R()*w,b+R()*e);x.moveTo(g[0]-1.8,g[1]-2.6);x.lineTo(g[0],g[1]);x.lineTo(g[0]+1.4,g[1]-3.2)}K.line(x,'rgba(62,130,48,.42)',.8);
    x.beginPath();x.rect(-900,-900,1800,1800);x.save();square(x,[a+.5,b+.5,c-.5,-TH]);x.clip();x.translate(-SX*24,-SX*12);garden[4](x);garden[5](x);x.restore();x.restore()})}
/* what stands behind the walls, from back to front */
function behind(x){const[a,b,c]=ISLE;K.hedge(x,a+.4,b+.4,c-a-.8,.9,13,['#F45F8A','#FFFFFF','#FFB3C6']);K.palm(x,-3.4,-12.4,84,1.05,2);K.hedge(x,a+.4,b+1.6,.9,12,12,['#FFFFFF','#FFB3C6']);K.palm(x,7.8,-12.2,80,1,1);
  K.tree(x,-4,-1.4,27,'#5FB04E',1,'#F9A23B');K.lounger(x,7.4,-10.6,'#FF8A5C','x');K.parasol(x,7.6,-7.6,48,'#2FA3BF','#FFFFFF',1.7);K.lounger(x,7.4,-7,'#FF8A5C','x');
  for(const[p,q]of[[1,-3.4],[4.6,-3.4],[8.6,-3.2]]){K.pot(x,p,q,'#FFFFFF',13,.42);group(x,{k:'card',v:p+q},x=>{const s=P(p,q,22);K.bush(x,s[0],s[1],13,'#5DB356',p,.95);for(let i=0;i<7;i++)K.flower(x,s[0]+Math.cos(i*2.4)*8,s[1]-2+Math.sin(i*2.4)*6,i%2?'#F45F8A':'#FFFFFF',2.2)})}
  K.palm(x,-3.6,5.4,72,.95,5);for(const[p,q,r]of[[-1.7,2.2,13],[-1.8,6.6,12]]){group(x,{k:'card',v:p+q},x=>{const s=P(p,q,r*.5);K.bush(x,s[0],s[1],r,'#58A94E',p+q,.85);for(let i=0;i<6;i++)K.flower(x,s[0]+Math.cos(i*2.4)*r*.6,s[1]-r*.2+Math.sin(i*2.4)*r*.4,'#F2B632',2.2)})}}
/* flowers in front */
function beds(x){const c=['#F45F8A','#FFFFFF','#FFD34E','#E9702F','#B48BE6'];K.bed(x,.4,D+.5,6.4,.9,1,c);K.bed(x,W+.5,.4,.9,5.6,4,c)}

/* ================= all of it as meshes ================= */
const AIR=30,GAP=.24,KERB=11;
const kerbs=[[W,-.12,GAP,D+.36],[-.12,D,W+.12,GAP]].map(([x,y,w,d],i)=>({id:'kerb'+i,x,y,w,d,h:KERB}));
const room=SN.room={W,D,H,solids:[],pics:{},
  /* one step after the other, each short enough for a bar to move. q: pixels per unit */
  steps(q){const G=SN.glass,add=(name,paint,box,k=1)=>()=>{room[name]=G.mesh(record(paint,box,q*k))},l=[];
    l.push(add('earth',earth,[-430,-440,660,500],.5),add('behind',behind,[-460,-520,640,130],.8),add('ground',ground,[-200,-6,250,222]),add('beds',beds,[-220,60,320,240]),add('walls',walls,[-230,-130,262,120]));
    for(const o of H.f)l.push(()=>{const t=SN.furn.turned(o),s={...o,o,mesh:{}},box=[-o.d*24-AIR,-o.h-AIR,o.w*24+AIR,(o.w+o.d)*12+AIR];
      const paint=dirty=>x=>{const v={dirty,state:null,look:SN.hash(o.id)%4};if(t===o)return SN.furn[o.kind](x,o,v);x.scale(-1,1);SN.iso.flip=-1;try{SN.furn[o.kind](x,t,v)}finally{SN.iso.flip=1}};
      s.mesh.clean=G.mesh(record(paint(false),box,q),o.x,o.y);if(o.mess)s.mesh.dirty=G.mesh(record(paint(true),box,q),o.x,o.y);room.solids.push(s)});
    l.push(()=>{for(const k of kerbs)room.solids.push({...k,mesh:{clean:G.mesh(record(x=>SN.iso.box(x,0,0,0,k.w,k.d,k.h,{c:'#EFE7DA',right:'#D3C6B4',top:'#FFFDF7',line:'#8E7F78'}),[-k.d*24-4,-k.h-4,k.w*24+4,(k.w+k.d)*12+4],q),k.x,k.y)}});
      for(const[x,y]of[[W+1.1,D+1.1],[W+1,6.8],[7.6,D+1]])room.solids.push({id:'pot',x:x-.4,y:y-.4,w:.8,d:.8,h:30,mesh:{clean:G.mesh(record(c=>{K.pot(c,0,0,'#FFFFFF',11,.36);group(c,{k:'card',v:.1},c=>K.bush(c,0,-20,11.5,'#58A94E',x,1))},[-30,-50,40,20],q),x,y)}})});
    l.push(things);return l;
    /* loose pictures: they are hung up anew in every frame. box: their size in units */
    function things(){const one=(n,box,fn)=>{const[t]=record(x=>group(x,{k:'T',v:0},fn),box,q);room.pics[n]=Object.assign(G.region(t.img),{box:[t.x,t.y,t.x+t.img.width/q,t.y+t.img.height/q]})},soft=(x,r,c)=>{const g=x.createRadialGradient(0,0,0,0,0,r);g.addColorStop(0,SN.iso.al(c,1));g.addColorStop(.35,SN.iso.al(c,.62));g.addColorStop(1,SN.iso.al(c,0));x.fillStyle=g;x.fillRect(-r,-r,2*r,2*r)};
      one('sky',[0,0,4,200],x=>{x.fillStyle=grad(x,[0,0],[0,200],[0,'#5DB9EA'],[.4,'#A9DEF5'],[.66,'#E6F5F4'],[1,'#FFE7CB']);x.fillRect(0,0,4,200)});
      one('white',[0,0,4,4],x=>{x.fillStyle='#FFFFFF';x.fillRect(0,0,4,4)});one('dot',[-16,-16,16,16],x=>soft(x,16,'#FFFFFF'));one('shadow',[-24,-24,24,24],x=>soft(x,24,'#3C2332'));
      [[[-40,4,17],[-18,-8,24],[10,-14,29],[36,-2,20],[52,8,12]],[[-30,2,14],[-8,-6,20],[16,-2,17],[32,6,11]]].forEach((l,i)=>one('cloud'+i,[-70,-50,72,30],x=>{x.save();x.beginPath();x.rect(-70,-50,142,66);x.clip();for(const[c,d,e]of[['#CFE6F2',0,0],['#FFFFFF',-2,-4]]){x.beginPath();for(const[X,Y,r]of l){x.moveTo(X+r+d,Y+e);x.arc(X+d,Y+e,r,0,7)}x.fillStyle=c;x.fill()}x.restore()}));
      one('star',[-9,-9,9,9],x=>{x.beginPath();for(let i=0;i<8;i++){const a=i*Math.PI/4,r=i%2?2:8.4;x[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}x.closePath();x.fillStyle='#FFFFFF';x.fill()});
      one('petal',[-6,-5,6,5],x=>{x.beginPath();x.moveTo(-5,0);x.quadraticCurveTo(-1,-5,4,-2.4);x.lineTo(2.8,0);x.lineTo(4,2.4);x.quadraticCurveTo(-1,5,-5,0);x.fillStyle=grad(x,[-5,0],[5,0],[0,'#F78FB0'],[1,'#FFD9E4']);x.fill();K.line(x,'#C75B82',.5)});
      ['#E9702F','#2FA3BF','#F2B632'].forEach((c,i)=>one('balloon'+i,[-24,-32,24,34],x=>{x.beginPath();x.moveTo(-3,30);x.lineTo(3,30);x.lineTo(0,25);x.closePath();x.fillStyle=dk(c,.2);x.fill();K.line(x,dk(c,.6),.9);x.beginPath();x.moveTo(0,27);x.bezierCurveTo(-13,18,-21,6,-21,-7);x.bezierCurveTo(-21,-21,-11,-29,0,-29);x.bezierCurveTo(11,-29,21,-21,21,-7);x.bezierCurveTo(21,6,13,18,0,27);
        const g=x.createRadialGradient(-7,-14,2,0,-4,34);g.addColorStop(0,lt(c,.6));g.addColorStop(.4,c);g.addColorStop(1,dk(c,.3));x.fillStyle=g;x.fill();K.line(x,dk(c,.6),1.1);el(x,-9,-17,3.4,6,'rgba(255,255,255,.65)',.5);el(x,-13,-6,1.4,2.6,'rgba(255,255,255,.5)',.2)}));
      /* one wing; the butterfly has two of them */
      one('wing',[0,-14,16,13],x=>{x.beginPath();x.moveTo(0,0);x.bezierCurveTo(2,-13,14,-15,14,-7);x.bezierCurveTo(14,-1,7,1,0,1);x.bezierCurveTo(8,1,11,6,8,10);x.bezierCurveTo(4,13,0,7,0,1);x.closePath();x.fillStyle=grad(x,[0,0],[14,0],[0,'#FFD34E'],[1,'#F2762E']);x.fill();K.line(x,'#6b3a1c',1);el(x,9.6,-7.6,2.2,2,'#FFFFFF');el(x,6.4,6.4,1.5,1.5,'#FFFFFF')});
      /* the reveal of the pane: painted wood, u from the glass inwards */
      one('wood',[0,0,24,64],x=>{x.fillStyle=grad(x,[0,0],[24,0],[0,'#FFFDF7'],[.12,'#F7EEDF'],[.86,'#E6D6C0'],[1,'#CDB99E']);x.fillRect(0,0,24,64);x.fillStyle='rgba(120,90,60,.35)';x.fillRect(22.4,0,1.6,64);x.fillStyle='rgba(120,90,60,.16)';x.fillRect(3,0,.9,64)})}}};
})(globalThis.SN=globalThis.SN||{});
