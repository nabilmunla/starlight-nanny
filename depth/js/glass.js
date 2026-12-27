/* The pane of glass: WebGL 2, one picture for everything that stands still, one for what moves, painted from back to front without a depth
   buffer (the order of the game holds as long as nobody looks at a thing from behind). Space is [X,Y,D] in units of the game, see layers.js;
   the pane is a rectangle in it. The eye is in centimetres from the middle of the pane: x right, y up, z out. */
(function(SN){'use strict';
const VS=`#version 300 es
in vec3 at;in vec2 uv;in vec4 tint;uniform vec3 eye,mid;uniform vec2 half_;uniform float cm;out vec2 v;out vec4 c;
void main(){vec3 p=vec3(at.x-mid.x,mid.y-at.y,at.z-mid.z)*cm;v=uv;c=vec4(tint.rgb*tint.a,tint.a);
 gl_Position=vec4((p.xy*eye.z-eye.xy*p.z)/half_,0.,eye.z-p.z);}`;
const FS=`#version 300 es
precision highp float;in vec2 v;in vec4 c;uniform sampler2D still,live;uniform float flat_;out vec4 o;
void main(){o=(v.x>1.5?texture(live,v-vec2(2.,0.)):texture(still,v))*c;if(flat_>0.)o=vec4(o.a);}`;
/* the outline of what is dirty: every piece has a channel of the mask; a crisp line and a soft one round it */
const GVS=`#version 300 es
uniform vec4 box;out vec2 v;void main(){vec2 p=vec2(gl_VertexID&1,gl_VertexID>>1);v=mix(box.xy,box.zw,p);gl_Position=vec4(v*2.-1.,0.,1.);}`;
const GFS=`#version 300 es
precision highp float;in vec2 v;uniform sampler2D mask;uniform vec4 which,col;uniform vec2 unit;out vec4 o;
void main(){float a=0.,s=0.;for(int i=0;i<16;i++){float t=float(i)*.3927;vec2 d=vec2(cos(t),sin(t))*unit;
 a=max(a,dot(texture(mask,v+d*2.4),which));s+=dot(texture(mask,v+d*5.),which)*.6+dot(texture(mask,v+d*9.),which)*.4;}
 float k=max(smoothstep(.3,.7,a),s/16.*.8)*col.a;o=vec4(col.rgb*k,k);}`;
let gl,main,glow,vbo,ibo,vao,still,live,mask,canvas,lost=false;
const G=SN.glass={cm:.02,mid:[0,0,0],half:[3.5,7.5],eye:[0,0,35],px:1,calls:0,tris:0,bytes:0,
  init,region,mesh,upload,slot,resize,begin,range,quad,poly,outline,flush,project,pick,floor,get lost(){return lost}};

const prog=(v,f)=>{const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));gl.attachShader(p,o)}
  ['at','uv','tint'].forEach((n,i)=>gl.bindAttribLocation(p,i,n));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
  const u={};for(let i=0,n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i<n;i++){const k=gl.getActiveUniform(p,i).name;u[k]=gl.getUniformLocation(p,k)}return{p,u}};
const texture=(w,h)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texStorage2D(gl.TEXTURE_2D,1,gl.RGBA8,w,h);for(const[k,v]of[['MIN_FILTER',gl.LINEAR],['MAG_FILTER',gl.LINEAR],['WRAP_S',gl.CLAMP_TO_EDGE],['WRAP_T',gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,gl['TEXTURE_'+k],v);G.bytes+=w*h*4;return t};

function init(c){canvas=c;gl=c.getContext('webgl2',{alpha:false,antialias:false,depth:false,stencil:false,powerPreference:'high-performance'});if(!gl)throw Error('no WebGL 2');
  c.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true});c.addEventListener('webglcontextrestored',()=>location.reload());
  main=prog(VS,FS);glow=prog(GVS,GFS);vbo=gl.createBuffer();ibo=gl.createBuffer();vao=gl.createVertexArray();gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,vbo);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ibo);
  gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,24,0);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,2,gl.FLOAT,false,24,12);gl.enableVertexAttribArray(2);gl.vertexAttribPointer(2,4,gl.UNSIGNED_BYTE,true,24,20);
  gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);G.max=gl.getParameter(gl.MAX_TEXTURE_SIZE);
  const i=gl.getExtension('WEBGL_debug_renderer_info');G.name=i?gl.getParameter(i.UNMASKED_RENDERER_WEBGL):'?'}

/* ---------- pictures ---------- */
const shelf=[],W=4096;let wide=W,high=0;
/* img: ImageData. The region knows its place once upload() has been called. see: is there anything at this spot (0..1)? for pick */
function region(img){const w=img.width,h=img.height,n=4,mw=Math.ceil(w/n),mh=Math.ceil(h/n),m=new Uint8Array(mw*mh);for(let j=0;j<mh;j++)for(let i=0;i<mw;i++)m[j*mw+i]=img.data[(Math.min(h-1,j*n+2)*w+Math.min(w-1,i*n+2))*4+3];
  const r={img,w,h,u:0,v:0,see:(a,b)=>a>=0&&b>=0&&a<1&&b<1&&m[Math.min(mh-1,b*h/n|0)*mw+Math.min(mw-1,a*w/n|0)]>90};shelf.push(r);return r}
const verts=[],idx=[];let fixed=0,F,B,I,vn=0,cap=0,seg=0,cmds=[],hold=0;
/* layers from layers.js, moved by cells: -> {from,n (indices), layers} */
function mesh(layers,gx=0,gy=0){const X=(gx-gy)*24,Y=(gx+gy)*12,D=SN.layers.depth(gx+gy,0),from=idx.length,mine=[];
  for(const l of layers){const r=region(l.img),fs=l.faces.map(f=>f.map(p=>({p:[p[0]+X,p[1]+Y,p[2]+D],a:(p[0]-l.x)*l.q/r.w,b:(p[1]-l.y)*l.q/r.h})));
    for(const f of fs){const o=verts.length;for(const v of f)verts.push({...v,r});for(let i=2;i<f.length;i++)idx.push(o,o+i-1,o+i)}mine.push({r,fs})}
  return{from,n:idx.length-from,layers:mine}}
/* everything still is there: lay the pictures out (tallest first, in rows), send them off and let go of them */
function upload(){wide=Math.min(W,G.max);const l=[...shelf].sort((a,b)=>b.h-a.h);let x=0,y=0,row=0;for(const r of l){if(x+r.w+2>wide){x=0;y+=row+2;row=0}r.u=x+1;r.v=y+1;x+=r.w+2;row=Math.max(row,r.h)}high=y+row+2;if(high>G.max)throw Error('pictures too large: '+high);
  still=texture(wide,high);for(const r of l){gl.texSubImage2D(gl.TEXTURE_2D,0,r.u,r.v,gl.RGBA,gl.UNSIGNED_BYTE,r.img);r.img=null}
  live=texture(LW,LH);fixed=verts.length;cap=fixed+4096;B=new ArrayBuffer(cap*24);F=new Float32Array(B);const C=new Uint32Array(B);verts.forEach((v,i)=>{F.set([...v.p,(v.r.u+v.a*v.r.w)/wide,(v.r.v+v.b*v.r.h)/high],i*6);C[i*6+5]=0xffffffff});
  gl.bufferData(gl.ARRAY_BUFFER,B,gl.DYNAMIC_DRAW);I=new Uint16Array(60000);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,I.byteLength,gl.DYNAMIC_DRAW);verts.length=0;G.atlas=[wide,high];G.C=C}

/* what moves: a small canvas of its own and a place in the second picture. slot.paint(fn) draws in units round 0,0 */
const LW=1024,LH=1024;let lx=0,ly=0,lr=0;
function slot([l,t,r,b],q){const c=document.createElement('canvas');c.width=Math.ceil((r-l)*q);c.height=Math.ceil((b-t)*q);if(lx+c.width+2>LW){lx=0;ly+=lr+2;lr=0}const u=lx+1,v=ly+1;lx+=c.width+2;lr=Math.max(lr,c.height);if(ly+lr>LH)throw Error('too much that moves');const x=c.getContext('2d');
  return{box:[l,t,r,b],uv:[2+u/LW,v/LH,2+(u+c.width)/LW,(v+c.height)/LH],paint(fn){x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,c.width,c.height);x.setTransform(q,0,0,q,-l*q,-t*q);fn(x);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,live);gl.texSubImage2D(gl.TEXTURE_2D,0,u,v,gl.RGBA,gl.UNSIGNED_BYTE,c)}}}

/* ---------- a frame ---------- */
function resize(w,h){canvas.width=w;canvas.height=h;G.px=w/(2*G.half[0])*G.cm;                  // device pixels per unit on the pane
  if(mask){gl.deleteTexture(mask.t);gl.deleteFramebuffer(mask.f);G.bytes-=mask.w*mask.h*4}const mw=w>>1,mh=h>>1;gl.activeTexture(gl.TEXTURE2);const t=texture(mw,mh),f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);gl.bindFramebuffer(gl.FRAMEBUFFER,null);mask={t,f,w:mw,h:mh}}
function begin(){vn=fixed;seg=hold=0;cmds=[]}
function cut(o){if(hold>seg)cmds.push({from:seg,n:hold-seg});seg=hold;if(o)cmds.push(o)}
function range(m){for(let i=m.from,e=m.from+m.n;i<e;i++)I[hold++]=idx[i]}
/* a loose polygon: points [X,Y,D], uv one [u,v] each, colour 0xAABBGGRR */
function poly(p,uv,col=0xffffffff){const o=vn;for(let i=0;i<p.length;i++,vn++){F.set(p[i],vn*6);F[vn*6+3]=uv[i][0];F[vn*6+4]=uv[i][1];G.C[vn*6+5]=col}for(let i=2;i<p.length;i++){I[hold++]=o;I[hold++]=o+i-1;I[hold++]=o+i}}
/* upper left, upper right, lower right, lower left; r a region or [u0,v0,u1,v1] */
function quad(p,r,col){const[a,b,c,d]=Array.isArray(r)?r:[r.u/wide,r.v/high,(r.u+r.w)/wide,(r.v+r.h)/high];poly(p,[[a,b],[c,b],[c,d],[a,d]],col)}
/* the outline of a piece, to be painted before the piece itself. ch: its channel 0..3 */
function outline(m,ch,col){let l=9,r=-9,t=-9,b=9;for(const y of m.layers)for(const f of y.fs)for(const v of f){const q=project(...v.p);l=Math.min(l,q[0]);r=Math.max(r,q[0]);b=Math.min(b,q[1]);t=Math.max(t,q[1])}
  const ex=11*G.px/canvas.width,ey=11*G.px/canvas.height;cut({m,ch,col,box:[l/2+.5-ex,b/2+.5-ey,r/2+.5+ex,t/2+.5+ey]})}
function flush(){cut();const glows=cmds.filter(c=>c.m);for(const g of glows){g.from=hold;range(g.m);g.n=hold-g.from}
  gl.bufferSubData(gl.ARRAY_BUFFER,fixed*24,F,fixed*6,(vn-fixed)*6);gl.bufferSubData(gl.ELEMENT_ARRAY_BUFFER,0,I,0,hold);
  const e=G.eye,u=main.u,use=()=>{gl.useProgram(main.p);gl.uniform3fv(u.eye,e);gl.uniform3fv(u.mid,G.mid);gl.uniform2fv(u.half_,G.half);gl.uniform1f(u.cm,G.cm);gl.uniform1i(u.still,0);gl.uniform1i(u.live,1)};
  gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,still);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,live);gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,null);
  G.calls=0;G.tris=0;const draw=c=>{gl.drawElements(gl.TRIANGLES,c.n,gl.UNSIGNED_SHORT,c.from*2);G.calls++;G.tris+=c.n/3};use();
  if(glows.length){gl.bindFramebuffer(gl.FRAMEBUFFER,mask.f);gl.viewport(0,0,mask.w,mask.h);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.blendFuncSeparate(gl.ONE,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
    gl.uniform1f(u.flat_,1);for(const g of glows){gl.colorMask(g.ch===0,g.ch===1,g.ch===2,g.ch===3);draw(g)}gl.uniform1f(u.flat_,0);gl.colorMask(true,true,true,true);gl.bindFramebuffer(gl.FRAMEBUFFER,null)}
  gl.viewport(0,0,canvas.width,canvas.height);gl.bindTexture(gl.TEXTURE_2D,mask.t);
  for(const c of cmds){if(!c.m){draw(c);continue}gl.useProgram(glow.p);const g=glow.u;gl.uniform1i(g.mask,2);gl.uniform4fv(g.box,c.box);gl.uniform4f(g.which,...[0,1,2,3].map(i=>+(i===c.ch)));gl.uniform4fv(g.col,c.col);gl.uniform2f(g.unit,G.px/canvas.width,G.px/canvas.height);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);G.calls++;G.tris+=2;use()}}

/* ---------- the same sums on this side of the bus ---------- */
/* point of space -> [x,y] on the pane, -1..1, and its w */
function project(X,Y,D){const e=G.eye,x=(X-G.mid[0])*G.cm,y=(G.mid[1]-Y)*G.cm,z=(D-G.mid[2])*G.cm,w=e[2]-z;return[(x*e[2]-e[0]*z)/w/G.half[0],(y*e[2]-e[1]*z)/w/G.half[1],w]}
/* does the finger at x,y (-1..1) touch this mesh? The picture as it stands now, and what is transparent does not count */
function pick(m,x,y){for(let i=m.layers.length-1;i>=0;i--){const{r,fs}=m.layers[i];for(const f of fs)for(let k=2;k<f.length;k++){const a=f[0],b=f[k-1],c=f[k],p=project(...a.p),q=project(...b.p),s=project(...c.p),n=(q[0]-p[0])*(s[1]-p[1])-(q[1]-p[1])*(s[0]-p[0]);if(!n)continue;
    let v=((x-p[0])*(s[1]-p[1])-(y-p[1])*(s[0]-p[0]))/n,w=((q[0]-p[0])*(y-p[1])-(q[1]-p[1])*(x-p[0]))/n,u=1-v-w;if(u<0||v<0||w<0)continue;u/=p[2];v/=q[2];w/=s[2];const t=u+v+w;
    if(r.see((u*a.a+v*b.a+w*c.a)/t,(u*a.b+v*b.b+w*c.b)/t))return true}}return false}
/* the cell under x,y at height h */
function floor(x,y,h=0){const e=G.eye,X=x*G.half[0],Y=y*G.half[1];                                   // along the ray from the eye through the pane, to the plane z=h
  const f=t=>{const z=e[2]*(1-t),p=[(e[0]+(X-e[0])*t)/G.cm+G.mid[0],G.mid[1]-(e[1]+(Y-e[1])*t)/G.cm,z/G.cm+G.mid[2]];return[p,p[2]-SN.layers.on.T(h)(p[0],p[1])]},a=f(0)[1],b=f(1)[1],t=a/(a-b),p=f(t)[0];const q=(p[1]+h)/12,d=p[0]/24;return[(q+d)/2,(q-d)/2]}
})(globalThis.SN=globalThis.SN||{});
