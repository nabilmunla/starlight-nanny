/* Fetches the pictures and the music of a house when they are wanted: ARCHITECTURE 3.2. Those of the villa stand in index.html. */
(function(SN){'use strict';
const v=(document.currentScript.src.match(/\?.*$/)||[''])[0],asked={villa:Promise.resolve(true)};
const script=src=>new Promise(ok=>{const s=document.createElement('script');s.src=src;s.onload=()=>ok(true);s.onerror=()=>{s.remove();ok(false)};document.head.append(s)});
/* one after the other, each at most twice: true, or false if one of them did not arrive; the next call begins anew */
async function fetchAll(id){for(const f of['shell','furn','music']){const src='js/houses/'+id+'/'+f+'.js'+v;if(!await script(src)&&!await script(src)){delete asked[id];return false}}return true}
SN.need=id=>asked[id]||(asked[id]=fetchAll(id));
})(globalThis.SN=globalThis.SN||{});
