/* Loads the game's rules into Node in the order of index.html.
     const SN=require('./load.js')();            // all scripts marked data-sim
   Run directly it also checks the page itself: every script listed, present, wrapped, versioned,
   and nothing in the rules that needs a browser. */
'use strict';
const fs=require('fs'),path=require('path'),vm=require('vm'),ROOT=path.join(__dirname,'..');
const read=f=>fs.readFileSync(path.join(ROOT,f),'utf8');
const tags=()=>[...read('index.html').matchAll(/<script\b([^>]*)>/g)].map(m=>{const s=/src="([^"?]+)(?:\?v=(\w+))?"/.exec(m[1]);return{src:s&&s[1],v:s&&s[2],sim:/\bdata-sim\b/.test(m[1])}});
let SN=null;
function load(){if(SN)return SN;for(const t of tags())if(t.sim)vm.runInThisContext(read(t.src),{filename:path.join(ROOT,t.src)});SN=globalThis.SN;SN.strict=true;return SN}
module.exports=load;module.exports.tags=tags;module.exports.ROOT=ROOT;

if(require.main===module){
  const bad=[],all=tags(),listed=new Set(all.map(t=>t.src)),vs=new Set(all.map(t=>t.v));
  const walk=d=>fs.readdirSync(path.join(ROOT,d),{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(d+'/'+e.name):[d+'/'+e.name]);
  for(const f of walk('js'))if(f.endsWith('.js')&&!/\/_/.test(f)&&!listed.has(f))bad.push(f+' is not in index.html');
  if(all.some(t=>!t.src))bad.push('inline script in index.html');
  if(vs.size!==1||vs.has(undefined))bad.push('scripts need one and the same ?v=, found '+[...vs].join(', '));
  if(all.at(-1).src!=='js/main.js')bad.push('main.js must be the last script');
  if(all[0].src!=='js/boot.js')bad.push('boot.js must be the first script');
  const NO=/\b(document|window|localStorage|AudioContext|Path2D|requestAnimationFrame|setTimeout|setInterval|performance|Math\s*\.\s*random|Date)\b/;
  for(const t of all){if(!t.src)continue;if(!fs.existsSync(path.join(ROOT,t.src))){bad.push(t.src+' is missing');continue}
    const s=read(t.src),code=s.replace(/\/\*[\s\S]*?\*\//g,'').replace(/(^|\s)\/\/.*$/gm,'').trim();
    if(!code.startsWith('(function(SN){')||!code.endsWith('(globalThis.SN=globalThis.SN||{});'))bad.push(t.src+' is not wrapped like the others');
    /* names of things in strings are allowed, so strings go first; save.js finds localStorage itself */
    const bare=code.replace(/'(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*"|`(?:\\.|[^`\\])*`/g,'""'),m=t.sim&&t.src!=='js/save.js'&&NO.exec(bare);if(m)bad.push(t.src+' uses '+m[1]+', rules may not')}
  if(!bad.length){try{load();
      if(!SN.days.length)bad.push('no days');
      for(const d of SN.days)if(!SN.places[d.place])bad.push(d.id+': no place '+d.place);
      if(SN.errors.length)bad.push(...SN.errors);
      const S=SN.sim.begin(SN.days[0],{seed:1});for(let i=0;i<200;i++)SN.sim.step(S,.05);
    }catch(e){bad.push(e.stack)}}
  if(bad.length){console.error('load: FAILED\n  '+bad.join('\n  '));process.exit(1)}
  console.log(`load: ok, ${all.length} scripts, ${all.filter(t=>t.sim).length} of them rules, ${SN.days.length} days, ${Object.keys(SN.places).length} places, ${Object.keys(SN.dict).length} texts`);
}
