/* The shared base: maths, random, events, language, registries. Loads first, also in Node. */
(function(SN){'use strict';

SN.W=400; SN.H=620;

/* ---------- maths ---------- */
SN.clamp=(v,a,b)=>v<a?a:v>b?b:v;
SN.lerp=(a,b,t)=>a+(b-a)*t;
SN.ease={
  io:t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2,
  out:t=>1-Math.pow(1-t,3),
  back:t=>1+2.70158*Math.pow(t-1,3)+1.70158*Math.pow(t-1,2)
};

/* ---------- random: same seed, same day. A seed may be a number or a word ---------- */
SN.hash=s=>{let h=2166136261;s=String(s);for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return h>>>0};
SN.rng=seed=>{let a=(typeof seed==='number'?seed*2654435761:SN.hash(seed))>>>0;
  return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};

/* ---------- events ----------
   One broken listener must not stop the game: the error is kept in SN.errors and shown in the
   console. Tests set SN.strict=true to have it thrown. */
SN.errors=SN.errors||[];
SN.fail=(e,where)=>{SN.errors.push((where?where+': ':'')+(e&&e.message||e));if(SN.strict)throw e;if(typeof console!=='undefined')console.error(e)};
const ears=Object.create(null);
SN.on=(name,fn)=>{(ears[name]=ears[name]||[]).push(fn);return()=>{ears[name]=ears[name].filter(f=>f!==fn)}};
SN.emit=(name,data)=>{const l=ears[name];if(!l)return 0;for(const f of l)try{f(data)}catch(e){SN.fail(e,'on '+name)}return l.length};
SN.heard=name=>!!(ears[name]&&ears[name].length);

/* ---------- language ----------
   SN.dict[key] is [ru,en], or an array of [ru,en] (barks), or an array of [who,ru,en] (scenes). */
SN.lang='ru';
SN.dict=Object.create(null);
SN.text=obj=>{for(const k in obj)SN.dict[k]=obj[k]};
SN.has=key=>key in SN.dict;
const L=()=>SN.lang==='en'?1:0;
const fill=(s,v)=>v?s.replace(/\{(\w+)\}/g,(m,k)=>k in v?v[k]:m):s;
SN.t=(key,vars)=>{let v=SN.dict[key];if(Array.isArray(v)&&Array.isArray(v[0])){const l=SN.lines(key);return l.length?fill(l[0].text,vars):'<'+key+'>'}
  v=v&&v[L()];return typeof v==='string'?fill(v,vars):'<'+key+'>'};
/* every line under a key as [{who,text}]; works for all three shapes; [] when the key is missing */
SN.lines=(key,vars)=>{const v=SN.dict[key];if(!v)return[];const a=Array.isArray(v[0])?v:[v];
  return a.map(l=>l.length>2?{who:l[0],text:fill(l[1+L()],vars)}:{who:null,text:fill(l[L()],vars)})};
/* the colour of a speaker's name on paper: day cards and scenes */
SN.tint={gloria:'#C2304A',rex:'#A85A12',max:'#25804A',ruby:'#7B4FA8',coco:'#2B8A6E',dasha:'#C2305F',tim:'#54703F',violetta:'#5B3A8C',zoya:'#A63A3F',captain:'#2E4A78',raisa:'#34495E',baron:'#5E6480',baroness:'#5E6480',
  oscar:'#2B7A3E',tv:'#5B5270',robot:'#1F7F84',peace:'#1F7F84',hen5:'#A0622A',tree:'#4F7A3A',moustache:'#6A4A3A'};

/* ---------- registries: data files fill them, the engine and the painters read them ---------- */
SN.places=SN.places||{};
SN.place=def=>SN.places[def.id]=Object.assign(SN.places[def.id]||{},def);
SN.itemKinds={};    SN.item=(k,def)=>SN.itemKinds[k]=Object.assign({k,sec:1,anim:'kneel',pay:2,noise:0,hands:0},def);
SN.stationKinds={}; SN.station=(k,def)=>SN.stationKinds[k]=Object.assign({k},def);
SN.mechs={};        SN.mech=(name,def)=>SN.mechs[name]=Object.assign({name},def);
SN.days=[];
SN.day=spec=>{const i=SN.days.findIndex(d=>d.id===spec.id);if(i<0)SN.days.push(spec);else SN.days[i]=spec;return spec};
SN.day.get=id=>SN.days.find(d=>d.id===id)||null;

})(globalThis.SN=globalThis.SN||{});
