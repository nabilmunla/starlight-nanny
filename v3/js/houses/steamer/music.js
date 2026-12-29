/* The steamer's piece, 'river': a barcarole in F for accordion. The hook is bars 1 and 2: the boat climbs and leans
   over the bar line on its top note. Level 45: fog, only bass, bell and a far horn; a voice comes back with each lamp. */
(function(SN){'use strict';
const HOOK='C5:2 D5:1 F5:2 A5:1';
const A={ch:'F6|Dm7|Gm7|C7|F6|Dm7|Bb6:3 C7:3|F',
  mel:HOOK+'|-:1 G5:1 F5:1 D5:3|D5:2 Bb4:1 D5:2 F5:1|E5:3 C5:2 -:1|'+HOOK+'|-:1 G5:1 F5:1 A5:3|D5:2 F5:1 G5:2 E5:1|F5:5 -:1',
  ans:'-:6|-:6|-:6|-:3 E4:1 G4:1 Bb4:1|-:6|-:6|-:6|-:1 A4:1 C5:1 F4:1 A4:1 C5:1'};
const B={ch:'Bbmaj7|Am7|Gm7|C7|Dm7|Bb6|Gm7:3 C7:3|C7',
  mel:'D5:3 F5:3|C5:2 E5:1 G5:3|F5:2 D5:1 Bb4:3|C5:2 E5:1 G5:2 -:1|F5:3 A5:3|G5:2 F5:1 D5:3|Bb4:2 D5:1 E5:2 G5:1|C5:4 -:2',
  cnt:'F4:6|E4:6|D4:6|E4:6|A4:6|F4:6|D4:3 E4:3|E4:4 -:2'};
const V={ch:'F6|Dm7|Gm7|C7',two:'C5:2 D5:1 F5:2 -:1|-:3 A5:1 F5:1 D5:1|D5:2 Bb4:1 G4:3|-:3 E5:1 G5:1 C5:1'};
SN.score.piece('river',{loud:1.75,bpm:174,beats:6,key:'F',parts:{A,A2:A,B,A3:A,V},form:['A','A2','B','A3','V'],
  mix:{accordion:.95,clarinet:.75,marimba:.8,guitar:.8,strings:.5,celesta:.6,brass:.5},
  bar(c){const p=c.pass%2,id=c.T.form[c.k],two=c.ch.length>1,S=c.P.slow<1?null:SN.flow&&SN.flow.S,L=S&&S.lv,fog=L&&L.id==='l45',
      lit=fog&&L.veil?L.veil.lamps.filter(k=>S.f[k]&&/^(lit|on)$/.test(S.f[k].state)).length:0,n=fog?lit:5;
    c.walk('bass',p&&!two?[[0,2.6,.6,'r'],[3,1.6,.44,'5'],[5,.9,.34,'r']]:[[0,2.6,.6,'r'],[3,2.4,.46,two?'r':'5']]);
    if(fog){if(!(c.i%2))c.add('celesta',72+c.at(0).five,0,3,.66,'bell');
      if(c.i%4===2)c.add('brass',60+c.at(0).root,1,5,.42,'bed')}
    if(c.m.busy&&n>4){c.hit('block',[[0,1,1],[1,.5,0],[2,.6,0],[3,.85,1],[4,.5,0],[5,.6,0]],.3,'busy');
      c.hit('shaker',[[2,.7],[5,.8]],.34,'busy');c.comp('strings',two?[[0,2.9,.3],[3,2.8,.3]]:[[0,5.8,.3]],{n:3,lo:52,hi:65,as:'bed',part:'bed'})}
    if(n>1)c.comp('guitar',p?[[1,1,.3,0],[2,1,.26,1],[4,1,.3,2],[5,1,.24,1]]:[[1,.8,.3],[2,.8,.24],[4,.8,.3],[5,.8,.22]],{n:3,lo:52,hi:65,strum:.008});
    if(n<3)return;
    if(id==='V'){c.sing('two',p?'clarinet':'marimba',{v:.6,part:'mel'});return}
    c.sing('mel','accordion',{v:.62,ring:1.4});
    /* a bar that begins with a rest: the note before it leans over the line */
    const nx=c.s.mel[c.i+1],N=c.notes[c.notes.length-1];if(nx&&nx[0].b&&N.part==='mel'&&N.b+N.wd===6)N.d+=nx[0].b;
    if(n<4)return;
    if(id==='B')c.sing('cnt','clarinet',{v:.4});
    else{c.sing('ans',(p^(id==='A2'))?'marimba':'clarinet',{v:.54,part:'fill'});if(id==='A3')c.sing('mel','marimba',{v:p?.36:.28,part:'dbl'})}}});
SN.synth.prepare(['accordion']);
})(globalThis.SN=globalThis.SN||{});
