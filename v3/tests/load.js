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
/* the maps and levels of the houses that are not out yet, too: for house.js all. Of the houses 5 to 8 the rules come first (js/more/rules.js), as need.js brings them;
   load.all(4): only the first four houses, and without those rules */
load.all=(to=8)=>{load();const once=s=>{if(!done.has(s)&&fs.existsSync(path.join(ROOT,s))){done.add(s);vm.runInThisContext(read(s),{filename:path.join(ROOT,s)})}};
  if(to>4)once('js/more/rules.js');for(const h of SN.houses.list.concat(SN.houses.later))if(h.n<=to&&(!h.out||h.n>4))for(const f of h.n>4?['words','data','levels']:['data','levels'])once(`js/houses/${h.id}/${f}.js`);return SN};
const done=new Set();
module.exports=load;module.exports.tags=tags;module.exports.ROOT=ROOT;

if(require.main===module){
  const bad=[],all=tags(),listed=new Set(all.map(t=>t.src));
  const walk=d=>fs.readdirSync(path.join(ROOT,d),{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(d+'/'+e.name):[d+'/'+e.name]);
  /* of a house: words, map and levels once it is out; pictures and music come through need.js, only the villa's shell stands in the page */
  const late=new Set(load().houses.list.concat(SN.houses.later).filter(h=>h.n>4).map(h=>h.id));
  const out=load().houses.list.filter(h=>h.out).map(h=>h.id),later=f=>{if(f.startsWith('js/more/'))return true;const m=/^js\/houses\/(\w+)\/(\w+)\.js$/.exec(f);return!!m&&!(late.has(m[1])?0:/^(words|data|levels)$/.test(m[2])?out.includes(m[1]):m[1]==='villa'&&m[2]==='shell')};
  for(const f of walk('js'))if(f.endsWith('.js')&&listed.has(f)===later(f))bad.push(f+(later(f)?' must not be in index.html yet':' is not in index.html'));
  if(all.some(t=>!t.src))bad.push('inline script in index.html');
  /* the short address shows the same page: index.html one folder up is this one with a line that says where the files are */
  {const up=path.join(ROOT,'..','index.html');if(fs.existsSync(up)&&fs.readFileSync(up,'utf8').replace('<base href="v3/">\n','')!==read('index.html'))bad.push('../index.html is not the same page')}
  const page=read('index.html'),vs=new Set([...page.matchAll(/(?:src|href)="[^"]+\.(?:js|css)(\?v=\w+)?"/g)].map(m=>m[1]));
  if(vs.size!==1||vs.has(undefined))bad.push('scripts and styles need one and the same ?v=, found '+[...vs].join(', '));
  if(all.at(-1).src!=='js/main.js')bad.push('main.js must be the last script');
  if(all[0].src!=='js/boot.js')bad.push('boot.js must be the first script');
  /* the order of ARCHITECTURE 1; which files there are, the disk says */
  const order='boot core save code text @words need data/house data/levels @data @levels data/tune sim/nav sim/engine sim/chains sim/family sim/calls art/iso art/kit art/furn-a art/furn-b houses/villa/shell art/people art/faces art/pets art/items fx render audio/synth audio/score audio/sfx ui/hud ui/screens ui/map main'
    .split(' ').flatMap(f=>f[0]==='@'?['villa','penthouse','chalet','court'].map(h=>'houses/'+h+'/'+f.slice(1)):[f]).map(f=>'js/'+f+'.js').filter(f=>fs.existsSync(path.join(ROOT,f))&&!later(f));
  if(all.map(t=>t.src).join()!==order.join())bad.push('files or their order differ from ARCHITECTURE 1');
  const NO=/\b(document|window|localStorage|AudioContext|Path2D|requestAnimationFrame|setTimeout|setInterval|performance|Math\s*\.\s*random|Date)\b/;
  const plain=s=>s.replace(/\/\*[\s\S]*?\*\//g,'').replace(/(^|\s)\/\/.*$/gm,'').trim();
  for(const t of all){if(!t.src)continue;if(!fs.existsSync(path.join(ROOT,t.src))){bad.push(t.src+' is missing');continue}
    lint(t.src,t.sim)}
  /* the late rules, maps and levels obey like the others */
  for(const f of walk('js'))if(/^js\/more\/rules\.js$|^js\/houses\/\w+\/(data|levels|words)\.js$/.test(f)&&later(f))lint(f,true);
  function lint(src,sim){const code=plain(read(src));
    if(!code.startsWith('(function(SN){')||!code.endsWith('(globalThis.SN=globalThis.SN||{});'))bad.push(src+' is not wrapped like the others');
    /* names of things in strings are allowed, so strings go first; save.js finds localStorage itself */
    const bare=code.replace(/'(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*"|`(?:\\.|[^`\\])*`/g,'""'),m=sim&&src!=='js/save.js'&&NO.exec(bare);if(m)bad.push(src+' uses '+m[1]+', rules may not')}
  /* nothing from outside; only boot.js leads to the short address one folder up */
  for(const f of ['index.html',...walk('js'),...walk('css')]){const s=/\.html$/.test(f)?read(f).replace(/<!--[\s\S]*?-->/g,''):plain(read(f));
    for(const m of s.matchAll(/https?:\/\/[^\s'"`)]+|(['"`(])(\.\.\/[^'"`)]*)|(['"`(=])(\/\/?[a-z][^'"`)\s]*\.(?:js|css|png|jpg|woff2|json|mp3|html))/gi)){const u=m[2]||m[4]||m[0];
      if(f==='js/boot.js'&&u==='../')continue;if(f.startsWith('css/')&&/^\.\.\/fonts\/[\w.-]+$/.test(u)){if(!fs.existsSync(path.join(ROOT,'css',u)))bad.push(f+' names a missing font '+u);continue}
      bad.push(f+' leads outside v3/: '+u)}
    /* version 2's save: its name may stand once, in save.js, and nothing writes to it */
    const n=(s.match(/starlight-nanny(-2\w*)?['"`]/g)||[]).length;if(n&&f!=='js/save.js'||n>1)bad.push(f+' names the save of version 2');
    if(/sessionStorage|localStorage/.test(s)&&!/^js\/(save|boot)\.js$/.test(f))bad.push(f+' touches storage; only save.js may')}
  if(!bad.length){try{load();
      const store=(o={})=>({o,wrote:[],getItem:k=>k in o?o[k]:null,setItem(k,v){this.wrote.push(k);o[k]=String(v)},removeItem(k){delete o[k]}}),v2=JSON.stringify({v:2,ded:'Для пробы',lang:'en'}),b=store({'starlight-nanny-2':v2});
      const ok=(c,t)=>{if(!c)bad.push('save: '+t)};
      SN.save.load(b);SN.save.d.coins=5;SN.save.d.lv.l1={t:61.5,star:1,n:2};ok(SN.save.write(),'does not write');ok(b.wrote.join()==='starlight-nanny-3','writes to '+b.wrote);ok(b.o['starlight-nanny-2']===v2,'version 2 was changed');
      ok(SN.save.earlier(b)==='en','the language of the earlier game came as '+SN.save.earlier(b));SN.save.load(b);ok(SN.save.d.coins===5&&SN.save.d.lv.l1.t===61.5,'does not come back');
      for(const s of['{','null','[]','{"lang":"xx"}','{"lang":5}'])ok(SN.save.earlier(store({'starlight-nanny-2':s}))===null,'a language out of '+s);
      for(const s of['{','null','[]','7','{"coins":"x","lv":{"l1":3,"__proto__":{}},"up":null,"seen":[1],"music":"no"}']){SN.save.load(store({'starlight-nanny-3':s}));ok(JSON.stringify(SN.save.d)===JSON.stringify(SN.save.fresh()),'a broken save gives '+JSON.stringify(SN.save.d))}
      SN.save.load({getItem(){throw 1},setItem(){throw 1}});ok(SN.save.write()===false,'a refused disk throws');
      /* every save since the first release opens, and what this page does not know yet survives being written */
      {const first='{"v":1,"lang":"en","music":0,"fx":1,"easy":1,"glow":"blue","ded":"Слово","coins":321,"up":{"shoes":1,"mop":0,"wash":1,"coffee":0},"lv":{"l1":{"t":80.5,"star":1,"n":3},"l3":{"t":400,"star":0,"n":1}},"seen":{"open":1,"h1":1,"end":1}}',b=store({'starlight-nanny-3':first}),was=JSON.parse(first),d=SN.save.load(b);
        for(const k in was)for(const[a,b]of typeof was[k]==='object'?Object.entries(was[k]).map(([q,v])=>[v,d[k][q]]):[[was[k],d[k]]])ok(JSON.stringify(a)===JSON.stringify(b),'the first release: '+k+' came as '+JSON.stringify(d[k]));
        d.lv.l37={t:99,star:1,n:1};d.up.balloon=2;d.up.shoes=3;d.seen['h-sand']=1;d.wear.apron='mimosa';d.last='l37';SN.save.write();ok(b.o['starlight-nanny-3b']===first,'no copy of the last good save');
        const e=SN.save.load(b);ok(e.lv.l37.t===99&&e.up.balloon===2&&e.up.shoes===3&&e.seen['h-sand']&&e.wear.apron==='mimosa'&&e.last==='l37','what is newer is lost: '+JSON.stringify(e));
        SN.save.write();b.o['starlight-nanny-3']='{"v":1,"coi';ok(SN.save.load(b).lv.l37.t===99,'a broken save does not fall back on the copy');
        ok(!SN.save.kept(),'something is aside');SN.save.bring({coins:7,lang:'ru',lv:{l2:{t:1,star:1,n:1}}});ok(SN.save.d.coins===7&&SN.save.d.lang==='en'&&!SN.save.d.lv.l1&&SN.save.kept(),'bringing a game');ok(SN.save.undo()&&SN.save.d.lv.l37.t===99&&SN.save.kept()&&SN.save.undo()&&SN.save.d.coins===7&&SN.save.undo(),'the way back');
        {const m=new Map(),b={getItem:k=>m.has(k)?m.get(k):null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};SN.save.load(b);SN.save.bring({coins:9,lv:{l1:{t:1,star:1,n:1}}});ok(!SN.save.kept(),'an empty game is offered back')}
        for(const[seen,band]of[['{}','sky'],['{"w-sky":1}','yellow'],['{"w-yellow":1}','yellow']])ok(SN.save.load(store({'starlight-nanny-3':'{"seen":'+seen+',"wear":{"band":"yellow"}}'})).wear.band===band,'the yellow band with seen '+seen);
        for(const s of['{"up":{"shoes":77,"x!":1,"mop":-4,"wash":true},"lv":{"l0":{},"l100":{},"m1":{},"l5":{"t":-1,"n":2.5}},"last":"l0","wear":{"apron":5}}']){const d=SN.save.load(store({'starlight-nanny-3':s}));ok(d.up.shoes===9&&d.up.mop===0&&d.up.wash===1&&!('x!' in d.up)&&Object.keys(d.lv).join()==='l5'&&d.lv.l5.t===0&&d.lv.l5.n===2&&d.last===null&&d.wear.apron==='white','nonsense comes as '+JSON.stringify(d))}}
      load.all(5);for(const id of SN.levels.order){const S=SN.sim.begin(id,{seed:1});for(let i=0;i<200;i++)SN.sim.step(S,.05)}
      if(SN.errors.length)bad.push(...SN.errors);
    }catch(e){bad.push(e.stack)}}
  if(bad.length){console.error('load: FAILED\n  '+bad.join('\n  '));process.exit(1)}
  console.log(`load: ok, ${all.length} scripts, ${all.filter(t=>t.sim).length} of them rules, ${Object.keys(SN.houses.byId).length} house, ${SN.levels.order.length} levels, ${Object.keys(SN.dict).length} texts`);
}
