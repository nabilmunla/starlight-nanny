/* Chalet "Bullfinch Lodge": the pictures of its stories, by the name of their words, and two that take the place of the villa's (time out,
   dedication). Brushes: SN.screens.kit. */
(function(SN){'use strict';
const{view,veil,big,glint,trunk,sock,dusk}=SN.screens.kit,TAU=Math.PI*2,A=Math.PI,heaps=(k,l)=>l.map(p=>[k,...p]);
const glints=(x,w,h,l)=>{for(const[u,v,r]of l)glint(x,w*u,h*v,h*r)};
/* soft flakes over a picture: slow and few */
const flakes=(x,w,h,n,seed)=>{const R=SN.rng('flakes'+seed);for(let i=0;i<n;i++){const r=h*(.007+R()*.013);x.globalAlpha=.6+R()*.4;x.beginPath();x.arc(R()*w,R()*h,r,0,TAU);x.fillStyle='#FFFFFF';x.fill()}x.globalAlpha=1};
/* the colour of the hour over everything, and one light in it: u, v, r parts of the picture */
const hour=(x,w,h,col,u,v,r,warm)=>{x.save();x.globalCompositeOperation='multiply';const g=x.createRadialGradient(w*u,h*v,h*.06,w*u,h*v,h*r);g.addColorStop(0,warm);g.addColorStop(1,col);x.fillStyle=g;x.fillRect(0,0,w,h);x.restore()};
/* a scarf without an end: stripes along a curve */
const scarf=(x,w,h)=>{const p=t=>[w*(-.06+1.12*t),h*(.93+.045*Math.sin(t*9.5))],n=56,b=h*.052;for(const[c,q]of[['#6A1420',b+2.4],[null,b]])for(let i=0;i<n;i++){const s=p(i/n),e=p((i+1.06)/n);x.beginPath();x.moveTo(...s);x.lineTo(...e);x.lineWidth=q*2;x.strokeStyle=c||['#D8403F','#FFF3DC','#2F8A5E','#FFF3DC','#F2B632','#FFF3DC'][i%6];x.lineCap='butt';x.stroke()}
  x.beginPath();for(let i=0;i<=n*2;i++){const s=p(i/n/2);x[i?'lineTo':'moveTo'](s[0],s[1]-b*.5)}x.strokeStyle='rgba(255,255,255,.5)';x.lineWidth=2;x.stroke()};
SN.scenes.chalet={
  'o3.1'(x,w,h){view(x,w,h,{at:[13,9],k:h/560,z:0});flakes(x,w,h,34,1)},
  'o3.2'(x,w,h){view(x,w,h,{at:[13,7],k:.8,fit:1});veil(x,w,h);big(x,w,h,'zakhar',{u:.2,size:.9,face:'smile',a:A*.18});big(x,w,h,'snowdrift',{u:.44,v:.88,size:.58,anim:'sit',a:A*.3});
    big(x,w,h,'micky',{u:.66,size:.62,anim:'cheer',face:'cheeky',a:A*.2});big(x,w,h,'vicky',{u:.92,size:.62,anim:'jump',face:'beaming',a:A*.36});big(x,w,h,'ricky',{u:.79,v:1.02,size:.64,anim:'wave',face:'cheeky',a:A*.28})},
  'o3.3'(x,w,h){view(x,w,h,{at:[4,3],k:.95,fit:1});veil(x,w,h);big(x,w,h,'dasha',{u:.2,size:.92,anim:'wave',a:A*.2});trunk(x,w*.49,h*.95,Math.min(h*.5,w*.3));big(x,w,h,'zoya',{u:.8,size:.86,a:A*.34})},
  s22(x,w,h){view(x,w,h,{at:[23.5,17],k:1,fit:1,dirty:['wbench'],items:heaps('sand',[[22,17],[24,17],[21,18],[25,18],[23,18],[22,16]])});veil(x,w,h);big(x,w,h,'zakhar',{u:.4,size:.92,anim:'work',a:A*.24});
    /* forty shavings and one beak */x.save();x.translate(w*.72,h*.62);x.scale(h/150,h/150);x.lineJoin='round';SN.iso.path('M-20 14Q-24 -10 -4 -17Q14 -20 20 -4Q24 14 8 23Q-10 28 -20 14z')(x);x.fillStyle=SN.iso.grad(x,[-14,-16],[14,22],[0,'#F6D49C'],[1,'#C98A46']);x.fill();x.strokeStyle='#6A3E18';x.lineWidth=2;x.stroke();SN.iso.path('M19 -7L35 -1L20 4z')(x);x.fillStyle='#E8453F';x.fill();x.stroke();
    x.beginPath();x.arc(10,-7,2.4,0,TAU);x.fillStyle='#3B2A33';x.fill();x.strokeStyle='rgba(106,62,24,.6)';x.lineWidth=1.4;x.beginPath();for(const[a,b]of[[-12,2],[-4,8],[-10,14],[4,14]]){x.moveTo(a,b);x.lineTo(a+7,b-4)}x.stroke();x.restore()},
  s23(x,w,h){view(x,w,h,{at:[11,2.4],k:1.05,fit:1});veil(x,w,h);big(x,w,h,'snowdrift',{u:.44,v:.8,size:.74,anim:'lie',a:A*.12})},
  s24(x,w,h){view(x,w,h,{at:[16.5,7],k:1,fit:1});veil(x,w,h);big(x,w,h,'zoya',{u:.5,v:.95,size:.9,a:A*.25});scarf(x,w,h)},
  s25(x,w,h){view(x,w,h,{at:[5,17],k:.9,fit:1,dirty:['bed1','bed2','bed4']});veil(x,w,h);big(x,w,h,'micky',{u:.2,size:.8,anim:'talk',face:'cheeky',a:.1});big(x,w,h,'vicky',{u:.8,size:.8,anim:'sorry',face:'sad',a:A*.46});big(x,w,h,'ricky',{u:.5,size:.82,anim:'tantrum',face:'howl',clock:.2});
    /* feathers of the last pillow */const R=SN.rng('down');for(let i=0;i<13;i++){x.save();x.translate(w*(.05+R()*.9),h*(.06+R()*.5));x.rotate(R()*6);x.scale(h/170,h/170);SN.iso.path('M-8 4Q-4 -5 7 -6Q6 3 -4 5z')(x);x.fillStyle='#FFFFFF';x.fill();x.strokeStyle='#8C86A0';x.lineWidth=1.1;x.stroke();x.restore()}},
  /* everything is under control */
  s26(x,w,h){view(x,w,h,{at:[3,5],k:1,fit:1});big(x,w,h,'kostya',{u:.55,size:.94,face:'worried',a:A*.22,clock:3.1});hour(x,w,h,'#4C5698',.55,.42,.85,'#FFE9B8');
    const X=w*.21,Y=h*.86,s=h/120;/* a candle in a mug */x.save();x.translate(X,Y);x.scale(s,s);x.beginPath();x.roundRect(-9,-6,18,15,3);x.fillStyle='#E8605E';x.fill();x.strokeStyle='#5E1218';x.lineWidth=1.4;x.stroke();x.fillStyle='#FFF6E4';x.fillRect(-4,-24,8,19);x.strokeStyle='#8A7A5E';x.strokeRect(-4,-24,8,19);SN.iso.path('M0 -40Q6 -31 0 -26Q-6 -31 0 -40z')(x);x.fillStyle='#FFB02E';x.fill();x.strokeStyle='#B8560A';x.stroke();x.restore();
    x.save();x.globalCompositeOperation='lighter';const g=x.createRadialGradient(X,Y-31*s,2,X,Y-31*s,h*.5);g.addColorStop(0,'rgba(255,200,110,.6)');g.addColorStop(1,'rgba(255,150,60,0)');x.fillStyle=g;x.fillRect(0,0,w,h);x.restore()},
  s27(x,w,h){view(x,w,h,{at:[17,2.6],k:1.1,fit:1,z:50,state:{tree:'t2'}});veil(x,w,h);big(x,w,h,'snowdrift',{u:.27,v:.87,size:.7,anim:'up',a:A*.2});big(x,w,h,'vicky',{u:.8,size:.74,anim:'cheer',face:'beaming',a:A*.36})},
  s28(x,w,h){view(x,w,h,{at:[6,9],k:1,fit:1,lv:'l28'});big(x,w,h,'zakhar',{u:.5,size:.94,anim:'sleepwalk',face:'asleep',a:A*.12,ph:1.2});hour(x,w,h,'#8C99DC',.5,.4,.95,'#FFF4DC');
    /* the moon, with nothing to say */const X=w*.88,Y=h*.18,r=h*.1;x.beginPath();x.arc(X,Y,r*1.7,0,TAU);x.fillStyle='rgba(255,246,206,.22)';x.fill();x.beginPath();x.arc(X,Y,r,0,TAU);x.fillStyle='#FFF6D2';x.fill();x.fillStyle='rgba(214,190,130,.5)';for(const[a,b,q]of[[-.35,-.2,.2],[.3,.25,.26],[.1,-.5,.13]]){x.beginPath();x.arc(X+a*r,Y+b*r,q*r,0,TAU);x.fill()}},
  s29(x,w,h){view(x,w,h,{at:[3,3],k:.95,fit:1,items:heaps('snow',[[1,2],[2,3],[4,3]])});veil(x,w,h);big(x,w,h,'mark',{u:.2,size:.94,anim:'wave',face:'beaming',a:A*.14});big(x,w,h,'lina',{u:.43,size:.88,anim:'cheer',face:'beaming',a:A*.24});big(x,w,h,'snowdrift',{u:.78,v:.87,size:.64,anim:'sit',a:A*.38});flakes(x,w,h,16,3)},
  /* he was not there yesterday */
  s30(x,w,h){view(x,w,h,{at:[9,23.5],k:.9,fit:1,z:10,lv:'l30'});big(x,w,h,'snowman',{u:.62,v:1,size:1,anim:'photo',face:'cheeky',a:A*.27});flakes(x,w,h,40,5)},
  'c3.1'(x,w,h){view(x,w,h,{at:[15.4,3],k:.86,fit:1,z:44,lv:'l30',state:{tree:'t4'}});veil(x,w,h);big(x,w,h,'zakhar',{u:.33,size:.92,anim:'talk',face:'beaming',a:A*.22});big(x,w,h,'vera',{u:.09,size:.9,anim:'cheer',face:'beaming',a:.4});big(x,w,h,'kostya',{u:.66,size:.96,anim:'cheer',face:'beaming',a:A*.34});big(x,w,h,'micky',{u:.9,size:.64,anim:'jump',face:'beaming',a:A*.4});glints(x,w,h,[[.2,.12,.07],[.5,.16,.09],[.78,.1,.06],[.95,.3,.05]])},
  'c3.2'(x,w,h){view(x,w,h,{at:[16.5,7],k:1,fit:1});veil(x,w,h);big(x,w,h,'zoya',{u:.24,size:.88,face:'beaming',a:A*.2});const X=w*.68,Y=h*.42,s=h*.034;/* on a string of her own wool */x.beginPath();x.moveTo(w*.45,h*.2);x.quadraticCurveTo(X,h*.3,w*.99,h*.16);x.strokeStyle='#8A4A2A';x.lineWidth=3.4;x.stroke();x.strokeStyle='#F2C9A0';x.lineWidth=1.6;x.stroke();sock(x,X-s*4.4,Y,s,.08);SN.kit.sock(x,X+s*5,Y,'#E0423F',-.1,s);
    for(const a of[-4.8,5.4]){x.beginPath();x.roundRect(X+a*s-s*.5,h*.215,s,s*2.6,3);x.fillStyle='#E9B26A';x.fill();x.strokeStyle='#6B3E16';x.lineWidth=1.4;x.stroke()}},
  over(x,w,h){view(x,w,h,{at:[12.5,3],k:.85,fit:1,dirty:['sofa','arm','ctable','rocker','gram'],items:[['rubbish',13,2],['toy',14,3],['puddle',11,6],['rubbish',16,3],['snow',15,2],['clothes',9,3]]});veil(x,w,h);big(x,w,h,'dasha',{u:.5,size:.9,anim:'sorry',face:'sad'})},
  ded(x,w,h){const s=SN.house.byId.sofa.seats[0];view(x,w,h,{at:[11.4,1.9],k:1.45,fit:1,sit:{x:s.x,y:s.y,z:s.z},z:40});dusk(x,w,h)}
};
})(globalThis.SN=globalThis.SN||{});
