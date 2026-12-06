  (function(){
    function initVidSeq(){
      var v = document.getElementById('vidSeq1');
      if(!v) return;
      var sources = ['assets/videos/crealo_ahora.mp4','crea_un_video_de_TRABAJADORES.mp4'];
      var idx = 0;
      v.addEventListener('ended', function(){
        idx = (idx + 1) % sources.length;
        v.src = sources[idx];
        v.play().catch(function(){});
      });
    }
    if(document.readyState === 'complete' || document.readyState === 'interactive'){ setTimeout(initVidSeq, 0); }
    else { document.addEventListener('DOMContentLoaded', initVidSeq); }
  })();
