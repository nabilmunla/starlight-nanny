/* From the numbers of the two face models to the place of the eyes. No page, no canvas: the worker uses it, and so does a test in Node.
   Pixels are those of the camera picture, not mirrored. A region is {x,y,size,rot}: a square, its middle, its side, turned by rot. */
(function(G){'use strict';
/* the detector: 128 x 128 in, 896 rows [score, box x y w h, six points x y] out, measured from fixed anchors: 2 on each cell of 16 x 16, 6 on each of 8 x 8 */
const anchors=[];
for(const[n,k]of[[16,2],[8,6]])for(let y=0;y<n;y++)for(let x=0;x<n;x++)for(let i=0;i<k;i++)anchors.push([(x+.5)/n*128,(y+.5)/n*128]);
const IPD=6.3;                                    // cm between the eyes of a grown-up; the only thing taken for granted about him
const FOCAL=.6;                                   // focal length of a front camera, in diagonals of its picture (about 26 mm)

/* the best face as a first region for the mesh, or null. view: the region the detector was shown */
function detected(rows,view){let b=-1,top=0;for(let i=0;i<896;i++)if(rows[i*17]>top||b<0){top=rows[i*17];b=i}
  const score=1/(1+Math.exp(-top));if(score<.6)return null;
  const a=anchors[b],o=b*17,at=i=>[(a[0]+rows[o+i]-64)*view.size/128+view.x,(a[1]+rows[o+i+1]-64)*view.size/128+view.y];
  const m=at(1),r=at(5),l=at(7);return{x:m[0],y:m[1],size:Math.max(rows[o+3],rows[o+4])*view.size/128*1.5,rot:Math.atan2(l[1]-r[1],l[0]-r[0]),score}}

/* the mesh: 468 points x y z in a picture of 192 x 192 cut out along the region */
const point=(m,i,R)=>{const k=R.size/192,x=(m[i*3]-96)*k,y=(m[i*3+1]-96)*k,c=Math.cos(R.rot),s=Math.sin(R.rot);return[R.x+x*c-y*s,R.y+x*s+y*c,m[i*3+2]*k]};
/* the region for the next picture. While he hardly moves it stays as it is: the mesh is steadier when it is shown the same cut */
function next(m,R){const a=point(m,33,R),b=point(m,263,R),rot=Math.atan2(b[1]-a[1],b[0]-a[0]),c=Math.cos(rot),s=Math.sin(rot);let l=1e9,r=-1e9,t=1e9,d=-1e9;
  for(let i=0;i<468;i++){const p=point(m,i,R),x=p[0]*c+p[1]*s,y=-p[0]*s+p[1]*c;l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);d=Math.max(d,y)}
  const x=(l+r)/2,y=(t+d)/2,n={x:x*c-y*s,y:x*s+y*c,size:Math.max(r-l,d-t)*1.5,rot};
  return Math.hypot(n.x-R.x,n.y-R.y)<R.size*.03&&Math.abs(n.size/R.size-1)<.05&&Math.abs(rot-R.rot)<.06?R:n}

/* where the eyes are, in cm from the camera: x to the right as he sees it, y up, z away from the phone. Each eye is the middle of its corners;
   the distance between them is taken in space, so a turned head does not seem to be further away. w,h: size of the camera picture */
function eyes(m,R,w,h){const mid=(i,j)=>{const a=point(m,i,R),b=point(m,j,R);return[(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2]},r=mid(33,133),l=mid(362,263);
  const px=Math.hypot(l[0]-r[0],l[1]-r[1],l[2]-r[2]),k=IPD/px,u=(l[0]+r[0])/2,v=(l[1]+r[1])/2;
  return{x:-(u-w/2)*k,y:-(v-h/2)*k,z:FOCAL*Math.hypot(w,h)*k,px,u,v}}

G.Face={detected,next,eyes,point};
})(globalThis);
