/* Loads the rules into Node in the order of index.html.
     const SN=require('./load.js')();            // all scripts marked data-sim
   Run directly it also checks the page itself: every script listed, present, wrapped, versioned, nothing in the rules that needs a browser,
   no address outside v3/, version 2's save never written. */
'use strict';
const fs=require('fs'),path=require('path'),vm=require('vm'),ROOT=path.join(__dirname,'..');
const read=f=>fs.readFileSync(path.join(ROOT,f),'utf8');
const tags=()=>[...read('index.html').matchAll(/<script\b([^>]*)>/g)].map(m=>{const s=/src="([^"?]+)(?:\?v=(\w+))?"/.exec(m[1]);return{src:s&&s[1],v:s&&s[2],sim:/\bdata-sim\b/.test(m[1])}});
let SN=null;
function load(){if(SN)return SN;for(const t of tags())if(t.sim)vm.runInThisContext(read(t.src),{filename:path.join(ROOT,t.src)});SN=globalThis.SN;SN.strict=true;return SN}
module.exports=load;module.exports.tags=tags;module.exports.ROOT=ROOT;

if(require.main===module){
  const bad=[],all=tags(),listed=new Set(all.map(t=>t.src));
  const walk=d=>fs.readdirSync(path.join(ROOT,d),{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(d+'/'+e.name):[d+'/'+e.name]);
  for(const f of walk('js'))if(f.endsWith('.js')&&!listed.has(f))bad.push(f+' is not in index.html');
  if(all.some(t=>!t.src))bad.push('inline script in index.html');
  const page=read('index.html'),vs=new Set([...page.matchAll(/(?:src|href)="[^"]+\.(?:js|css)(\?v=\w+)?"/g)].map(m=>m[1]));
  if(vs.size!==1||vs.has(undefined))bad.push('scripts and styles need one and the same ?v=, found '+[...vs].join(', '));
  if(all.at(-1).src!=='js/main.js')bad.push('main.js must be the last script');
  if(all[0].src!=='js/boot.js')bad.push('boot.js must be the first script');
  /* the order of ARCHITECTURE 1 */
  const want='boot core save text data/house data/levels data/tune sim/nav sim/engine sim/chains sim/family art/iso art/shell art/furn-a art/furn-b art/people art/items fx render audio/synth audio/score audio/sfx ui/hud ui/screens main'.split(' ').map(f=>'js/'+f+'.js').join();
  if(all.map(t=>t.src).join()!==want)bad.push('files or their order differ from ARCHITECTURE 1');
  const NO=/\b(document|window|localStorage|AudioContext|Path2D|requestAnimationFrame|setTimeout|setInterval|performance|Math\s*\.\s*random|Date)\b/;
  const plain=s=>s.replace(/\/\*[\s\S]*?\*\//g,'').replace(/(^|\s)\/\/.*$/gm,'').trim();
  for(const t of all){if(!t.src)continue;if(!fs.existsSync(path.join(ROOT,t.src))){bad.push(t.src+' is missing');continue}
    const code=plain(read(t.src));
    if(!code.startsWith('(function(SN){')||!code.endsWith('(globalThis.SN=globalThis.SN||{});'))bad.push(t.src+' is not wrapped like the others');
    /* names of things in strings are allowed, so strings go first; save.js finds localStorage itself */
    const bare=code.replace(/'(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*"|`(?:\\.|[^`\\])*`/g,'""'),m=t.sim&&t.src!=='js/save.js'&&NO.exec(bare);if(m)bad.push(t.src+' uses '+m[1]+', rules may not')}
  /* nothing from outside: the only way out is the link to the earlier game */
  for(const f of ['index.html',...walk('js'),...walk('css')]){const s=/\.html$/.test(f)?read(f).replace(/<!--[\s\S]*?-->/g,''):plain(read(f));
    for(const m of s.matchAll(/https?:\/\/[^\s'"`)]+|(['"`(])(\.\.\/[^'"`)]*)|(['"`(=])(\/\/?[a-z][^'"`)\s]*\.(?:js|css|png|jpg|woff2|json|mp3|html))/gi)){const u=m[2]||m[4]||m[0];
      if(f==='js/ui/screens.js'&&u==='../')continue;if(f.startsWith('css/')&&/^\.\.\/fonts\/[\w.-]+$/.test(u)){if(!fs.existsSync(path.join(ROOT,'css',u)))bad.push(f+' names a missing font '+u);continue}
      bad.push(f+' leads outside v3/: '+u)}
    /* version 2's save: its name may stand once, in save.js, and nothing writes to it */
    const n=(s.match(/starlight-nanny(-2\w*)?['"`]/g)||[]).length;if(n&&f!=='js/save.js'||n>1)bad.push(f+' names the save of version 2');
    if(/sessionStorage|localStorage/.test(s)&&!/^js\/(save|boot)\.js$/.test(f))bad.push(f+' touches storage; only save.js may')}
  if(!bad.length){try{load();
      const store=(o={})=>({o,wrote:[],getItem:k=>k in o?o[k]:null,setItem(k,v){this.wrote.push(k);o[k]=String(v)}}),v2=JSON.stringify({v:2,ded:' Для <b>пробы</b> ',lang:'en'}),b=store({'starlight-nanny-2':v2});
      const ok=(c,t)=>{if(!c)bad.push('save: '+t)};
      SN.save.load(b);SN.save.d.coins=5;SN.save.d.lv.l1={t:61.5,star:1,n:2};ok(SN.save.write(),'does not write');ok(b.wrote.join()==='starlight-nanny-3','writes to '+b.wrote);ok(b.o['starlight-nanny-2']===v2,'version 2 was changed');
      const g=SN.save.gift(b);ok(g.ded==='Для <b>пробы</b>'&&g.lang==='en','the dedication came as '+JSON.stringify(g));SN.save.load(b);ok(SN.save.d.coins===5&&SN.save.d.lv.l1.t===61.5,'does not come back');
      for(const s of['{','null','[]','{"ded":5,"lang":"xx"}','{"ded":" 123 "}']){const q=SN.save.gift(store({'starlight-nanny-2':s}));ok(q.ded===''&&q.lang===null,'gift of '+s)}
      for(const s of['{','null','[]','7','{"coins":"x","lv":{"l1":3,"__proto__":{}},"up":null,"seen":[1],"music":"no"}']){SN.save.load(store({'starlight-nanny-3':s}));ok(JSON.stringify(SN.save.d)===JSON.stringify(SN.save.fresh()),'a broken save gives '+JSON.stringify(SN.save.d))}
      SN.save.load({getItem(){throw 1},setItem(){throw 1}});ok(SN.save.write()===false,'a refused disk throws');
      for(const id of SN.levels.order){const S=SN.sim.begin(id,{seed:1});for(let i=0;i<200;i++)SN.sim.step(S,.05)}
      if(SN.errors.length)bad.push(...SN.errors);
    }catch(e){bad.push(e.stack)}}
  if(bad.length){console.error('load: FAILED\n  '+bad.join('\n  '));process.exit(1)}
  console.log(`load: ok, ${all.length} scripts, ${all.filter(t=>t.sim).length} of them rules, ${SN.house.f.length} pieces of furniture, ${SN.levels.order.length} levels, ${Object.keys(SN.dict).length} texts`);
}
