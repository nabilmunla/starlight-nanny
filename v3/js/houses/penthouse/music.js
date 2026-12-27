/* The penthouse's piece, 'city': a lounge in slippers. The hook is bars 1 and 2: a lift goes up floor by floor
   and gets out one too early, on E. Only the last time round (A3, bar 8) does it reach the top F. */
(function(SN){'use strict';
const HOOK='F4:.5 G4:.5 A4:1 A4:.5 Bb4:.5 C5:1|C5:.5 D5:.5 E5:2 -:1';
const A={ch:'F|Am7|Bb6|C7|F|Dm7|Gm7:2 C7:2|F6',
  mel:HOOK+'|D5:1.5 C5:.5 Bb4:1 A4|G4:1.5 A4:.5 Bb4:1 -|'+HOOK.split('|')[0]+'|F5:1 D5:.5 E5 D5:1 C5|Bb4 D5 C5:1.5 Bb4:.5|A4:2.5 -:1.5',
  ans:'-:4|-:3 C5:.5 A4|-:4|-:3 G4:.5 E4|-:4|-:4|-:4|-:2.5 C5:.5 A4 F4'};
const A2={ch:A.ch,mel:A.mel,ans2:'-:4|-:3 E4:.5 A4|-:4|-:3 C5:.5 G4|-:4|-:4|-:4|-:2.5 D5:.5 C5 A4'};
const A3={ch:A.ch,mel:A.mel.replace('A4:2.5 -:1.5','C5:.5 D5 F5:2 -:1'),ans:'-:4|-:3 A4:.5 C5|-:4|-:3 E4:.5 G4|-:4|-:4|-:4|-:4'};
const B={ch:'Bb6|Am7|Gm7|C7|Bb6|Am7|Dm7|Gm7:2 C7:2',
  mel:'D5:1.5 C5:.5 Bb4:2|E5:1.5 D5:.5 C5:2|Bb4:1.5 C5:.5 D5:2|E5:3 -:1|D5:1.5 E5:.5 F5:2|E5:1.5 D5:.5 C5:2|A4:1 C5 D5:2|Bb4:1 D5 C5:2'};
const V={ch:'F|Am7|Gm7|C7',two:'F4:.5 G4:.5 A4:1 -:2|-:2 C5:.5 D5 E5:1|Bb4:.5 C5 D5:1 -:2|-:2 C5:.5 D5 E5:1'};
SN.score.piece('city',{loud:1.06,bpm:104,beats:4,key:'F',swing:.6,parts:{A,A2,B,A3,V},form:['A','A2','B','A3','V'],
  mix:{vibes:.85,clarinet:.8,strings:.55,piano:.7},
  bar(c){const p=c.pass%2,id=c.T.form[c.k],two=c.ch.length>1,q=c.i%2;
    c.walk('bass',p?[[0,1,.6,'r'],[1,1,.42,'5'],[2,1.4,.52,two?'r':'5'],[3.5,.5,.36,'5']]:[[0,1.7,.62,'r'],[2,1,.5,two?'r':'5'],[3,1,.4,'5']]);
    c.hit('shaker',[[0,.5],[1,.9],[1.5,.35],[2,.5],[3,.9],[3.5,.35]],.38);
    if(c.m.busy){c.hit('shaker',[[.5,.6],[2.5,.6]],.36,'busy');c.hit('block',[[1,.7,0],[3,.9,1]],.34,'busy')}
    if(id==='V'){c.sing('two',p?'vibes':'pizz',{v:.62,part:'mel'});return}
    c.comp('piano',two?[[0,1.7,.33],[p?2.5:2,1.3,.3]]:p?[[1,.8,.3],[2.5,1.3,.34]]:[[q?.5:0,1.2,.34],[q?2:1.5,1.1,.3]],{n:3,lo:52,hi:65});
    if(id==='B'||c.m.busy)c.comp('strings',two?[[0,1.95,.3],[2,1.9,.3]]:[[0,3.9,.3]],{n:3,lo:53,hi:65,as:'bed',part:'bed'});
    c.sing('mel','vibes',{v:.66,ring:1.4,grace:p===1&&c.i===4});
    c.sing(id==='A2'?'ans2':'ans','clarinet',{v:.46,part:'fill'})}});
})(globalThis.SN=globalThis.SN||{});
