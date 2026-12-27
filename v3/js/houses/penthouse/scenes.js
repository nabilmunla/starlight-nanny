/* Penthouse "Cloud Nine": the pictures of its stories, by the name of their words, and two that take the place of the villa's (time out,
   dedication). Brushes: SN.screens.kit. */
(function(SN){'use strict';
const{view,veil,big,glint,trunk,sock,face,dusk}=SN.screens.kit,TAU=Math.PI*2,MESS=['sofa','arm','ctable','tv'];
/* music in the air: [part of the width, of the height, size, colour] */
const notes=(x,w,h,l)=>{for(const[u,v,s,c]of l){x.save();x.translate(w*u,h*v);x.rotate(u*2-1);x.scale(h*s/20,h*s/20);SN.iso.path('M-2 -8.6L7.4 -10L7.4 3.4Q7.2 6.4 4 6.4Q1.2 6 2 3.6Q3 1.8 5.2 2.2L5.2 -5.6L.2 -4.8L.2 6.4Q0 9.4 -3.2 9.4Q-6 9 -5.2 6.6Q-4.2 4.8 -2 5.2z')(x);x.lineJoin='round';x.strokeStyle='#FFFFFF';x.lineWidth=4;x.stroke();x.fillStyle=c;x.fill();x.restore()}};
const heaps=(k,l)=>l.map(p=>[k,...p]);
SN.scenes.penthouse={
  'o2.1'(x,w,h){view(x,w,h,{at:[13,9],k:h/560,z:0})},
  'o2.2'(x,w,h){view(x,w,h,{at:[13,3.4],k:.8,fit:1});veil(x,w,h);big(x,w,h,'victor',{u:.29,size:.95,anim:'sing',face:'beaming',a:Math.PI*.18});big(x,w,h,'stella',{u:.74,size:.88,anim:'wave',face:'beaming',a:Math.PI*.34});
    notes(x,w,h,[[.08,.3,.13,'#FF5C86'],[.47,.18,.15,'#9A6BE0'],[.53,.46,.11,'#3FA7F2']]);glint(x,w*.9,h*.2,h*.07);glint(x,w*.62,h*.14,h*.05)},
  'o2.3'(x,w,h){view(x,w,h,{at:[4,12],k:.95,fit:1});veil(x,w,h);big(x,w,h,'dasha',{u:.27,size:.92,anim:'wave',face:'smile',a:Math.PI*.2});const q=Math.min(h*.62,w*.4);trunk(x,w*.62,h*.95,q);big(x,w,h,'bird',{u:.87,v:.72,size:.42,anim:'sing',a:Math.PI*.6,clock:.12})},
  /* he bows to nobody */
  s12(x,w,h){view(x,w,h,{at:[15.4,3.2],k:1,fit:1,state:{cage:'empty'},items:heaps('sand',[[16,3],[14,3],[17,4],[15,2]])});veil(x,w,h);big(x,w,h,'bird',{u:.42,v:.95,size:.8,anim:'sing',a:Math.PI*.6,clock:.12})},
  s13(x,w,h){view(x,w,h,{at:[3,9.6],k:1,fit:1,dirty:['rail','shoes'],items:heaps('clothes',[[1,10],[4,10],[6,9]])});veil(x,w,h);big(x,w,h,'stella',{u:.56,size:.93,anim:'sorry',face:'sad',a:Math.PI*.24})},
  s14(x,w,h){view(x,w,h,{at:[12,12],k:1.1,fit:1,state:{phone:'ring'}});veil(x,w,h);big(x,w,h,'margo',{u:.3,size:.88,anim:'idle',face:'cheeky',a:Math.PI*.1});SN.items.icon(x,'phone',w*.74,h*.36,h*.3)},
  s15(x,w,h){view(x,w,h,{at:[15.5,3],k:.85,fit:1,dirty:['pic2','awards']});veil(x,w,h);big(x,w,h,'victor',{u:.32,size:.95,anim:'sing',face:'smile',a:Math.PI*.2,clock:.4});big(x,w,h,'critic',{u:.79,size:.86,anim:'idle',face:'worried',a:Math.PI*.44});
    notes(x,w,h,[[.5,.2,.16,'#FF5C86'],[.57,.44,.12,'#FFB81E'],[.08,.34,.13,'#3FA7F2'],[.63,.16,.1,'#9A6BE0']])},
  s16(x,w,h){view(x,w,h,{at:[4,12],k:.9,fit:1,items:heaps('puddle',[[2,12],[5,11],[7,12]])});veil(x,w,h);big(x,w,h,'pal',{u:.2,size:.82,anim:'cheer',face:'beaming',a:.5});big(x,w,h,'margo',{u:.5,size:.86,anim:'wave',face:'cheeky'});big(x,w,h,'pal2',{u:.8,size:.8,anim:'jump',face:'beaming',a:Math.PI*.4})},
  s17(x,w,h){view(x,w,h,{at:[13.5,1],k:1.25,fit:1,z:60});veil(x,w,h);big(x,w,h,'cleaner',{u:.5,v:1.12,size:1.05,anim:'work',tool:'squeegee',face:'cheeky',a:Math.PI*.3})},
  s18(x,w,h){view(x,w,h,{at:[3,18],k:1,fit:1,items:heaps('foam',[[1,18],[2,19],[3,18],[4,19],[2,16],[4,17]])});veil(x,w,h);big(x,w,h,'victor',{u:.5,size:.95,anim:'sorry',face:'sad',a:Math.PI*.25});
    x.strokeStyle='#4FA9D0';x.lineWidth=1.3;for(let i=0;i<16;i++){const X=w*(.12+((i*37)%100)/130),Y=h*(.95-((i*53)%100)/160),r=h*(.02+(i%4)*.016);x.beginPath();x.arc(X,Y,r,0,TAU);x.fillStyle='rgba(240,251,255,.82)';x.fill();x.stroke()}},
  s19(x,w,h){view(x,w,h,{at:[11,3.4],k:.9,fit:1,lv:'l19',items:heaps('sand',[[10,2],[13,2],[13,5],[10,5],[15,3]])});veil(x,w,h);big(x,w,h,'stella',{u:.3,size:.92,anim:'talk',face:'beaming',a:Math.PI*.15});big(x,w,h,'margo',{u:.76,size:.84,anim:'idle',face:'worried',a:Math.PI*.42})},
  s20(x,w,h){view(x,w,h,{at:[15,8],k:.72,fit:1,lv:'l20'});veil(x,w,h);big(x,w,h,'victor',{u:.25,size:.95,anim:'wave',face:'beaming',a:.6});big(x,w,h,'stella',{u:.55,size:.88,anim:'cheer',face:'beaming'});big(x,w,h,'critic',{u:.86,size:.82,anim:'idle',face:'worried',a:Math.PI*.42});for(const[u,v,r]of[[.1,.16,.08],[.4,.12,.06],[.7,.2,.09],[.94,.12,.06]])glint(x,w*u,h*v,h*r)},
  'c2.1'(x,w,h){view(x,w,h,{at:[14.5,16],k:1,fit:1,lv:'l20'});veil(x,w,h);face(x,'tick','asleep',w*.29,h*.56,h*.86);face(x,'tock','asleep',w*.71,h*.56,h*.86)},
  'c2.2'(x,w,h){view(x,w,h,{at:[15.4,3.2],k:1,fit:1,state:{cage:'empty'}});veil(x,w,h);big(x,w,h,'bird',{u:.4,v:.95,size:.8,anim:'sit',a:-Math.PI*.1,clock:.5});sock(x,w*.6,h*.6,h*.03,-.3)},
  over(x,w,h){view(x,w,h,{at:[12,3.4],k:.85,fit:1,dirty:MESS,items:[['rubbish',13,2],['clothes',14,3],['toy',10,5],['puddle',13,7],['rubbish',17,3],['rubbish',11,7]]});veil(x,w,h);big(x,w,h,'dasha',{u:.5,size:.9,anim:'sorry',face:'sad'})},
  ded(x,w,h){const s=SN.house.byId.sofa.seats[0];view(x,w,h,{at:[9.6,1.9],k:1.45,fit:1,sit:{x:s.x,y:s.y,z:s.z},z:40});dusk(x,w,h)}
};
})(globalThis.SN=globalThis.SN||{});
