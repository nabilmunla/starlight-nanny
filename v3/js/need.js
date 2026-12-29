/* Fetches what belongs to the picture and the sound of a house when it is wanted: ARCHITECTURE 3.2. The villa stands in index.html.
   Of the houses 5 to 8 everything comes late: first what they share (js/more/), then their words, map and levels, then the pictures. */
(function(SN){'use strict';
const FILES=['shell','furn','cast','music','scenes'],MORE=['more/rules','more/furn','more/items','more/sound','more/stage','words','data','levels',...FILES],PATIENCE=20000;
const files=id=>{const h=SN.houses.row(id);return h&&h.n>4?MORE:FILES};
const v=(document.currentScript.src.match(/\?.*$/)||[''])[0],here={villa:FILES.length},coming={},ears={},looks={},shared={};
/* a line may also fall silent without a word: after PATIENCE it counts as lost */
const script=src=>new Promise(ok=>{const s=document.createElement('script'),end=y=>{clearTimeout(t);if(!y){s.onload=s.onerror=null;s.remove()}ok(y)},t=setTimeout(end,PATIENCE,false);s.dataset.late=1;s.src=src;s.onload=()=>end(true);s.onerror=()=>end(false);document.head.append(s)});
/* each at most twice; what several houses share comes once */
const file=async(id,name)=>{const all=name.includes('/'),src='js/'+(all?'':'houses/'+id+'/')+name+'.js'+v;if(shared[src])return true;const ok=await script(src)||await script(src);if(ok&&all)shared[src]=1;return ok};
/* one after the other. What has arrived is not fetched again by the next call */
async function fetchAll(id){const l=files(id);for(let n=here[id]||0;n<l.length;n++){if(ears[id])ears[id](n/l.length);if(!await file(id,l[n])){delete coming[id];return false}here[id]=n+1}return true}
/* true when all of the house is here, false if something did not arrive: the next call goes on from there. tell(0..1) */
SN.need=(id,tell)=>{ears[id]=tell;return coming[id]||(coming[id]=fetchAll(id))};
/* the postcards of the later houses: once, in the background */
let cards=null;SN.need.cards=()=>cards||(cards=file(null,'more/cards').then(ok=>{if(!ok)cards=null;return ok}));
/* only the people of these houses, to be guests in another one: -> when all that can come has come. Whoever is missing is asked for again the next time */
SN.need.cast=ids=>Promise.all(ids.map(id=>here[id]>files(id).indexOf('cast')?true:looks[id]||(looks[id]=file(id,'cast').then(ok=>{if(!ok)delete looks[id];return ok}))));
})(globalThis.SN=globalThis.SN||{});
