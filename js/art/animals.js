/* Animals. STAND-IN by A1: a coloured blob with a name; B3 replaces it. */
(function(SN){'use strict';
const C={biscuit:'#D9A066',baron:'#8A8FA3',oscar:'#5AA85C',bosun:'#ffffff',robot:'#C9D1DA'};
SN.animals={draw(x,who,X,Y,o={}){const K=SN.kit,k=o.k||1,c=C[who]||'#B5653C';K.contact(x,X,Y,12*k,4*k,.4);
  K.el(x,X,Y-8*k,11*k,8*k,K.rad(x,X-3*k,Y-12*k,16*k,[0,SN.lt(c,.4)],[1,SN.dk(c,.2)]),'#4A1F3D',1.2);
  x.fillStyle='#4A1F3D';x.font='700 6px Rubik,sans-serif';x.textAlign='center';x.fillText(who,X,Y+7)}};
})(globalThis.SN=globalThis.SN||{});
