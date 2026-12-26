/* Scenes and photographs. STAND-IN by A1: every scene is over at once; D3 replaces it. */
(function(SN){'use strict';
SN.scenes=SN.scenes||{};
SN.scene={play(id,done){if(done)done()},photo(x,id,w,h,o){SN.kit.rr(x,0,0,w,h,4,'#FBF0DC','#C98350',2)}};
})(globalThis.SN=globalThis.SN||{});
