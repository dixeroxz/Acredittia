  window.playYtPitch = function(){
    var wrap = document.getElementById('ytPitchWrap');
    if(!wrap) return;
    wrap.onclick = null;
    wrap.style.cursor = 'default';
    wrap.innerHTML = '<iframe src="https://www.youtube.com/embed/HTk2lt_wl0w?autoplay=1&rel=0&modestbranding=1&showinfo=0&playsinline=1" style="position:absolute;top:0;left:0;width:100%;height:100%;border:none" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>';
  };
