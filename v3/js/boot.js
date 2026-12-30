/* The first script: watches the others arrive. If one gets lost on a weak line, the page is loaded once more by itself; if something is
   missing again, it says so and offers a button. It uses nothing else of the game, neither its styles nor its words: they may be what
   is missing. #name stands in index.html from the first moment; main.js takes it away when it has started. */
(function(SN){'use strict';
/* there is one address, the short one: whoever comes to the folder itself is sent there. The save is the same */
if(/\.github\.io$/.test(location.hostname)&&/\/v3\/(index\.html)?$/.test(location.pathname)){location.replace('../'+location.search+location.hash);return}
const KEY='starlight-nanny-3-again',$=(tag,css,text,to)=>{const e=document.createElement(tag);e.style.cssText=css;e.textContent=text;to.append(e);return e};
let done=false;
/* was this page already loaded anew? A browser that cannot remember it gets the words at once, not an endless circle */
const again=()=>{try{return!!sessionStorage.getItem(KEY)}catch(e){return true}},mark=on=>{try{on?sessionStorage.setItem(KEY,'1'):sessionStorage.removeItem(KEY);return true}catch(e){return false}};
function lost(){if(done)return;done=true;
  /* without any connection a reload would only bring the browser's own page */
  if(navigator.onLine!==false&&!again()&&mark(true))location.reload();else if(document.body)say();else addEventListener('DOMContentLoaded',say)}
function say(){const s=$('div','position:fixed;inset:0;z-index:99;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;padding:24px;background:#0E7F99;color:#FFFFFF;font:500 18px/1.35 Rubik,"Trebuchet MS",sans-serif;text-align:center','',document.body);s.id='lost';s.setAttribute('role','alert');
  $('p','margin:0;max-width:320px','Игра загрузилась не вся: слабая связь.',s).lang='ru';$('p','margin:0;max-width:320px','Part of the game did not arrive: the connection is weak.',s).lang='en';
  const b=$('button','min-height:58px;padding:8px 26px;border:0;border-radius:16px;background:#F2B632;color:#3B2A33;font:900 20px/1.1 Rubik,"Trebuchet MS",sans-serif','Ещё раз / Try again',s);b.type='button';b.addEventListener('click',()=>location.reload())}
addEventListener('error',e=>{const t=e.target;if(t&&(t.tagName==='SCRIPT'&&!t.dataset.late||t.tagName==='LINK'&&/style\.css/.test(t.href)))lost()},true);
/* all there, but one of them broken off in the middle: then the title has not opened. What is fetched later is watched by need.js */
addEventListener('load',()=>{if(document.getElementById('name'))lost();else{done=true;mark(false)}});
})(globalThis.SN=globalThis.SN||{});
