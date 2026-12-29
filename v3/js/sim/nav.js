/* The grid: what is free, where the kerbs are, A* over 8 directions, straight lines, distances. ARCHITECTURE 4.
   Everything takes cells or points: [10,3] and [10.5,3.5] mean the same cell, but a path that starts at a point is really clear from there.
   A path is a list of cells without the start; one walks from middle to middle in straight lines. */
(function(SN){'use strict';
const W=28,D=21,N=W*D,open=new Uint8Array(N),room=new Array(N),VX=new Uint8Array((W+1)*(D+1)),VY=new Uint8Array((W+1)*(D+1)),M=new Uint8Array(N),at=(x,y)=>y*W+x,fl=Math.floor;
const DX=[1,-1,0,0,1,1,-1,-1],DY=[0,0,1,-1,1,-1,1,-1];
/* open: free cells; VX: a kerb on the line gx=x beside row y; VY: on the line gy=y beside column x; M: all moves from a cell, 8 bits */
/* moved: something is not as in the rows; half: rooms one may leave, but not enter */
let H=null,moved=false;const half=new Set();
SN.build(h=>{H=h;fill()});
function fill(){moved=false;half.clear();open.fill(0);room.fill(null);VX.fill(0);VY.fill(0);
  for(const r of H.rooms)for(let y=r.y0;y<=r.y1;y++)for(let x=r.x0;x<=r.x1;x++){room[at(x,y)]=r.id;open[at(x,y)]=1}
  for(const o of H.f)if(!o.open)for(let y=o.y;y<o.y+o.d;y++)for(let x=o.x;x<o.x+o.w;x++)open[at(x,y)]=0;
  for(const[a,l,p,q]of H.low.concat(H.front))for(let i=p;i<q;i++)if(a==='x')VX[i*(W+1)+l]=1;else VY[l*(W+1)+i]=1;
  moves()}
function moves(){M.fill(0);for(let y=0;y<D;y++)for(let x=0;x<W;x++)if(open[at(x,y)])for(let i=0;i<8;i++)if(move(x,y,DX[i],DY[i]))M[at(x,y)]|=1<<i;
  for(const id of half)for(let c=0;c<N;c++)if(room[c]!==id)for(let i=0;i<8;i++)if(M[c]>>i&1&&room[c+DX[i]+DY[i]*W]===id)M[c]&=~(1<<i)}
/* a room that closes and opens during play. how 1: open; .5: whoever is in it may leave, nobody may enter; 0: closed */
function gate(id,how){moved=true;for(const r of H.rooms)if(r.id===id)for(let y=r.y0;y<=r.y1;y++)for(let x=r.x0;x<=r.x1;x++)open[at(x,y)]=how?1:0;half[how===.5?'add':'delete'](id);moves()}
/* a piece is gone: its cells are floor */
function lift(id){const o=H.byId[id];moved=true;for(let y=o.y;y<o.y+o.d;y++)for(let x=o.x;x<o.x+o.w;x++)open[at(x,y)]=1;moves()}
/* which cells hang together: a number for each part, 0 for what is not free */
const label=new Uint8Array(N);
function parts(){label.fill(0);let n=0;for(let c=0;c<N;c++)if(open[c]&&!label[c]){n++;const l=[c];label[c]=n;while(l.length){const q=l.pop();for(let i=0;i<8;i++){const d=q+DX[i]+DY[i]*W;if(M[q]>>i&1&&!label[d]){label[d]=n;l.push(d)}}}}return n}
function free(x,y){x=fl(x);y=fl(y);return x>=0&&y>=0&&x<W&&y<D&&open[at(x,y)]===1}
/* one straight step from a free cell; move: also a diagonal one, only if all four cells round the corner are open */
function step(x,y,dx,dy){return free(x+dx,y+dy)&&!(dx===1&&VX[y*(W+1)+x+1])&&!(dx===-1&&VX[y*(W+1)+x])&&!(dy===1&&VY[(y+1)*(W+1)+x])&&!(dy===-1&&VY[y*(W+1)+x])}
function move(x,y,dx,dy){return dx&&dy?step(x,y,dx,0)&&step(x+dx,y,0,dy)&&step(x,y,0,dy)&&step(x,y+dy,dx,0):step(x,y,dx,dy)}
const go=(x,y,dx,dy)=>{if(!dx&&!dy)return true;for(let i=0;i<8;i++)if(DX[i]===dx&&DY[i]===dy)return(M[at(x,y)]>>i&1)===1;return false};

/* ---------- the search: a heap, nothing is thrown away ---------- */
const G=new Float64Array(N),from=new Int32Array(N),shut=new Uint8Array(N),extra=new Uint8Array(N),HI=new Int32Array(N*9),HF=new Float64Array(N*9);let hn=0;
function push(i,f){let k=hn++;while(k){const p=k-1>>1;if(HF[p]<=f)break;HI[k]=HI[p];HF[k]=HF[p];k=p}HI[k]=i;HF[k]=f}
function pop(){const r=HI[0],i=HI[--hn],f=HF[hn];let k=0;for(;;){let c=2*k+1;if(c>=hn)break;if(c+1<hn&&HF[c+1]<HF[c])c++;if(HF[c]>=f)break;HI[k]=HI[c];HF[k]=HF[c];k=c}HI[k]=i;HF[k]=f;return r}
/* from cell a: distances to everywhere, or only until cell g is reached. others: points; a cell somebody stands on costs 4 more */
function flood(a,g,others){G.fill(1e9);shut.fill(0);from.fill(-1);hn=0;const gx=g%W,gy=fl(g/W);G[a]=0;push(a,0);
  if(others)for(const p of others)if(free(p[0],p[1]))extra[at(fl(p[0]),fl(p[1]))]=4;
  let hit=g<0;while(hn){const c=pop();if(shut[c])continue;shut[c]=1;if(c===g){hit=true;break}
    const m=M[c];for(let i=0;i<8;i++){if(!(m>>i&1))continue;const n=c+DX[i]+DY[i]*W;if(shut[n])continue;const v=G[c]+(i>3?1.41:1)+(n===g?0:extra[n]);
      if(v<G[n]-1e-9){G[n]=v;from[n]=c;let h=0;if(g>=0){const x=Math.abs(n%W-gx),y=Math.abs(fl(n/W)-gy);h=(x>y?x+.41*y:y+.41*x)*.9999}push(n,v+h)}}}
  if(others)for(const p of others)if(free(p[0],p[1]))extra[at(fl(p[0]),fl(p[1]))]=0;
  return hit}
/* is the straight way from point to point clear, with elbows? */
function clear(ax,ay,bx,by){const dx=bx-ax,dy=by-ay,l=Math.hypot(dx,dy);if(l<1e-6)return true;const n=Math.ceil(l*8),ox=-dy/l*.27,oy=dx/l*.27;
  for(let s=-1;s<2;s++){let cx=fl(ax),cy=fl(ay);for(let i=0;i<=n;i++){const x=fl(ax+dx*i/n+ox*s),y=fl(ay+dy*i/n+oy*s);if(x===cx&&y===cy)continue;if(Math.abs(x-cx)>1||Math.abs(y-cy)>1||!go(cx,cy,x-cx,y-cy))return false;cx=x;cy=y}}
  return true}
const whole=p=>p[0]===fl(p[0])&&p[1]===fl(p[1]);
function path(a,b,o){if(!free(a[0],a[1])||!free(b[0],b[1]))return null;const s=at(fl(a[0]),fl(a[1])),g=at(fl(b[0]),fl(b[1]));if(s===g)return[];if(!flood(s,g,o&&o.others))return null;
  const l=[];for(let i=g;i>=0;i=from[i])l.push([i%W,fl(i/W)]);l.reverse();
  const out=[];let x=whole(a)?a[0]+.5:a[0],y=whole(a)?a[1]+.5:a[1],i=0;const e=l.length-1;
  while(i<e){let j=Math.min(e,i+16);while(j>i&&!clear(x,y,l[j][0]+.5,l[j][1]+.5))j--;
    if(j===i){if(x===l[i][0]+.5&&y===l[i][1]+.5)j=i+1;else{out.push(l[i]);x=l[i][0]+.5;y=l[i][1]+.5;continue}}         // from the edge of a cell first to its middle
    out.push(l[j]);x=l[j][0]+.5;y=l[j][1]+.5;i=j}
  return out}

SN.nav={free,path,step,clear,gate,lift,parts,part:(x,y)=>free(x,y)?label[at(fl(x),fl(y))]:0,
  /* the map as it stands in the rows, at the beginning of every level */
  restore(){if(moved)fill()},
  room:(x,y)=>x<0||y<0||x>=W||y>=D?null:room[at(fl(x),fl(y))],
  dist(a,b){if(!free(a[0],a[1])||!free(b[0],b[1]))return Infinity;const g=at(fl(b[0]),fl(b[1]));return flood(at(fl(a[0]),fl(a[1])),g)?G[g]:Infinity},
  /* the cell of the list that is reached first; null if none is */
  near(a,cells){if(!free(a[0],a[1]))return null;flood(at(fl(a[0]),fl(a[1])),-1);let b=null,d=1e9;for(const c of cells){const v=free(c[0],c[1])?G[at(fl(c[0]),fl(c[1]))]:1e9;if(v<d){d=v;b=c}}return b},
  /* distances from here to everywhere: a function, good until the next call of anything here */
  field(a){if(free(a[0],a[1]))flood(at(fl(a[0]),fl(a[1])),-1);else G.fill(1e9);return(x,y)=>free(x,y)&&G[at(fl(x),fl(y))]<1e9?G[at(fl(x),fl(y))]:Infinity}};
})(globalThis.SN=globalThis.SN||{});
