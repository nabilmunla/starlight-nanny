/* Layouts: node tests/place.js [id]
   For each place: everything can be reached on foot, messes lie 36 apart, no two things that can be tapped
   sit nearer than 30, everything is inside its room, all stations its days need are there.
   A place that is still a stand-in is only reported. */
'use strict';
const fs=require('fs'),path=require('path'),SN=require('./load.js')(),W=SN.world,only=process.argv[2];
const hyp=Math.hypot,NEAR=30,APART=36,PER=6;
const standIn=id=>{const f=path.join(__dirname,'..','js/places',id+'.js');return fs.existsSync(f)&&/STAND-IN/.test(fs.readFileSync(f,'utf8'))};
/* what a day asks of a place, by its settings */
function needs(d){const s=new Set(),st=d.start||{},sp=d.spawn||{},k=(sp.kinds||[]).concat(Object.keys(st)),n=d.need||{};
  if(k.includes('clothes'))s.add('washer').add('wardrobe');if(k.includes('trash'))s.add('bin');
  if(st.beds||d.bed)s.add('bed');if(n.coco){s.add('crib').add('warmer').add('bin')}if(n.feet)s.add('doormat');
  if(n.bored)s.add('activity');if(n.pets)s.add('bowl');if(d.coffee)s.add('coffee');if((d.meals||[]).length)s.add('stove').add('table').add('fridge').add('dish');
  if(d.vase)s.add('vaseshelf');if(d.bed&&d.bed.scarf)s.add('vanity');if((d.cast||[]).includes('oscar'))s.add('perch');return s}
/* outdoors and on trains some things have another name */
const SAME={washer:['washer','washtub'],dryer:['dryer','line'],bed:['bed','bunk','crib'],dish:['dish','sink'],fridge:['fridge','cellar','basket'],bin:['bin'],wardrobe:['wardrobe','trunk','chest'],stove:['stove','oven','kettle'],doormat:['doormat','door']};
let failed=0;
for(const id in SN.places){if(id[0]==='_'||only&&id!==only)continue;const P=SN.places[id],bad=[],say=t=>bad.push(t);
  const R={};for(const r of P.rooms)R[r.id]=r;const inside=(r,x,y,m=0)=>r&&x>=r.x-m&&x<=r.x+r.w+m&&y>=r.y-m&&y<=r.y+r.h+m;
  const from={x:P.start[0],y:P.start[1]};
  const reach=(n,x,y,room)=>{const l=W.route(P,from,{x,y}),e=l[l.length-1];if(!l.length||l.some(q=>!isFinite(q.x+q.y))||hyp(e.x-x,e.y-y)>.6)return say(n+' cannot be reached');
    const got=W.room(P,x,y);if(room&&got!==room&&!(room==='hall'&&!R.hall))say(`${n} is entered from ${got}, not ${room}`);
    if(R[room]&&(y<R[room].floor[0]-.5||y>R[room].floor[1]+3))say(`${n}: feet at y ${y}, the floor of ${room} is ${R[room].floor}`);
    if(R[room]&&P.doors.some(d=>d.room===room)===false&&Object.keys(R).length>1)say(room+' has no door')};
  for(const d of P.doors)if(!R[d.room]||!P.nodes[d.node])say('door of '+d.room+' leads nowhere');
  for(const l of P.links)if(!P.nodes[l[0]]||!P.nodes[l[1]])say('link '+l+' has no end');
  const hits=[];
  for(const k in P.stations){const s=P.stations[k];if(!SN.stationKinds[s.kind]&&!P.variant)say(`${k}: no such kind of station: ${s.kind}`);
    for(const f of['stand','hit','bub'])if(!Array.isArray(s[f]))say(k+' has no '+f);
    reach(k,s.x+s.stand[0],s.y+s.stand[1],s.room);if(R[s.room]&&!inside(R[s.room],s.x,s.y))say(k+' is outside '+s.room);
    if(R[s.room]&&s.size&&(s.x-s.size[0]/2<R[s.room].x-1||s.x+s.size[0]/2>R[s.room].x+R[s.room].w+1))say(k+' sticks out of the wall');
    const bx=s.x+s.bub[0],by=s.y+s.bub[1];if(bx<14||bx>386||by<14)say(k+': bubble off the picture');
    hits.push([k,s.x+s.hit[0],s.y+s.hit[1]])}
  const n={};P.spots.forEach((s,i)=>{n[s[2]]=(n[s[2]]||0)+1;reach('spot '+s,s[0],s[1],s[2]);const r=R[s[2]];if(r&&(s[0]<r.x+14||s[0]>r.x+r.w-14))say('spot '+s+' touches the wall');
    for(let j=0;j<i;j++){const o=P.spots[j],d=hyp(o[0]-s[0],o[1]-s[1]);if(d<APART)say(`spots ${o} and ${s} are ${d.toFixed(1)} apart`)}hits.push(['spot '+s.slice(0,2),s[0],s[1]-6])});
  for(const r of P.rooms)if((n[r.id]||0)<PER)say(`${r.id}: ${n[r.id]||0} spots, needs ${PER}`);
  for(const d of P.dust||[]){reach('dust '+d.x+','+d.y,d.sx,d.sy,d.room);hits.push(['dust '+d.x+','+d.y,d.x,d.y])}
  for(let i=0;i<hits.length;i++)for(let j=0;j<i;j++){const a=hits[i],b=hits[j],d=hyp(a[1]-b[1],a[2]-b[2]);if(d<NEAR-.05)say(`${a[0]} and ${b[0]}: ${d.toFixed(1)} between their middles`)}
  for(const h of P.hedge||[])reach('hedge '+h.x,h.sx,h.sy);for(const s of P.seats||[])if(!R[s.room])say('seat '+s.id+' has no room');for(const h of P.hides||[])if(!inside(R[h.room],h.x,h.y))say('hiding place '+h.id+' is not in '+h.room);
  if(P.windows)for(const w of P.windows){const r=R[w.room];if(!inside(r,w.x,w.y)||!inside(r,w.x+w.w,w.y+w.h))say('window of '+w.room+' leaves its wall')}
  reach('entry',P.entry[0],P.entry[1]);
  const kinds=new Set(Object.values(P.stations).map(s=>s.kind));
  for(const d of SN.days)if(d.place===id||d.place===P.base&&d.ch===6)for(const k of needs(d))if(!(SAME[k]||[k]).some(q=>kinds.has(q)))say(`${d.id} needs a ${k}`);
  const soft=standIn(id),u=[...new Set(bad)];console.log(`place ${id}: ${u.length?soft?'stand-in, '+u.length+' remarks':'FAILED':'ok'}, ${Object.keys(P.stations).length} stations, ${P.spots.length} spots, ${P.rooms.length} rooms`);
  if(u.length&&!soft){failed++;console.log('  '+u.join('\n  '))}else if(u.length&&only)console.log('  '+u.join('\n  '))}
process.exit(failed?1:0);
