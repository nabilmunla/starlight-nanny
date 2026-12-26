/* Melodies, arrangements and the player that adapts them.
   Everything grows from the lullaby below. All tunes were written for this game.

   A piece is a form of sections; a section holds chords, a melody, a counter-melody and a bass,
   written out by hand as text:   C5:1.5 D5:.5 E5 | ...
     note:beats, the length stays until the next one is given; '-' is a rest;
     ~ slides in from the note before, ' is short, > is leaned on.
   The piece's bar(c) decides who plays what in each bar, from the pass and from the mood.
   No sound is made here: bars come out as lists of notes, Player hands them to the Engine. */
(function(SN){'use strict';
const clamp=(v,a,b)=>v<a?a:v>b?b:v;

/* ---------- the melody of the game: 33 notes, the order is frozen ---------- */
SN.LULLABY=[['A4',1],['D5',1],['E5',1],['F5',2],['E5',1],['D5',2],['Bb4',1],['A4',3],
  ['G4',1],['Bb4',1],['D5',1],['C5',2],['Bb4',1],['A4',2],['F4',1],['A4',3],
  ['C5',1],['F5',1],['G5',1],['A5',2],['G5',1],['F5',2],['D5',1],['C5',3],
  ['Bb4',1],['D5',1],['F5',1],['E5',2],['C5',1],['D5',1],['C5',1],['G4',1],['F4',3]];

/* ---------- reading notes and chords ---------- */
const PC={C:0,D:2,E:4,F:5,G:7,A:9,B:11};
const midi=s=>{const m=/^([A-G])([#b]?)(-?\d)$/.exec(s);return PC[m[1]]+(m[2]==='#'?1:m[2]==='b'?-1:0)+12*(+m[3]+1)};
function line(text){return text.split('|').map(bar=>{let b=0,d=1;const out=[];
  for(const w of bar.trim().split(/\s+/)){if(!w)continue;const m=/^(~?)([A-G][#b]?\d|-)(?::([\d.]+))?(['>]*)$/.exec(w);if(!m)throw new Error('score: '+w);
    if(m[3])d=+m[3];if(m[2]!=='-')out.push({b,m:midi(m[2]),d,sl:!!m[1],st:m[4].includes("'"),ac:m[4].includes('>')});b+=d}
  out.len=b;return out})}
const Q={'':[0,4,7],m:[0,3,7],'6':[0,4,7,9],m6:[0,3,7,9],'7':[0,4,7,10],m7:[0,3,7,10],maj7:[0,4,7,11],'9':[0,4,7,10,2],m9:[0,3,7,10,2],maj9:[0,4,7,11,2],
  '7b9':[0,4,7,10,1],dim7:[0,3,6,9],m7b5:[0,3,6,10],sus:[0,5,7],'7sus':[0,5,7,10],'9sus':[0,5,7,10,2],add9:[0,4,7,2],madd9:[0,3,7,2],aug:[0,4,8]};
const chords={};
function chord(name){if(chords[name])return chords[name];const m=/^([A-G][#b]?)([^/]*)(?:\/([A-G][#b]?))?$/.exec(name);if(!m||!Q[m[2]])throw new Error('chord: '+name);
  const p=s=>(PC[s[0]]+(s[1]==='#'?1:s[1]==='b'?11:0))%12,r=p(m[1]),q=Q[m[2]];
  return chords[name]={name,root:r,low:m[3]?p(m[3]):r,pcs:q.map(i=>(r+i)%12),third:(r+q[1])%12,sev:q[3]!=null&&q[3]>7?(r+q[3])%12:null,five:(r+q[2])%12}}
const harmony=(text,beats)=>text.split('|').map(bar=>{const w=bar.trim().split(/\s+/);let b=0;return w.map(s=>{const[n,d]=s.split(':'),c={b,c:chord(n)};b+=d?+d:beats/w.length;return c})});

/* ---------- voicing: the nearest hand position, without parallel fifths and mud ---------- */
function voicing(ch,n,lo,hi,prev,bass,pbass){
  const pool=[];for(let m=lo;m<=hi;m++)if(ch.pcs.includes(m%12))pool.push(m);
  let best=null,bs=1e9;const pick=[];
  const judge=()=>{let s=0;const has=p=>pick.some(m=>m%12===p);
    if(!has(ch.third))s+=14;if(ch.sev!=null&&!has(ch.sev))s+=9;if(ch.pcs.length>3&&ch.sev==null&&n>2&&!has(ch.pcs[3]))s+=4;if(has(ch.root)&&ch.pcs.length>3&&n<4)s+=2;
    for(let i=1;i<n;i++){const g=pick[i]-pick[i-1];if(g===1)s+=6;if(g===2)s+=1;if(g>9)s+=g-9;if(pick[i-1]<52&&g<4)s+=5}
    for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)if((pick[j]-pick[i])%12===1)s+=5;
    if(bass!=null)for(const m of pick)if((m-bass)%12===1)s+=8;
    if(prev&&prev.length===n){for(let i=0;i<n;i++){const d=Math.abs(pick[i]-prev[i]);s+=d+(d>5?3:0)}
      for(let i=0;i<n;i++){for(let j=i+1;j<n;j++){const a=(prev[j]-prev[i])%12,b=(pick[j]-pick[i])%12;if(a===b&&(a===0||a===7)&&pick[i]!==prev[i])s+=5}
        if(bass!=null&&pbass!=null&&bass!==pbass&&pick[i]!==prev[i]){const a=(prev[i]-pbass)%12,b=(pick[i]-bass)%12;if(a===b&&(a===0||a===7))s+=5}}}
    else s+=Math.abs((pick[0]+pick[n-1])/2-(lo+hi)/2)*.6;
    if(s<bs){bs=s;best=pick.slice()}};
  const go=(i,k)=>{if(k===n){judge();return}for(let j=i;j<pool.length;j++){if(k&&pool[j]-pick[0]>17)break;if(pick.slice(0,k).some(m=>m%12===pool[j]%12))continue;pick[k]=pool[j];pick.length=k+1;go(j+1,k+1);pick.length=k}};
  go(0,0);return best||pool.slice(0,n)}

/* ---------- one bar being written ---------- */
const SCALES={F:[5,7,9,10,0,2,4],G:[7,9,11,0,2,4,6],C:[0,2,4,5,7,9,11],Dm:[2,4,5,7,9,10,0],Am:[9,11,0,2,4,5,7],Em:[4,6,7,9,11,0,2]};
const ORN=['grace','pass','turn','fill'];
class Bar{
  constructor(P,T,sec,m){Object.assign(this,{P,T,s:sec,i:P.bar,k:P.sec,pass:P.pass,n:sec.ch.length,m,rnd:P.rnd,notes:[],beats:T.beats,ch:sec.ch[P.bar]});
    this.next=(sec.ch[P.bar+1]||T.parts[T.form[(P.sec+1)%T.form.length]].ch[0])[0].c;
    this.arch=Math.sin(Math.PI*((this.i%4)+.5)/4);const id=T.form[P.sec];
    /* sections have their own weight, and every four bars breathe */
    this.dy=(id==='V'?.92:/^[BMC]/.test(id)?1.06:P.sec===0&&!P.pass?.95:1)*(.975+.05*this.arch);this.alt=(P.pass+P.sec%3)%2;
    this.orn=P.sec||P.pass?ORN[(P.sec*3+(P.bar>>2)+(P.pass>>1))%4]:'none'}
  at(b){let c=this.ch[0].c;for(const x of this.ch)if(x.b<=b+.001)c=x.c;return c}
  add(k,m,b,d,v,part,o){this.notes.push(Object.assign({k,m,b,d,v:v*this.dy,part:part||'x'},o))}
  step(m,dir){const c=this.at(0),sc=SCALES[this.T.key];for(let i=1;i<4;i++){const q=(m+dir*i+120)%12;if(sc.includes(q)&&i>0||c.pcs.includes(q))return m+dir*i}return m+dir*2}
  /* a repeat never comes back in the same clothes */
  dress(ns,kind){if(kind==='none')return ns;const out=ns.map(n=>Object.assign({},n));
    for(let j=0;j<out.length;j++){const n=out[j],x=out[j+1];if(n.sl)continue;
      if(kind==='grace'&&n.d>=1&&(n.b===0||n.d>=1.5)){n.gr=this.step(n.m,-1);break}
      if(kind==='pass'&&x&&n.d>=1&&Math.abs(x.m-n.m)>2&&Math.abs(x.m-n.m)<5&&x.b===n.b+n.d){const q=this.step(n.m,x.m>n.m?1:-1);if(q!==x.m){n.d-=.5;out.splice(j+1,0,{b:n.b+n.d,m:q,d:.5,w:.85});break}}
      if(kind==='turn'&&n.d>=1.5){const u=this.step(n.m,1);n.d-=.5;out.splice(j+1,0,{b:n.b+n.d,m:u,d:.25,w:.8},{b:n.b+n.d+.25,m:n.m,d:.25,w:.8});break}
      if(kind==='fill'&&n.d>=2){const b=n.b+n.d-1,c=this.at(b),up=[];for(let m=n.m+2;m<n.m+13&&up.length<2;m++)if(c.pcs.includes(m%12))up.push(m);if(up.length&&up[0]<84){n.d-=1;out.splice(j+1,0,{b,m:up[0],d:.5,w:.75},{b:b+.5,m:n.m,d:.5,w:.75});break}}}
    return out}
  /* a written line on one instrument, phrased over four bars */
  sing(part,k,o){o=o||{};const L=this.s[part];if(!L||!L[this.i])return;let ns=L[this.i];if(o.orn)ns=this.dress(ns,o.orn);
    const hold=SN.synth.I[k].hold,v0=(o.v||.62)+.1*(this.arch-.5),tr=o.oct||0;
    ns.forEach((n,j)=>{const x=ns[j+1],strong=n.b===0?.045:n.b%1?-.035:0;let d=n.d;
      if(n.st)d*=.45;else if(hold)d=x&&x.b===n.b+n.d?d*1.01:d*.93;else d*=o.ring||1.25;
      const v=(v0+strong+(n.ac?.12:0)+clamp((n.m-72)*.004,-.04,.05))*(n.w||1);
      if(n.gr!=null)this.add(k,n.gr+tr,n.b,.06,v*.7,'orn',{early:.075});
      const from=n.sl&&o.slide!==false?(j?ns[j-1].m:this.P.lastM):null;
      this.add(k,n.m+tr,n.b,d,v,o.part||part,{gl:from!=null&&from!==n.m?from+tr:null,gt:.16,keep:part==='mel'});
      this.P.lastM=n.m})}
  /* chords in the hand. pat: [[beat,length,velocity,which]] ; which: '' all, 0..n one string, 'l' low part, 'h' high part */
  comp(k,pat,o){const n=o.n||3,key=o.as||k,P=this.P;P.hand=P.hand||{};
    for(const[b,d,v,w]of pat){const c=o.next&&b>=this.beats-.6?this.next:this.at(b),hk=key+n;let h=P.hand[hk];const bs=o.free?null:c.low+36;
      if(!h||h.c!==c)h=P.hand[hk]={c,bs,v:voicing(c,n,o.lo,o.hi,h&&h.v,bs,h&&h.bs)};
      const ps=w===undefined||w===''?h.v:w==='l'?[h.v[0]]:w==='h'?h.v.slice(1):[h.v[w%n]];
      ps.forEach((m,j)=>this.add(k,m,b,d,v*(o.v||1)*(ps.length>1?.94+.04*j:1),o.part||'comp',{lag:(o.strum||0)*j,rel:o.rel}))}}
  /* bass that knows where it is going. pat: [[beat,length,velocity,'r'|'5'|'3'|'a']] a = step into the next root */
  walk(k,pat,o){o=o||{};const P=this.P,lo=o.lo||38,hi=o.hi||52,near=(pc,to)=>{let b=null;for(let m=lo;m<=hi;m++)if(m%12===pc&&(b===null||Math.abs(m-to)<Math.abs(b-to)))b=m;return b};
    let last=P.lastB||43;for(const[b,d,v,w]of pat){const c=this.at(b);let m;
      if(w==='r')m=near(c.low,b===0?(last+44)/2:last);else if(w==='5')m=near(c.low===c.root?c.five:c.root,last);else if(w==='3')m=near(c.low===c.third?c.five:c.third,last);
      else{const t=near(this.next.low,last),dn=t+((this.rnd()<.5)?1:-1);m=t===last?near(this.at(b).five,last):(last>t?t+(SCALES[this.T.key].includes((t+2)%12)&&!SCALES[this.T.key].includes((t+1)%12)?2:1):t-(SCALES[this.T.key].includes((t+10)%12)&&!SCALES[this.T.key].includes((t+11)%12)?2:1));if(m<34||m>54)m=dn}
      this.add(k,m,b,d,v*(o.v||1),'bass');last=m}
    P.lastB=last}
  hit(k,list,v,part){for(const[b,a,z]of list)this.add(k,60,b,.3,(a==null?1:a)*(v||.5),part||'perc',{z:z==null?(this.rnd()*3|0):z})}
}

/* ---------- the pieces ---------- */
const T={};
const piece=(name,o)=>{o.name=name;for(const id in o.parts){const p=o.parts[id];if(typeof p.ch==='string')p.ch=harmony(p.ch,o.beats);for(const l of['mel','cnt','bass','two','alt'])if(typeof p[l]==='string'){p[l]=line(p[l]);
      if(p[l].length!==p.ch.length)throw new Error(name+'.'+id+'.'+l+': '+p[l].length+' bars for '+p.ch.length);p[l].forEach((b,i)=>{if(b.len>o.beats+.01)throw new Error(name+'.'+id+'.'+l+' bar '+(i+1)+' has '+b.len)})}}
  T[name]=o;return o};

/* the lullaby cut into bars, so that it exists only once */
const lul=(()=>{const bars=[];let cur='',b=0;for(const[n,d]of SN.LULLABY){cur+=n+':'+d+' ';b+=d;if(b===3){bars.push(cur);cur='';b=0}}return{A:bars.slice(0,8).join('|'),B:bars.slice(8).join('|')}})();
const LUL={
  A:{ch:'Dm|Dm/F|Gm|F|Gm/Bb|C7|F|A7/C#',mel:lul.A,
     cnt:'F4:2 G4:1|A4:2 G4:1|G4:1 F4 D4|C4:1 F4 E4|D4:2 F4:1|E4:2 G4:1|F4:1 C4 A3|E4:1 F4 E4',
     bass:'D3:2 A2:1|F2:2 D3:1|G2:2 Bb2:1|F2:2 A2:1|Bb2:2 G2:1|C3:2 E2:1|F2:2 D3:1|C#3:2 A2:1'},
  B:{ch:'F|F/A|Bb|C|Gm7|C7|C7|F',mel:lul.B,
     cnt:'A4:2 Bb4:1|C5:2 Bb4:1|Bb4:2 F4:1|F4:1 E4:1 G4:1|G4:2 A4:1|G4:2 E4:1|F4:1 E4 Bb3|A3:3',
     bass:'F2:2 C3:1|A2:2 F2:1|Bb2:3|C3:2 Bb2:1|G2:2 F2:1|C3:2 G2:1|C3:2 E2:1|F2:3'}};
const copy=o=>{const r={};for(const k in o)r[k]=o[k];return r};
/* a bridge of breath between two verses of it */
const tail2={ch:'Bbmaj7|C7sus:2 A7:1',cnt:'D5:2 C5:1|Bb4:1 A4:1 G4:1',bass:'Bb2:2 F2:1|C3:2 A2:1'};

/* --- the mansion: a jazz waltz with a hop; the lullaby's first bar walks in the bass --- */
const mA={ch:'F6/A|Dm7/F|Gm7|C7|Am7|D7b9|Gm7|C7',
  mel:'-:.5 C5:.5 F5:1 A5|G5:1.5 F5:.5 D5:1|-:.5 Bb4:.5 D5:1 F5|E5:1.5 D5:.5 C5:1|-:.5 C5:.5 E5:1 G5|F#5:1 Eb5 C5|Bb4:1.5 C5:.5 D5:1|G4:1.5 A4:.5 Bb4:1',
  cnt:'A4:2 C5:1|C5:2 F4:1|G4:2 A4:1|Bb4:2 G4:1|G4:3|A4:1 C5 A4|G4:2 F4:1|E4:1.5 F4:.5 G4:1',
  bass:'A2:1 D3 E3|F3:2 A2:1|G2:2 D3:1|C3:2 Bb2:1|A2:1 C3 E3|D3:1 A2 F#2|G2:2 Bb2:1|C3:1 D3 E3'};
const mA2={ch:'F6/A|Dm7/F|Gm7|C7|F7/A|Bb6|Gm7:1 C7:2|F6',
  mel:'-:.5 C5:.5 F5:1 A5|G5:1.5 F5:.5 D5:1|-:.5 Bb4:.5 D5:1 F5|E5:1.5 D5:.5 C5:1|-:.5 C5:.5 Eb5:1 A5|G5:1.5 F5:.5 D5:1|Bb4:1 C5 E5|F5:2 -:1',
  cnt:'A4:2 C5:1|C5:2 F4:1|G4:2 A4:1|Bb4:2 G4:1|A4:2 C5:1|Bb4:2 F4:1|G4:3|A4:2 C5:1',
  bass:'A2:1 D3 E3|F3:2 A2:1|G2:2 D3:1|C3:2 Bb2:1|A2:2 F2:1|Bb2:2 D3:1|G2:1 C3 Bb2|A2:1 C3 F2'};
const mB={ch:'Bbmaj7|Bbm6|F/A|Abdim7|Gm7|C7|Am7:2 D7:1|Gm7:2 C7:1',
  mel:'F5:1 D5:1.5 F5:.5|F5:1 Db5:1.5 F5:.5|F5:1 C5:1.5 F5:.5|F5:1 B4:1.5 D5:.5|F5:1 Bb4 D5|E5:2 G5:1|E5:1 G5 F#5|F5:1 D5 Bb4',
  cnt:'A4:2 Bb4:1|G4:2 Bb4:1|A4:2 F4:1|D4:2 F4:1|G4:3|G4:1 A4 Bb4|C5:2 A4:1|Bb4:1 A4 G4',
  bass:'Bb2:2 F2:1|Bb2:2 G2:1|A2:2 C3:1|Ab2:2 B2:1|G2:2 Bb2:1|C3:2 Bb2:1|A2:2 D3:1|G2:2 C3:1'};
const mV={ch:'F6/A|Dm7/F|Gm7|C7',bass:'A2:1 D3 E3|F3:2 A2:1|G2:2 D3:1|C3:1 Bb2 G2',two:'-:1 A5:.5 G5 F5:1|-:3|-:1 D5:.5 F5 Bb5:1|-:3',alt:'-:3|-:.5 A4:.5 D5 F5 A5:1|-:3|-:.5 C5:.5 E5 G5 Bb5:1'};
piece('mansion',{place:1,bpm:132,beats:3,key:'F',swing:.61,tr:0,
  parts:{A:mA,A2:mA2,B:mB,A3:mA2,V:mV},form:['A','A2','B','A3','V'],
  mix:{clarinet:.95,pizz:1.05,piano:.8,strings:.6},
  bar(c){const p=c.pass%3,id=c.T.form[c.k];
    c.sing('bass','bass',{v:.62});
    /* one, two-and: the hop */
    c.comp('pizz',c.alt?(c.i%4===3?[[1,.4,.42],[1.5,.3,.3],[2.5,.35,.36]]:[[1,.4,.42],[2,.4,.36]]):c.i%2?[[1,.4,.42],[2,.4,.36]]:[[1,.4,.42],[2.5,.35,.34]],{n:2,lo:55,hi:67});
    if(id==='B'||p===2)c.comp('piano',[[0,2.6,.3]],{n:3,lo:53,hi:67,strum:.012});
    if(!c.m.sing){if(c.i%4===1)c.comp('box',[[1,1,.3,2],[1.5,1,.26,1],[2,1,.28,0]],{n:3,lo:72,hi:84,free:1});return}
    if(id==='V'){c.sing(p%2?'alt':'two',['box','vibes','piano'][p],{v:.44,part:'fill',ring:1.6});return}
    const lead=id==='B'?['clarinet','clarinet','strings'][p]:id==='A'?['pizz','box','clarinet'][p]:id==='A2'?['clarinet','pizz','box'][p]:['clarinet','clarinet','pizz'][p];
    c.sing('mel',lead,{v:lead==='pizz'?.74:lead==='strings'?.66:.62,orn:c.orn});
    if(lead==='pizz')c.sing('mel','box',{v:.4,oct:0,part:'dbl',orn:'none'});
    if(id!=='A'||p===1)c.sing('cnt',lead==='clarinet'?(id==='B'?'strings':'box'):'clarinet',{v:lead==='clarinet'&&id!=='B'?.4:.45})},
  perc(c){c.hit('swish',[[0,.8]],.5);c.hit('tap',[[1,.9],[1.5,.4],[2,1],[2.5,.35]],.46)}});

/* --- the yacht: a lazy bossa, the clarinet slides like a gull --- */
const yA={ch:'Gmaj7|G6|Am7|D9|Bm7|E7b9|Am7|D9',
  mel:'D5:1.5 B4:.5 ~F#5:2|E5:1.5 D5:.5 B4:2|C5:1.5 A4:.5 ~E5:2|D5:1.5 C5:.5 A4:2|B4:1.5 D5:.5 ~A5:2|G#5:1.5 F5:.5 D5:2|C5:1 E5 G5:1.5 E5:.5|F#5:1.5 E5:.5 C5:1 A4',
  cnt:'F#4:2 A4|G4:4|E4:3 G4:1|F#4:3 E4:1|D4:2 F#4|D4:2 F4|G4:2 E4|F#4:4',
  bass:'G2:1.5 D3:.5 D3:1.5 F#2:.5|G2:1.5 D3:.5 B2:1.5 Bb2:.5|A2:1.5 E2:.5 C3:1.5 C#3:.5|D3:1.5 A2:.5 F#2:1.5 A2:.5|B2:1.5 F#2:.5 F#2:1.5 F2:.5|E2:1.5 B2:.5 G#2:1.5 G#2:.5|A2:1.5 E3:.5 E3:1.5 C#3:.5|D3:1.5 A2:.5 D2:1.5 F#2:.5'};
const yA2={ch:'Gmaj7|G6|Am7|D9|Dm7|G7|Cmaj7:2 Cm6:2|G6',
  mel:'D5:1.5 B4:.5 ~F#5:2|E5:1.5 D5:.5 B4:2|C5:1.5 A4:.5 ~E5:2|D5:1.5 C5:.5 A4:2|F5:1.5 D5:.5 ~A5:2|F5:1 E5 D5 B4|E5:2 Eb5|D5:3 -:1',
  cnt:'F#4:2 A4|G4:4|E4:3 G4:1|F#4:3 E4:1|A4:2 C5|B4:2 F4|G4:2 G4|B4:2 A4:1 G4',
  bass:'G2:1.5 D3:.5 D3:1.5 F#2:.5|G2:1.5 D3:.5 B2:1.5 Bb2:.5|A2:1.5 E2:.5 C3:1.5 C#3:.5|D3:1.5 A2:.5 F#2:1.5 C3:.5|D3:1.5 A2:.5 F2:1.5 F#2:.5|G2:1.5 D3:.5 B2:1.5 B2:.5|C3:1.5 G2:.5 A2:1.5 Ab2:.5|G2:1.5 D2:.5 G2:1.5 B2:.5'};
const yB={ch:'Cmaj7|Cm6|Bm7|E7|Am7|D7|G6|D9sus',
  mel:'G5:3 E5:1|Eb5:2 G5|F#5:3 D5:1|B4:2 D5|C5:1.5 E5:.5 G5:2|F#5:1.5 E5:.5 C5:2|B4:1 D5 G5:2|E5:1.5 D5:.5 A4:2',
  cnt:'B4:3 G4:1|G4:2 A4|A4:3 F#4:1|G#4:2 B4|A4:2 E4|A4:2 F#4|G4:2 D4|G4:2 E4',
  bass:'C3:1.5 G2:.5 C3:1.5 Bb2:.5|A2:1.5 Eb3:.5 C3:1.5 A2:.5|B2:1.5 F#2:.5 F#2:1.5 F2:.5|E2:1.5 B2:.5 E2:1.5 G#2:.5|A2:1.5 E2:.5 C3:1.5 C#3:.5|D3:1.5 A2:.5 D3:1.5 F#2:.5|G2:1.5 D3:.5 B2:1.5 Bb2:.5|A2:1.5 E2:.5 C3:1.5 F#2:.5'};
const yA3={ch:'Gmaj7|G6|Am7|D9|Bm7|E7b9|Am7:2 D9:2|G6',
  mel:'D5:1.5 B4:.5 ~F#5:2|E5:1.5 D5:.5 B4:2|C5:1.5 A4:.5 ~E5:2|D5:1.5 C5:.5 A4:2|B4:1.5 D5:.5 ~A5:2|G#5:1.5 F5:.5 D5:2|C5:1 E5 D5 F#4|G4:3 -:1',
  cnt:'F#4:2 A4|G4:4|E4:3 G4:1|F#4:3 E4:1|D4:2 F#4|D4:2 F4|G4:2 F#4:1 C4|B3:4',
  bass:'G2:1.5 D3:.5 D3:1.5 F#2:.5|G2:1.5 D3:.5 B2:1.5 Bb2:.5|A2:1.5 E2:.5 C3:1.5 C#3:.5|D3:1.5 A2:.5 F#2:1.5 A2:.5|B2:1.5 F#2:.5 F#2:1.5 F2:.5|E2:1.5 B2:.5 G#2:1.5 G#2:.5|A2:1.5 E2:.5 D3:1.5 F#2:.5|G2:1.5 D3:.5 G2:1 D2'};
const yV={ch:'Gmaj7|Am7|Gmaj7|D9',bass:'G2:1.5 D3:.5 D3:1.5 G#2:.5|A2:1.5 E3:.5 C3:1.5 A2:.5|G2:1.5 D3:.5 B2:1.5 C#3:.5|D3:1.5 A2:.5 D2:1.5 F#2:.5',two:'-:2 B5:.5 A5 F#5:1|-:4|-:2 D5:.5 F#5 B5:1|-:4',alt:'-:4|-:1.5 E5:.5 G5 B5:1.5|-:4|-:1.5 A5:.5 F#5 E5:1.5'};
piece('yacht',{place:1,bpm:108,beats:4,key:'G',swing:.53,tr:2,
  parts:{A:yA,A2:yA2,B:yB,A3:yA3,V:yV},form:['A','A2','B','A3','V'],mix:{accordion:.85,vibes:.9},
  bar(c){const p=c.pass%3,id=c.T.form[c.k];
    c.sing('bass','bass',{v:.6});
    c.comp('guitar',(c.i+c.alt)%2?[[0,.9,.44],[1,.9,.38],[2.5,1.2,.45]]:[[0,1.3,.45],[1.5,1.2,.4],[3,.5,.4],[3.5,.6,.36]],{n:3,lo:55,hi:69,strum:.013});
    if(!c.m.sing){if(c.i%4===2)c.comp('vibes',[[0,2,.32,0],[.5,2,.3,1],[1,2.5,.32,2]],{n:3,lo:67,hi:81,free:1});return}
    if(id==='V'){c.sing(p%2?'alt':'two',p===2?'guitar':'vibes',{v:.45,part:'fill',ring:2});return}
    const lead=id==='B'?['accordion','vibes','accordion'][p]:id==='A'?['clarinet','clarinet','vibes'][p]:['clarinet','vibes','clarinet'][p];
    c.sing('mel',lead,{v:.6,orn:c.orn,ring:1.5});
    if(id!=='A'||p)c.sing('cnt',lead==='accordion'?'clarinet':lead==='vibes'?'accordion':'vibes',{v:.42,ring:1.4})},
  perc(c){c.hit('shaker',[[0,.9],[.5,.5],[1,.7],[1.5,.5],[2,.9],[2.5,.5],[3,.7],[3.5,.55]],.5);c.hit('tap',c.i%2?[[1,.7],[2.5,.7]]:[[0,.6],[1.5,.7],[3,.7]],.4)}});

/* --- Villa Veil: a tick and one cold chord; every fifth of cosiness brings a friend ---
   The cold chord is E minor. Put a C under it and it is home: that is the whole story of the villa. */
const vA={ch:'Cmaj7|Am7|Fmaj7|G6|Em7|Am7|Dm7|G7',
  mel:'E5:1.5 D5:.5 E5:1 B4|C5:1.5 B4:.5 C5:1 G4|A4:1 C5 E5:1.5 C5:.5|D5:3 -:1|E5:1.5 D5:.5 E5:1 G5|A5:1.5 G5:.5 E5:2|F5:1 D5 A4 C5|B4:3 -:1',
  cnt:'G4:3 F4:1|E4:2 G4|F4:2 G4|B4:2 A4:1 G4|G4:2 B4|C5:2 G4|A4:2 F4|G4:2 F4:1 D4',
  bass:'C3:1.5 G2:.5 G2:1.5 B2:.5|A2:1.5 E2:.5 E3:1.5 G2:.5|F2:1.5 C3:.5 F2:1.5 F#2:.5|G2:1.5 D3:.5 B2:1.5 D3:.5|E3:1.5 B2:.5 B2:1.5 G#2:.5|A2:1.5 E3:.5 C3:1.5 C#3:.5|D3:1.5 A2:.5 F2:1.5 F#2:.5|G2:1.5 D3:.5 B2:1.5 B2:.5'};
const vA2={ch:'Cmaj7|Am7|Fmaj7|G6|C9|F6|Dm7:2 G7:2|C6',
  mel:'E5:1.5 D5:.5 E5:1 B4|C5:1.5 B4:.5 C5:1 G4|A4:1 C5 E5:1.5 C5:.5|D5:3 -:1|G5:1.5 E5:.5 D5:1 Bb4|A4:1 C5 F5:2|D5:1 F5 B4 D5|C5:3 -:1',
  cnt:'G4:3 F4:1|E4:2 G4|F4:2 G4|B4:2 A4:1 G4|E4:2 G4|F4:2 D4|A4:2 F4:1 G4|E4:2 G4:1 A4',
  bass:'C3:1.5 G2:.5 G2:1.5 B2:.5|A2:1.5 E2:.5 E3:1.5 G2:.5|F2:1.5 C3:.5 F2:1.5 F#2:.5|G2:1.5 D3:.5 B2:1.5 D3:.5|C3:1.5 G2:.5 E2:1.5 E2:.5|F2:1.5 C3:.5 A2:1.5 C3:.5|D3:1.5 A2:.5 G2:1.5 B2:.5|C3:1.5 G2:.5 C3:1 E3'};
const vB={ch:'Fmaj7|Em7|Dm7|Cmaj7|Fmaj7|Em7:2 A7:2|Dm7|G7sus:2 G7:2',
  mel:'C5:1 A5:2 G5:1|B4:1 G5:2 E5:1|A4:1 F5:2 E5:1|G4:1 E5:3|C5:1 A5:2 C5:1|B4:1 G5 C#5 E5|D5:1.5 E5:.5 F5:1 A5|G5:3 -:1',
  cnt:'A4:2 E4|E4:2 B4|F4:1 A4:2 G4:1|E4:1 G4:3|A4:3 F4:1|G4:2 A4|F4:2 A4|C5:2 B4',
  bass:'F2:1.5 C3:.5 F2:1.5 F2:.5|E2:1.5 B2:.5 G2:1.5 C#3:.5|D3:1.5 A2:.5 F2:1.5 D3:.5|C3:1.5 G2:.5 E3:1.5 E2:.5|F2:1.5 C3:.5 A2:1.5 F2:.5|E2:1.5 B2:.5 A2:1.5 C#3:.5|D3:1.5 A2:.5 F2:1.5 F#2:.5|G2:1.5 D3:.5 G2:1.5 B2:.5'};
const vA3={ch:'Cmaj7|Am7|Fmaj7|G6|C9|F6:2 Fm6:2|Dm7:2 G7:2|C6',
  mel:'E5:1.5 D5:.5 E5:1 B4|C5:1.5 B4:.5 C5:1 G4|A4:1 C5 E5:1.5 C5:.5|D5:3 -:1|G5:1.5 E5:.5 D5:1 Bb4|C5:1 F5 D5 Ab4|A4:1 C5 B4 D5|C5:3 -:1',
  cnt:'G4:3 F4:1|E4:2 G4|F4:2 G4|B4:2 A4:1 G4|E4:2 G4|A4:2 F4|F4:2 G4:1 F4|E4:4',
  bass:'C3:1.5 G2:.5 G2:1.5 B2:.5|A2:1.5 E2:.5 E3:1.5 G2:.5|F2:1.5 C3:.5 F2:1.5 F#2:.5|G2:1.5 D3:.5 B2:1.5 D3:.5|C3:1.5 G2:.5 E2:1.5 E2:.5|F2:1.5 C3:.5 F2:1.5 C#3:.5|D3:1.5 A2:.5 G2:1.5 B2:.5|C3:1.5 G2:.5 C3:2'};
const vV={ch:'Cmaj7|Fmaj7|Cmaj7|G7sus',bass:'C3:1.5 G2:.5 G2:2|F2:1.5 C3:.5 C3:2|C3:1.5 G2:.5 E2:2|G2:1.5 D3:.5 G2:1.5 B2:.5',two:'-:2 G5:1 E5|-:4|-:2 B4:1 E5|-:4',alt:'-:4|-:1 A5:1 G5 E5|-:4|-:1 D5:1 F5 C5'};
piece('villa',{place:1,bpm:88,beats:4,key:'C',swing:.55,tr:-5,
  parts:{A:vA,A2:vA2,B:vB,A3:vA3,V:vV},form:['A','A2','B','A3','V'],mix:{pad:1.1,piano:1.05},
  bar(c){const p=c.pass%3,id=c.T.form[c.k],w=Math.floor(clamp(c.m.cosy,0,1)*5+.001),cold=w<1;
    c.hit('tick',w<4?[[0,1,0],[1,.55,1],[2,.85,0],[3,.55,1]]:[[0,.6,0],[2,.5,1]],cold?.62:.42,'tick');
    if(cold){ /* one chord, and a tune that dares only its first four notes */
      if(c.i%2===0)for(const[m,v]of[[52,.43],[59,.4],[66,.32],[67,.35]])c.add('pad',m,0,8.3,v*(c.i%4?.85:1),'comp');
      if(c.m.sing&&c.i%4===0){c.add('vibes',76,0,2,.5,'mel');c.add('vibes',74,1.5,1,.4,'mel');c.add('vibes',76,2,1.5,.46,'mel');c.add('vibes',71,3,3,.44,'mel')}
      if(c.i%4===2)c.add('vibes',[83,78,79,76][(c.k+c.pass)%4],[1,2.5,2,1.5][(c.k*3+c.pass)%4],3,.34,'fill');
      if(c.i%4===3&&(c.k+c.pass)%2)c.add('vibes',[79,71][c.pass%2],2,2,.3,'fill');return}
    c.comp('pad',[[0,4,w<2?.42:.34-.02*w]],{n:3,lo:52,hi:67,free:w<2});
    if(w>=2)c.sing('bass','bass',{v:.56});
    if(w>=3)c.comp('guitar',[[.5,.9,.34],[1,.9,.4],[2.5,.9,.36],[3,.9,.4]],{n:3,lo:55,hi:69,strum:.012});
    if(w>=4)c.hit('tap',[[1,.9],[3,1],[3.5,.35]],.36);
    c.comp('piano',w>=3?[[0,1.8,.36,'l'],[2,1.6,.32,'h']]:c.pass%2?[[0,1.9,.4,0],[1,1.8,.34,1],[1.5,2,.33,2],[3,.9,.3,1]]:[[0,1.9,.4,0],[.5,1.4,.32,1],[1,2.8,.34,2],[2.5,1.4,.3,1]],{n:3,lo:55,hi:69});
    if(!c.m.sing)return;
    if(id==='V'){c.sing(p%2?'alt':'two',w>=2&&p<2?'vibes':'piano',{v:.42,part:'fill',ring:1.8});return}
    const lead=w>=5?(id==='B'?['clarinet','vibes'][c.pass%2]:['clarinet','piano','vibes'][(p+c.k)%3]):w>=2?['piano','vibes'][(c.pass+c.k)%2]:'piano';
    if(w===1&&c.i%4===3)return; /* still shy */
    c.sing('mel',lead,{v:.58,orn:c.orn,ring:1.5});
    if(w>=3&&c.k)c.sing('cnt',lead==='vibes'?'piano':w>=5&&lead!=='clarinet'?'clarinet':'vibes',{v:.42,ring:1.4})},
  perc(c){c.hit('swish',[[0,.7],[2,.7]],.42);c.hit('tap',[[.5,.4],[1.5,.4],[2.5,.4]],.32)}});

/* --- the night train: long, short, short, long; everything leans on the wheels --- */
const tA={ch:'Am|Am7/G|Fmaj7|E7|Am|Dm|Bm7b5:2 E7:2|Am',
  mel:'A4:1.5 B4:.5 C5:.5 E5:1.5|E5:1.5 D5:.5 C5:.5 A4:1.5|A4:1.5 C5:.5 F5:.5 E5:1.5|D5:1.5 C5:.5 B4:2|C5:1.5 D5:.5 E5:.5 A5:1.5|F5:1.5 E5:.5 D5:.5 F5:1.5|D5:1 F5 E5 G#4|A4:3 -:1',
  cnt:'E4:2.5 G4:1.5|C4:2.5 E4:1.5|F4:2.5 A4:1.5|G#4:2.5 E4:1.5|A4:2.5 C5:1.5|A4:2.5 A4:1.5|A4:1 D5 B4 E4|C4:1.5 D4:.5 E4:2',
  bass:'A2:1.5 E2:1 A2:1.5|G2:1.5 E2:1 G2:1.5|F2:1.5 C3:1 A2:1.5|E2:1.5 B2:1 G#2:1.5|A2:1.5 E3:1 C3:1.5|D3:1.5 A2:1 F2:1.5|B2:2 E2:1 D3:1|C3:1.5 E2:1 A2:1.5'};
const tA2={ch:'Am|Am7/G|Fmaj7|E7|C|G/B|Am:2 E7:2|Am',
  mel:'A4:1.5 B4:.5 C5:.5 E5:1.5|E5:1.5 D5:.5 C5:.5 A4:1.5|A4:1.5 C5:.5 F5:.5 E5:1.5|D5:1.5 C5:.5 B4:2|G5:1.5 E5:.5 D5:.5 C5:1.5|B4:1.5 C5:.5 D5:.5 G5:1.5|E5:1.5 C5:.5 B4:1 G#4|A4:3 -:1',
  cnt:'E4:2.5 G4:1.5|C4:2.5 E4:1.5|F4:2.5 A4:1.5|G#4:2.5 E4:1.5|E4:2.5 G4:1.5|D4:4|C4:2 D4:1 E4|C4:1.5 D4:.5 E4:2',
  bass:'A2:1.5 E2:1 A2:1.5|G2:1.5 E2:1 G2:1.5|F2:1.5 C3:1 A2:1.5|E2:1.5 B2:1 G#2:1.5|C3:1.5 G2:1 E2:1.5|B2:1.5 G2:1 B2:1.5|A2:2 G#2:1 E2|A2:1.5 E2:1 A2:1.5'};
const tB={ch:'Fmaj7|G7|C/E|Am|Dm7|G7|Cmaj7|E7',
  mel:'A5:2 G5:1 F5|D5:1 F5:2 D5:1|E5:3 G5:1|C5:1 E5:2 A4:1|F5:2 E5:1 D5|B4:1 D5 F5:2|E5:3 -:1|E5:1 D5 B4 G#4',
  cnt:'C5:2 A4|B4:2 G4|G4:2 C5|A4:2 C5:1 E4|A4:3 F4:1|G4:2 B4|G4:2 B4|G#4:3 E4:1',
  bass:'F2:1.5 C3:1 F2:1.5|G2:1.5 D3:1 G2:1.5|E2:1.5 G2:1 E3:1.5|A2:1.5 E3:1 C3:1.5|D3:1.5 A2:1 D3:1.5|G2:1.5 D3:1 B2:1.5|C3:1.5 G2:1 C3:1.5|E2:1.5 B2:1 E2:1.5'};
const tV={ch:'Am|Am7/G|Fmaj7|E7',bass:'A2:1.5 E2:1 A2:1.5|G2:1.5 E2:1 G2:1.5|F2:1.5 C3:1 A2:1.5|E2:1.5 B2:1 G#2:1.5',two:'-:4|-:2 E5:.5 G5 E5:1|-:4|-:2 B4:.5 D5 G#4:1',alt:'-:1.5 C5:.5 E5 A5:1.5|-:4|-:1.5 A4:.5 C5 E5:1.5|-:4'};
piece('train',{place:1,bpm:96,beats:4,key:'Am',swing:0,tr:-5,
  parts:{A:tA,A2:tA2,B:tB,A3:tA,V:tV},form:['A','A2','B','A3','V'],mix:{guitar:1.05},
  bar(c){const p=c.pass%3,id=c.T.form[c.k],late=c.m.tod>=.7;
    c.sing('bass','bass',{v:.6});
    /* wheels never stop, they only go further away */
    const g=late?.5:1;c.hit('swish',[[0,1,0],[2.5,.85,1]],.44*g,'wheels');c.hit('tap',[[0,.7,0],[1.5,.8,1],[2,.65,2],[2.5,.9,0]],.42*g,'wheels');c.hit('thump',[[0,.8,0],[2.5,.65,1]],.4*g,'wheels');
    if(late)c.comp('vibes',[[[1.5,2,.32,1],[2,2,.3,2]],[[0,2.5,.34,0],[2.5,2,.3,2]],[[0,2,.33,0],[1.5,1.5,.3,1],[2.5,1.5,.31,2]],[[1.5,2.4,.33,0],[2.5,1.4,.3,1]]][(c.i+c.k+(c.pass>>1)*2+(c.pass%2)*(c.i&2))%4],{n:3,lo:57,hi:71});
    else c.comp('guitar',c.alt&&c.i%4===3?[[0,1.4,.46],[1.5,.45,.38,0],[2,.45,.38,1],[2.5,.7,.42,2],[3.25,.7,.38,3]]:[[0,1.4,.46,'l'],[0,1.4,.36,'h'],[1.5,.45,.4,'h'],[2,.45,.36,'h'],[2.5,1.3,.44]],{n:4,lo:53,hi:69,strum:.014});
    if(!c.m.sing){if(c.i%4===3)c.comp(late?'vibes':'guitar',[[1.5,1,.34,0],[2,1,.34,1],[2.5,1.5,.36,2]],{n:3,lo:64,hi:78,free:1,as:'far'});return}
    if(id==='V'){c.sing(p%2?'alt':'two',late||p===2?'vibes':'guitar',{v:.48,part:'fill',ring:1.8});return}
    const lead=late?'vibes':id==='B'?['clarinet','strings','clarinet'][p]:id==='A'?['clarinet','guitar','clarinet'][p]:id==='A2'?['guitar','clarinet','strings'][p]:['clarinet','clarinet','guitar'][p];
    if(late&&c.k%4===1&&!(c.pass%2))c.sing('cnt','vibes',{v:.36,ring:1.6});
    c.sing('mel',lead,{v:lead==='guitar'?.72:.62,orn:c.orn,ring:1.5});
    if(!late&&(id!=='A'||p))c.sing('cnt',lead==='clarinet'?(id==='B'?'strings':'guitar'):'clarinet',{v:.44,ring:1.3})},
  perc(c){c.hit('shaker',[[0,.8],[1,.5],[1.5,.7],[2,.6],[2.5,.9],[3,.45],[3.5,.6]],.42)}});

/* --- Granny's house: the lullaby in felt boots, twice as fast, with hens --- */
const gA=copy(LUL.A),gB=copy(LUL.B);
const gA2={ch:'Dm|Dm/F|Gm|F|Gm/Bb|A7/E|Dm|Dm',
  mel:'A4:1 D5 E5|F5:2 E5:1|D5:2 Bb4:1|A4:3|G4:1 Bb4 D5|C#5:1 E5 G5|F5:1 E5 D5|D5:2 -:1',
  cnt:'F4:2 G4:1|A4:2 G4:1|G4:1 F4 D4|C4:1 F4 E4|D4:2 F4:1|E4:1 G4 E4|D4:1 G4 F4|F4:2 E4:1',
  bass:'D3:2 A2:1|F2:2 D3:1|G2:2 Bb2:1|F2:2 A2:1|Bb2:2 G2:1|E2:2 A2:1|D3:2 A2:1|D3:1 A2 D2'};
const gC={ch:'F|C7/E|C7/G|F|Bb|F/A|A7|Dm/F',
  mel:'A5:1 F5:.5 G5 A5:1|Bb5:1 G5 E5|G5:1 E5:.5 F5 G5:1|A5:1 F5 C5|D5:1 F5 Bb5|A5:1 G5:.5 F5 C5:1|E5:1 G5 C#5|D5:2 -:1',
  cnt:'C5:2 A4:1|G4:2 Bb4:1|Bb4:2 E4:1|F4:2 A4:1|Bb4:2 D5:1|C5:2 A4:1|A4:2 E4:1|F4:2 D4:1',
  bass:'F2:2 C3:1|E2:2 C3:1|G2:2 C3:1|F2:2 C3:1|Bb2:2 G2:1|A2:2 C3:1|A2:2 G2:1|F2:2 A2:1'};
const gC2={ch:'F|C7/E|C7/G|F|Gm|Dm/F|A7/E|Dm',
  mel:'A5:1 F5:.5 G5 A5:1|Bb5:1 G5 E5|G5:1 E5:.5 F5 G5:1|A5:1 F5 C5|Bb5:1 A5:.5 G5 D5:1|F5:1 E5:.5 D5 A4:1|E5:1 C#5 G4|A4:1 F4 -',
  cnt:'C5:2 A4:1|G4:2 Bb4:1|Bb4:2 E4:1|F4:2 A4:1|D5:2 Bb4:1|A4:2 F4:1|G4:2 E4:1|F4:1 D4:2',
  bass:'F2:2 C3:1|E2:2 C3:1|G2:2 C3:1|F2:2 C3:1|G2:2 Bb2:1|F2:2 D3:1|E2:2 A2:1|D3:2 A2:1'};
const gV={ch:'Dm|A7/E|Dm/F|A7',bass:'D3:2 A2:1|E2:2 A2:1|F2:2 A2:1|A2:1 G2 E2',two:'-:3|-:3|-:3|-:3'};
piece('granny',{place:1,bpm:144,beats:3,key:'Dm',swing:0,tr:0,
  parts:{A:gA,B:gB,A2:gA2,C:gC,C2:gC2,V:gV},form:['A','B','A','A2','C','C2','A2','V'],mix:{bass:.72,block:1.1},
  bar(c){const p=c.pass%3,id=c.T.form[c.k],C=id[0]==='C';
    c.sing('bass','bass',{v:.62});
    const pah=(p+c.k)%3===1?'balalaika':'accordion';
    c.comp(pah,pah==='accordion'?[[1,.5,.48],[2,.45,.44]]:[[1,.8,.48],[1.5,.4,.3,'h'],[2,.8,.4],[2.5,.4,.28,'h']],{n:pah==='accordion'?2:3,lo:57,hi:pah==='accordion'?67:70,strum:.009});
    /* hens: they peck where they like */
    if((c.i*7+c.k*5+c.pass*3)%4<2)c.hit('block',c.rnd()<.5?[[1.5,.8],[2,.6],[2.5,.9]]:[[.5,.7],[1.5,.9]],.36,'hens');
    if(!c.m.sing)return;
    if(id==='V'){if(c.i%2)c.hit('block',[[0,.9,1],[.5,.7,2],[1,.9,0],[2,.8,1]],.4,'hens');else c.comp('balalaika',[[0,.4,.42,2],[.5,.4,.36,1],[1,.4,.42,0],[1.5,.4,.36,1],[2,.8,.42,2]],{n:3,lo:65,hi:79,free:1,as:'high',part:'fill'});return}
    const lead=C?['balalaika','accordion','clarinet'][p]:pah==='accordion'?['balalaika','clarinet','balalaika'][(p+c.k)%3]:'accordion';
    c.sing('mel',lead,{v:lead==='balalaika'?.72:.6,orn:c.orn});
    /* balalaika trembles on long notes, the way it must */
    if(lead==='balalaika')for(const n of c.s.mel[c.i])if(n.d>=2)for(let b=.5;b<n.d;b+=.5)c.add('balalaika',n.m,n.b+b,.4,.42+(b%1?0:.05),'orn');
    if(c.k>1||c.pass)c.sing('cnt',lead==='clarinet'?'accordion':'clarinet',{v:.33})},
  perc(c){c.hit('thump',[[0,.8]],.42);c.hit('tap',[[1,.9],[2,1]],.42)}});

/* --- New Year at the mansion: bells, and the places we have been drop in like guests --- */
const wA={ch:'F|C/E:2 F/C:2|Dm:2 Dm7/C:2|Bb|F/A|Gm7|C7sus:2 C7:2|F',
  mel:'A5:1 C5:.5 F5 G5:1 A5|G5:1 C5:.5 E5 F5:1 G5|F5:1 A4:.5 D5 E5:1 F5|D5:3 -:1|C5:1 F5:.5 G5 A5:1 F5|Bb5:1 A5:.5 G5 F5:1 D5|F5:1 D5:.5 F5 E5:1 G5|F5:3 -:1',
  cnt:'A4:2 C5|G4:2 C5|F4:2 A4|Bb4:2 F4|A4:4|D5:2 A4|G4:4|A4:2 C5:1 A4',
  bass:'F2:2 A2|E2:2 C3|D3:2 C3|Bb2:2 D3|A2:2 C3:1 A2|G2:2 Bb2|C3:2 E2|F2:2 C3:1 F2'};
const wA2={ch:'F|C/E:2 F/C:2|Dm:2 Dm7/C:2|Bb|F/A|Gm7|C7sus:2 C7:2|F',
  mel:'A5:1 C5:.5 F5 G5:1 A5|G5:1 C5:.5 E5 F5:1 G5|F5:1 A4:.5 D5 E5:1 F5|D5:3 -:1|C5:1 F5:.5 G5 A5:1 C6|Bb5:1 A5:.5 G5 F5:1 G5|A5:1 G5:.5 F5 E5:1 C5|F5:3 -:1',cnt:wA.cnt,bass:wA.bass};
const wY={ch:'Fmaj7|F6|Gm7|C9',lead:'clarinet',mel:'C5:1.5 A4:.5 ~E5:2|D5:1.5 C5:.5 A4:2|Bb4:1.5 G4:.5 ~D5:2|C5:1.5 Bb4:.5 G4:2',
  cnt:'E4:2 G4|F4:4|F4:4|E4:4',bass:'F2:1.5 C3:.5 C3:2|F2:1.5 C3:.5 A2:2|G2:1.5 D3:.5 Bb2:2|C3:1.5 G2:.5 E2:2'};
const wT={ch:'Dm|Dm7/C|Bbmaj7|A7',lead:'guitar',mel:'D5:1.5 E5:.5 F5:.5 A5:1.5|A5:1.5 G5:.5 F5:.5 D5:1.5|D5:1.5 F5:.5 Bb5:.5 A5:1.5|G5:1.5 F5:.5 E5:2',
  cnt:'A4:2.5 C5:1.5|F4:2.5 A4:1.5|Bb4:2.5 D5:1.5|C#5:2.5 A4:1.5',bass:'D3:1.5 A2:1 D3:1.5|C3:1.5 A2:1 C3:1.5|Bb2:1.5 F2:1 Bb2:1.5|A2:1.5 E2:1 A2:1.5'};
const wVi={ch:'Fmaj7|Dm7|Bbmaj7|C6',lead:'vibes',mel:'A5:1.5 G5:.5 A5:1 E5|F5:1.5 E5:.5 F5:1 C5|D5:1 F5 A5:1.5 F5:.5|G5:3 -:1',
  cnt:'C5:3 Bb4:1|A4:2 C5|Bb4:2 C5|E5:2 D5:1 C5',bass:'F2:2 C3|D3:2 A2|Bb2:2 F2|C3:2 E2'};
const wG={ch:'F|F/A|Bb|C7',lead:'accordion',mel:'C5:1 F5 G5:2|A5:3 G5:1|F5:3 D5:1|C5:3 -:1',cnt:'A4:2 Bb4|C5:3 Bb4:1|Bb4:3 F4:1|E4:2 G4:1 Bb4',bass:'F2:2 C3|A2:3 F2:1|Bb2:4|C3:2 G2:1 E2'};
const wV={ch:'F|Bb/F|F|C7sus',bass:'F2:4|F2:4|F2:4|C3:4',two:'-:2 C6:.5 A5 F5:1|-:4|-:2 A5:.5 F5 C5:1|-:4',alt:'-:4|-:1 D5:.5 F5 Bb5:2|-:4|-:1 G5:.5 F5 C5:2'};
piece('winter',{place:1,bpm:116,beats:4,key:'F',swing:.52,tr:0,
  parts:{A:wA,A2:wA2,Y:wY,R:wT,A3:wA2,W:wVi,G:wG,A4:wA2,V:wV},form:['A','A2','Y','R','A3','W','G','A4','V'],mix:{celesta:1.05,strings:.72},
  bar(c){const p=c.pass%3,id=c.T.form[c.k],own=id[0]==='A';
    c.sing('bass','bass',{v:.58});
    if(c.m.tod<.7)c.hit('sleigh',[[0,1],[1,.6],[2,.85],[3,.6]],.42,'bells');else if(c.i%2===0)c.hit('sleigh',[[0,.7]],.36,'bells');
    c.comp('pizz',c.alt&&id!=='R'&&c.i%2?[[1,.45,.42],[1.5,.4,.3,0],[2,.4,.32,1],[3,.45,.4]]:id==='R'?[[0,.5,.4],[1.5,.4,.4],[2,.4,.36],[2.5,.5,.42]]:[[1,.45,.42],[2,.4,.32,1],[3,.45,.4]],{n:3,lo:55,hi:69});
    if(own&&(c.k||c.pass))c.comp('strings',[[0,2,.36],[2,2,.34]],{n:3,lo:53,hi:67});
    if(!c.m.sing){if(c.i%4===0)c.comp('celesta',[[0,2,.34,2],[1,2,.3,1],[2,2,.32,0]],{n:3,lo:72,hi:86,free:1});return}
    if(id==='V'){c.sing(p%2?'alt':'two',p===2?'box':'celesta',{v:.48,part:'fill',ring:2});return}
    const lead=own?['celesta',c.k>5?'strings':'celesta','box'][p]:p===2&&id!=='R'?'clarinet':c.s.lead;
    c.sing('mel',lead,{v:lead==='guitar'?.72:lead==='strings'?.68:.62,orn:c.orn,ring:1.5});
    if(lead==='strings')c.sing('mel','celesta',{v:.42,part:'dbl'});
    if(id!=='A'||p)c.sing('cnt',own?(p===1?'clarinet':'strings'):lead==='clarinet'?'vibes':'clarinet',{v:.42,part:'cnt'})},
  perc(c){c.hit('tap',[[1,.9],[3,1],[3.5,.4]],.42);c.hit('thump',[[0,.8],[2,.6]],.36)}});

/* --- night: the lullaby. One instrument leaves with every child that falls asleep --- */
const arp3=v=>[[0,1.4,v,0],[.5,1.2,v*.82,1],[1,1.6,v*.9,2],[1.5,1.2,v*.78,1],[2,1,v*.84,0],[2.5,.9,v*.72,1]];
piece('night',{bpm:76,beats:3,key:'F',tr:0,tone:5200,
  parts:{A:copy(LUL.A),B:copy(LUL.B),A2:copy(LUL.A),B2:copy(LUL.B),V:tail2},form:['A','B','V','A2','B2','V'],mix:{box:1.05,strings:.85},
  rit:c=>c.i===c.n-1?.93:1,
  bar(c){const z=c.m.asleep|0,id=c.T.form[c.k],p=(c.pass*2+(c.k>2?1:0))%4,D=c.m.dark;
    if(z<2&&!D||D)c.sing('bass','bass',{v:.5});
    if(!D){if(z<3)c.comp('piano',arp3(z<1?.4:.36),{n:3,lo:53,hi:67});
      else if(c.i%2===0)c.comp('piano',[[0,5,.34]],{n:3,lo:53,hi:67,strum:.05})}
    if(z<1&&!D)c.sing('cnt',id==='V'?'clarinet':'strings',{v:id==='V'?.4:.44});
    if(id==='V'){if(z>=1||D)c.sing('cnt','box',{v:.36});return}
    const lead=z>=1||D?'box':['box','piano','box','clarinet'][p];
    c.sing('mel',lead,{v:lead==='piano'?.62:.56,orn:c.orn,ring:1.7});
    if(lead==='piano'||lead==='clarinet')c.comp('box',c.i%2?[[1,1.5,.3,2],[2,1.5,.28,1]]:[],{n:3,lo:72,hi:84,free:1})}});
/* two bars that lead from any place to the lullaby, slowing down on the way */
piece('bridge',{bpm:92,beats:3,key:'F',tr:0,parts:{A:{ch:'Gm7|A7',cnt:'D5:1 F5 E5|C#5:1 E5 G4',bass:'G2:3|A2:3'}},form:['A'],once:'night',rit:c=>c.i?.82:.94,
  bar(c){c.sing('bass','bass',{v:.5});c.comp('piano',[[0,1.6,.42,0],[.5,1.4,.36,1],[1,1.9,.4,2],[2,1,.34,1]],{n:3,lo:53,hi:67});c.comp('strings',[[0,3,.38]],{n:3,lo:53,hi:67});c.sing('cnt','box',{v:.44,ring:1.8})}});

/* --- the title: the lullaby as it was meant to be heard for the first time --- */
piece('title',{bpm:88,beats:3,key:'F',tr:0,
  parts:{A:copy(LUL.A),B:copy(LUL.B),M:mB,A2:copy(LUL.A),B2:copy(LUL.B),V:{ch:'F|Bbmaj7|Gm7|A7',bass:'F2:2 C3:1|Bb2:2 F2:1|G2:2 D3:1|A2:3',cnt:'A4:2 C5:1|D5:2 C5:1|Bb4:2 D5:1|C#5:2 G4:1'}},
  form:['A','B','M','A2','B2','V'],mix:{clarinet:.95,strings:.75},rit:c=>c.i===c.n-1?.95:1,
  bar(c){const id=c.T.form[c.k],p=c.pass%2,first=c.k===0&&!c.pass;
    c.comp('guitar',first&&c.i<2?[[0,2.6,.4]]:arp3(.46),{n:3,lo:52,hi:67,strum:.02});
    if(!first||c.i>3)c.sing('bass','bass',{v:.52});
    if(id==='V'){c.sing('cnt','clarinet',{v:.46});c.comp('strings',[[0,3,.34]],{n:3,lo:53,hi:67});return}
    if(id==='M'){c.sing('mel',p?'strings':'clarinet',{v:.6,orn:c.pass?'turn':'none'});c.sing('cnt',p?'clarinet':'strings',{v:.44});if(c.i%2)c.comp('box',[[1,1.5,.32,2],[1.5,1.5,.28,1],[2,1.5,.3,0]],{n:3,lo:72,hi:84,free:1});return}
    const lead=c.k<2?(p?'piano':'box'):p?'box':'clarinet';
    c.sing('mel',lead,{v:.62,orn:c.pass?'grace':c.k>2?'turn':'none',ring:1.7});if(lead==='box')c.sing('mel','celesta',{v:.34,part:'dbl',ring:1.7});
    if(c.k||c.pass)c.sing('cnt',lead==='clarinet'?'strings':'strings',{v:.42});
    if(lead==='clarinet'&&c.i%2)c.comp('box',[[1,1.5,.3,2],[2,1.5,.28,1]],{n:3,lo:72,hi:84,free:1})}});

/* --- the finale: one instrument, then one more with every picture --- */
const quilt=(c,L)=>{ // L = how many are in the room
  c.sing('mel','box',{v:.6,ring:1.8,orn:c.pass?'grace':'none'});
  if(L>1)c.comp('piano',arp3(.42),{n:3,lo:53,hi:67});
  if(L>2)c.sing('bass','bass',{v:.55});
  if(L>3)c.comp('strings',[[0,3,.36]],{n:3,lo:53,hi:67,as:'bed'});
  if(L>4)c.sing('cnt','clarinet',{v:.38});
  if(L>5)c.comp('guitar',[[0,2.4,.42],[1.5,1,.3,'h'],[2,1,.34,'h']],{n:3,lo:55,hi:69,strum:.018});
  if(L>6)c.comp('celesta',c.i%2?[[.5,1,.3,0],[1,1,.3,1],[1.5,1.5,.34,2]]:[[2,1,.3,1],[2.5,1,.32,2]],{n:3,lo:74,hi:88,free:1});
  if(L>7)c.sing('mel','strings',{v:.52,part:'dbl'});
  if(L>8)c.comp('accordion',[[1,.8,.32],[2,.8,.3]],{n:2,lo:60,hi:71});
  if(L>9)c.comp('pizz',[[0,.5,.42,'l'],[1,.5,.38,'h'],[2,.5,.36,'h']],{n:3,lo:55,hi:69})};
piece('finale',{bpm:80,beats:3,key:'F',tr:0,parts:{A:copy(LUL.A),B:copy(LUL.B)},form:['A','B'],mix:{strings:.8},rit:c=>c.i===c.n-1&&c.k?.93:1,
  bar(c){quilt(c,c.m.layers||Math.min(10,1+Math.floor(c.P.abs/4)))}});
/* --- the credits: everybody, with the mansion's waltz in the middle and a last word at the end --- */
piece('credits',{bpm:92,beats:3,key:'F',tr:0,
  parts:{I:{ch:'Bbmaj7|C7',bass:'Bb2:2 F2:1|C3:2 C2:1',cnt:'D5:1 F5 A5|G5:2 E5:1'},A:copy(LUL.A),B:copy(LUL.B),M:mB,M2:mA2,A2:copy(LUL.A),B2:copy(LUL.B),
    Z:{ch:'Bbmaj7|Bbm6|F/A|C7sus:2 C7:1|F|F',mel:'A4:1 C5 F5|Db5:2 F5:1|C5:1 F5 A5|G5:2 E5:1|F5:3|-:3',cnt:'D4:2 A4:1|G4:2 F4:1|F4:2 C5:1|Bb4:2 G4:1|A4:3|-:3',bass:'Bb2:2 F2:1|Bb2:2 G2:1|A2:2 F2:1|C3:2 C2:1|F2:3|F2:3'}},
  form:['I','A','B','M','M2','A2','B2','Z'],mix:{strings:.85,clarinet:.95},rit:c=>c.T.form[c.k]==='Z'?[1,.96,.94,.86,.8,.8][c.i]:1,
  bar(c){const id=c.T.form[c.k];
    if(id==='I'){c.comp('piano',arp3(.44),{n:3,lo:53,hi:67});c.sing('bass','bass',{v:.52});c.sing('cnt','box',{v:.5,ring:1.8});c.comp('strings',[[0,3,.36]],{n:3,lo:53,hi:67});return}
    if(id==='A'||id==='B'){const b=id==='B';c.sing('mel',b?'clarinet':'piano',{v:.62,ring:1.5,orn:c.pass?'grace':'none'});c.sing('cnt','strings',{v:.46});c.sing('bass','bass',{v:.55});c.comp('guitar',arp3(.42),{n:3,lo:53,hi:67});
      if(b&&c.i%2)c.comp('box',[[1,1.5,.34,2],[1.5,1.5,.3,1],[2,1.5,.32,0]],{n:3,lo:72,hi:84,free:1});return}
    if(id[0]==='M'){c.sing('mel',id==='M'?'strings':'clarinet',{v:.62});c.sing('cnt',id==='M'?'clarinet':'vibes',{v:.44});c.sing('bass','bass',{v:.58});c.comp('pizz',[[1,.45,.42],[2,.45,.38]],{n:3,lo:55,hi:69});c.hit('swish',[[0,.8]],.4);c.hit('tap',[[1,.8],[2,.9]],.36);return}
    if(id==='Z'){c.sing('mel','strings',{v:.62-.03*c.i});c.sing('mel','box',{v:.5,part:'dbl',ring:2});c.sing('cnt','clarinet',{v:.44});c.sing('bass','bass',{v:.52});if(c.i<5)c.comp('piano',c.i<4?arp3(.4):[[0,3,.4]],{n:3,lo:53,hi:67,strum:.03});return}
    quilt(c,id==='A2'?8:10)}});

/* --- scenes --- */
/* Tim's phrase stops on the leading note and nobody finishes it, until s26 */
const TIM='G4:.5 C5 D5:1.5 C5:.5|F5:1 E5:3',TIMDONE='G4:.5 C5 D5:1.5 C5:.5|F5:1 E5:2 G5:.5 E5|F5:4';
piece('tender',{bpm:66,beats:4,key:'F',tr:0,
  parts:{A:{ch:'Fadd9|Am7|Bbmaj7|C7sus:2 C7:2|Dm7|Am7/C|Bbmaj7|Gm7:2 C7:2',mel:'C5:1.5 D5:.5 F5:2|E5:3 -:1|D5:1.5 C5:.5 Bb4:1 D5|C5:3 -:1|A4:1.5 D5:.5 F5:2|E5:2 C5|D5:1 C5 A4 F4|G4:3 -:1',
      cnt:'A4:2 A4:1 G4|G4:2 A4:1 C5|F4:3 F4:1|F4:2 E4:1 G4|F4:2 A4:1 G4|G4:3 E4:1|D4:2 F4:1 D4|D4:2 E4',bass:'F2:3 G2:1|A2:4|Bb2:4|C3:3 C#3:1|D3:4|C3:4|Bb2:3 A2:1|G2:2 C3'},
    B:{ch:'Fadd9|Am7|Bbmaj7|Bbm6|F/C|C7|F:2 Bb/F:2|F',mel:'C5:1.5 D5:.5 F5:2|E5:1 G5:3|F5:1.5 D5:.5 Bb4:2|Db5:2 F5|C5:1.5 F5:.5 A5:2|G5:2 E5:1 C5|F5:4|-:4',
      cnt:'A4:2 A4:1 G4|C5:1 B4 C5:2|D5:2 F4|G4:2 Bb4|A4:2 F4:1 C5|Bb4:2 G4|A4:2 Bb4|A4:4',bass:'F2:3 G2:1|A2:4|Bb2:4|Bb2:3 G2:1|C3:4|C3:2 E2|F2:4|F2:4'}},
  form:['A','B'],mix:{strings:.8},rit:c=>c.i%4===3?.95:1,
  bar(c){const p=c.pass%2,B=c.k===1;
    c.comp('piano',[[0,2,.48,0],[.5,1.6,.39,1],[1,2,.43,2],[2,1.8,.45,0],[2.5,1.4,.36,1],[3,1,.4,2]],{n:3,lo:52,hi:67});
    if(B||p||c.i>3)c.sing('bass','bass',{v:.46});
    c.sing('mel',B&&c.i<7?(p?'strings':'clarinet'):p?'clarinet':'piano',{v:.6,ring:1.5,orn:c.pass?'grace':'none'});
    if(B||p)c.sing('cnt',B&&p?'clarinet':'strings',{v:.46});if(B&&c.i===7)c.comp('box',[[0,2,.34,0],[1,2,.32,1],[2,2,.32,2]],{n:3,lo:72,hi:84,free:1})}});

/* the Baron's walk for one bassoon; Gloria's fanfare arrives a semitone short */
piece('comic',{bpm:120,beats:4,key:'F',swing:.58,tr:0,
  parts:{A:{ch:'F|C7/E|F|C7|F/A|D7|G7:2 C7:2|F',mel:"F3:.5 A3' C4 A3' F3:1' C3'|E3:.5 G3' Bb3 G3' C3:1' -|F3:.5 A3' C4 D4' C4 A3' F3:1'|E3:1' D3:.5 E3 C3:1' -|A3:.5 Bb3 C4:1' F4:1.5 C4:.5|D4:.5 C4' A3 F#3' D3:1' -|G3:.5 F3' D3 B2' C3 E3' G3 Bb3'|A3:1' C3' F3' -"},
    B:{ch:'Bb|F/A|C7/G|F|Bb|Bdim7|F/C:4|C7',mel:"D5:.5' F5' D5 Bb4' F4:1' -|C5:.5' F5' C5 A4' F4:1' -|Bb4:.5 C5 D5 E5 G5:1' E5'|F5:1' C5' A4' -|D5:.5' F5' D5 Bb4' G5:1' F5'|D5:.5' F5' D5 B4' Ab4:1.5 -:.5|C5:.75> C5:.25 F5:1> A5:2>|B5:2.5> -:1.5"}},
  form:['A','B'],mix:{bassoon:1.15,pizz:1.1},
  bar(c){const p=c.pass%2,B=c.k===1;
    if(!B){c.sing('mel','bassoon',{v:.68});if(p)c.sing('mel','clarinet',{v:.46,oct:24,part:'dbl'});c.comp('pizz',[[.5,.3,.42],[1.5,.3,.42],[2.5,.3,.42],[3.5,.3,.38]],{n:3,lo:58,hi:72});
      if(c.i===3||c.i===7)c.hit('block',[[3,.9,1],[3.5,.7,0]],.42);c.hit('tap',[[1,.7],[3,.8]],.4);return}
    if(c.i<6){c.sing('mel',p?'pizz':'clarinet',{v:p?.74:.6});c.walk('bass',[[0,.5,.58,'r'],[1,.5,.44,'5'],[2,.5,.55,'r'],[3,.5,.44,'5']],{hi:50});c.comp('pizz',[[.5,.3,.38],[1.5,.3,.38],[2.5,.3,.38],[3.5,.3,.34]],{n:2,lo:57,hi:68});c.hit('tap',[[1,.7],[3,.8]],.4);return}
    /* here she comes */
    c.sing('mel','brass',{v:.66});c.sing('mel','strings',{v:.5,part:'dbl'});if(c.i===6){c.comp('strings',[[0,3.8,.4]],{n:3,lo:57,hi:69});c.walk('bass',[[0,3,.55,'r']])}
    else{c.hit('block',[[2.5,1,1]],.5);c.add('bassoon',48,3,.35,.62,'mel');c.add('pizz',60,3.5,.3,.5,'comp')}}});

/* a creeping tango on tiptoe: Violetta behind a palm */
piece('sneaky',{bpm:112,beats:4,key:'Em',tr:2,
  parts:{A:{ch:'Em|Em|Am6|B7b9|Cmaj7|F#m7b5|B7|Em',mel:"-:.5 B4:.5' E5' F#5' G5:1.5 -:.5|F#5:.5' G5 F#5' E5' B4:1.5 -:.5|-:.5 C5:.5' E5' F#5' A5:1.5 -:.5|G5:.5 F#5' D#5' C5' B4:1.5 -:.5|E5:1.5> D#5:.5 E5:1 G5|C5:1.5 A4:.5 E5:1 C5|D#5:1 F#5:.5 A5 G5 F#5 D#5:1|E5:1' -:.5 B4 E4:1' -",
      cnt:'G4:4|E4:2 G4|E4:2 F#4:1 G4|A4:2 F#4|G4:2 B4:1 G4|A4:2 E4|F#4:2 A4|G4:2 E4'},
    B:{ch:'Am|D7|G|C|F#m7b5|B7|Em|B7',mel:'E5:3 C5:1|F#5:2 D5:1 C5|B4:3 D5:1|C5:2 E5|A4:1 C5 E5:2|D#5:3 F#5:1|G5:1 F#5:.5 E5 B4:2|F#4:1 A4 B4:2',
      cnt:'C5:2 A4|A4:2 F#4|G4:2 B4|G4:2 G4:1 A4|E4:2 A4|A4:2 B4:1 A4|B4:2 G4|D#4:2 F#4'}},
  form:['A','B'],mix:{accordion:1.05},
  bar(c){const p=c.pass%2,B=c.k===1;c.walk('bass',[[0,1.2,.64,'r'],[1.5,.4,.46,'5'],[2,.8,.56,'r'],[3,.7,.5,'5']]);
    c.comp('pizz',c.i%2?[[1,.3,.4],[1.5,.3,.3],[3,.3,.42]]:[[1,.3,.4],[3,.3,.4],[3.5,.3,.34]],{n:3,lo:55,hi:69});
    c.sing('mel',B?(p?'clarinet':'accordion'):p?'clarinet':'pizz',{v:B?.6:p?.56:.78,orn:c.pass>1?'grace':'none'});if(!B&&!p)c.sing('mel','vibes',{v:.34,part:'dbl'});
    if(B||p||c.i>3)c.sing('cnt',B?(p?'accordion':'clarinet'):'accordion',{v:.4});
    c.hit('block',c.i%4===3?[[3,.8,1],[3.5,1,0]]:[],.4);c.hit('tap',[[0,.6],[1.5,.5],[2,.55],[3,.7]],.36)}});

/* the last note is right this time */
piece('triumph',{bpm:118,beats:4,key:'F',tr:0,
  parts:{A:{ch:'F|Bb|C7|F|Dm|Gm7|C7sus:2 C7:2|F',mel:'C5:.75> C5:.25 F5:1 A5 C6|Bb5:1.5 A5:.5 G5:1 F5|G5:.75> G5:.25 C5:1 E5 G5|A5:2 F5|F5:.75> F5:.25 D5:1 F5 A5|Bb5:1.5 A5:.5 G5:1 D5|F5:1 D5:.5 F5 E5:1 G5|F5:3 -:1',
      cnt:'A4:2 C5|D5:2 Bb4|G4:2 Bb4|C5:2 A4|A4:2 D5|D5:2 Bb4|G4:2 Bb4|A4:3 C5:1',bass:'F2:3 A2:1|Bb2:2 D3|C3:2 E2|F2:2 C3|D3:2 A2|G2:2 Bb2|C3:2 C2|F2:2 C3:1 F2'},
    B:{ch:'F|F/A|Bb|C|Gm7|C7|C7|F',mel:'C5:1 F5 G5:2|A5:3 G5:1|F5:3 D5:1|C5:4|Bb4:1 D5 F5:2|E5:3 C5:1|D5:1 E5 G5:2|F5:4',
      cnt:'A4:2 Bb4|C5:3 Bb4:1|Bb4:3 F4:1|F4:1 E4:2 G4:1|G4:2 A4|G4:3 E4:1|Bb4:2 E4:1 Bb4|A4:4',bass:'F2:2 C3|A2:3 F2:1|Bb2:4|C3:2 Bb2|G2:2 F2|C3:2 G2|E2:2 C3|F2:2 C3:1 F2'}},
  form:['A','B'],mix:{brass:1,strings:.9},
  bar(c){const p=c.pass%2,B=c.k===1;c.sing('bass','bass',{v:.62});c.sing('mel',B?'strings':'brass',{v:.64,orn:p?'turn':'none'});c.sing('mel',B?'celesta':'strings',{v:.46,part:'dbl'});
    c.sing('cnt',B?'brass':'clarinet',{v:.46});c.comp('pizz',[[1,.4,.44],[2,.4,.36],[3,.4,.42]],{n:3,lo:55,hi:69});if(B)c.comp('guitar',[[0,1.8,.42],[2,1.8,.38]],{n:3,lo:53,hi:67,strum:.016});
    c.hit('drum',[[0,.8,0]].concat(c.i%4===3?[[2,.6,1],[3,.7,0]]:[[2,.5,1]]),.46);c.hit('sleigh',[[0,.8],[2,.6]],.34)}});

/* the captain goes to sea at last */
piece('storm',{bpm:156,beats:3,key:'Em',tr:2,
  parts:{A:{ch:'Em|Em/G|C|B7|Em|G|Am|B7',mel:'B4:2 E5:1|F#5:2 G5:1|E5:2 C5:1|B4:3|B4:2 E5:1|G5:2 B5:1|A5:2 E5:1|F#5:3',cnt:'G4:3|B4:3|G4:2 E4:1|F#4:1 D#4 F#4|G4:3|B4:2 D5:1|C5:2 A4:1|A4:1 D#5 B4',bass:'E2:2 B2:1|G2:2 E2:1|C3:2 G2:1|B2:2 A2:1|G2:2 E2:1|B2:2 G2:1|A2:2 C3:1|B2:2 D#3:1'},
    B:{ch:'C|G/B|Am|Em/G|F#m7b5|B7|Em|Em',mel:'G5:2 E5:1|D5:2 G5:1|C5:2 E5:1|B4:2 G4:1|A4:1 C5 E5|D#5:2 F#5:1|E5:3|E5:2 B4:1',cnt:'E4:2 G4:1|G4:2 B4:1|A4:2 A4:1|G4:2 E4:1|E4:2 A4:1|A4:3|G4:1 F#4 E4|G4:2 F#4:1',bass:'C3:2 G2:1|B2:2 G2:1|A2:2 C3:1|G2:2 B2:1|A2:2 F#2:1|B2:2 F#2:1|G2:2 E2:1|E2:2 B2:1'}},
  form:['A','B'],mix:{strings:1.05,bassoon:.85},
  bar(c){const p=c.pass%2;c.sing('bass','bass',{v:.62});
    /* waves: the bow rocks on six quavers */
    c.comp('strings',[[0,.55,.44],[.5,.4,.3,'h'],[1,.45,.36,'h'],[1.5,.55,.42],[2,.4,.3,'h'],[2.5,.45,.36,'h']],{n:3,lo:52,hi:67,rel:.07});
    c.sing('mel',p?'clarinet':'brass',{v:.62});c.sing('mel','strings',{v:.5,part:'dbl'});c.sing('cnt',p?'brass':'clarinet',{v:.44});
    if(c.i%2===0)c.hit('drum',[[0,1,0],[1.5,.5,1]],.56);if(c.i%4===3)c.hit('drum',[[1.5,.6,1],[2,.7,0],[2.5,.8,1]],.5);c.hit('swish',c.i%2?[[0,.6]]:[[1.5,.8]],.4)}});

/* hush: almost nothing, on purpose */
piece('hush',{bpm:60,beats:4,key:'F',tr:0,tone:4200,parts:{A:{ch:'Dm7|Dm7|Bbmaj7|Bbmaj7|Gm7|Gm7|F6|F6',mel:'A4:1 D5 E5:2|-:4|A4:1 D5 F5:2|-:4|D5:2 Bb4|-:4|A4:4|-:4'}},form:['A'],
  bar(c){if(c.i%2===0){c.sing('mel',c.pass%2?'box':'piano',{v:.46,ring:2.2});c.comp('piano',[[0,6,.34]],{n:3,lo:50,hi:64,strum:.06});c.comp('pad',[[0,7,.3]],{n:3,lo:52,hi:67})}}});
T.none=null;

/* short signatures for the effects: who has just come in */
const M={gloria:{bpm:132,k:'brass',k2:'strings',n:'C5:.75 C5:.25 F5:1 A5:1.5 B5:2.5'},gloriaRight:{bpm:126,k:'brass',k2:'strings',n:'C5:.75 C5:.25 F5:1 A5:1.5 C6:3'},
  tim:{bpm:80,k:'clarinet',n:TIM.replace('|',' ')},timDone:{bpm:80,k:'clarinet',k2:'box',from2:7,n:TIMDONE.replace(/\|/g,' ')},
  violetta:{bpm:126,k:'pizz',k2:'accordion',n:"A4:.5 D5 E5 F5:1.5 E5:.5 C#5 D5:1.5"},
  baron:{bpm:108,k:'bassoon',n:"F3:.5 A3 C4:1 Bb3:.5 G3 A3:1 F3 C3:.5 E3 F3:1.5"}};
for(const k in M)M[k].n=line(M[k].n)[0];

/* ---------- the player: one per engine ---------- */
const MOOD={busy:0,coffee:0,tod:0,dark:0,cosy:null,asleep:0,layers:0,idle:0};
const MIX={mansion:1.16,yacht:1.11,villa:1.2,train:1.07,granny:1.46,winter:1.2,night:1.32,title:1.19,finale:1.25,credits:1.19,tender:1.34,comic:1.16,sneaky:1.16,triumph:1.11,storm:0.91,hush:1.55,bridge:1.32}; /* piece loudness, measured by tests/audio.py */
class Player{
  constructor(E,o){this.E=E;this.mood=Object.assign({},MOOD);this.cur=null;this.old=[];this.name='none';this.tr=0;this.o=o||{};this.log=this.o.log?[]:null;this.sense=null}
  start(name,t,fade,o){const d=T[name],dk=this.E.deck(fade?0:1);if(d.mix)dk.mix=d.mix;const g=MIX[name]==null?1:MIX[name];dk.level=g;
    if(fade)this.ramp(dk,0,g,t,fade);else{dk.g.gain.value=g;dk.f.gain.value=g}
    this.cur={T:d,name,sec:0,bar:0,pass:0,abs:0,next:t,dk,rnd:SN.rng?SN.rng((o&&o.seed)||name+(Math.random()*1e6|0)):Math.random,tr:(o&&o.tr)||0,talk:[]};this.name=name;this.tr=d.tr+((o&&o.tr)||0);return this.cur}
  ramp(dk,a,b,t,s){for(const g of[dk.g.gain,dk.f.gain]){g.setValueAtTime(a,t);g.linearRampToValueAtTime(b,t+s)}dk.now=b}
  /* place to lullaby waits for the bar line and takes the bridge; everything else simply crosses */
  play(name,o){o=o||{};if(!(name in T))return false;const E=this.E,t=Math.max(E.ctx.currentTime+.06,o.at||0),fade=o.fade==null?.9:o.fade,c=this.cur;
    if(name===this.name&&!o.again)return true;
    if(!T[name]){if(c)this.leave(c,t,fade);this.cur=null;this.name='none';return true}
    if(name==='night'&&c&&c.T.place&&!c.wait){c.wait={name:'bridge',tr:c.T.tr};this.name='night';this.tr=c.T.tr;return true}
    if(c)this.leave(c,t,fade);this.start(name,c?t+Math.min(.25,fade*.3):t,c&&fade>.2?Math.min(.5,fade*.5):0,o);return true}
  leave(c,t,fade){const dk=c.dk;for(const g of[dk.g.gain,dk.f.gain]){g.cancelScheduledValues(t);if(g.cancelAndHoldAtTime&&0)g.cancelAndHoldAtTime(t);g.setTargetAtTime(0,t,Math.max(.03,fade/3.2))}
    dk.off=t+fade*1.6+.2;for(const v of this.E.voices)if(v.dk===dk){if(v.t>t+fade*1.4){try{v.s.stop(t)}catch(e){}v.end=t}else v.keep=0}this.old.push(dk)}
  /* what the game feels like right now, in the words of the arrangement */
  feel(d){const m=this.mood,c=m.cosy;let co=c==null?.7:typeof c==='object'?(c.need?c.have/c.need:0):c;
    return{tod:m.tod||0,dark:(m.dark||0)>.5,cosy:co,asleep:m.asleep|0,layers:m.layers|0,sing:!m.idle,coffee:m.coffee,drums:(m.busy|0)>=3&&(m.tod||0)<.7&&!((m.dark||0)>.5)}}
  write(c){const d=c.T,m=this.feel(d),b=new Bar(c,d,d.parts[d.form[c.sec]],m);
    if(m.dark&&d.place){ /* lights out: the bass and one voice */
      if(b.s.bass)b.sing('bass','bass',{v:.5});else b.walk('bass',[[0,d.beats*.6,.5,'r'],[d.beats-1,.9,.4,'5']]);
      const k={mansion:'clarinet',yacht:'vibes',villa:'piano',train:'vibes',granny:'clarinet',winter:'box'}[d.name];
      if(b.s.mel)b.sing('mel',k,{v:.46,ring:1.6,orn:b.orn});else if(b.s.two)b.sing('two',k,{v:.4,part:'fill',ring:1.6})}
    else{d.bar(b);if(d.perc&&m.drums)d.perc(b)}
    b.bpm=d.bpm*(m.coffee&&d.place?1.1:1)*(d.rit?d.rit(b):1);b.feel=m;return b}
  forward(c){c.abs++;if(++c.bar>=c.T.parts[c.T.form[c.sec]].ch.length){c.bar=0;if(++c.sec>=c.T.form.length){c.sec=0;c.pass++}}}
  /* put everything up to time `until` on the clock */
  pump(until){const E=this.E,now=E.ctx.currentTime;for(let i=this.old.length-1;i>=0;i--)if(this.old[i].off<now){E.drop(this.old[i]);this.old.splice(i,1)}
    let c=this.cur,n=0;while(c&&c.next<until&&n++<400){
      if(now>c.next+.3)c.next=now+.05; /* we were asleep: do not chase the lost time */
      if(this.sense)this.sense(c.next);
      if(c.wait&&!c.gone){const w=c.wait,t=c.next;c.gone=1;c.dk.off=t+4;this.old.push(c.dk);this.start(w.name,t,0,{tr:w.tr});this.name='night';this.tr=w.tr;c=this.cur}
      const b=this.write(c),spb=60/b.bpm,sw=c.T.swing,t0=c.next,R=c.rnd;
      const when=x=>{const i=Math.floor(x),f=x-i;return t0+spb*(i+(sw?(f<.5?f*2*sw:sw+(f-.5)*2*(1-sw)):f))};
      const tone=Math.min(c.T.tone||16000,b.feel.tod>=.7&&c.T.place?4000:16000);if(tone!==this.toneNow){E.tone.frequency.setTargetAtTime(tone,t0,.7);this.toneNow=tone}
      const out=b.notes.map(n=>{const g=(R()+R()+R()-1.5)/1.5,j=g*(n.part==='bass'||n.part==='perc'||n.part==='wheels'?.004:.009);
        return{k:n.k,m:n.k in SN.synth.I&&SN.synth.I[n.k].kit?60:n.m+c.tr,t:Math.max(t0-.08,when(n.b)+j+(n.lag||0)-(n.early||0)),d:n.d*spb,v:clamp(n.v*(1+(R()-.5)*.2),.05,1),gl:n.gl==null?null:n.gl+c.tr,gt:n.gt,z:n.z,keep:n.keep,rel:n.rel}}).sort((a,b)=>a.t-b.t);
      for(const q of out){const v=E.note(c.dk,q);if(v)v.dk=c.dk}
      c.talk.push([t0,b.ch,spb]);if(c.talk.length>4)c.talk.shift();
      if(this.log)this.log.push({t:t0,name:c.name,sec:c.T.form[c.sec],bar:c.bar,pass:c.pass,beats:c.T.beats,bpm:b.bpm,tr:c.tr,ch:b.ch.map(x=>[x.b,x.c.name,x.c.pcs]),notes:b.notes.map(n=>[n.part,n.k,n.m,n.b,n.d,Math.round(n.v*100)/100,n.gl==null?0:1])});
      c.next=t0+spb*c.T.beats;this.forward(c);
      if(c.T.once&&c.pass){const tr=c.tr;c.dk.off=c.next+5;this.old.push(c.dk);this.start(c.T.once,c.next,0,{tr});c=this.cur}}}
  /* the chord that sounds at time t, as pitch classes in sounding key */
  chordAt(t){const c=this.cur;if(!c)return null;let r=null;for(const[a,ch,spb]of c.talk)if(a<=t+.01){for(const x of ch)if(a+x.b*spb<=t+.01)r=x.c}return r?r.pcs.map(p=>(p+c.tr+120)%12):null}
}
SN.score={T,M,MIX,MOOD,Player,midi,line,voicing,chord,names:Object.keys(T).filter(k=>k!=='bridge')};
})(globalThis.SN=globalThis.SN||{});
