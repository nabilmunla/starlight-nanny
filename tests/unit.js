/* The rules, one case each: walking, queue, touch, carry, washing, dinner, Coco, Rex, boredom, pets,
   chain, shining rooms, trouble, bedtime, results, and the bugs B1 to B10 of docs/AUDIT.md.
     node tests/unit.js [part of a name]                                    */
'use strict';
const fs=require('fs'),path=require('path'),vm=require('vm');
const SN=require('./load.js')();
vm.runInThisContext(fs.readFileSync(path.join(__dirname,'../js/places/_test.js'),'utf8'),{filename:'_test.js'});
const G=SN.sim,T=SN.tune,W=SN.world,P=SN.places._test;
const cases=[],test=(name,fn)=>cases.push([name,fn]);
const eq=(a,b,m)=>{if(JSON.stringify(a)!==JSON.stringify(b))throw Error((m||'')+' expected '+JSON.stringify(b)+', got '+JSON.stringify(a))};
const ok=(v,m)=>{if(!v)throw Error(m||'not true')};
const near=(a,b,d,m)=>{if(!(Math.abs(a-b)<=d))throw Error((m||'')+' expected about '+b+', got '+a)};

/* a day on the test place; nothing in it but what the case asks for */
let logs=[];
const names=['begin','queue','unqueue','refuse','start','chore','pick','drop','chain','chainfull','shine','need','soothed','tantrum','machine','burn','serve','eat','feet','horn','faint','evening','wish','asleep','bark','over','spawn','wait','knock','find','pay','goal'];
for(const n of names)SN.on(n,d=>logs.push([n,d]));
const got=n=>logs.filter(l=>l[0]===n).map(l=>l[1]);
function day(spec,o){logs=[];return G.begin(Object.assign({id:'t',n:0,ch:1,place:'_test',tod:[0,.8],cast:[],start:{},need:{},meals:[],bed:null,star:100,lim:230},spec),Object.assign({seed:1},o))}
const run=(S,sec,each)=>{for(let t=0;t<sec-1e-9&&S.phase!=='over';t+=.05){if(each)each(S);G.step(S,.05)}return S};
const until=(S,fn,max=120)=>{for(let t=0;t<max;t+=.05){if(fn(S))return t;G.step(S,.05)}throw Error('never happened: '+fn)};
const put=(S,k,x,y,o)=>G.spawn(S,k,Object.assign({at:{x,y,room:W.room(S.P,x,y)}},o));
const tapOn=(S,th)=>{const h=G.hit(S,th);return G.tap(S,h.x,h.y,14)};
const tapBubble=(S,th)=>{const h=G.hit(S,th);return G.tap(S,h.bx,h.by,14)};
const rest=S=>until(S,()=>!S.q.length&&!S.n.job);
/* a mess far away that keeps the day open */
const keep=S=>put(S,'toys',360,606);
const refused=()=>got('refuse').map(d=>d.why);
T.wage=1;                                   // the price list of DESIGN 7 as it is written there
/* a simple player: does what hint() says, taps what can be tapped from afar */
function play(S,think=.6,max=900){let w=0;for(let t=0;t<max&&S.phase!=='over';t+=.05){w-=.05;
    if(w<=0&&S.q.length<2){const i=S.npc.find(p=>p.instant),h=i?null:G.hint(S);if(i){const c=G.hit(S,i);G.tap(S,c.x,c.y,14);w=think}else if(h){G.queue(S,h);w=think}}
    G.step(S,.05)}
  return S}

/* ---------- walking ---------- */
test('walk: straight inside a room',()=>eq(W.route(P,{x:40,y:180},{x:120,y:200}),[{x:120,y:200}]));
test('walk: through doors, along the hall, ladder marked',()=>{const r=W.route(P,{x:40,y:180},{x:300,y:350});
  eq(r[0],{x:174,y:190});eq(r.at(-1),{x:300,y:350});ok(r.some(p=>p.link==='ladder'&&p.y===360))});
test('walk: joining the hall half way never goes back to a node first',()=>{const r=W.route(P,{x:200,y:450},{x:100,y:350});ok(r.every(p=>p.y<=450),JSON.stringify(r));
  const d=W.route(P,{x:200,y:200},{x:200,y:300});eq(d.length,1)});
test('walk: every pair of spots in every place is joined, and no way passes through a wall',()=>{
  for(const id in SN.places){const Q=SN.places[id],pts=Q.spots.map(s=>({x:s[0],y:s[1]}));
    for(const a of pts.filter((_,i)=>i%3===0))for(const b of pts){const r=W.route(Q,a,b);eq([r.at(-1).x,r.at(-1).y],[b.x,b.y]);ok(isFinite(W.dist(Q,a,b)));
      if(W.room(Q,a.x,a.y)!==W.room(Q,b.x,b.y))ok(r.length>=2,id+' '+JSON.stringify([a,b,r]))}}});
test('walk: ladder is slower and shows',()=>{const S=day({});keep(S);S.n.x=200;S.n.y=350;S.n.path=W.route(P,S.n,{x:200,y:200});run(S,.5);eq(S.n.anim,'climb');near(350-S.n.y,.5*(S.n.hurry?Math.min(T.run.top,T.walk*T.run.k):T.walk)*T.ladder,4)});
test('spot: free, in the room asked for, not taken twice',()=>{const S=day({start:{toys:6}});const seen=new Set(S.items.map(i=>i.x+','+i.y));eq(seen.size,6);const s=W.spot(S,null,'cook');eq(s.room,'cook')});
test('spot: rooms not in use today stay out of it',()=>{const S=day({rooms:['cook'],start:{toys:5}});ok(S.items.every(i=>i.room==='cook'))});

/* ---------- the audit's bugs ---------- */
test('B1: a tap on the bubble is a tap on its owner, for every station and person',()=>{
  const S=day({cast:['coco'],need:{coco:1},coffee:1});keep(S);
  for(const id in S.st){const s=S.st[id];if(['crib','activity','doormat'].includes(s.k))continue;s.bubble='x';if(['bed','tub','vanity','bowl','perch'].includes(s.k))s.dirty=1;const h=G.hit(S,s);eq(G.at(S,h.bx,h.by,6)&&G.at(S,h.bx,h.by,6).id,id);s.bubble=null}
  const c=G.npc(S,'coco');G.need(S,c,'cuddle');const h=G.hit(S,c);eq(G.at(S,h.bx,h.by,6),c)});
test('B1: tapping the bubble over a finished washer queues it',()=>{const S=day({start:{clothes:1}});tapOn(S,S.items[0]);rest(S);tapOn(S,S.st.washer);until(S,()=>S.st.dryer.bubble);tapBubble(S,S.st.dryer);eq(S.q.map(t=>t.id),['dryer']);rest(S);eq(S.n.carry.k,'basket')});
test('B2: cancelling the first chore stops her where she is',()=>{const S=day({});const a=put(S,'toys',40,180);keep(S);tapOn(S,a);run(S,1);ok(S.n.path.length);G.unqueue(S,0);const y=S.n.y;run(S,1);eq([S.n.y,S.n.path.length,S.n.mv],[y,0,0])});
test('B2: cancelling in the middle of the work leaves the mess and drops the work',()=>{const S=day({});const a=put(S,'puddle',200,606);tapOn(S,a);until(S,()=>S.n.job);run(S,.3);tapOn(S,a);eq([S.n.job,S.q.length,a.ring,S.items.length],[null,0,0,1])});
test('B3: bedtime has no clock and no limit',()=>{const S=day({cast:['max'],bed:{wishes:0},start:{},star:5,lim:12});until(S,()=>S.phase==='bed');const t=S.t;run(S,60);eq([S.t,S.phase,S.fainted],[t,'bed',0]);play(S);eq(S.phase,'over');eq(G.result(S).star,1)});
test('B4: evening waits for all scheduled trouble, and the next one comes within 1.5 s',()=>{
  const S=day({spawn:{n:4,every:60,kinds:['toys']}});let gap=0,worst=0,seen=0;
  for(let i=0;i<4000&&S.phase==='day';i++){const h=!S.q.length&&G.hint(S);if(h)G.queue(S,h);if(!S.items.length&&!S.n.job){gap+=.05;worst=Math.max(worst,gap)}else gap=0;G.step(S,.05)}
  seen=got('spawn').length;eq(seen,4);ok(worst<=1.5,'waited '+worst)});
test('B4: the same for needs, meals and Rex',()=>{
  const S=day({cast:['coco','max','ruby','rex','biscuit'],need:{coco:2,bored:2,pets:2,feet:2},meals:[{at:500,recipe:'soup'}],bed:{wishes:0}});play(S);
  eq(S.phase,'over');eq(got('feet').length,2);ok(got('serve').length===1);ok(S.t<160,'took '+S.t)});
test('B5: walking to a tapped spot uses the trainers',()=>{const far=o=>{const S=day({},o);keep(S);S.n.x=200;S.n.y=530;G.tap(S,200,440,2);run(S,.3);return 530-S.n.y};near(far({}),.3*T.walk*T.hall,4);near(far({tools:{shoes:3}}),Math.min(90,.3*(T.walk+3*T.shoes)*T.hall),5)});
test('B7: a station tapped twice in a row is cancelled; with something between, it is once more',()=>{
  const S=day({});put(S,'clothes',40,180);const a=S.items[0],w=S.st.washer;keep(S);tapOn(S,a);S.n.pace=.1;run(S,.4);tapOn(S,w);eq(S.q.length,2);run(S,.4);tapOn(S,w);eq(S.q.length,1);run(S,.4);
  tapOn(S,w);run(S,.4);tapOn(S,S.st.bin);run(S,.4);tapOn(S,w);eq(S.q.map(t=>t.id).slice(1),['washer','bin','washer']);G.unqueue(S,2);eq(S.q.map(t=>t.id).slice(1),['washer','washer'])});
test('B7: a queued mess tapped again is taken off, wherever it stands in the list',()=>{const S=day({});const a=put(S,'toys',40,180),b=put(S,'toys',90,180);keep(S);tapOn(S,a);tapOn(S,b);run(S,.4);tapOn(S,a);eq(S.q,[b])});
test('B7: a nervous double tap does not cancel',()=>{const S=day({});const a=put(S,'toys',40,180);tapOn(S,a);run(S,.1);tapOn(S,a);eq(S.q.length,1)});
test('B8: the coins shown are the coins given, late or not',()=>{const S=day({start:{toys:4},star:2,lim:4});play(S,2);const r=G.result(S);eq([r.coins,r.star,r.bonus,S.fainted>0],[S.coins,0,0,true]);ok(r.coins>=8)});
test('B9: the same seed gives the same place, day after day',()=>{const f=()=>{const S=day({cast:['max','gloria'],start:{toys:4,clothes:3},spawn:{n:5,every:6,kinds:['toys','puddle']},bed:{wishes:1}},{seed:77});play(S);return JSON.stringify([S.t,S.now,S.coins,S.n.x,S.n.y,S.npc.map(p=>[p.x,p.y]),S.stats,logs.map(l=>l[0])])};eq(f(),f())});
test('B10: burning is announced: smoke at 20 s, a rising warning, burnt at 28',()=>{const S=day({meals:[{at:0,recipe:'soup'}]});cookSoup(S);const s=S.st.stove;until(S,()=>s.state==='done');
  run(S,19);eq(s.warn,0);run(S,4);ok(s.warn>.2&&s.warn<.7);ok(got('machine').some(d=>d.state==='smoke'));run(S,6);eq([got('burn').length,s.state,S.stats.burn],[1,'idle',1])});

/* ---------- queue ---------- */
test('queue: done in order, ten at most, the eleventh says so',()=>{const S=day({start:{toys:12}});for(const i of S.items.slice(0,11))tapOn(S,i);eq(S.q.length,10);eq(refused().length,1);const l=S.q.slice(0,3);until(S,()=>!S.items.includes(l[2]));ok(!S.items.includes(l[0])&&!S.items.includes(l[1]))});
test('queue: something that vanished is skipped without a word',()=>{const S=day({});const a=put(S,'toys',40,180),b=put(S,'toys',90,180);keep(S);tapOn(S,a);tapOn(S,b);run(S,1);S.items.splice(S.items.indexOf(a),1);run(S,.1);eq(S.q,[b]);eq(refused(),[])});
test('queue: clear stops everything',()=>{const S=day({start:{toys:4}});for(const i of S.items)tapOn(S,i);run(S,2);G.clear(S);eq([S.q.length,S.n.job,S.n.path.length],[0,null,0])});
test('touch: mess wins over the furniture behind it, person over mess, instant over person',()=>{const S=day({cast:['coco','rex'],need:{coco:1}});const w=S.st.washer,i=put(S,'toys',w.x,w.y+10);eq(G.at(S,i.x,i.y-6,10),i);
  const c=G.npc(S,'coco');c.x=i.x;c.y=i.y+4;G.need(S,c,'cuddle');eq(G.at(S,c.x,c.y-10,10),c);const r=G.npc(S,'rex');r.x=c.x;r.y=c.y+14;r.instant=1;eq(G.at(S,c.x,c.y-10,10),r)});
test('touch: clean beds, tub, vanity, bowl let the tap through; other stations answer',()=>{const S=day({});keep(S);for(const id of['bedM','tub','vanity','bowl','activity','doormat']){const h=G.hit(S,S.st[id]);eq(G.at(S,h.x,h.y,2),null,id)}for(const id of['washer','stove','bin','fridge','wardrobe']){logs=[];eq(tapOn(S,S.st[id]).id,id);eq(got('refuse').length,1,id)}});
test('touch: an empty floor makes her walk there, inside the room',()=>{const S=day({});keep(S);G.tap(S,60,70,2);run(S,8);near(S.n.x,60,1);ok(S.n.y>=134)});
test('swipe: three messes in one stroke, none missed by a fast finger, none taken off',()=>{const S=day({});const l=[40,90,140].map(x=>put(S,'toys',x,180));keep(S);G.swipe(S,20,174);G.swipe(S,160,174,20,174);eq(S.q,l);G.swipe(S,20,174,160,174);eq(S.q,l)});
test('swipe: takes messes and unmade beds, never machines, and no more clothes than she can carry',()=>{const S=day({});for(let i=0;i<8;i++)put(S,'clothes',26+i*16,180);keep(S);S.st.bedM.dirty=1;const w=S.st.washer;G.swipe(S,w.x,w.y-14);eq(S.q.length,0);G.swipe(S,144,174,20,174);eq(S.q.length,T.cap.clothes[0]);eq(refused(),[]);G.clear(S);G.swipe(S,28,126);eq(S.q.map(t=>t.id),['bedM'])});

/* ---------- refusals ---------- */
test('refusal: certain ones come at once, without a walk',()=>{const S=day({});keep(S);const x=S.n.x,y=S.n.y;tapOn(S,S.st.wardrobe);run(S,1);eq(refused(),['nothing']);eq([S.n.x,S.n.y,S.q.length],[x,y,0])});
test('refusal: hands full of washing, a toy is refused at once; after the washer it is welcome',()=>{const S=day({start:{clothes:2}});for(const i of S.items.slice())tapOn(S,i);rest(S);const t=put(S,'toys',40,180);tapOn(S,t);eq(refused(),['full']);tapOn(S,S.st.washer);run(S,.4);tapOn(S,t);eq(S.q.length,2);rest(S);eq([refused().length,S.items.length],[1,0])});
test('refusal: coffee on the way changes nothing: with a bag in her hands a puddle is refused at once',()=>{const S=day({coffee:1,start:{trash:1}});keep(S);tapOn(S,S.items[0]);rest(S);const p=put(S,'puddle',90,180);tapOn(S,S.st.coffee);tapOn(S,p);eq([refused(),S.q.length],[['full'],1])});
test('refusal: one piece of clothing too many',()=>{const n=T.cap.clothes[0],S=day({start:{clothes:n+1}});for(const i of S.items.slice())tapOn(S,i);eq(S.q.length,n);eq(refused(),['full']);rest(S);eq(S.n.carry.n,n)});
test('refusal: every reason used in the rules has words',()=>{const seen=new Set();for(const f of['engine','chores','family','cook','bedtime'])for(const m of fs.readFileSync(path.join(__dirname,'../js/sim/'+f+'.js'),'utf8').matchAll(/'(full|wait|nothing|dryerbusy|washfirst|need\w+|nothungry|nofood)'/g))seen.add(m[1]);for(const w of seen)ok(SN.has('say.'+w)||w==='nothungry',w);ok(seen.size>8)});

/* ---------- waiting ---------- */
test('waiting: she stands at the machine only when there is nothing better',()=>{const S=day({start:{clothes:1}});tapOn(S,S.items[0]);rest(S);tapOn(S,S.st.washer);rest(S);tapOn(S,S.st.washer);const a=put(S,'toys',340,180);run(S,1);eq(got('wait').length,1);tapOn(S,a);until(S,()=>!S.items.length,4);eq(S.q.map(t=>t.id),['washer']);rest(S);eq([refused(),S.st.dryer.state],[[],'run'])});
test('waiting: a plan is never torn apart: stove, then table',()=>{const S=day({meals:[{at:0,recipe:'soup'}]});cookSoup(S);tapOn(S,S.st.stove);G.queue(S,S.st.table);rest(S);eq(refused(),[]);eq(got('serve').length,1)});
test('waiting: with nothing else to do at all, machines hurry',()=>{const S=day({start:{clothes:1}});S.q=[S.items[0],S.st.washer];rest(S);const t=S.now;until(S,()=>S.st.dryer.state==='run');ok(S.now-t<5,S.now-t);const Q=day({start:{clothes:1}});keep(Q);Q.q=[Q.items[0],Q.st.washer];rest(Q);const u=Q.now;until(Q,()=>Q.st.dryer.state==='run');near(Q.now-u,9,.1)});
test('waiting: coffee is not worth standing for',()=>{const S=day({coffee:1});keep(S);tapOn(S,S.st.coffee);rest(S);ok(S.n.boost>5);tapOn(S,S.st.coffee);eq(refused(),['wait'])});

/* ---------- chores ---------- */
test('chores: every mess of DESIGN 7.1 takes its time and pays its coins',()=>{for(const[k,sec,pay]of[['toys',.7,2],['ball',.7,2],['puddle',1.3,2],['sand',1.3,2],['mud',1.4,2],['dust',.9,2],['cable',.9,2],['shards',1.1,2]]){const S=day({});keep(S);const i=G.spawn(S,k,{room:'play'});S.q=[i];until(S,()=>S.n.job);near(S.n.job.sec,sec,.001,k);rest(S);eq(S.coins,pay,k)}
  for(const[id,sec,pay]of[['bedM',1.1,2],['vanity',1.1,2],['tub',1.6,3],['bowl',.8,2],['perch',.8,2]]){const S=day({start:{[id]:1}});eq(S.left,1);tapOn(S,S.st[id]);until(S,()=>S.n.job);near(S.n.job.sec,sec,.001,id);rest(S);eq([S.coins,S.st[id].dirty],[pay,0],id)}});
test('chores: the mop level shortens the work, the basket carries more',()=>{const S=day({start:{puddle:1,clothes:8}},{tools:{mop:2,arms:1}});S.q=[S.items[0]];until(S,()=>S.n.job);near(S.n.job.sec,1.3*.7,.001);rest(S);S.q=S.items.slice(0,6);rest(S);eq(S.n.carry.n,6)});
test('washing: clothes, washer, dryer, basket, wardrobe; the count falls only at the end',()=>{const S=day({start:{clothes:3}});for(const i of S.items.slice())tapOn(S,i);G.queue(S,S.st.washer);rest(S);run(S,.1);eq([S.left,S.st.washer.n,S.st.washer.state],[3,3,'run']);until(S,()=>S.st.dryer.state==='run');eq(S.left,3);until(S,()=>S.st.dryer.state==='done');tapOn(S,S.st.dryer);rest(S);eq(S.n.carry.k,'basket');G.queue(S,S.st.wardrobe);rest(S);run(S,.1);eq([S.coins,S.left],[9,0])});
test('washing: machine times 9 and 8 s, faster per level; what is washed goes over by itself, and the next load starts',()=>{const S=day({start:{clothes:2}});S.q=[S.items[0],S.st.washer];rest(S);near(S.st.washer.d,9,.01);S.q=[S.items[0],S.st.washer];rest(S);eq(S.st.washer.pile,1);keep(S);until(S,()=>S.st.dryer.state==='run');run(S,.1);eq([S.st.dryer.n,S.st.washer.state,S.st.washer.n],[1,'run',1]);near(S.st.dryer.d,8,.01);const Q=day({start:{clothes:1}},{tools:{wash:2}});Q.q=[Q.items[0],Q.st.washer];rest(Q);near(Q.st.washer.d,5.4,.01)});
test('washing: no bubble that lies: a finished washer is silent while the dryer is busy',()=>{const S=day({start:{clothes:1}});keep(S);S.st.washer.state='done';S.st.washer.n=1;G.run(S,S.st.dryer,5);S.st.dryer.n=1;run(S,1);eq(S.st.washer.bubble,null);tapOn(S,S.st.washer);eq(refused(),['dryerbusy']);until(S,()=>S.st.dryer.state==='done');tapOn(S,S.st.dryer);rest(S);eq([S.n.carry.k,S.st.dryer.state],['basket','run'])});
test('rubbish: three at a time into the bin, two coins each',()=>{const S=day({start:{trash:3}});for(const i of S.items.slice())tapOn(S,i);G.queue(S,S.st.bin);rest(S);run(S,.1);eq([S.coins,S.left],[6,0])});
test('coffee: 9 s, faster, 22 s to refill, works with full hands',()=>{const S=day({coffee:1,start:{clothes:1}},{tools:{beans:1}});tapOn(S,S.items[0]);rest(S);tapOn(S,S.st.coffee);rest(S);near(S.n.boost,12,.1);S.n.x=200;S.n.y=530;S.n.path=[{x:200,y:300}];run(S,1);ok(530-S.n.y>T.walk*1.2);near(S.st.coffee.d,22,.01)});

/* ---------- chain and shining rooms ---------- */
test('chain: next note in time, from the start after a pause, 33 notes round',()=>{const S=day({});keep(S);const th={type:'station',k:'x',x:0,y:0,room:'cook'};for(let i=0;i<3;i++){G.chore(S,th);run(S,T.chain.gap-.3)}eq(S.chain.n,3);run(S,1);eq(S.chain.n,0);G.chore(S,th);eq(got('chore').at(-1).note,0);for(let i=0;i<33;i++)G.chore(S,th);eq(got('chore').at(-1).note,0)});
test('chain: 8 pays, 16 pays more and lends wings, 33 pays best, once and the children listen',()=>{const S=day({cast:['max']});keep(S);const th={type:'station',k:'x',x:0,y:0,room:'hall'},c=()=>{G.chore(S,th,{pay:0});return S.coins};for(let i=0;i<7;i++)c();const A=T.chain.at;eq(S.coins,0);eq(c(),A[8]);for(let i=0;i<8;i++)c();eq(S.coins,A[8]+A[16]);ok(S.n.spring>9);for(let i=0;i<17;i++)c();eq(S.coins,A[8]+A[16]+A[33]);eq(G.npc(S,'max').busy,'listen');run(S,8.2);eq(G.npc(S,'max').busy,null);S.chain.n=32;S.chain.gap=0;c();eq(S.coins,A[8]+A[16]+A[33])});
test('chain: helpers neither add nor break, and earn nothing',()=>{const S=day({cast:['max']});keep(S);const th={type:'station',k:'x',x:0,y:0,room:'cook'};G.chore(S,th);G.chore(S,th,{who:'max'});eq([S.chain.n,S.coins,S.stats.helped,S.rooms.cook.n],[1,2,1,2])});
test('shining: enough jobs and nothing left light the room, pay, and keep it quiet for 10 s',()=>{const S=day({});keep(S);for(const x of[24,54,84,114,144])put(S,'toys',x,180);S.q=S.items.slice(1);rest(S);run(S,.3);eq(got('shine').map(d=>[d.room,d.coins]),[['play',T.shine.max]]);eq(S.coins,10+T.shine.max);for(let i=0;i<40;i++){const s=W.spot(S);ok(s.room!=='play')}run(S,10.1);let any=false;for(let i=0;i<40;i++)any=any||W.spot(S).room==='play';ok(any)});
test('shining: a few jobs are not enough; geranium adds two',()=>{const S=day({},{home:{geran:1}});keep(S);for(const x of[30,60,90,120])put(S,'toys',x,180);S.q=S.items.slice(1);rest(S);run(S,.5);eq(got('shine').length,0);put(S,'toys',40,180);S.q=[S.items[1]];rest(S);run(S,.3);eq(got('shine')[0].coins,T.shine.max+2)});

/* ---------- Coco ---------- */
const baby=(k,o)=>{const S=day({cast:['coco'],need:{coco:[k]}},o);keep(S);until(S,()=>G.npc(S,'coco').need);return S};
test('Coco: bottle: one tap on her, or on the warmer, is the whole errand: 4 s, take it, give it',()=>{for(const from of['coco','warmer']){const S=baby('bottle'),c=G.npc(S,'coco'),w=S.st.warmer;tapOn(S,from==='coco'?c:w);eq([S.q.map(t=>t.k),refused()],[['warmer','warmer','coco'],[]]);until(S,()=>w.state==='run');near(w.d,4,.01);rest(S);eq([c.need,S.n.carry,S.coins,refused()],[null,null,4,[]])}});
test('Coco: bottle: with something in her hands she says so at once; a warm bottle needs one visit less',()=>{const S=baby('bottle'),c=G.npc(S,'coco'),i=put(S,'clothes',S.n.x+20,S.n.y);tapOn(S,i);rest(S);tapOn(S,c);eq([refused(),S.q.length],[['full'],0]);const Q=baby('bottle');Q.st.warmer.state='done';tapOn(Q,G.npc(Q,'coco'));eq(Q.q.length,2);rest(Q);eq(G.npc(Q,'coco').need,null)});
test('Coco: nobody hungry, no bottle',()=>{const S=day({cast:['coco'],need:{coco:['cuddle']}});keep(S);tapOn(S,S.st.warmer);ok(/^(nothungry|nofood)$/.test(refused()[0]))});
test('Coco: nappy 1.2 s, then out to the bin; counts as two',()=>{const S=day({cast:['coco'],need:{coco:['nappy']}});eq(S.left,2);until(S,()=>G.npc(S,'coco').need);tapOn(S,G.npc(S,'coco'));rest(S);run(S,.1);eq([S.left,S.n.carry.list[0]],[1,'nappy']);tapOn(S,S.st.bin);rest(S);run(S,.1);eq(S.left,0)});
test('Coco: the ring fills in 25 s, then a broom knocks; nothing is lost',()=>{const S=baby('cuddle'),c=G.npc(S,'coco');run(S,12.5);near(c.ring,.5,.02);run(S,14);eq(c.ring,1);ok(got('knock').length);tapOn(S,c);rest(S);eq(c.need,null);ok(S.stats.cry>25)});
test('Coco: needs of the first chapter come two at a time at most',()=>{const S=day({cast:['coco','max','ruby'],need:{coco:3,bored:4}});let m=0;run(S,100,()=>{m=Math.max(m,S.npc.filter(p=>p.need).length)});eq(m,2)});

/* ---------- Rex ---------- */
test('Rex: horn, five seconds in the door, a tap from anywhere: two coins, no prints',()=>{const S=day({cast:['rex'],need:{feet:1}});keep(S);run(S,.05);eq(S.left,3);ok(!G.npc(S,'rex'));until(S,()=>got('horn').length);const x=S.n.x;until(S,()=>(G.npc(S,'rex')||{}).instant);tapOn(S,G.npc(S,'rex'));eq([S.q.length,S.n.x],[0,x]);run(S,.1);eq([S.left,S.coins,got('feet')[0].ok],[1,2,true]);run(S,10);ok(!S.items.some(i=>i.k==='mud'))});
test('Rex: missed, he leaves two prints, and the count does not rise',()=>{const S=day({cast:['rex'],need:{feet:1}});keep(S);until(S,()=>(G.npc(S,'rex')||{}).instant);const t=S.now,l=S.left;until(S,()=>got('feet').length);near(S.now-t,5,.1);let m=0;run(S,8,()=>{m=Math.max(m,S.left)});eq([S.items.filter(i=>i.k==='mud').length,m<=l],[2,true])});
test('Rex: a clean house does not wait for him: he turns round in the door',()=>{const S=day({cast:['rex'],need:{feet:3}});play(S,.3);eq([S.phase,got('feet').length],['over',3]);ok(S.t<30,'took '+S.t)});

test('Rex: from chapter 5 he does it himself, unasked, and the day does not wait for him',()=>{const S=day({n:31,ch:5,cast:['rex'],need:{feet:1}});keep(S);until(S,()=>got('feet').length);eq([got('feet')[0].self,G.npc(S,'rex').instant||0,S.coins],[1,0,0]);const Q=day({n:31,ch:5,cast:['rex'],need:{feet:2},start:{toys:1}});play(Q);ok(Q.phase==='over'&&Q.t<11,Q.t)});

/* ---------- boredom ---------- */
const bored=o=>{const S=day({cast:['max'],need:{bored:1}},o);keep(S);until(S,()=>G.npc(S,'max').need);return S};
test('boredom: one good question sends the child to play for half a minute',()=>{const S=bored(),p=G.npc(S,'max');eq(p.need,'bored');tapOn(S,p);rest(S);eq([p.need,p.busy,S.coins],[null,'play',2]);until(S,()=>!p.busy);ok(got('tantrum').length===0)});
test('boredom: after 14 s a tantrum, three toys at most, until there is a talk',()=>{const S=bored(),p=G.npc(S,'max');const t=S.now;until(S,()=>p.need==='tantrum');near(S.now-t,14,.2);run(S,40);eq([S.items.filter(i=>i.k==='toys').length,S.extra],[4,3]);S.coins=0;S.items.length=1;tapOn(S,p);rest(S);eq([p.need,S.coins],[null,3])});
test('boredom: with washing in her hands she can still ask',()=>{const S=bored(),p=G.npc(S,'max');S.n.carry={k:'clothes',n:1,list:[]};tapOn(S,p);rest(S);eq(p.need,null)});

/* ---------- pets and parrot ---------- */
test('pets: bowl, prints, perch in turn; all of them can be dealt with',()=>{const S=day({cast:['biscuit','oscar'],need:{pets:4}});eq(S.left,4);play(S);eq(S.phase,'over');const l=got('spawn').map(d=>d.thing.k);for(const k of['bowl','mud','perch','puddle'])ok(l.includes(k),k)});
test('parrot: repeats what was said in his room three seconds later, once a minute',()=>{const S=day({cast:['oscar','gloria']});keep(S);const g=G.npc(S,'gloria');g.own=1;g.x=300;g.y=340;const key='bark.idle.gloria';logs=[];SN.emit('bark',{S,who:'gloria',key,i:0,npc:g,room:'eat'});run(S,3.2);const e=got('bark').filter(d=>d.echo);eq(e.map(d=>[d.who,d.key]),[['oscar',key]]);SN.emit('bark',{S,who:'gloria',key,i:0,npc:g,room:'eat'});run(S,5);eq(got('bark').filter(d=>d.echo).length,1)});

test('talk: at most every nine seconds, never the same mouth twice, mixed with talk about the place',()=>{const S=day({cast:['gloria','max','captain'],place:'yacht'});put(S,'toys',S.P.spots[0][0],S.P.spots[0][1]);run(S,900);const l=got('bark'),k=l.map(d=>d.key);ok(l.length>30&&l.length<100,l.length);for(let i=1;i<l.length;i++)ok(l[i].who!==l[i-1].who);ok(k.some(x=>x.startsWith('bark.yacht.')));ok(k.some(x=>x.startsWith('bark.idle.')))});
test('talk: new lines never change how a day goes',()=>{const f=()=>{const S=day({cast:['max','gloria'],start:{toys:4},spawn:{n:5,every:6,kinds:['toys']},bed:{wishes:1}},{seed:5});play(S);return JSON.stringify([S.t,S.now,S.coins,S.npc.map(p=>p.x)])},a=f(),d=SN.dict,saved=Object.assign({},d);for(const k in d)if(k.startsWith('bark.'))delete d[k];let b;try{b=f()}finally{Object.assign(d,saved)}eq(b,a)});

/* ---------- kitchen ---------- */
function cookSoup(S){run(S,.1);tapOn(S,S.st.fridge);G.queue(S,S.st.stove);rest(S);eq(S.st.stove.state,'run')}
test('kitchen: nobody hungry, the fridge says so; hungry, it goes round to the clean plates',()=>{const S=day({cast:['max','gloria'],meals:[{at:3,recipe:'soup'}]});eq(S.left,2);tapOn(S,S.st.fridge);eq(refused(),['nofood']);run(S,3.1);eq(S.st.table.bubble,'soup');tapOn(S,S.st.table);eq([S.q.map(t=>t.k),refused().length],[['fridge','stove'],1]);rest(S);near(S.st.stove.d,9,.01);tapOn(S,S.st.table);eq(S.q.map(t=>t.k),['stove','table']);rest(S);run(S,.1);eq([S.left,S.coins,S.st.table.state],[1,5,'eat']);until(S,()=>S.st.table.state==='plates');near(got('eat').length,1,0);tapOn(S,S.st.table);eq(S.q.map(t=>t.k),['table','dish']);rest(S);run(S,.1);eq([S.left,S.coins],[0,10])});
test('kitchen: the family sits down and eats',()=>{const S=day({cast:['max','gloria'],meals:[{at:0,recipe:'soup'}]});keep(S);cookSoup(S);tapOn(S,S.st.stove);G.queue(S,S.st.table);rest(S);until(S,()=>S.npc.every(p=>p.busy==='eat'&&p.pose==='sit'));until(S,()=>S.st.table.state==='plates');ok(S.npc.every(p=>!p.busy))});
test('kitchen: burnt costs one ingredient, not the dinner, and never happens while she is on her way',()=>{const S=day({meals:[{at:0,recipe:'macaroni'}]});cookSoup(S);until(S,()=>got('burn').length);eq(SN.sim.recipe(S).need.map(n=>n.got),[2,0]);tapOn(S,S.st.fridge);G.queue(S,S.st.stove);rest(S);until(S,()=>S.st.stove.state==='done');run(S,27.5);S.n.x=360;S.n.y=600;tapOn(S,S.st.stove);rest(S);eq([S.n.carry.k,got('burn').length],['dinner',1])});
test('kitchen: ingredients from two places, brought in parts',()=>{const S=day({meals:[{at:0,recipe:'cake'}]});run(S,.1);tapOn(S,S.st.fridge);G.queue(S,S.st.stove);rest(S);eq(S.st.stove.state,'idle');eq(SN.sim.recipe(S).need.map(n=>n.got),[2,0,0]);tapOn(S,S.st.cupboard);rest(S);eq(SN.sim.recipe(S).need.map(n=>n.got),[2,1,1]);eq(S.left,3);play(S);eq([S.phase,S.stats.meals],['over',1])});
test('kitchen: two dinners wait for each other',()=>{const S=day({cast:['max'],meals:[{at:0,recipe:'soup'},{at:1,recipe:'soup'}]});eq(S.left,4);play(S);eq([S.phase,S.stats.meals],['over',2])});
test('kitchen: every recipe can be finished; foam missed is a sticky puddle and no more',()=>{for(const r in SN.recipes){const S=day({cast:['max'],meals:[{at:0,recipe:r}],place:'_test'});if(r==='eggs'||r==='jam')for(const k of['egg','apple'])ok(!SN.itemKinds[k]||SN.itemKinds[k].take==='food');play(S);eq(S.phase,'over',r)}
  const S=day({meals:[{at:0,recipe:'jam'}]});let top=S.left;run(S,.1);play(S,.5,5);S.q.length=0;until(S,()=>S.st.stove.state==='run'||(!S.q.length&&G.hint(S)&&(G.queue(S,G.hint(S)),false)));S.q.length=0;until(S,()=>S.st.stove.state==='done',60);eq([S.stats.foam,S.items.filter(i=>i.k==='puddle').length],[2,2]);ok(S.left<=top)});
test('kitchen: pancakes ask for the mini-game once and pay for golden ones',()=>{let n=0;const off=SN.on('mini',d=>{n++;ok(d.S.held===1);G.step(d.S,.05);d.done({score:1});d.done({score:1})});const S=day({cast:['max'],meals:[{at:0,recipe:'pancakes'}]});play(S);off();eq([n,S.stats.golden,S.held,S.phase],[1,3,0,'over'])});

/* ---------- trouble ---------- */
test('trouble: 14 open messes at most, the rest waits and is counted',()=>{const S=day({start:{toys:14}});G.trouble(S,'toys');run(S,.1);G.trouble(S,'toys');run(S,2);eq([S.items.length<=15,S.wait.length>=1],[true,true]);const l=S.left;tapOn(S,S.items[0]);tapOn(S,S.items[1]);rest(S);run(S,1);ok(S.left<l&&S.left===S.items.length+S.wait.length)});
test('trouble: comes from the one who makes it',()=>{const S=day({cast:['max','gloria'],spawn:{n:3,every:5,kinds:['toys']}});keep(S);run(S,30);const l=got('spawn').filter(d=>d.by);ok(l.length>=2&&l.every(d=>d.by.who==='max'))});
test('trouble: washing is never the last thing of the day',()=>{for(let s=1;s<20;s++){const S=day({spawn:{n:5,every:4,kinds:['clothes','toys']},cast:['max']},{seed:s});run(S,60);const l=got('spawn').map(d=>d.thing.k);ok(!l.slice(-2).includes('clothes'))}});
test('trouble: with nothing left to wait for, the last handful comes together, most of it in one room',()=>{let same=0,all=0;for(let i=1;i<=8;i++){const S=day({cast:['max'],start:{toys:1},spawn:{n:6,every:9,kinds:['toys','puddle']}},{seed:i});tapOn(S,S.items[0]);const t=S.now;until(S,()=>S.toSpawn===0,20);ok(S.now-t<9,S.now-t);const n={};for(const m of S.items){n[m.room]=(n[m.room]||0)+1;all++}same+=Math.max(...Object.values(n));play(S);eq(S.phase,'over')}ok(same/all>.6,same/all)});
test('people do not stand in front of a mess',()=>{let hid=0,n=0;for(let i=1;i<=12;i++){const S=day({cast:['max','gloria','ruby'],start:{toys:8}},{seed:i});run(S,60,S=>{for(const p of S.npc)if(!p.mv&&!p.seat){n++;if(S.items.some(m=>Math.abs(m.x-p.x)<12&&m.y<=p.y&&m.y>p.y-40))hid++}})}ok(hid/n<.12,hid/n)});
test('left: never rises but for tantrum toys, whatever the player does or does not do',()=>{for(let s=1;s<=30;s++){const S=day({ch:2,cast:['coco','max','ruby','rex','gloria','biscuit','oscar'],start:{toys:3,clothes:4,mud:2,trash:2,beds:1},spawn:{n:6,every:7,kinds:['toys','clothes','puddle','trash','dust','vanity','tub']},need:{coco:3,bored:3,pets:3,feet:3},meals:[{at:5,recipe:'soup'}],bed:{wishes:2,scarf:1}},{seed:s,relaxed:s%3===0});
    let l=S.left,x=S.extra,w=s%5;run(S,60,()=>{if(w===0&&!S.q.length){const h=G.hint(S);if(h)G.queue(S,h)}ok(S.left-S.extra<=l-x,`seed ${s}: ${l} -> ${S.left}`);l=S.left;x=S.extra});play(S,s%2?.4:2,1500);eq(S.phase,'over','seed '+s)}});
test('held: nothing moves',()=>{const S=day({cast:['max'],start:{toys:3}});run(S,3);G.hold(S);const a=JSON.stringify([S.t,S.now,S.npc[0].x]);run(S,3);eq(JSON.stringify([S.t,S.now,S.npc[0].x]),a);G.free(S);run(S,1);ok(S.t>3)});
test('people: standing ones keep apart',()=>{const S=day({cast:['max','gloria','ruby']});keep(S);for(const p of S.npc){p.x=300;p.y=350;p.room='eat';p.path=[];p.wait=99}run(S,3);const l=S.npc.map(p=>p.x).sort((a,b)=>a-b);ok(l[1]-l[0]>=13&&l[2]-l[1]>=13,l.join())});

/* ---------- without the clock ---------- */
test('no clock: no limit, nothing burns, needs wait for ever, reflexes take twice as long, moon for the star',()=>{const S=day({cast:['coco','max','rex'],need:{coco:['cuddle'],bored:1,feet:1},meals:[{at:0,recipe:'soup'}],lim:20,star:5,bed:{wishes:0}},{relaxed:true});cookSoup(S);
  until(S,()=>(G.npc(S,'rex')||{}).instant);const t=S.now;until(S,()=>got('feet').length);near(S.now-t,10,.1);run(S,90);eq([S.fainted,got('burn').length,got('tantrum').length],[0,0,0]);ok(S.npc.filter(p=>p.need).every(p=>p.ring===0));play(S);const r=G.result(S);eq([S.phase,r.star,r.moon,r.bonus],['over',0,1,35])});

/* ---------- out of time, goals, results ---------- */
test('late: a faint, no star, no bonus, and the day goes on',()=>{const S=day({cast:['gloria','max'],start:{toys:3},star:3,lim:6,bed:{wishes:0}});run(S,7);eq([got('faint').length,S.phase],[1,'day']);run(S,20);const g=G.npc(S,'gloria');eq(g.pose,'faint');near(g.x,300,30);play(S);const r=G.result(S);eq([S.phase,r.star,r.bonus,r.fainted>0],['over',0,0,true])});
test('goals: at least, at most, and the result',()=>{const S=day({start:{toys:4},heart:{k:'chain',n:3}});play(S,.2);eq([S.goal.ok,G.result(S).heart,got('goal').length],[true,1,1]);const Q=day({start:{toys:1},heart:{k:'burn',n:0}});play(Q);eq(G.result(Q).heart,1);const R=day({start:{toys:1},heart:{k:'cry',n:2,max:1}});R.stats.cry=5;play(R);eq(G.result(R).heart,0)});
test('results: 15 for the day, 20 for the star, 10 for the heart; a find is found',()=>{const S=day({start:{toys:3},heart:{k:'burn',n:0},find:'button'});play(S);const r=G.result(S);eq([r.star,r.heart,r.bonus,r.find],[1,1,45,'button'])});
test('light: the sky follows the work, only forwards, and reaches night at bedtime',()=>{const S=day({cast:['max'],start:{toys:8},bed:{wishes:0}});let l=0;for(let i=0;i<3000&&S.phase!=='over';i++){const h=!S.q.length&&G.hint(S);if(h)G.queue(S,h);G.step(S,.05);ok(S.tod>=l);l=S.tod}eq(S.tod,1)});

/* ---------- bedtime ---------- */
const bed=(b,cast=['max','ruby','coco'],o)=>{const S=day({cast,bed:b},o);until(S,()=>S.phase==='bed');return S};
test('bedtime: a tap each, lamps go out, two seconds of nothing, the end',()=>{const S=bed({wishes:0});ok(S.npc.every(p=>p.need==='bed'));for(const p of S.npc)tapOn(S,p);until(S,()=>S.npc.every(p=>p.asleep));eq(got('asleep').map(d=>d.left),[2,1,0]);eq(S.rooms.play.lamp,0);const t=S.now;until(S,()=>S.phase==='over');near(S.now-t,2,.1);eq(new Set(S.npc.map(p=>p.bed)).size,3)});
test('bedtime: the four wishes, as many as the day says; a lamp in the attic spares one',()=>{const seen=new Set();for(let s=1;s<14;s++){const S=bed({wishes:2},['max','ruby'],{seed:s});play(S,.3,200);eq(S.phase,'over');const l=got('wish').filter(d=>d.done);eq(l.length,2);l.forEach(d=>seen.add(d.kind))}eq([...seen].sort(),['bear','story','under','water']);const S=bed({wishes:2},['max'],{home:{lamp:1}});play(S,.3,200);eq(got('wish').filter(d=>d.done).length,1)});
test('bedtime: asked for water, one tap on the child is enough',()=>{let n=0;for(let s=1;s<30&&n<2;s++){const S=bed({wishes:1},['max'],{seed:s}),p=S.npc[0];tapOn(S,p);until(S,()=>p.wish);if(p.wish!=='water')continue;n++;run(S,.1);ok(S.st.fridge.bubble==='water');tapOn(S,p);eq(S.q.length,2);until(S,()=>p.asleep);eq(refused(),[])}ok(n)});
test('bedtime: the scarf glows at the dressing table; a hug alone does not help',()=>{const S=bed({scarf:1},['coco']),c=S.npc[0];tapOn(S,c);until(S,()=>c.wish==='scarf');eq([S.pops.length,S.pops[0].k,S.pops[0].room,c.bubble],[1,'scarf','wash',null]);tapOn(S,c);rest(S);eq([c.asleep,c.bubble],[0,'scarf']);tapOn(S,S.pops[0]);G.queue(S,c);until(S,()=>c.asleep);eq([S.pops.length,S.n.carry],[0,null])});
test('bedtime: the lullaby comes when all are in bed, then eyes close one by one',()=>{const S=bed({wishes:2,lullaby:1,scarf:1});play(S);eq(S.phase,'over');eq(got('asleep').length,3);eq(got('wish').filter(d=>d.done).map(d=>d.kind),['scarf'])});
test('bedtime: nobody to put to bed: it is simply night',()=>{const S=day({cast:['gloria']});run(S,8);eq(S.phase,'over')});

/* ---------- scenes in the middle ---------- */
test('a scene in the middle of a day really starts, once, given as a name or with its own moment',()=>{for(const mid of['s18',{id:'s18',at:.2}]){const l=[],off=SN.on('scene',d=>{l.push(d.id);d.done({score:.6})});const S=day({start:{toys:6},scene:{mid}});play(S);off();eq(l,['s18'])}});

/* ---------- robustness ---------- */
test('mechanics: a day survives without any one of the optional ones',()=>{const all=Object.assign({},SN.mechs);for(const k in all){if(k==='bed'||k==='family')continue;delete SN.mechs[k];try{const S=day({ch:2,cast:['coco','max','ruby','rex','gloria','biscuit','oscar'],start:{toys:3,clothes:3,trash:1},spawn:{n:3,every:7,kinds:['toys']},need:{coco:2,bored:2,pets:2,feet:2},meals:[{at:5,recipe:'soup'}],bed:{wishes:1,scarf:1}});play(S);eq(S.phase,'over','without '+k)}finally{for(const q in SN.mechs)delete SN.mechs[q];Object.assign(SN.mechs,all)}}});
test('mechanics: a later one is asked first and may take the queue over',()=>{let used=0;SN.mech('zz',{on:s=>s.x&&s.x.zz,act(S,who,th){if(th.k==='toys')return[.1,()=>{used++;G.drop(S,th);G.chore(S,th)},'clap']},pay:(S,th,c)=>c*2,event(S,e){used+=e.ev==='zz'?10:0}});const S=day({start:{toys:1},x:{zz:1},events:[{at:0,ev:'zz'}]});play(S);delete SN.mechs.zz;eq([used,S.coins],[11,4])});
test('taps anywhere, any time, never break anything and the day can still be finished',()=>{for(let s=1;s<=25;s++){const S=day({ch:2,cast:['coco','max','ruby','rex','gloria','biscuit'],start:{toys:3,clothes:4,mud:2,trash:2,beds:2},spawn:{n:5,every:7,kinds:['toys','clothes','puddle']},need:{coco:3,bored:2,pets:2,feet:2},meals:[{at:5,recipe:'cake'}],coffee:1,bed:{wishes:2,scarf:1}},{seed:s}),R=SN.rng(s+'taps');
    run(S,90,()=>{const r=R();if(r<.12)G.tap(S,R()*400,R()*620,24);else if(r<.16)G.swipe(S,R()*400,R()*620,R()*400,R()*620);else if(r<.17)G.unqueue(S,Math.floor(R()*4));else if(r<.171)G.clear(S);ok(S.q.length<=10);ok(isFinite(S.n.x+S.n.y+S.left))});G.clear(S);play(S,.4,1500);eq(S.phase,'over','seed '+s+' '+JSON.stringify([S.left,S.n.carry,S.q.map(t=>t.k)]))}});
test('speed: a day of 150 s in under 150 ms',()=>{const spec={ch:2,cast:['coco','max','ruby','rex','gloria','biscuit'],start:{toys:6,clothes:4,mud:3},spawn:{n:10,every:7,kinds:['toys','clothes','puddle']},need:{coco:3,bored:2,pets:2,feet:2},meals:[{at:5,recipe:'soup'}],bed:{wishes:2,scarf:1}};let best=1e9;for(let i=0;i<5;i++){const S=day(spec,{seed:i+1}),t=process.hrtime.bigint();for(let k=0;k<3000;k++)G.step(S,.05);best=Math.min(best,Number(process.hrtime.bigint()-t)/1e6);logs=[]}ok(best<150,best.toFixed(0)+' ms');return best.toFixed(0)+' ms'});

/* ---------- */
const only=process.argv[2];let bad=0,n=0;
for(const[name,fn]of cases){if(only&&!name.includes(only))continue;n++;try{const r=fn();if(r)console.log('  '+name+': '+r)}catch(e){bad++;console.error('FAILED '+name+'\n   '+(only?e.stack:e.message))}}
if(SN.errors.length)console.error(SN.errors.slice(0,5).join('\n'));
console.log(bad?`unit: ${bad} of ${n} FAILED`:`unit: ok, ${n} cases`);process.exit(bad?1:0);
