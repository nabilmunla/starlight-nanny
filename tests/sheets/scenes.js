/* Panels side by side, without the page: shots.py scenes --only s04. One sheet per scene.
   SN.sheetWant = 's04' or 's04.3' or 's01,s02' limits the work; SN.sheetQ = pixels per unit. */
(function(SN){'use strict';
const text=(x,s,X,Y,w)=>{let l='';for(const q of s.split(' ')){if(x.measureText(l+q).width>w){x.fillText(l,X,Y);Y+=15;l=''}l+=q+' '}x.fillText(l,X,Y)};
SN.sheets.scenes=()=>{const out={},want=(SN.sheetWant||'').split(',').filter(Boolean),q=SN.sheetQ||1.1;
  for(const id in SN.scenes){const l=SN.scenes[id],ns=l.map((_,i)=>i+1).filter(n=>!want.length||want.includes(id)||want.includes(id+'.'+n));if(!ns.length)continue;
    const c=document.createElement('canvas'),w=400*q+8,h=460*q+44,per=Math.min(ns.length,3);c.width=w*per;c.height=h*Math.ceil(ns.length/per);const x=c.getContext('2d');x.fillStyle='#FBF0DC';x.fillRect(0,0,c.width,c.height);x.fillStyle='#4A1F3D';x.font='12px sans-serif';
    ns.forEach((n,i)=>{const X=i%per*w,Y=(i/per|0)*h,k=(/^m/.test(id)?'mem.':'scene.')+id+'.'+n;x.drawImage(SN.scene.still(id,n,{q,t:SN.sheetT}),X+4,Y+4);text(x,n+'. '+SN.lines(k).map(l=>(l.who||'')+': '+l.text).join(' / '),X+6,Y+460*q+18,w-12)});out[id]=c}
  return out};
SN.sheets.photos=()=>{const out={},q=2;for(const id in SN.photos){const c=document.createElement('canvas'),x=c.getContext('2d'),p=SN.photos[id];c.width=225*2*q+20;c.height=(150+6)*q+(p.h+4)*q;x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);
  for(const f of[0,1]){x.save();x.translate(f*(225*q+10),0);SN.scene.photo(x,id,225*q,150*q,{full:f});x.restore()}x.save();x.translate(0,156*q);SN.scene.photo(x,id,p.w*q,p.h*q,{full:0});x.restore();out[id]=c}return out};
})(globalThis.SN);
