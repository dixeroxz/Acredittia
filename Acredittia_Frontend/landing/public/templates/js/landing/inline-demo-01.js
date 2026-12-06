  (function(){
    function initFsc(){
      var list = document.getElementById('fsc-list');
      if(!list) return;
      var items = Array.prototype.slice.call(list.querySelectorAll('.fsc-item'));
      var cards = Array.prototype.slice.call(document.querySelectorAll('.fsc-card'));
      if(!items.length || !cards.length) return;
      var ticking = false;
      function setActive(fid){
        items.forEach(function(it){ it.classList.toggle('active', it.getAttribute('data-faena')===fid); });
        cards.forEach(function(c){ c.classList.toggle('active', c.getAttribute('data-faena')===fid); });
      }
      function update(){
        ticking = false;
        var viewportCenter = window.innerHeight * 0.4;
        var closest = null, closestDist = Infinity;
        items.forEach(function(it){
          var r = it.getBoundingClientRect();
          var mid = r.top + r.height/2;
          var dist = Math.abs(mid - viewportCenter);
          if(dist < closestDist){ closestDist = dist; closest = it; }
        });
        if(closest) setActive(closest.getAttribute('data-faena'));
      }
      window.addEventListener('scroll', function(){
        if(!ticking){ ticking = true; requestAnimationFrame(update); }
      }, {passive:true});
      items.forEach(function(it){
        it.addEventListener('click', function(){ setActive(it.getAttribute('data-faena')); });
      });
      update();
    }
    if(document.readyState === 'complete' || document.readyState === 'interactive'){ setTimeout(initFsc, 0); }
    else { document.addEventListener('DOMContentLoaded', initFsc); }
  })();
