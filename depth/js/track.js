/* The camera: opens it, hands its pictures to the worker one at a time and always the newest, keeps the numbers of the readout. */
(function(SN){'use strict';
const T=SN.track={on:false,state:'off',ms:0,fps:0,delay:0,size:'',grab:0,smooth:new Smooth(),start,stop,error:'',tell:()=>{}};
let worker=null,ready=null,video=null,stream=null,busy=false,waiting=false,run=0,seen=[],lens=0;
const now=()=>performance.now(),ease=(a,b,k=.1)=>a?a+(b-a)*k:b,say=(s,e='')=>{T.state=s;T.error=e;T.tell(s,e)};
/* the worker is made at the first tap and stays */
function helper(){if(!ready)ready=new Promise((ok,no)=>{worker=new Worker('js/worker.js');let up=false;const fail=m=>{T.error=m;if(!up){worker.terminate();ready=null;no(Error(m))}};
    worker.onerror=e=>fail(e.message||'the worker did not start');worker.onmessage=({data})=>{if(data.ready){up=true;return ok()}if(data.error)return fail(data.error);busy=false;take(data);if(waiting)send()}});return ready}
function take(d){if(!T.on||d.id!==run)return;const t=now();T.ms=ease(T.ms,d.ms);T.size=d.w+' x '+d.h;seen.push(t);while(seen[0]<t-1000)seen.shift();T.fps=seen.length;
  if(d.eyes){T.smooth.put([d.eyes.x,d.eyes.y,d.eyes.z],d.t/1000);T.taken=d.t;T.seenAt=t;T.eyes=d.eyes;if(T.state!=='on')say('on')}else if(T.state==='on'&&t-T.seenAt>700)say('lost')}
async function send(){waiting=false;busy=true;const id=run,t0=now(),t=T.stamp;try{const pic=await createImageBitmap(video);T.grab=ease(T.grab,now()-t0);if(id!==run||!T.on){pic.close();busy=false;return}worker.postMessage({pic,t,id},[pic])}catch(e){busy=false}}
/* a new picture. When was it taken? Chrome says so for a camera; else when it was handed over, less a usual exposure and transfer */
function frame(id,t,m){if(!T.on||id!==run)return;const c=m&&m.captureTime,n=now();T.stamp=c&&c<=n&&n-c<500?c:n-40;T.told=!!c;if(busy)waiting=true;else send();next()}
const next=()=>{const id=run;video.requestVideoFrameCallback?video.requestVideoFrameCallback((t,m)=>frame(id,t,m)):setTimeout(()=>frame(id),33)};

async function start(){if(T.on)return;T.on=true;const id=++run;say('asking');try{
    if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia)throw Object.assign(Error('no camera access here'),{name:'Unsupported'});
    const s=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:'user',width:{ideal:640},height:{ideal:480},frameRate:{ideal:30}}});if(id!==run){s.getTracks().forEach(t=>t.stop());return}stream=s;
    s.getVideoTracks()[0].onended=()=>{if(id===run){stop();say('failed','NotReadableError: the camera was taken away')}};
    say('loading');if(!video){video=Object.assign(document.createElement('video'),{muted:true,playsInline:true,className:'eye'});document.body.append(video)}video.srcObject=s;await Promise.all([video.play(),helper()]);if(id!==run)return;
    worker.postMessage({reset:1});busy=waiting=false;T.seenAt=now();say('looking');next();
    if(navigator.wakeLock)navigator.wakeLock.request('screen').then(l=>{if(id===run)lens=l;else l.release()},()=>{})}
  catch(e){if(id!==run)return;stop();say('failed',(e.name||'Error')+': '+e.message)}}
/* the light of the camera goes out */
function stop(){T.on=false;run++;busy=waiting=false;if(stream)stream.getTracks().forEach(t=>{t.onended=null;t.stop()});stream=null;if(video)video.srcObject=null;if(lens){lens.release();lens=0}seen=[];T.fps=0;say('off')}
})(globalThis.SN=globalThis.SN||{});
