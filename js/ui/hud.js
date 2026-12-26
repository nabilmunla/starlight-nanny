/* Bars during play. STAND-IN by A1; C3 replaces it. */
(function(SN){'use strict';
const $=id=>document.getElementById(id);
SN.hud={show(on){$('top').hidden=$('bottom').hidden=!on},
 update(S){$('hLeft').textContent=SN.t('ui.left',{n:S.left});$('hCoins').textContent=S.coins;
  const q=S.q.map(t=>t.k).join(' · ');if($('hQueue').textContent!==q)$('hQueue').textContent=q;
  $('hHand').textContent=S.n.carry?S.n.carry.k+' x'+S.n.carry.n:''}};
})(globalThis.SN=globalThis.SN||{});
