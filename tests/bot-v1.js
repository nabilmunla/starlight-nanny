window.runBot=(i,human,maxT)=>{const N=window.nanny;N.begin(i);N.show.hide();const S=N.S;N.G.mode='bot';let think=0,guard=0,stuck=0;
 const cands=()=>[...S.items,...S.npc.filter(p=>p.need),...S.paps.filter(p=>!p.gone),...Object.values(S.st)];
 while(!S.over&&S.t<(maxT||S.L.lim)&&guard++<60000){
  if(!S.q.length&&!S.n.job){think-=1/30;if(think<=0){let b=null,bd=1e9;for(const o of cands()){const a=N.act(o);if(!Array.isArray(a))continue;if(o.id=='coffee'&&N.G.boost>0)continue;
    let d=N.len(S.n,N.route(S.n,N.stand(o)));
    if(o.k=='clothes'&&!S.n.carry&&S.items.filter(q=>q.k=='clothes').length<1)d+=0;
    if(o.id=='washer'&&S.n.carry&&S.items.some(q=>q.k=='clothes')&&S.n.carry.n<4)d+=250;
    if(o.id=='bin'&&S.items.some(q=>q.k=='trash')&&S.n.carry.n<3)d+=250;
    if(o.pap)d*=.5;if(d<bd){bd=d;b=o}}
   if(b){S.q.push(b);think=human;}}}
  N.step(1/30)}
 return {i:i+1,over:!!S.over,won:S.phase=='bed'&&!!S.over&&S.endT!=null,t:+S.t.toFixed(0),left:N.count(),coins:S.coins,scan:S.scan,star:S.L.star,lim:S.L.lim}};
