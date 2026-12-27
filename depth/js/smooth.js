/* From 30 measured places a second, each already some hundredths old, to where the eye is at the moment the light leaves the screen.
   A One Euro filter: calm while he holds still, quick when he moves; on top of it his speed carries the picture over the delay.
   No page in here: a test in Node uses it too. Times in seconds, places in cm. */
(function(G){'use strict';
const HOME=[0,0,35];                              // where the eye is taken to be without a camera
const MIN=[1.2,1.2,.5],BETA=[.8,.8,.25],VCUT=4;         // cutoff at rest in Hz, how much each cm/s above a tremble adds to it; cutoff of the speed itself
const STEADY=[9,9,60];                           // speeds (squared) below which his speed is taken for trembling
const LEAD=.12,LOST=.28;                          // never look further ahead than this; so long without a face and he counts as gone
const gain=(f,dt)=>1-Math.exp(-2*Math.PI*f*dt),soft=t=>t*t*(3-2*t);
G.Smooth=function(){let p=null,v=[0,0,0],tm=0,mid=[0,0],aim=null,fresh=0,out=HOME.slice(),w=0,shown=null;
  const s={get raw(){return p},get speed(){return v},get here(){return w},
    /* a place m, seen at time t. After a gap the filter begins again */
    put(m,t){if(!p||t-tm>.5){p=m.slice();v=[0,0,0];if(!mid.set){mid=[m[0],m[1]];mid.set=true;fresh=0}tm=t;return}
      const dt=Math.max(.004,t-tm);tm=t;for(let i=0;i<3;i++){const ahead=p[i]+v[i]*dt,d=(m[i]-p[i])/dt;v[i]+=(d-v[i])*gain(VCUT,dt);p[i]=ahead+(m[i]-ahead)*gain(MIN[i]+BETA[i]*Math.max(0,Math.abs(v[i])-1.5),dt)}
      /* the first half second finds the middle */if(fresh<15){fresh++;mid[0]+=(m[0]-mid[0])/fresh;mid[1]+=(m[1]-mid[1])/fresh}},
    /* where he is now becomes the middle, gliding */centre(){if(p){aim=[p[0],p[1]];fresh=15}},
    forget(){mid=[0,0];aim=p=null},
    /* the eye at time t (when the picture will be seen). on: is tracking wanted; k strength */
    at(t,dt,on,k){const seen=on&&p&&t-tm<LOST+LEAD;w=Math.max(0,Math.min(1,w+dt*(seen?2.2:-1.1)));if(!shown)shown=[0,0,0];if(aim)for(let i=0;i<2;i++)mid[i]+=(aim[i]-mid[i])*(1-Math.exp(-dt/.16));
      if(p){const a=Math.min(LEAD,Math.max(0,t-tm))*.75,q=[0,1,2].map(i=>{const e=Math.abs(v[i]),sure=e*e/(e*e+STEADY[i]);return p[i]+v[i]*a*sure}),n=[(q[0]-mid[0])*k,(q[1]-mid[1])*k,Math.max(16,Math.min(90,q[2]))];
        if(seen)for(let i=0;i<3;i++)shown[i]=w<.02?n[i]:shown[i]+(n[i]-shown[i])*(1-Math.exp(-dt/.014))}
      const b=soft(w);for(let i=0;i<3;i++)out[i]=HOME[i]+(shown[i]-HOME[i])*b;return limit(out)}};return s};
/* the pictures have three sides, not six: nobody may look round a corner. Nothing changes up to about 24 degrees, then it gives more and more slowly */
const bend=(v,from,to)=>v<=from?v:from+(to-from)*Math.tanh((v-from)/(to-from));
const limit=([x,y,z])=>[Math.sign(x)*bend(Math.abs(x)/z,.45,.72)*z,(y>0?bend(y/z,.55,.9):-bend(-y/z,.24,.36))*z,z];
G.Smooth.HOME=HOME;
})(globalThis);
