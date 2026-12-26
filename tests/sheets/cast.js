/* People and animals, for looking at:  shots.py cast --only line | silhouette | faces | game | disguise | animals | strip-dasha ...
   A picture is painted only when its name is asked for. */
(function(SN){'use strict';
const C=SN.cast,A=SN.animals,PEOPLE=Object.keys(C.rig),MAIN=['dasha','gloria','rex','max','ruby','coco','tim','violetta','zoya','captain','raisa'];
const ONCE={salute:1,bow:1,faint:1,tea:1,pour:1},SKIP={lie:1,nap:1,search:1,bye:1};
const make=(w,h,z,bg)=>{const c=document.createElement('canvas');c.width=Math.ceil(w*z);c.height=Math.ceil(h*z);const x=c.getContext('2d');x.scale(z,z);x.fillStyle=bg||'#E9D2B4';x.fillRect(0,0,w,h);return[c,x]};
const word=(x,s,X,Y)=>{x.fillStyle='#5B2744';x.font='600 5px sans-serif';x.fillText(s,X,Y)};
const lazy=fn=>({toDataURL(){C.reset();const c=fn(),u=c.toDataURL();c.width=0;return u}});
const out={};
out.line=lazy(()=>{const l=[...PEOPLE,'baron','biscuit'],[c,x]=make(44*13,2*84,3);l.forEach((w,i)=>{const X=22+(i%13)*44,Y=74+(i/13|0)*84;A.is(w)?A.draw(x,w,X,Y,{t:1}):C.draw(x,w,X,Y,{t:1});word(x,w,X-16,Y+8)});return c});
out.silhouette=lazy(()=>{const l=[...MAIN,'baron'],[c,x]=make(48*12,80,3,'#fff');const o=document.createElement('canvas');o.width=c.width;o.height=c.height;const y=o.getContext('2d');y.scale(3,3);
  l.forEach((w,i)=>A.is(w)?A.draw(y,w,24+i*48,74,{t:1,shadow:false}):C.draw(y,w,24+i*48,74,{t:1,shadow:false}));y.globalCompositeOperation='source-in';y.fillStyle='#1b1020';y.fillRect(0,0,999,99);x.drawImage(o,0,0,48*12,80);return c});
out.faces=lazy(()=>{const F=C.faces,[c,x]=make(F.length*34,MAIN.length*36,3);MAIN.forEach((w,j)=>F.forEach((f,i)=>{const R=C.rig[w];x.save();x.beginPath();x.rect(i*34,j*36,34,36);x.clip();C.draw(x,w,17+i*34,j*36+20-(R.neck+R.hc)*(R.k||1),{face:f,t:1,shadow:false});x.restore();if(!j)word(x,f,i*34+2,6)}));return c});
/* at the size of a phone: 48 px of body height, eleven faces */
out.small=lazy(()=>{const F=C.faces,[c,x]=make(F.length*46,3*66,1);['dasha','rex','ruby'].forEach((w,j)=>F.forEach((f,i)=>C.draw(x,w,23+i*46,60+j*66,{face:f,t:1,k:48/C.H(w)})));return c});
out.game=lazy(()=>{const z=2.6,[c,x]=make(400,210,z);SN.kit.boards(x,0,40,400,170,{});SN.kit.wall(x,0,0,400,44,{rail:14});
  const l=[['gloria',30,96,'idle'],['rex',76,100,'shout'],['max',118,98,'cheer'],['ruby',154,96,'idle'],['coco',188,100,'walk',4],['tim',224,96,'photo'],['violetta',262,98,'idle'],['zoya',300,100,'idle'],['captain',342,96,'idle'],['raisa',380,98,'idle'],
   ['dasha',40,172,'walk',1],['dasha',92,178,'mop'],['biscuit',140,176,'run',2],['dasha',190,172,'carry',3],['baron',234,180,'idle'],['dasha',276,174,'dust'],['hen3',312,182,'idle'],['robot',342,184,'idle'],['guest5',378,178,'idle']];
  for(const[w,X,Y,a,ph]of l){const o={anim:a,ph:ph||0,t:2.2,hold:a==='carry'?{k:'clothes',n:3}:null};A.is(w)?A.draw(x,w,X,Y,o):C.draw(x,w,X,Y,o)}return c});
out.disguise=lazy(()=>{const D=C.disguises,[c,x]=make(74*5,180,4);D.forEach((k,i)=>C.draw(x,'violetta',37+(i%5)*74,84+(i/5|0)*90,{disguise:k,eyes:i%2?1:.9,t:1}));return c});
out.outfits=lazy(()=>{const l=[...C.kerchiefs.map(k=>['dasha',{kerchief:k}]),['dasha',{coat:true}],['gloria',{coat:'evening'}],['gloria',{scarf:1}],['rex',{shoes:0}],['tim',{wet:1}],...C.hats.filter(h=>h!=='cone'&&h!=='beanie').map((h,i)=>[['max','ruby','rex','gloria','tim','zoya'][i%6],{hat:h}]),...[1,2,3,4,5].map((m,i)=>[['gloria','ruby','coco','max','violetta'][i],{moustache:m}])],[c,x]=make(46*10,3*82,3);
  l.forEach(([w,o],i)=>C.draw(x,w,23+(i%10)*46,74+(i/10|0)*82,{outfit:o,t:1}));return c});
out.animals=lazy(()=>{const N=A.names,K=['idle','walk','run','sit','sleep','push','ride','jump','shake','eat','fly','talk','freeze'],[c,x]=make(K.length*46+30,N.length*44,2);N.forEach((w,j)=>{word(x,w,1,j*44+30);K.forEach((a,i)=>{if(!j)word(x,a,32+i*46,5);A.draw(x,w,54+i*46,40+j*44,{anim:a,ph:i*1.1,t:1.7+i*.13,p:a==='jump'?.3:0})})});return c});
for(const w of PEOPLE)out['strip-'+w]=lazy(()=>{const L=C.anims.filter(a=>!SKIP[a]),R=C.rig[w],H=C.H(w)+12,W=58,rows=Math.ceil(L.length/3),[c,x]=make(W*18+12,rows*H,2);
  L.forEach((a,n)=>{const bx=(n/rows|0)*(W*6+6),by=(n%rows)*H;x.fillStyle=n%2?'rgba(120,60,60,.07)':'rgba(255,255,255,.12)';x.fillRect(bx,by,W*6,H);
    for(let i=0;i<6;i++)C.draw(x,w,bx+W*(i+.5),by+H-6,{anim:a,ph:i/6*6.283/R.gait.m,t:1+i*.17,p:ONCE[a]?(i+.5)/6:0,hold:a==='carry'?{k:'clothes',n:3}:null,mv:1});word(x,a,bx+2,by+6)});return c});
(SN.sheets=SN.sheets||{}).cast=()=>out;
})(globalThis.SN=globalThis.SN||{});
