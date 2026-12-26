/* Particles and floating words. STAND-IN by A1: words only; B4 replaces it. */
(function(SN){'use strict';
let l=[];
SN.fx={add(kind,X,Y,o){},word(s,X,Y,c='#fff'){l.push({s,X,Y,c,t:0});if(l.length>20)l.shift()},step(dt){for(const w of l)w.t+=dt;l=l.filter(w=>w.t<1.2)},clear(){l=[]},
 draw(x){x.font='900 11px Rubik,sans-serif';x.textAlign='center';x.lineWidth=3;x.strokeStyle='#4A1F3D';x.lineJoin='round';for(const w of l){x.globalAlpha=Math.min(1,(1.2-w.t)*3);x.strokeText(w.s,w.X,w.Y-w.t*18);x.fillStyle=w.c;x.fillText(w.s,w.X,w.Y-w.t*18)}x.globalAlpha=1}};
if(typeof document!=='undefined'){SN.on('chore',({thing,coins})=>SN.fx.word('+'+coins,thing.x,thing.y-24,'#FFC936'));
 SN.on('refuse',({S,why})=>SN.fx.word(SN.t('say.'+why),S.n.x,S.n.y-62))}
})(globalThis.SN=globalThis.SN||{});
