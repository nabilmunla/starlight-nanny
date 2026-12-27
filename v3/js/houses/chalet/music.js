/* The chalet's piece, 'snow': a waltz for music box and pizzicato. The hook is bars 1 and 2, a skate turning:
   round once on the spot, round again a step higher, and away. The clarinet has the middle part. */
(function(SN){'use strict';
const HOOK='B4:.5 D5 C5 B4 D5:1|C5:.5 E5 D5 C5 G5:1';
const MEL=HOOK+'|F#5:1.5 E5:.5 D5:1|B4:2 -:1|'+HOOK.split('|')[0]+'|G4:.5 B4 A4 G4 E5:1|';
const A={ch:'G|C|D7|G|G|Em7|Am7|D7',mel:MEL+'C5:1 E5 A4|D5:2 -:1',
  ans:'-:3|-:3|-:3|-:2 G4:.5 D5|-:3|-:3|-:3|-:2 F#4:.5 A4'};
const A2={ch:A.ch,mel:A.mel,cnt:'D4:3|E4:3|A4:3|D4:2 -:1|D4:3|G4:3|E4:3|F#4:3'};
const A3={ch:'G|C|D7|G|G|Em7|Am7:2 D7:1|G',mel:MEL+'C5:1 E5 F#5|G5:2 -:1',
  ans:'-:3|-:3|-:3|-:2 D5:.5 G4|-:3|-:3|-:3|-:3'};
const B={ch:'C|G|Am7|D7|C|Bm7|Am7|D7',
  cnt:'E5:2 G5:1|D5:2 B4:1|C5:2 A4:1|F#4:1 A4 C5|E5:2 G5:1|F#5:2 D5:1|E5:1 C5 A4|D5:3'};
const V={ch:'G|Em7|C|D7|G|Em7|Am7:2 D7:1|G',
  two:HOOK.split('|')[0]+'|-:1 E5 B4|C5:.5 E5 D5 C5 E5:1|-:1 A4 F#4|B4:.5 D5 C5 B4 D5:1|-:1 G5 E5|E5:1 C5 F#4|G4:2 -:1'};
SN.score.piece('snow',{loud:1.1,bpm:132,beats:3,key:'C',parts:{A,A2,B,A3,V},form:['A','A2','B','A3','V'],
  mix:{box:.9,clarinet:.85,guitar:.75,celesta:.65,strings:.55},
  bar(c){const p=c.pass%2,id=c.T.form[c.k],two=c.ch.length>1,q=c.i%2;
    c.walk('bass',p&&q&&!two?[[0,1.4,.6,'5'],[2,.8,.3,'r']]:[[0,1.8,.62,!p&&q&&!two?'5':'r']]);
    c.add('celesta',72+(p?c.at(0).root:c.at(0).five),0,1.8,.3,'bell');
    c.hit('shaker',[[1,.6],[2,.5]],.34);
    if(c.m.busy){c.hit('shaker',[[.5,.5],[1.5,.6],[2.5,.5]],.34,'busy');c.comp('strings',two?[[0,1.95,.3],[2,.9,.3]]:[[0,2.9,.3]],{n:3,lo:52,hi:65,as:'bed',part:'bed'})}
    if(id==='V'){c.sing('two',p?'box':'pizz',{v:.66,part:'mel'});return}
    c.comp('guitar',p?[[1,.4,.3],[1.5,.4,.24],[2,.9,.32]]:[[1,.8,.34],[2,.8,.3]],{n:3,lo:52,hi:65,strum:.01});
    if(id==='B'){c.sing('cnt','clarinet',{v:.62,part:'mel'});if(q)c.comp('pizz',[[1.5,.4,.34,p],[2,.6,.3,2]],{n:3,lo:64,hi:76,free:1,part:'twinkle'});return}
    c.sing('mel','box',{v:.68,ring:1.3});
    if(id==='A2')c.sing('cnt','clarinet',{v:.36});else c.sing('ans','pizz',{v:.6,part:'fill'})}});
})(globalThis.SN=globalThis.SN||{});
