/* The shared base: maths, random, events, language, the angle of the view. Loads first, also in Node. */
(function(SN){'use strict';

/* ---------- maths ---------- */
SN.clamp=(v,a,b)=>v<a?a:v>b?b:v;
SN.lerp=(a,b,t)=>a+(b-a)*t;
SN.ease={
  io:t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2,
  out:t=>1-Math.pow(1-t,3),
  back:t=>1+2.70158*Math.pow(t-1,3)+1.70158*Math.pow(t-1,2)
};

/* ---------- the angle: cells <-> units. gx runs to the lower right, gy to the lower left, z up ---------- */
SN.HW=24; SN.HH=12;
SN.P=(gx,gy,z=0)=>[(gx-gy)*24,(gx+gy)*12-z];
SN.G=(X,Y)=>[(X/24+Y/12)/2,(Y/12-X/24)/2];

/* ---------- random: same seed, same game. A seed may be a number or a word ---------- */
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

/* ---------- language: SN.text({key:[ru,en]}), SN.t(key,{n}) ---------- */
SN.lang='ru';
SN.dict=Object.create(null);
SN.text=obj=>{for(const k in obj)SN.dict[k]=obj[k]};
SN.has=key=>key in SN.dict;
SN.t=(key,vars)=>{const v=SN.dict[key],s=v&&v[SN.lang==='en'?1:0];if(typeof s!=='string')return'<'+key+'>';
  return vars?s.replace(/\{(\w+)\}/g,(m,k)=>k in vars?vars[k]:m):s};

/* less motion: main.js asks the phone */
SN.calm=false;

})(globalThis.SN=globalThis.SN||{});
