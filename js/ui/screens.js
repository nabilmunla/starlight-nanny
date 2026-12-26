/* Title and cards. STAND-IN by A1: one plain card for everything; C3 replaces it. */
(function(SN){'use strict';
const $=id=>document.getElementById(id);
SN.screens={hide(){$('screen').hidden=true},
 card(title,text,buttons){const s=$('screen');s.hidden=false;s.textContent='';const c=document.createElement('div');c.className='card';s.append(c);
  const h=document.createElement('h2');h.textContent=title;const p=document.createElement('p');p.textContent=text;c.append(h,p);
  for(const[label,fn,id]of buttons){const b=document.createElement('button');b.textContent=label;if(id)b.id=id;b.onclick=fn;c.append(b)}}};
})(globalThis.SN=globalThis.SN||{});
