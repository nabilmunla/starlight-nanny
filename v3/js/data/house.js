/* The registry of the houses, and what makes a map out of the rows in js/houses/<id>/data.js. ARCHITECTURE 3.
   All houses fill 28 x 21 cells. One of them is the present one: SN.house. Whoever works something out from it does so in SN.build(). */
(function(SN){'use strict';
const HS=SN.houses={
  /* the only place that says which houses are out */
  list:[{id:'villa',n:1,from:1,to:10,out:1},{id:'penthouse',n:2,from:11,to:20,out:1},{id:'chalet',n:3,from:21,to:30,out:1},{id:'court',n:4,from:31,to:40,out:1},{id:'steamer',n:5,from:41,to:50,out:1}],
  /* houses that are being built: their maps, levels and words come late, through need.js. One that is ready moves up into the list */
  later:[{id:'treetop',n:6,from:51,to:60,out:0},{id:'circus',n:7,from:61,to:70,out:0},{id:'cottage',n:8,from:71,to:80,out:0}],
  row:id=>HS.list.concat(HS.later).find(h=>h.id===id),
  byId:{},add,
  of(level){const n=+level.slice(1),h=HS.list.concat(HS.later).find(h=>n>=h.from&&n<=h.to);return h?h.id:null}};

const ANGLE={N:-Math.PI/2,E:0,S:Math.PI/2,W:Math.PI};
/* def: see houses/villa/data.js. The first house that comes is the present one at once */
function add(def){const H=Object.assign({W:28,D:21,guests:{},babies:[],pets:{},drips:{}},def,{f:[],byId:{}});
  H.rooms=def.rooms.map(([id,x0,y0,x1,y1])=>({id,x0,y0,x1,y1}));H.views=def.views.map(([x,y,side])=>({cell:[x,y],a:ANGLE[side]}));
  for(const row of def.f){const more=Array.isArray(row.at(-1))||typeof row.at(-1)!=='object'?null:row.at(-1),[id,kind,x,y,w,d,h,face,...use]=more?row.slice(0,-1):row,m=def.mess[id];
    const o=Object.assign({id,kind,x,y,w,d,h,face,use,mess:m?{group:m[0],sec:m[1],pts:m[2]}:null,
      seats:(def.seats[id]||[]).map(([x,y,z,a,b,side='S'])=>({x,y,z,from:[a,b],face:side,a:ANGLE[side]}))},more);H.f.push(o);H.byId[id]=o}
  H.n=(HS.row(def.id)||{n:0}).n;H.hidden=veil(H);HS.byId[def.id]=H;if(!SN.house)SN.at(def.id)}

/* How much of a mess in the middle of this cell stands behind furniture and kerbs, 0..1. Whoever drops something on the floor asks first and
   takes a cell under .4: what cannot be seen cannot be tidied */
function veil(H){const B=H.f.filter(o=>!o.open).map(o=>({x:o.x,y:o.y,w:o.w,d:o.d,h:o.h*(/table|chair|iron|crib|plant|stand|rail|rack|cage|tree/.test(o.kind)?.5:1)}));
  /* over a rope one sees */
  for(const[a,l,p,q,k]of H.low.concat(H.front))if(k!=='rope')B.push(a==='x'?{x:l-.12,y:p,w:.24,d:q-p,h:11}:{x:p,y:l-.12,w:q-p,d:.24,h:11});
  return(gx,gy)=>{const x=gx+.5,y=gy+.5,X0=(x-y)*24,Y0=(x+y)*12;let n=0;
    for(let i=-2;i<3;i++)for(let j=-1;j<2;j++){const X=X0+i*5,Y=Y0+j*3;
      for(const o of B){if(!((x<=o.x||y<=o.y)&&!(x>=o.x+o.w||y>=o.y+o.d)))continue;const l=(o.x-o.y-o.d)*24,r=(o.x+o.w-o.y)*24,b=(o.x-o.y)*24,f=(o.x+o.w-o.y-o.d)*24;if(X<l||X>r)continue;
        const top=(o.x+o.y)*12+Math.abs(X-b)*.5-o.h,low=(o.x+o.w+o.y+o.d)*12-Math.abs(X-f)*.5;if(Y>top&&Y<low){n++;break}}}
    return n/15}}

/* ---------- the present house ---------- */
SN.house=null;
const builders=[];
/* fn(H,{same}) works out what a module needs of the house: at once if there is one, and again after every change, in the order of the scripts.
   same 1: it is still the same house, only without some pieces: no picture need be thrown away */
SN.build=fn=>{builders.push(fn);if(SN.house)fn(SN.house,{same:0})};
/* lv: a level that leaves something out (off: pieces, shut: rooms) gets a map of its own */
SN.at=(id,lv)=>{const B=HS.byId[id];if(!B)throw Error('no house '+id);const H=lv&&(lv.off||lv.shut)?without(B,lv.off||[],lv.shut||[]):B,was=SN.house;if(was!==H){SN.house=H;for(const fn of builders)fn(H,{same:was&&was.id===id?1:0})}return H};
function without(B,off,shut){const key=off.slice().sort().join()+'|'+shut.slice().sort().join(),all=B.variants=B.variants||{};if(all[key])return all[key];
  const rooms=B.rooms.filter(r=>!shut.includes(r.id)),inside=(x,y)=>rooms.some(r=>x>=r.x0&&x<=r.x1&&y>=r.y0&&y<=r.y1),f=B.f.filter(o=>!off.includes(o.id)&&(o.open&&o.use.length?o.use.some(c=>inside(...c)):inside(o.x,o.y))),
    on=c=>inside(...c)&&!f.some(o=>!o.open&&c[0]>=o.x&&c[0]<o.x+o.w&&c[1]>=o.y&&c[1]<o.y+o.d);
  const H=Object.assign({},B,{rooms,f,byId:Object.fromEntries(f.map(o=>[o.id,o])),stroll:B.stroll.filter(on),views:B.views.filter(v=>on(v.cell)),variant:key,variants:null});H.hidden=veil(H);return all[key]=H}
/* somebody of the present house, of its guests, or of another house (guests from there) */
SN.folk=who=>{const own=SN.house.family[who]||SN.house.guests[who]||SN.house.pets[who];if(own)return own;for(const id in HS.byId){const f=HS.byId[id].family[who];if(f)return f}return null};
})(globalThis.SN=globalThis.SN||{});
