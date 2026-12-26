/* The mechanics, a few cases each. The cases are in three files, one per writer:
     tests/mech.a.js   js/sim/mech-a.js   names 'a.<mechanic>: ...'
     tests/mech.b.js   js/sim/mech-b.js   names 'b.<mechanic>: ...'
     tests/mech.c.js   js/sim/mech-c.js   names 'c.<mechanic>: ...', and the quick hands of the engine
   Each is   module.exports=h=>{const{test,eq,ok,day,...}=h; test('a.vase: saved',()=>{...})}
   and gets the tools below. A file that does not exist yet is skipped.
     node tests/mech.js [part of a name]

   A day here takes place on js/places/_test.js unless spec.place says otherwise; it has nothing in it but
   what the case asks for. Events of the current day are collected: got('vase') -> list of their data. */
'use strict';
const fs=require('fs'),path=require('path'),vm=require('vm');
const SN=require('./load.js')();
vm.runInThisContext(fs.readFileSync(path.join(__dirname,'../js/places/_test.js'),'utf8'),{filename:'_test.js'});
const G=SN.sim,T=SN.tune,W=SN.world,P=SN.places._test;
T.wage=1;                                   // the price list of DESIGN 7 as it is written there
const cases=[],test=(name,fn)=>cases.push([name,fn]);
const eq=(a,b,m)=>{if(JSON.stringify(a)!==JSON.stringify(b))throw Error((m||'')+' expected '+JSON.stringify(b)+', got '+JSON.stringify(a))};
const ok=(v,m)=>{if(!v)throw Error(m||'not true')};
const near=(a,b,d,m)=>{if(!(Math.abs(a-b)<=d))throw Error((m||'')+' expected about '+b+', got '+a)};

let logs=[];
/* every event there is, by listening at the source; except mini and scene, which count as "somebody shows it" */
const emit=SN.emit;SN.emit=(name,d)=>{logs.push([name,d]);return emit(name,d)};
const got=n=>logs.filter(l=>l[0]===n).map(l=>l[1]);
const forget=()=>{logs=[]};
function day(spec,o){logs=[];return G.begin(Object.assign({id:'t',n:0,ch:2,place:'_test',tod:[0,.8],cast:[],start:{},need:{},meals:[],bed:null,star:100,lim:230,x:{}},spec),Object.assign({seed:1},o))}
const run=(S,sec,each)=>{for(let t=0;t<sec-1e-9&&S.phase!=='over';t+=.05){if(each)each(S);G.step(S,.05)}return S};
const until=(S,fn,max=120)=>{for(let t=0;t<max;t+=.05){if(fn(S))return t;G.step(S,.05)}throw Error('never happened: '+fn)};
const put=(S,k,x,y,o)=>G.spawn(S,k,Object.assign({at:{x,y,room:W.room(S.P,x,y)}},o));
const tapOn=(S,th)=>{const h=G.hit(S,th);return G.tap(S,h.x,h.y,14)};
const tapBubble=(S,th)=>{const h=G.hit(S,th);return G.tap(S,h.bx,h.by,14)};
const rest=S=>until(S,()=>!S.q.length&&!S.n.job);
/* a mess far away that keeps the day open */
const keep=S=>put(S,'toys',360,606);
const refused=()=>got('refuse').map(d=>d.why);
/* everything that can be tapped from afar right now */
const instants=S=>[...S.npc,...S.pops,...Object.values(S.st)].filter(t=>t.instant);
/* a simple player: does what hint() says and, unless o.blind, taps what can be tapped from afar.
   o.skip(thing) -> true: never touches it. o.each(S): called every step, before it */
function play(S,think=.6,max=900,o={}){let w=0;for(let t=0;t<max&&S.phase!=='over';t+=.05){w-=.05;
    if(w<=0&&S.q.length<2){const i=o.blind?null:instants(S).filter(t=>!o.skip||!o.skip(t))[0],h=i?null:G.hint(S,o.skip&&[...S.npc,...S.pops,...S.items,...Object.values(S.st)].filter(o.skip));if(i){tapOn(S,i);w=think}else if(h){G.queue(S,h);w=think}}
    if(o.each)o.each(S);G.step(S,.05)}
  return S}
/* left never rises, unless S.extra says why */
const falling=()=>{let l=null,x=0;return S=>{if(S.phase==='day'){if(l!=null&&S.left-S.extra>l-x)throw Error(`left rose from ${l} to ${S.left} at ${S.t.toFixed(1)} s`);l=S.left;x=S.extra}}};
const h={SN,G,T,W,P,test,eq,ok,near,day,run,until,put,tapOn,tapBubble,rest,keep,refused,instants,play,falling,got,forget,logs:()=>logs};
module.exports=h;

if(require.main===module){
  for(const f of['mech.a.js','mech.b.js','mech.c.js'])if(fs.existsSync(path.join(__dirname,f)))require('./'+f)(h);else console.log('-- '+f+': not there yet');
  const want=process.argv[2]||'';let bad=0,n=0;
  for(const[name,fn]of cases){if(!name.includes(want))continue;n++;SN.errors.length=0;try{fn();if(SN.errors.length)throw Error(SN.errors[0])}catch(e){bad++;console.error('FAIL '+name+'\n     '+(want?e.stack:e.message))}}
  if(bad){console.error(`mech: FAILED, ${bad} of ${n}`);process.exit(1)}
  console.log(`mech: ok, ${n} cases`)}
