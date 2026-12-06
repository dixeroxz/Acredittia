/* =================== HERO VIDEO CAROUSEL =================== */
const HERO_VIDEOS = [
  {
    src: 'https://videos.pexels.com/video-files/6794002/6794002-hd_1920_1080_24fps.mp4',
    label: '⛏️ Gran Minería', stat: '100%', txt: 'Cobertura de requisitos por faena'
  },
  {
    src: 'https://videos.pexels.com/video-files/3611040/3611040-hd_1920_1080_30fps.mp4',
    label: '💨 Energía Eólica', stat: '30+', txt: 'Proyectos de energía en Chile'
  },
  {
    src: 'https://videos.pexels.com/video-files/9584827/9584827-hd_1920_1080_25fps.mp4',
    label: '☀️ Energía Solar', stat: '24/7', txt: 'Monitoreo activo de documentos'
  }
];
let _heroIdx = 0;
let _heroActive = 'a'; // 'a' or 'b'

function initHeroVideo(){
  const vidA = document.getElementById('hero-vid-a');
  if (!vidA) return;
  vidA.volume = 0;
  // Preload next video
  preloadNext();
}

function preloadNext(){
  const nextIdx = (_heroIdx + 1) % HERO_VIDEOS.length;
  const inactive = _heroActive === 'a' ? 'hero-vid-b' : 'hero-vid-a';
  const vidNext = document.getElementById(inactive);
  if (vidNext) {
    vidNext.src = HERO_VIDEOS[nextIdx].src;
    vidNext.load();
    vidNext.volume = 0;
  }
}

function cycleHeroVideo(){
  _heroIdx = (_heroIdx + 1) % HERO_VIDEOS.length;
  const data = HERO_VIDEOS[_heroIdx];
  const activeId  = 'hero-vid-' + _heroActive;
  const inactiveId = 'hero-vid-' + (_heroActive === 'a' ? 'b' : 'a');
  const vidActive   = document.getElementById(activeId);
  const vidInactive = document.getElementById(inactiveId);

  if (!vidActive || !vidInactive) return;

  // Fade in the preloaded next video
  vidInactive.classList.remove('hidden-vid');
  vidInactive.play().catch(()=>{});
  vidInactive.onended = cycleHeroVideo;

  // Fade out current
  setTimeout(()=>{ vidActive.classList.add('hidden-vid'); vidActive.onended = null; }, 800);

  // Swap active
  _heroActive = _heroActive === 'a' ? 'b' : 'a';

  // Update labels
  const label = document.getElementById('hero-sector');
  const num   = document.getElementById('hero-stat-num');
  const txt   = document.getElementById('hero-stat-txt');
  if(label) label.textContent = data.label;
  if(num)   num.textContent   = data.stat;
  if(txt)   txt.textContent   = data.txt;

  // Preload next
  preloadNext();
}

// Init when DOM is ready
(function waitForDOM(){
  if(document.getElementById('hero-vid-a')){ initHeroVideo(); }
  else { setTimeout(waitForDOM, 200); }
})();

