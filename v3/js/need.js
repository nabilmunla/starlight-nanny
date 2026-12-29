/* Fetches what belongs to the picture and the sound of a house when it is wanted: ARCHITECTURE 3.2. The villa stands in index.html. */
(function(SN){'use strict';
const FILES=['shell','furn','cast','music','scenes'],PATIENCE=20000,CAST=FILES.indexOf('cast');
const v=(document.currentScript.src.match(/\?.*$/)||[''])[0],here={villa:FILES.length},coming={},ears={},looks={};
/* a line may also fall silent without a word: after PATIENCE it counts as lost */
const script=src=>new Promise(ok=>{const s=document.createElement('script'),end=y=>{clearTimeout(t);if(!y){s.onload=s.onerror=null;s.remove()}ok(y)},t=setTimeout(end,PATIENCE,false);s.dataset.late=1;s.src=src;s.onload=()=>end(true);s.onerror=()=>end(false);document.head.append(s)});
/* each at most twice */
const file=async(id,name)=>{const src='js/houses/'+id+'/'+name+'.js'+v;return await script(src)||await script(src)};
/* one after the other. What has arrived is not fetched again by the next call */
async function fetchAll(id){for(let n=here[id]||0;n<FILES.length;n++){if(ears[id])ears[id](n/FILES.length);if(!await file(id,FILES[n])){delete coming[id];return false}here[id]=n+1}return true}
/* true when all of the house is here, false if something did not arrive: the next call goes on from there. tell(0..1) */
SN.need=(id,tell)=>{ears[id]=tell;return coming[id]||(coming[id]=fetchAll(id))};
/* only the people of these houses, to be guests in another one: -> when all that can come has come. Whoever is missing is asked for again the next time */
SN.need.cast=ids=>Promise.all(ids.map(id=>here[id]>CAST?true:looks[id]||(looks[id]=file(id,'cast').then(ok=>{if(!ok)delete looks[id];return ok}))));
})(globalThis.SN=globalThis.SN||{});
