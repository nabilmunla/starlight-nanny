/* Fetches what belongs to the picture and the sound of a house when it is wanted: ARCHITECTURE 3.2. The villa stands in index.html. */
(function(SN){'use strict';
const FILES=['shell','furn','cast','music','scenes'],PATIENCE=20000;
const v=(document.currentScript.src.match(/\?.*$/)||[''])[0],here={villa:FILES.length},coming={},ears={};
/* a line may also fall silent without a word: after PATIENCE it counts as lost */
const script=src=>new Promise(ok=>{const s=document.createElement('script'),end=y=>{clearTimeout(t);if(!y){s.onload=s.onerror=null;s.remove()}ok(y)},t=setTimeout(end,PATIENCE,false);s.dataset.late=1;s.src=src;s.onload=()=>end(true);s.onerror=()=>end(false);document.head.append(s)});
/* one after the other, each at most twice. What has arrived is not fetched again by the next call */
async function fetchAll(id){for(let n=here[id]||0;n<FILES.length;n++){if(ears[id])ears[id](n/FILES.length);const src='js/houses/'+id+'/'+FILES[n]+'.js'+v;if(!await script(src)&&!await script(src)){delete coming[id];return false}here[id]=n+1}return true}
/* true when all of the house is here, false if something did not arrive: the next call goes on from there. tell(0..1) */
SN.need=(id,tell)=>{ears[id]=tell;return coming[id]||(coming[id]=fetchAll(id))};
})(globalThis.SN=globalThis.SN||{});
