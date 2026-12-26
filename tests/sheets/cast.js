/* People: line-up, black shapes, faces, one strip of 6 frames per animation. B3 may extend it. */
(function(SN){'use strict';
const WHO='dasha gloria rex max ruby coco tim violetta zoya captain raisa cameraman editor guest1 guest2 guest3 guest4 guest5 guest6 guest7'.split(' ');
const PETS='biscuit baron oscar bosun hen1 robot'.split(' ');
const ANIM='idle walk run carry wipe mop dust kneel shake pour stir clap shout hug sit tea sleep dance cry tantrum wave salute tiptoe freeze shiver bow faint'.split(' ');
const PET='idle walk sit sleep push ride jump shake eat'.split(' ');
const FACE='smile joy o flat sad cry angry sly tired love sleep wink chew'.split(' ');
const mk=(w,h,z,bg='#D9B98F')=>{const c=document.createElement('canvas');c.width=w*z;c.height=h*z;const x=c.getContext('2d');x.scale(z,z);x.fillStyle=bg;x.fillRect(0,0,w,h);return[c,x]};
const word=(x,s,X,Y,p=5)=>{x.fillStyle='#4A1F3D';x.font='700 '+p+'px Rubik,sans-serif';x.textAlign='left';x.fillText(s,X,Y)};
const strip=(draw,who,list)=>{const[c,x]=mk(6*60+34,list.length*88,2);list.forEach((a,r)=>{word(x,a,3,r*88+48,6);for(let i=0;i<6;i++){const X=64+i*60,Y=r*88+80;x.fillStyle='rgba(74,31,61,.18)';x.fillRect(X-28,Y,56,.5);draw(x,who,X,Y,{anim:a,p:i/6,ph:i/6*Math.PI*2,dir:1,face:'smile'})}});return c};
SN.sheets.cast=()=>{const out={},W=WHO.length*48;
  let[c,x]=mk(W/2,190,3);WHO.forEach((w,i)=>SN.cast.draw(x,w,24+(i%10)*48,82+(i/10|0)*92,{anim:'idle',face:'smile'}));out.lineup=c;
  const s=document.createElement('canvas');s.width=c.width;s.height=c.height;const g=s.getContext('2d');g.scale(3,3);WHO.forEach((w,i)=>SN.cast.draw(g,w,24+(i%10)*48,82+(i/10|0)*92,{anim:'idle',shadow:false}));g.globalCompositeOperation='source-in';g.setTransform(1,0,0,1,0,0);g.fillStyle='#111';g.fillRect(0,0,s.width,s.height);
  [c,x]=mk(W/2,190,3,'#ffffff');x.drawImage(s,0,0,W/2,190);out.black=c;
  [c,x]=mk(FACE.length*44,11*62,2.4);FACE.forEach((f,q)=>word(x,f,6+q*44,6,5));WHO.slice(0,11).forEach((w,r)=>FACE.forEach((f,q)=>{x.save();x.beginPath();x.rect(q*44,r*62+8,44,54);x.clip();SN.cast.draw(x,w,22+q*44,r*62+8+Math.min(SN.cast.H(w),62)+4,{face:f,shadow:false});x.restore()}));out.faces=c;
  for(const w of WHO)out['strip-'+w]=strip(SN.cast.draw,w,ANIM);
  for(const w of PETS)out['strip-'+w]=strip(SN.animals.draw,w,PET);
  return out};
})(globalThis.SN);
