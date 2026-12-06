/* =================== HERO BACKGROUND SLIDESHOW =================== */
const BG_DATA = [
  { id: 0, label: '⛏️ Gran Minería', labelEN: '⛏️ Large-Scale Mining' },
  { id: 1, label: '💨 Energía Eólica', labelEN: '💨 Wind Energy' },
  { id: 2, label: '☀️ Energía Solar', labelEN: '☀️ Solar Energy' },
  { id: 3, label: '🌾 Agropecuario', labelEN: '🌾 Agriculture' },
  { id: 4, label: '🐟 Salmonicultura', labelEN: '🐟 Salmon Farming' },
  { id: 5, label: '🏗️ Construcción', labelEN: '🏗️ Construction' }
];
let _bgIdx = 0;
let _bgTimer = null;

function goHeroBg(idx) {
  // Deactivate current
  const cur = document.getElementById('hbg' + _bgIdx);
  const curDot = document.getElementById('hbd' + _bgIdx);
  if (cur) cur.classList.remove('active');
  if (curDot) curDot.classList.remove('on');
  // Activate new
  _bgIdx = idx;
  const next = document.getElementById('hbg' + _bgIdx);
  const nextDot = document.getElementById('hbd' + _bgIdx);
  if (next) next.classList.add('active');
  if (nextDot) nextDot.classList.add('on');
  // Update label
  const lbl = document.getElementById('heroBgLabel');
  if (lbl) lbl.textContent = (typeof currentLang!=='undefined' && currentLang==='en') ? BG_DATA[_bgIdx].labelEN : BG_DATA[_bgIdx].label;
  // Reset timer
  if (_bgTimer) clearInterval(_bgTimer);
  _bgTimer = setInterval(nextHeroBg, 6000);
}

function nextHeroBg() {
  goHeroBg((_bgIdx + 1) % BG_DATA.length);
}

// Auto-start
(function initBgSlide(){
  if (document.getElementById('hbg0')) {
    _bgTimer = setInterval(nextHeroBg, 6000);
  } else {
    setTimeout(initBgSlide, 300);
  }
})();


