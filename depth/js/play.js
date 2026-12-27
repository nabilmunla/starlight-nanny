/* As much of a game as it takes to judge a finger on the glass: she walks where he taps, and cleans what he taps. */
(function(SN){'use strict';
const H=SN.house,JOB={fluff:['work',null],wipe:['work','cloth'],water:['reach','can']},MESSY=H.f.filter(o=>o.mess).map(o=>o.id),SPEED=4,TAU=Math.PI*2;
const she={x:5.5,y:5.5,a:Math.PI/4,ph:0,anim:'idle',p:0,tool:null,path:[],at:null},dog={x:2.5,y:2.5,a:1.2,ph:0,anim:'sit',path:[],rest:3};
const S=SN.play={she,dog,f:Object.fromEntries(H.f.map(o=>[o.id,{dirty:0}])),queue:[],clock:0,left:0,mess,go,clean,step,done:()=>{}};
function mess(){for(const id of MESSY)S.f[id].dirty=1;S.left=MESSY.length}
mess();
const others=p=>[p===she?dog:she].map(q=>[q.x,q.y]),stop=()=>{she.path=[];she.at=null;she.t=0;she.tool=null};
/* to a cell; the nearest free one if he meant the floor under something */
function go(gx,gy){let c=[Math.floor(gx),Math.floor(gy)];if(!SN.nav.free(...c)){let b=null,m=9;for(let x=0;x<SN.room.W;x++)for(let y=0;y<SN.room.D;y++){const d=Math.hypot(x+.5-gx,y+.5-gy);if(d<m&&SN.nav.free(x,y)){m=d;b=[x,y]}}if(!b||m>2.2)return false;c=b}
  const p=SN.nav.path([she.x,she.y],c,{others:others(she)});if(!p)return false;if(!she.t){stop();S.queue=[];she.path=p}return true}
function clean(id){const i=S.queue.indexOf(id);if(i>=0){if(!(i===0&&she.t))S.queue.splice(i,1);return}if(!S.f[id].dirty)return;if(!she.at)she.path=[];S.queue.push(id)}
const turn=(p,a,dt)=>{let d=(a-p.a)%TAU;if(d>Math.PI)d-=TAU;if(d<-Math.PI)d+=TAU;p.a+=d*Math.min(1,dt*12)};
/* one step along the path; true while there is one */
function walk(p,v,stride,dt){let l=v*dt;while(p.path.length&&l>0){const[x,y]=p.path[0],dx=x+.5-p.x,dy=y+.5-p.y,d=Math.hypot(dx,dy);if(d>.02)turn(p,Math.atan2(dy,dx),dt);const s=Math.min(d,l);if(d>0){p.x+=dx/d*s;p.y+=dy/d*s}p.ph+=s/stride*TAU;l-=s;if(s>=d-1e-6){p.path.shift();if(!d)continue}}return p.path.length>0}
function step(dt){S.clock+=dt;
  if(walk(she,SPEED,1.55,dt))she.anim='walk';else if(S.queue.length){const o=H.byId[S.queue[0]];
    if(!she.at){she.at=SN.nav.near([she.x,she.y],o.use)||o.use[0];she.path=SN.nav.path([she.x,she.y],she.at,{others:others(she)})||[];she.t=0}
    else{const[anim,tool]=JOB[o.mess.group];turn(she,Math.atan2(o.y+o.d/2-she.y,o.x+o.w/2-she.x),dt);she.anim=anim;she.tool=tool;she.t+=dt;she.p=Math.min(1,she.t/o.mess.sec);if(she.p>=1){S.f[o.id].dirty=0;S.left--;S.queue.shift();stop();S.done(o)}}}
  else she.anim=S.left?'idle':'cheer';
  if(walk(dog,1.5,.8,dt))dog.anim='walk';else{if(dog.anim==='walk'){dog.anim=Math.random()<.5?'sit':'lie';dog.rest=4+Math.random()*7}if((dog.rest-=dt)<0){const c=[Math.random()*SN.room.W|0,Math.random()*SN.room.D|0];dog.path=SN.nav.free(...c)&&SN.nav.path([dog.x,dog.y],c,{others:others(dog)})||[]}}}
})(globalThis.SN=globalThis.SN||{});
