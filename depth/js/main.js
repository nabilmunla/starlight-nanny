/* The page: sizes, the loop, buttons, words. */
(function(SN){'use strict';
const $=id=>document.getElementById(id),T=SN.track,G=SN.glass,stage=SN.stage,S=SN.play,pane=$('pane'),errors=[];
addEventListener('error',e=>{errors.push(e.message);if(!live)fail('This phone could not build the room.\n'+e.message)});addEventListener('unhandledrejection',e=>errors.push(String(e.reason&&e.reason.message||e.reason)));
let live=false,want=false,power=1,last=0,fps=60,slow=0,cpu=0,phone='';
const note=t=>{$('note').textContent=t},fail=t=>{$('load').hidden=true;$('panel').hidden=false;$('switch').hidden=true;note(t)};

/* ---------- words for what the camera says ---------- */
const android=/Android/i.test(navigator.userAgent),inApp=/; wv\)|FBAN|FBAV|Instagram|Line\/|MicroMessenger|Snapchat|TikTok|musical_ly/i.test(navigator.userAgent);
const elsewhere='This little browser inside another app cannot use the camera. Open the page in Chrome: menu, then "Open in Chrome" or "Open in browser".';
const why=e=>/^Unsupported/.test(e)?inApp?elsewhere:isSecureContext?'This browser gives no access to a camera. Please open the page in Chrome.':'The camera only works on a secure address (https).'
  :/^NotAllowed|^Security/.test(e)?inApp?elsewhere:'The camera is not allowed, so the room stays still.\n'+(android?'To allow it: tap the sign to the left of the address, then Permissions, Camera, Allow. Then press the button again. If Camera is missing there: phone Settings, Apps, Chrome, Permissions, Camera.':'Allow the camera for this page in the settings of the browser, then press the button again.')
  :/^NotFound|^Overconstrained/.test(e)?'No front camera was found on this device.'
  :/^NotReadable|^Abort/.test(e)?'The camera is busy or was taken away. Close other apps that use it, then press the button again.'
  :'Head tracking did not start. Check the connection (about 3 MB are loaded the first time) and press the button again.\n'+e;
const WORDS={asking:'Please allow the camera. Its picture stays inside this phone.',loading:'Getting the face finder ready ...',looking:'Looking for your face ...',lost:'I cannot see your face. Look at the phone, with some light on you.',on:'',off:''};
T.tell=(s,e)=>{if(s==='failed'){want=false;errors.push(e)}note(s==='failed'?why(e):s==='on'&&!said?(said=true,setTimeout(()=>{if(T.state==='on')note('')},6000),'Move your head slowly, as if you looked through a window.'):WORDS[s]);show()};
let said=false;
function show(){$('switch').setAttribute('aria-checked',want);$('switch').firstElementChild.textContent=want?'Head tracking is on':'Turn on head tracking';$('centre').disabled=!T.on}
$('switch').onclick=()=>{want=!want;if(want){T.smooth.forget();T.start()}else T.stop();show()};
$('more').onclick=()=>{const o=$('extra').hidden;$('extra').hidden=!o;$('more').setAttribute('aria-expanded',o)};
$('power').oninput=e=>{power=+e.target.value;$('much').textContent=power.toFixed(1)};
$('centre').onclick=()=>T.smooth.centre();
$('again').onclick=()=>{S.mess();$('again').disabled=true};
$('numbers').onclick=()=>{const o=$('readout').hidden;$('readout').hidden=!o;$('numbers').setAttribute('aria-pressed',o)};
$('copy').onclick=async()=>{const t=$('readout').firstElementChild.textContent;try{await navigator.clipboard.writeText(t);$('copy').textContent='Copied'}catch(e){const r=document.createRange();r.selectNodeContents($('readout').firstElementChild);getSelection().removeAllRanges();getSelection().addRange(r);$('copy').textContent='Select and copy'}setTimeout(()=>{$('copy').textContent='Copy'},1600)};

/* ---------- camera off whenever nobody looks ---------- */
document.addEventListener('visibilitychange',()=>{if(document.hidden)T.stop();else if(want)T.start();last=0});addEventListener('pagehide',()=>T.stop());
/* another way up: the camera sits elsewhere, so the middle is found anew */
let up=null;function size(){const w=innerWidth,h=innerHeight;stage.size(w,h);if(up!==null&&up!==stage.up)T.smooth.forget();up=stage.up}

pane.onpointerdown=e=>{pane.down=[e.clientX,e.clientY]};
pane.onpointerup=e=>{if(live&&pane.down&&Math.hypot(e.clientX-pane.down[0],e.clientY-pane.down[1])<14)tapped=stage.tap(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2)};

/* ---------- the loop ---------- */
const SCREEN=.02;                                 // from here until the light leaves the screen, seconds: a guess, nothing tells
function loop(t){requestAnimationFrame(loop);if(G.lost||document.hidden)return;const dt=last?Math.min(.1,(t-last)/1000):.016,t0=performance.now();last=t;fps+=(1/Math.max(dt,.001)-fps)*.05;
  S.step(Math.min(dt,.05));SN.eye=T.smooth.at(t0/1000+SCREEN,dt,T.on,power);stage.draw(SN.eye,dt);if(T.state==='on')T.delay+=(t0-T.taken+SCREEN*1000-T.delay)*.05;
  cpu+=(performance.now()-t0-cpu)*.05;$('again').disabled=S.left>0;
  /* too much for this phone: fewer pixels, twice at most */if(fps<42&&(slow+=dt)>3&&stage.fine>.7){stage.fine-=.2;slow=0;size()}else if(fps>=42)slow=0;
  if(!$('readout').hidden&&(tick=(tick+1)%12)===0)numbers()}
let tick=0,tapped=null;
const n=(v,d=1)=>(+v).toFixed(d);
function numbers(){const p=T.smooth.raw,e=SN.eye;$('readout').firstElementChild.textContent=[
  `picture ${n(fps,0)} fps, ${n(cpu)} ms of work, ${pane.width} x ${pane.height}`,
  `tracker ${T.state}, ${n(T.fps,0)} per s, ${n(T.ms)} ms + ${n(T.grab)} ms to fetch`,
  `delay about ${T.state==='on'?n(T.delay,0):'-'} ms (${T.told?'time stamp of the camera':'estimate'} to screen), partly made up for`,
  `head from camera x ${p?n(p[0]):'-'}  y ${p?n(p[1]):'-'}  z ${p?n(p[2]):'-'} cm`,
  `eye used x ${n(e[0])}  y ${n(e[1])}  z ${n(e[2])} cm, strength ${n(power)}`,
  `camera ${T.size||'-'}, last tap ${tapped===null?'-':Array.isArray(tapped)?'floor '+tapped.map(v=>n(v)).join(' '):tapped}`,`drawing ${G.calls} calls, ${n(G.tris,0)} triangles, ${n(G.bytes/1048576,0)} MB of pictures`,`screen ${innerWidth} x ${innerHeight} at ${devicePixelRatio}, ${G.name}`,phone||navigator.userAgent,`errors: ${[...errors,...(T.error?[T.error]:[])].slice(-4).join(' | ')||'none'}`].join('\n')}
if(navigator.userAgentData&&navigator.userAgentData.getHighEntropyValues)navigator.userAgentData.getHighEntropyValues(['model','platformVersion','fullVersionList']).then(d=>{phone=`${d.model||'?'}, ${d.platform} ${d.platformVersion}, ${(d.fullVersionList||[]).map(b=>b.brand+' '+b.version).filter(b=>!/Not/.test(b)).join(', ')}`},()=>{});

(async()=>{try{G.init(pane);await stage.load(k=>{$('load').querySelector('i').style.width=k*100+'%'});size();addEventListener('resize',size);live=true;$('load').hidden=true;$('panel').hidden=false;show();requestAnimationFrame(loop);SN.ready=true;note(inApp?elsewhere:'Hold the phone 30 to 40 cm away. The picture of your camera is only looked at inside this phone; nothing is sent or stored.')}
  catch(e){errors.push(e.message);fail(/WebGL/.test(e.message)?'This browser cannot draw the room (WebGL 2 is missing). Please open the page in Chrome.':'The room could not be built.\n'+e.message);console.error(e)}})();
})(globalThis.SN=globalThis.SN||{});
