/* Melodies, arrangements, jingles and the player. All tunes were written for this game.
   A piece is a form of sections; a section holds chords, a melody and its companions, written out by hand as text:
     C5:1.5 D5:.5 E5 | ...      note:beats, the length stays until the next one is given; '-' is a rest
   The piece's bar(c) decides who plays what in each bar, from the pass and from the mood.
   No sound is made here: bars come out as lists of notes, Player hands them to the Engine. From version 2: the player and 'tender'. */
(function(SN){'use strict';
const clamp=(v,a,b)=>v<a?a:v>b?b:v;

/* ---------- reading notes and chords ---------- */
const PC={C:0,D:2,E:4,F:5,G:7,A:9,B:11};
const midi=s=>{const m=/^([A-G])([#b]?)(-?\d)$/.exec(s);return PC[m[1]]+(m[2]==='#'?1:m[2]==='b'?-1:0)+12*(+m[3]+1)};
function line(text){return text.split('|').map(bar=>{let b=0,d=1;const out=[];
  for(const w of bar.trim().split(/\s+/)){if(!w)continue;const m=/^([A-G][#b]?\d|-)(?::([\d.]+))?$/.exec(w);if(!m)throw new Error('score: '+w);
    if(m[2])d=+m[2];if(m[1]!=='-')out.push({b,m:midi(m[1]),d});b+=d}
  out.len=b;return out})}
const Q={'':[0,4,7],m:[0,3,7],'6':[0,4,7,9],m6:[0,3,7,9],'7':[0,4,7,10],m7:[0,3,7,10],maj7:[0,4,7,11],'7sus':[0,5,7,10],add9:[0,4,7,2]};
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
      for(let i=0;i<n;i++){for(let j=i+1;j<n;j++){const a=(prev[j]-prev[i])%12,b=(pick[j]-pick[i])%12;if(a===b&&(a===0||a===7)&&pick[i]!==prev[i]&&pick[j]!==prev[j])s+=16}
        if(bass!=null&&pbass!=null&&bass!==pbass&&pick[i]!==prev[i]){const a=(prev[i]-pbass)%12,b=(pick[i]-bass)%12;if(a===b&&(a===0||a===7))s+=5}}}
    else s+=Math.abs((pick[0]+pick[n-1])/2-(lo+hi)/2)*.6;
    if(s<bs){bs=s;best=pick.slice()}};
  const go=(i,k)=>{if(k===n){judge();return}for(let j=i;j<pool.length;j++){if(k&&pool[j]-pick[0]>17)break;if(pick.slice(0,k).some(m=>m%12===pool[j]%12))continue;pick[k]=pool[j];pick.length=k+1;go(j+1,k+1);pick.length=k}};
  go(0,0);return best||pool.slice(0,n)}

/* ---------- one bar being written ---------- */
const SCALES={C:[0,2,4,5,7,9,11],F:[5,7,9,10,0,2,4]};
class Bar{
  constructor(P,T,sec,m){Object.assign(this,{P,T,s:sec,i:P.bar,k:P.sec,pass:P.pass,n:sec.ch.length,m,rnd:P.rnd,notes:[],beats:T.beats,ch:sec.ch[P.bar]});
    this.arch=Math.sin(Math.PI*((this.i%4)+.5)/4);const id=T.form[P.sec];
    /* sections have their own weight, and every four bars breathe */
    this.dy=(id==='V'?.94:id==='B'?1.03:1)*(.975+.05*this.arch)}
  at(b){let c=this.ch[0].c;for(const x of this.ch)if(x.b<=b+.001)c=x.c;return c}
  add(k,m,b,d,v,part,o){this.notes.push(Object.assign({k,m,b,d,v:v*this.dy,part:part||'x'},o))}
  step(m,dir){const c=this.at(0),sc=SCALES[this.T.key];for(let i=1;i<4;i++){const q=(m+dir*i+120)%12;if(sc.includes(q)||c.pcs.includes(q))return m+dir*i}return m+dir*2}
  /* a written line on one instrument, phrased over four bars. o.grace: a small note before the first long one */
  sing(part,k,o){o=o||{};const L=this.s[part];if(!L||!L[this.i])return;const ns=L[this.i],hold=SN.synth.I[k].hold,v0=(o.v||.62)+.08*(this.arch-.5);let grace=o.grace;
    ns.forEach((n,j)=>{const x=ns[j+1],strong=n.b===0||n.b===2?.035:n.b%1?-.035:0;
      const d=hold?(x&&x.b===n.b+n.d?n.d*1.01:n.d*.93):n.d*(o.ring||1.25),v=v0+strong+clamp((n.m-72)*.003,-.03,.02);
      if(grace&&n.d>=1&&(n.b===0||n.d>=1.5)){grace=false;this.add(k,this.step(n.m,-1),n.b,.06,v*.62,'orn',{early:.075})}
      this.add(k,n.m,n.b,d,v,o.part||part,{keep:part==='mel',wd:n.d})})}
  /* chords in the hand. pat: [[beat,length,velocity,which]] ; which: none: all, 0..n one string */
  comp(k,pat,o){const n=o.n||3,key=o.as||k,P=this.P;P.hand=P.hand||{};
    for(const[b,d,v,w]of pat){const c=this.at(b),hk=key+n;let h=P.hand[hk];const bs=o.free?null:c.low+36;
      if(!h||h.c!==c)h=P.hand[hk]={c,bs,v:voicing(c,n,o.lo,o.hi,h&&h.v,bs,h&&h.bs)};
      const ps=w===undefined?h.v:[h.v[w%n]];
      ps.forEach((m,j)=>this.add(k,m,b,d,v*(ps.length>1?.94+.04*j:1),o.part||'comp',{lag:(o.strum||0)*j}))}}
  /* bass on root ('r') and fifth ('5'), each where it is nearest to the last note */
  walk(k,pat,o){o=o||{};const P=this.P,lo=o.lo||40,hi=o.hi||52,near=(pc,to)=>{let b=null;for(let m=lo;m<=hi;m++)if(m%12===pc&&(b===null||Math.abs(m-to)<Math.abs(b-to)))b=m;return b};
    let last=P.lastB||45;for(const[b,d,v,w]of pat){const c=this.at(b),m=w==='r'?near(c.low,b===0?(last+44)/2:last):near(c.five,last);this.add(k,m,b,d,v,'bass');last=m}
    P.lastB=last}
  hit(k,list,v,part){for(const[b,a,z]of list)this.add(k,60,b,.3,a*v,part||'perc',{z:z==null?(this.rnd()*3|0):z})}
}

/* ---------- the pieces ---------- */
const T={none:null};
const LINES=['mel','cnt','bass','two','alt','ans','ans2'];
const piece=(name,o)=>{o.name=name;for(const id in o.parts){const p=o.parts[id];if(typeof p.ch==='string')p.ch=harmony(p.ch,o.beats);for(const l of LINES)if(typeof p[l]==='string'){p[l]=line(p[l]);
      if(p[l].length!==p.ch.length)throw new Error(name+'.'+id+'.'+l+': '+p[l].length+' bars for '+p.ch.length);p[l].forEach((b,i)=>{if(b.len>o.beats+.01)throw new Error(name+'.'+id+'.'+l+' bar '+(i+1)+' has '+b.len)})}}
  T[name]=o;return o};

/* --- sunny, the tune of the house. The hook is bars 1 and 2: a small neighbour-note turn, a hop up, and the same turn a third
   lower; the pizzicato answers in the gaps. --- */
const HOOK='E5:.5 D5:.5 E5:.5 G5:1 E5:.5 C5:1|C5:.5 D5:.5 C5:1 A4:1 -:1';
const ANS='-:4|-:3 E4:.5 G4:.5|-:4|-:3 G4:.5 B4:.5|-:4|-:4|-:4|-:2 G4:.5 C5:.5 E5:1';
const ANS2='-:4|-:3 C5:.5 E5:.5|-:4|-:3 D4:.5 G4:.5|-:4|-:4|-:4|-:2 E5:.5 C5:.5 G4:1';
const sA={ch:'C|Am7|Fmaj7|G6|Em7|Am7|Dm7:2 G7:2|C',ans:ANS,ans2:ANS2,
  mel:HOOK+'|A4:.5 C5:.5 D5:.5 E5:1 D5:.5 C5:1|D5:1.5 E5:.5 D5:1 -:1|E5:.5 D5:.5 E5:.5 G5:1 E5:.5 B4:1|C5:.5 D5:.5 E5:1 G5:1 E5:1|F5:1 D5:1 B4:.5 C5:.5 D5:1|C5:2 -:2'};
/* A2: the same tune, the clarinet underneath in thirds (a fourth or a sixth where a third would rub) */
const sA2={ch:sA.ch,mel:sA.mel,
  cnt:'C5:.5 B4:.5 C5:.5 E5:1 C5:.5 G4:1|A4:.5 B4:.5 A4:1 E4:1 -:1|F4:.5 A4:.5 B4:.5 C5:1 B4:.5 A4:1|B4:1.5 C5:.5 B4:1 -:1|B4:.5 B4:.5 B4:.5 E5:1 B4:.5 G4:1|A4:.5 B4:.5 C5:1 E5:1 C5:1|D5:1 A4:1 G4:.5 A4:.5 B4:1|E4:2 -:2'};
const sA3={ch:'C|Am7|Fmaj7|G7|Em7|Am7|Dm7:2 G7:2|C',ans:ANS,ans2:ANS2,
  mel:HOOK+'|A4:.5 C5:.5 D5:.5 E5:1 F5:.5 E5:1|G5:1.5 F5:.5 D5:1 -:1|E5:.5 D5:.5 E5:.5 G5:1 E5:.5 B4:1|C5:.5 D5:.5 E5:1 A5:1 G5:1|F5:.5 E5:.5 D5:1 D5:.5 C5:.5 B4:1|C5:3 -:1'};
/* B: longer notes for the vibraphone, the pizzicato runs where the tune rests */
const sB={ch:'Fmaj7|G6|Am7|Am7|F6|G6|C|Dm7:2 G7:2',
  mel:'A4:1.5 C5:.5 E5:2|D5:1.5 C5:.5 B4:2|C5:1.5 D5:.5 E5:1 G5:1|E5:3 -:1|C5:1.5 D5:.5 F5:2|B4:1.5 C5:.5 D5:2|E5:1.5 D5:.5 C5:1 E5:1|F5:1 E5:1 D5:2',
  cnt:'-:2.5 A4:.5 C5:1|-:2.5 G4:.5 B4:1|-:4|-:1 A3:.5 C4:.5 E4:.5 G4:.5 A4:1|-:2.5 A4:.5 C5:1|-:2.5 D4:.5 G4:1|-:4|-:2 G4:.5 A4:.5 B4:.5 D5:.5'};
/* V: only bass, block and pizzicato */
const sV={ch:'C|Am7|Dm7|G7',
  two:'E5:.5 D5:.5 E5:.5 G5:1 -:1.5|-:2 C5:.5 D5:.5 C5:1|D5:.5 C5:.5 D5:.5 F5:1 -:1.5|-:1 B4:.5 C5:.5 D5:1 B4:1',
  alt:'-:1 G4:.5 C5:.5 E5:1 -:1|A4:.5 C5:.5 E5:1 -:2|-:1 A4:.5 D5:.5 F5:1 -:1|D5:1 B4:.5 A4:.5 G4:1 -:1'};
/* the guitar's bossa, three hands for three passes, two bars each */
const GTR=[[[[0,1.3,.42],[1.5,.9,.32],[3,.6,.3]],[[1,1,.36],[2.5,1.2,.4]]],
  [[[0,.9,.4],[1.5,.5,.3],[2.5,.9,.36]],[[.5,.5,.28],[1.5,1.2,.38],[3,.7,.32]]],
  [[[0,1.5,.42],[2,.9,.34],[3.5,.5,.28]],[[1,.9,.38],[2.5,.5,.28],[3,.8,.34]]]];
piece('sunny',{bpm:116,beats:4,key:'C',swing:.54,parts:{A:sA,A2:sA2,B:sB,A3:sA3,V:sV},form:['A','A2','B','A3','V'],
  mix:{marimba:1.05,guitar:.8,clarinet:.8,vibes:.72,strings:.6},
  bar(c){const p=c.pass%3,id=c.T.form[c.k],two=c.ch.length>1;
    c.walk('bass',[[0,1.4,.64,'r'],[1.5,.4,.4,'5'],[2,1.4,.56,two?'r':'5'],[3.5,.4,.38,'5']]);
    c.hit('block',c.i%2?[[1.5,.7,0],[3,.9,1]]:[[1,.8,1]],.43);
    if(id==='V'){c.sing(p===1?'alt':'two','pizz',{v:.72,part:'mel'});return}
    c.comp('guitar',GTR[p][c.i%2],{n:3,lo:52,hi:65,strum:.012});
    c.hit('shaker',[[0,.8],[.5,.5],[1,.65],[1.5,.5],[2,.8],[2.5,.5],[3,.65],[3.5,.55]],.46);
    if(c.m.busy){c.hit('shaker',[[.25,.5],[.75,.6],[1.25,.5],[1.75,.6],[2.25,.5],[2.75,.6],[3.25,.5],[3.75,.6]],.4,'busy');
      c.comp('strings',[[0,3.9,.34]],{n:3,lo:52,hi:65,as:'bed',part:'bed'})}
    const lead=id==='B'?'vibes':'marimba';
    c.sing('mel',lead,{v:.66,ring:1.3,grace:p===1&&c.i%4===2&&id!=='A2'});
    if(id==='A2')c.sing('cnt','clarinet',{v:.42});
    else if(id==='B')c.sing('cnt','pizz',{v:.6,part:'fill'});
    else{c.sing(p===1?'ans2':'ans','pizz',{v:.6,part:'fill'});if(id==='A3'&&p===2)c.sing('mel','vibes',{v:.34,part:'dbl'})}}});

/* --- the title: the same tune, slower, vibraphone and guitar --- */
piece('title',{bpm:92,beats:4,key:'C',swing:.54,parts:{A:sA,B:sB,A3:sA3},form:['A','B','A3'],mix:{vibes:.82,guitar:.9},
  bar(c){const p=c.pass%2,id=c.T.form[c.k],first=c.k===0&&!c.pass;
    c.comp('guitar',first&&c.i<2?[[0,3.4,.42]]:p?[[0,1.4,.42],[1.5,.9,.32],[2.5,1.3,.38]]:[[0,1.4,.46,0],[.5,1.2,.36,1],[1,1.5,.4,2],[2,1.2,.42,0],[2.5,1,.34,1],[3,.9,.36,2]],{n:3,lo:52,hi:65,strum:p?.015:0});
    if(!first||c.i>1)c.walk('bass',[[0,1.8,.46,'r'],[2,1.6,.38,c.ch.length>1?'r':'5']]);
    c.sing('mel','vibes',{v:.62,ring:1.5});
    if(id==='B')c.sing('cnt','guitar',{v:.5,part:'fill'});else c.sing(p?'ans2':'ans','guitar',{v:.55,part:'fill'})}});

/* --- tender, for the end and the dedication (version 2) --- */
piece('tender',{bpm:66,beats:4,key:'F',
  parts:{A:{ch:'Fadd9|Am7|Bbmaj7|C7sus:2 C7:2|Dm7|Am7/C|Bbmaj7|Gm7:2 C7:2',mel:'C5:1.5 D5:.5 F5:2|E5:3 -:1|D5:1.5 C5:.5 Bb4:1 D5|C5:3 -:1|A4:1.5 D5:.5 F5:2|E5:2 C5|D5:1 C5 A4 F4|G4:3 -:1',
      cnt:'A4:2 A4:1 G4|G4:2 A4:1 C5|F4:3 F4:1|F4:2 E4:1 G4|F4:2 A4:1 G4|G4:3 E4:1|D4:2 F4:1 D4|D4:2 E4',bass:'F2:3 G2:1|A2:4|Bb2:4|C3:3 C#3:1|D3:4|C3:4|Bb2:3 A2:1|G2:2 C3'},
    B:{ch:'Fadd9|Am7|Bbmaj7|Bbm6|F/C|C7|F:2 Bb/F:2|F',mel:'C5:1.5 D5:.5 F5:2|E5:1 G5:3|F5:1.5 D5:.5 Bb4:2|Db5:2 F5|C5:1.5 F5:.5 A5:2|G5:2 E5:1 C5|F5:4|-:4',
      cnt:'A4:2 A4:1 G4|C5:1 B4 C5:2|D5:2 F4|G4:2 Bb4|A4:2 F4:1 C5|Bb4:2 G4|A4:2 Bb4|A4:4',bass:'F2:3 G2:1|A2:4|Bb2:4|Bb2:3 G2:1|C3:4|C3:2 E2|F2:4|F2:4'}},
  form:['A','B'],mix:{strings:.8},rit:c=>c.i%4===3?.95:1,
  bar(c){const p=c.pass%2,B=c.k===1;
    c.comp('piano',[[0,2,.48,0],[.5,1.6,.39,1],[1,2,.43,2],[2,1.8,.45,0],[2.5,1.4,.36,1],[3,1,.4,2]],{n:3,lo:52,hi:67});
    if(B||p||c.i>3)c.sing('bass','bass',{v:.46});
    c.sing('mel',B&&c.i<7?(p?'strings':'clarinet'):p?'clarinet':'piano',{v:.6,ring:1.5,grace:p===1});
    if(B||p)c.sing('cnt',B&&p?'clarinet':'strings',{v:.46});if(B&&c.i===7)c.comp('box',[[0,2,.34,0],[1,2,.32,1],[2,2,.32,2]],{n:3,lo:72,hi:84,free:1})}});

/* ---------- jingles, in the key of sunny. 'instrument note beat length loudness', chords with '+' ---------- */
const J={};
const jingle=(name,bpm,duck,text)=>{const spb=60/bpm,n=[];let end=0;
  for(const q of text.split(',')){const[k,notes,b,d,v]=q.trim().split(/\s+/);for(const s of notes.split('+'))n.push({k,m:midi(s),t:+b*spb,d:+d*spb,v:+v});end=Math.max(end,(+b+ +d)*spb)}
  J[name]={n,sec:end,duck}};
jingle('win',116,.16,'marimba G4 0 .5 .7, marimba C5 .5 .5 .7, marimba E5 1 .5 .72, marimba G5 1.5 .5 .72, marimba F5 2 1 .72, marimba D5 3 .5 .66, marimba G5 3.5 .5 .7, marimba E5 4 .5 .72, marimba G5 4.5 .5 .68, marimba C5 5 2 .76,'+
  'brass E4+G4+C5 0 1.5 .5, brass F4+A4+C5 2 .9 .5, brass F4+B4+D5 3 .9 .5, brass E4+G4+C5 4 3 .56, bass C3 0 1.5 .6, bass F2 2 1 .56, bass G2 3 1 .56, bass C3 4 3 .62');
jingle('star',116,.5,'celesta C5 0 .25 .55, celesta E5 .25 .25 .55, celesta G5 .5 .25 .55, celesta C6 .75 2 .55, box G5 .76 2 .4, strings E4+G4+C5 .7 2.4 .4');
jingle('over',96,.16,'clarinet G4 0 1 .56, clarinet A4 1 1 .54, clarinet F4 2 1 .52, clarinet E4 3 2.5 .52, vibes C4+G4 3 2.5 .42, bass C3 3 2 .42');

/* ---------- the player: one per engine ---------- */
const MIX={sunny:1.27,title:1.36,tender:1.34}; /* piece loudness, measured by tests/audio.py */
class Player{
  constructor(E,o){this.E=E;this.mood={busy:0,coffee:0};this.cur=null;this.old=[];this.name='none';this.slow=0;this.o=o||{};this.log=this.o.log?[]:null;this.sense=null}
  start(name,t,fade,o){const d=T[name],dk=this.E.deck(fade?0:1);if(d.mix)dk.mix=d.mix;const g=MIX[name]==null?1:MIX[name];
    if(fade)this.ramp(dk,0,g,t,fade);else{dk.g.gain.value=g;dk.f.gain.value=g}
    this.cur={T:d,name,sec:0,bar:0,pass:0,next:t,dk,slow:o&&o.slow?.8:1,rnd:SN.rng((o&&o.seed)||name+(Math.random()*1e6|0)),talk:[]};this.name=name;this.slow=o&&o.slow?1:0;return this.cur}
  ramp(dk,a,b,t,s){for(const g of[dk.g.gain,dk.f.gain]){g.setValueAtTime(a,t);g.linearRampToValueAtTime(b,t+s)}}
  /* one piece crosses into the next; the same piece goes on unless o.again. o.slow: at .8 of its tempo, as behind a title */
  play(name,o){o=o||{};if(!(name in T))return false;const E=this.E,t=Math.max(E.ctx.currentTime+.06,o.at||0),fade=o.fade==null?.9:o.fade,c=this.cur;
    if(name===this.name&&!!o.slow===!!this.slow&&!o.again)return true;
    if(c)this.leave(c,t,fade);
    if(!T[name]){this.cur=null;this.name='none';return true}
    this.start(name,c?t+Math.min(.25,fade*.3):t,c&&fade>.2?Math.min(.5,fade*.5):0,o);return true}
  leave(c,t,fade){const dk=c.dk;for(const g of[dk.g.gain,dk.f.gain]){g.cancelScheduledValues(t);g.setTargetAtTime(0,t,Math.max(.03,fade/3.2))}
    dk.off=t+fade*1.6+.2;for(const v of this.E.voices)if(v.dk===dk){if(v.t>t+fade*1.4){try{v.s.stop(t)}catch(e){}v.end=t}else v.keep=0}this.old.push(dk)}
  write(c){const d=c.T,b=new Bar(c,d,d.parts[d.form[c.sec]],{busy:this.mood.busy||this.mood.coffee?1:0});d.bar(b);b.bpm=d.bpm*(d.rit?d.rit(b):1)*c.slow;return b}
  forward(c){if(++c.bar>=c.T.parts[c.T.form[c.sec]].ch.length){c.bar=0;if(++c.sec>=c.T.form.length){c.sec=0;c.pass++}}}
  /* put everything up to time `until` on the clock */
  pump(until){const E=this.E,now=E.ctx.currentTime;for(let i=this.old.length-1;i>=0;i--)if(this.old[i].off<now){E.drop(this.old[i]);this.old.splice(i,1)}
    const c=this.cur;let n=0;while(c&&c.next<until&&n++<400){
      if(now>c.next+.3)c.next=now+.05; /* we were asleep: do not chase the lost time */
      if(this.sense)this.sense(c.next);
      const b=this.write(c),spb=60/b.bpm,sw=c.T.swing,t0=c.next,R=c.rnd;
      const when=x=>{const i=Math.floor(x),f=x-i;return t0+spb*(i+(sw?(f<.5?f*2*sw:sw+(f-.5)*2*(1-sw)):f))};
      /* the human touch: a few milliseconds and a little loudness */
      const out=b.notes.map(n=>{const g=(R()+R()+R()-1.5)/1.5,j=g*(n.part==='bass'||n.part==='perc'?.004:.008);
        return{k:n.k,m:n.m,t:Math.max(t0-.08,when(n.b)+j+(n.lag||0)-(n.early||0)),d:n.d*spb,v:clamp(n.v*(1+(R()-.5)*.16),.05,1),z:n.z,keep:n.keep}}).sort((a,b)=>a.t-b.t);
      for(const q of out){const v=E.note(c.dk,q);if(v)v.dk=c.dk}
      c.talk.push([t0,b.ch,spb]);if(c.talk.length>4)c.talk.shift();
      if(this.log)this.log.push({t:t0,name:c.name,sec:c.T.form[c.sec],bar:c.bar,pass:c.pass,beats:c.T.beats,bpm:b.bpm,ch:b.ch.map(x=>[x.b,x.c.name,x.c.pcs]),notes:b.notes.map(n=>[n.part,n.k,n.m,n.b,n.d,Math.round(n.v*100)/100,n.wd||n.d])});
      c.next=t0+spb*c.T.beats;this.forward(c)}}
  /* the chord that sounds at time t, as pitch classes */
  chordAt(t){const c=this.cur;if(!c)return null;let r=null;for(const[a,ch,spb]of c.talk)if(a<=t+.01){for(const x of ch)if(a+x.b*spb<=t+.01)r=x.c}return r?r.pcs:null}
}
/* piece(name,def): the piece of a further house (houses/<id>/music.js). def as above, and loud: what makes it as loud as the others (tests/audio.py) */
SN.score={T,J,Player,midi,piece(name,def){MIX[name]=def.loud||1;SN.score.names.push(name);return piece(name,def)},names:['title','sunny','tender']};
})(globalThis.SN=globalThis.SN||{});
