/* The face finder, on a thread of its own: pictures in, places of the eyes out. Nothing leaves the phone, nothing is kept. */
'use strict';
const V='../vendor/';let tf,find,mesh,region=null;
const board=n=>{const c=new OffscreenCanvas(n,n);return c.getContext('2d',{willReadFrequently:true})};
const small=board(128),cut=board(192),floats={128:new Float32Array(128*128*3),192:new Float32Array(192*192*3)};
/* the square R of the picture as numbers from lo to hi */
function look(x,pic,R,lo,hi){const n=x.canvas.width,k=n/R.size;x.setTransform(1,0,0,1,0,0);x.fillStyle='#000';x.fillRect(0,0,n,n);x.translate(n/2,n/2);x.scale(k,k);x.rotate(-R.rot);x.translate(-R.x,-R.y);x.drawImage(pic,0,0);
  const d=x.getImageData(0,0,n,n).data,f=floats[n],s=(hi-lo)/255;for(let i=0,j=0;i<d.length;i+=4){f[j++]=lo+d[i]*s;f[j++]=lo+d[i+1]*s;f[j++]=lo+d[i+2]*s}return tf.tensor4d(f,[1,n,n,3])}
const run=(m,t,names)=>{const o=m.execute(t,names),r=(Array.isArray(o)?o:[o]).map(q=>{const d=q.dataSync().slice();q.dispose();return d});t.dispose();return r};
async function start(){importScripts(V+'tf-core.min.js',V+'tf-converter.min.js',V+'tf-backend-wasm.min.js','face.js');tf=self.tf;tf.wasm.setWasmPaths({'tfjs-backend-wasm-simd.wasm':V+'tfjs-backend-wasm-simd.wasm','tfjs-backend-wasm.wasm':V+'none','tfjs-backend-wasm-threaded-simd.wasm':V+'none'});
  if(!await tf.setBackend('wasm'))throw Error('WebAssembly SIMD did not start');[find,mesh]=await Promise.all([tf.loadGraphModel(V+'facemesh-detection-short.json'),tf.loadGraphModel(V+'facemesh.json')]);
  /* the first run is slow: not in front of his eyes */run(find,tf.zeros([1,128,128,3]));run(mesh,tf.zeros([1,192,192,3]),['Identity_2:0','Identity_1:0'])}
function place(pic){const w=pic.width,h=pic.height;let found=0;if(!region){const s=Math.max(w,h),view={x:w/2,y:h/2,size:s,rot:0};region=Face.detected(run(find,look(small,pic,view,-1,1))[0],view);found=1;if(!region)return null}
  const[m,[sure]]=run(mesh,look(cut,pic,region,0,1),['Identity_2:0','Identity_1:0']);if(sure<.6){region=null;return found?null:place(pic)}
  const e=Face.eyes(m,region,w,h);region=Face.next(m,region);return e}
const ready=start().then(()=>postMessage({ready:1}),e=>{postMessage({error:String(e&&e.message||e)})});
onmessage=async({data})=>{if(data.reset){region=null;return}await ready;const t0=performance.now();let e=null;try{e=place(data.pic)}catch(x){region=null;postMessage({error:String(x.message||x)})}postMessage({eyes:e,t:data.t,id:data.id,ms:performance.now()-t0,w:data.pic.width,h:data.pic.height});data.pic.close()};
