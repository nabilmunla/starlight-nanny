/* Cases for js/sim/mech-c.js, run by tests/mech.js: the mutiny, hide and seek, and the generous hands of the engine. */
'use strict';
module.exports=h=>{
const{SN,G,T,test,eq,ok,near,day,run,until,put,tapOn,rest,play,falling,got,forget,keep}=h,who=(S,w)=>S.npc.find(p=>p.who===w);
const ship=(x,o,opt)=>day(Object.assign({ch:2,place:'yacht',cast:['captain','max','ruby','coco','biscuit'],start:{ball:4},bed:{wishes:0},x:x||{mutiny:true}},o),opt);
const over=(S,m)=>{eq(S.phase,'over',(m||'')+' '+JSON.stringify({left:S.left,q:S.q.map(t=>t.k)}));return S};
/* everybody found, or only f of them */
const seek=(f,fn)=>{let n=0;const off=SN.on('mini',d=>{if(d.id!=='seek')return d.done({score:.6});n++;const k=Math.min(f,d.opts.n);d.done({score:k/d.opts.n,found:k,n:d.opts.n})});try{fn()}finally{off()}return n};

test('c.seek: two rounds, two coins a head, everybody back and visible',()=>{let S;const n=seek(9,()=>{S=ship();play(S,.5,600,{each:falling()})});over(S);eq([n,S.stats.seek1,S.stats.seek],[2,1,8]);ok(S.npc.every(p=>!p.hidden&&p.busy!=='hide'));eq(got('mutiny').filter(d=>d.state==='hide').length,2)});
test('c.seek: one not found in the first round: no heart, no harm',()=>{let S;seek(2,()=>{S=ship();play(S,.5,600)});over(S);eq([S.stats.seek1||0,S.stats.seek],[0,4])});
test('c.seek: with nobody to show it the day still ends, clock or not, whatever else goes on',()=>{for(let s=1;s<=20;s++){const S=ship({mutiny:true,seek:{rounds:3,at:[0,0,0]}},{helpers:['max','ruby'],need:{coco:3},meals:[{at:5,recipe:'macaroni'}],events:[{at:10,ev:'swell',every:12},{at:20,ev:'dark'}],spawn:{n:12,every:4,kinds:['ball','toys','trash']}},{seed:s,relaxed:s%2===0});play(S,.6,900,{blind:s%3===0,each:falling()});over(S,'seed '+s);ok(S.npc.every(p=>!p.hidden))}});
test('c.seek: nobody hides while Dasha is in the middle of something, and helpers are at hand afterwards',()=>{const S=ship({mutiny:true},{helpers:['max','ruby'],start:{ball:6}});S.m.helpers.l.forEach(e=>{e.state='rest';e.t=30});S.m.seek.want=1;until(S,()=>S.m.seek.st==='calm'&&S.m.seek.round===1,20);run(S,.6);ok(S.m.helpers.l.every(e=>e.state==='ready'))});
test('c.tied: the Captain waits to be untied, for ever if need be; it counts as one',()=>{const S=ship({mutiny:true},{start:{ball:1}}),p=who(S,'captain');eq(S.left,4);ok(p.tied&&p.offer);const x=p.x;run(S,30);eq([p.x,p.tied],[x,1]);tapOn(S,p);eq(S.q.length,1);rest(S);eq([p.tied,S.stats.untied,p.own],[0,1,0]);eq(got('mutiny').at(-1).state,'untied');play(S);over(S)});
test('c.tied: hands full, he can wait',()=>{const S=ship(),p=who(S,'captain');S.n.carry={k:'clothes',n:1,list:[]};tapOn(S,p);eq(h.refused(),['full']);eq(p.tied,1)});
test('c.seek: elsewhere, by itself, without hats',()=>{const S=day({ch:6,place:'mansion',cast:['max','ruby'],start:{toys:3},x:{seek:1},bed:{wishes:0}});ok(!who(S,'max').hat);play(S);over(S);eq(got('mutiny').filter(d=>d.state==='hide').length,1)});

/* ---------- walking is not the game ---------- */
test('c.hands: one tap does the mess and two of its kind beside it, no more, and no other kind',()=>{const S=day({});keep(S);const l=[30,62,94,126].map(x=>put(S,'puddle',x,180)),t=put(S,'mud',46,200);tapOn(S,l[1]);rest(S);eq([S.items.includes(t),l.filter(i=>S.items.includes(i)).length],[true,1])});
test('c.hands: a child who calls comes before the mess next door',()=>{const S=day({cast:['coco'],need:{coco:['cuddle']}});keep(S);until(S,()=>who(S,'coco').need);const a=put(S,'puddle',40,180),b=put(S,'puddle',70,180);tapOn(S,a);G.queue(S,who(S,'coco'));rest(S);ok(S.items.includes(b)&&!who(S,'coco').need)});
test('c.hands: what lies on the way is swept up, but never while somebody sleeps',()=>{const go=x=>{const S=day({x});keep(S);S.n.x=30;S.n.y=200;const t=put(S,'toys',90,200),p=put(S,'puddle',150,200);S.q=[p];rest(S);return S.items.includes(t)};eq([go({}),go({quiet:true})],[false,true])});
test('c.hands: with shirts in her arms she takes the shirt on the way and leaves the toy; room for the list is kept',()=>{const S=day({});keep(S);S.n.x=20;S.n.y=200;S.n.carry={k:'clothes',n:T.cap.clothes[0]-2,list:[]};const a=put(S,'clothes',60,200),t=put(S,'toys',90,200),b=put(S,'clothes',150,200);S.q=[b];rest(S);eq([S.items.includes(a),S.items.includes(t),S.n.carry.n],[false,true,T.cap.clothes[0]]);
  S.n.x=20;S.n.path=[];S.n.carry={k:'clothes',n:T.cap.clothes[0]-1,list:[]};const c=put(S,'clothes',60,200),d=put(S,'clothes',150,200);S.q=[d];rest(S);eq([S.items.includes(c),S.items.includes(d),h.refused().length],[true,false,0])});
test('c.hands: she runs when it is far or the list is long, and never on a day with a walk of its own',()=>{const S=day({});keep(S);S.n.x=200;S.n.y=530;const a=put(S,'puddle',40,180);S.q=[a];run(S,.2);eq([S.n.hurry,S.n.anim],[true,'run']);const Q=day({walk:95});keep(Q);const b=put(Q,'puddle',40,180);Q.n.y=530;Q.q=[b];run(Q,.2);eq(Q.n.anim,'walk')});
test('c.flow: with fewer than three messes about, the next is on its way',()=>{const S=day({start:{toys:1},spawn:{n:12,every:60,kinds:['toys']}});run(S,3);ok(S.items.length>=3,S.items.length)});
};
