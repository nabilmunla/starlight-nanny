/* yacht: paintings. STAND-IN by A1: bare rooms from the kit; the owner replaces it. */
(function(SN){'use strict';
const K=SN.kit, C={deck:[null,'#C98F56','boards'],saloon:['#FBF4E6','#C98F56','boards'],galley:['#FBF4E6','#C98F56','boards'],kids:['#CFE3EC','#C98F56','boards'],star:['#F3DCD6','#E4D3DE','carpet'],hold:['#5F8FA8','#7C6A58','boards']};
SN.places.yacht.art={
  base(x,opt){const P=SN.places.yacht;
    for(const r of P.rooms){const c=C[r.id]||[null,'#999999'],fy=r.floor[0]-6,rnd=SN.rng(r.id);
      if(c[0]){const holes=P.windows.filter(w=>w.room===r.id);
        x.save();x.beginPath();x.rect(r.x,r.y,r.w,fy-r.y);for(const w of holes)x.rect(w.x+w.w,w.y,-w.w,w.h);x.clip();
        K.wall(x,r.x,r.y,r.w,fy-r.y,{col:c[0],rnd,rail:0});x.restore();
        K[c[2]](x,r.x,fy,r.w,r.y+r.h-fy,{col:c[1],col2:c[3],rnd});
        for(const w of holes)K.windowFrame(x,w.x,w.y,w.w,w.h,{});
      }else{x.fillStyle=K.lin(x,0,fy,0,r.y+r.h,[0,SN.lt(c[1],.2)],[1,SN.dk(c[1],.15)]);x.fillRect(r.x-(r.x<20?40:0),fy,r.w+(r.x<20?80:0),r.y+r.h-fy+(r.y+r.h>600?90:0))}
      K.rr(x,r.x,r.y,r.w,r.h,1,null,'#7a5a52',1.4)}
    if(false){K.carpet(x,182,56,36,506,{col:'#C93A57',rnd:SN.rng(3)})}
  },
  front(x,opt){},
  sky(x,S,L){const c=L&&L.sky||['#8ED3EA','#8ED3EA','#3FA6B8'];x.fillStyle=K.lin(x,0,-90,0,620,[0,c[0]],[.5,c[1]],[1,c[2]]);x.fillRect(-40,-90,480,800)},
  live(x,S,clock){},
  station:{}
};
})(globalThis.SN=globalThis.SN||{});
