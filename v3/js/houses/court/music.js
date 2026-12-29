/* The court's piece, 'court': eight quavers as 3+3+2, D major with a C natural now and then. The hook is bars 1
   and 2: a guitar climbs to the high D, then leans down over C. Strings come only for the feast, level 40. */
(function(SN){'use strict';
const HOOK='F#4:.5 A4 B4 A4:1.5 D5:1|E5:1.5 C5 G4:1';
const A={ch:'D|C|G|D|D|C|Em7:2 A7:2|D',mel:HOOK+'|B4:1.5 D5 B4:1|A4:2.5 -:1.5|'+HOOK+'|G4:1.5 B4:.5 C#5:1.5 E5:.5|D5:2.5 -:1.5',
  ans:'-:4|-:4|-:4|-:2.5 F#4:.5 A4 D5|-:4|-:4|-:4|-:2.5 A4:.5 F#4 D4'};
const A2={ch:A.ch,mel:A.mel,ans2:'-:4|-:4|-:4|-:2.5 D5:.5 A4 F#4|-:4|-:4|-:4|-:2.5 D4:.5 F#4 A4'};
const A3={ch:A.ch,mel:A.mel,cnt:'D4:3 -:1|E4:3 -:1|D4:3 -:1|F#4:2.5 -:1.5|D4:3 -:1|E4:3 -:1|B3:2 C#4|A4:2.5 -:1.5'};
const B={ch:'G|D|Em7|A7|G|D|C|A7sus:2 A7:2',
  mel:'D5:1.5 B4 D5:1|F#5:3 -:1|E5:1.5 D5 B4:1|C#5:3 -:1|D5:1.5 B4 G5:1|F#5:1.5 E5:.5 D5:2|E5:1.5 C5 E5:1|D5:2 C#5:1.5 -:.5'};
const V={ch:'D|C|G|A7',two:HOOK.split('|')[0].replace('D5:1','-:1')+'|-:1.5 E5 C5:1|B4:1.5 D5 G4:1|-:1.5 C#5 E5:1'};
const G=[[0,1.3,.34],[1.5,1.3,.3],[3,.8,.28]];
SN.score.piece('court',{loud:1.48,bpm:112,beats:4,key:'C',parts:{A,A2,B,A3,V},form:['A','A2','B','A3','V'],
  mix:{guitar:.95,marimba:.85,clarinet:.7,celesta:.45,strings:.55},
  bar(c){const p=c.pass%2,id=c.T.form[c.k],two=c.ch.length>1,q=c.i%2,S=SN.flow&&SN.flow.S,feast=S&&S.lv&&S.lv.id==='l40';
    c.walk('bass',p&&!two?[[0,1.4,.62,'r'],[1.5,1.4,.48,'5'],[3,.5,.4,'r'],[3.5,.4,.34,'5']]:[[0,1.4,.62,'r'],[1.5,1.4,.48,two?'r':'5'],[3,.9,.44,'5']]);
    c.hit('block',p?[[1.5,.8,0],[3,1,1]]:q?[[0,.6,2],[1.5,.7,0],[3,.9,1]]:[[3,.9,1]],.4);
    if(q===p)c.add('celesta',84+c.at(0).root,0,.5,.24,'perc');
    if(c.m.busy)c.hit('shaker',[[0,.9],[.5,.5],[1,.5],[1.5,.9],[2,.5],[2.5,.5],[3,.9],[3.5,.5]],.44,'busy');
    if(feast)c.comp('strings',two?[[0,1.95,.34],[2,1.9,.34]]:[[0,3.9,.34]],{n:3,lo:52,hi:65,as:'bed',part:'bed'});
    if(id==='V'){c.sing('two',p?'guitar':'marimba',{v:.64,part:'mel'});return}
    c.comp('pizz',two?[[0,1.3,.34],[2,1.3,.3]]:p?[[.5,.5,.3],[1.5,1.2,.34],[2.5,.5,.26],[3,.8,.3]]:G,{n:3,lo:50,hi:62,strum:.012});
    c.sing('mel','guitar',{v:.82,ring:1.4});
    if(id==='A3')c.sing('cnt','clarinet',{v:.34});else c.sing(id==='A2'?'ans2':'ans','marimba',{v:.58,part:'fill'})}});
})(globalThis.SN=globalThis.SN||{});
