const BAND = 5;

let currentTheme = 'standard';
let targetPct = 50;
let needlePct = 50;
let revealed = false;
let usedCards = [];
let isDragging = false;

function init() {
  drawTicks();
  setupDrag();
  setupThemeSelector();
  newRound();
}

function drawTicks() {
  const container = document.getElementById('ticks');
  for (let i = 1; i < 20; i++) {
    const tick = document.createElement('div');
    tick.className = 'tick ' + (i % 5 === 0 ? 'major' : 'minor');
    tick.style.left = (i * 5) + '%';
    container.appendChild(tick);
  }
}

function positionTarget() {
  const zones = [
    { id: 'zone-ol', offset: -2 },
    { id: 'zone-il', offset: -1 },
    { id: 'zone-c',  offset:  0 },
    { id: 'zone-ir', offset:  1 },
    { id: 'zone-or', offset:  2 },
  ];
  zones.forEach(z => {
    const el = document.getElementById(z.id);
    const left = targetPct + z.offset * BAND - BAND / 2;
    el.style.left = Math.max(0, left) + '%';
    el.style.width = (Math.min(100, left + BAND) - Math.max(0, left)) + '%';
  });
}

function setNeedle(pct) {
  needlePct = Math.max(0, Math.min(100, pct));
  document.getElementById('needle').style.left = needlePct + '%';
}

function setupDrag() {
  const container = document.getElementById('scaleContainer');

  function getPct(e) {
    const rect = container.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    return ((clientX - rect.left) / rect.width) * 100;
  }

  container.addEventListener('mousedown', (e) => {
    if (revealed) return;
    isDragging = true;
    setNeedle(getPct(e));
  });

  container.addEventListener('touchstart', (e) => {
    if (revealed) return;
    isDragging = true;
    setNeedle(getPct(e));
    e.preventDefault();
  }, { passive: false });

  window.addEventListener('mousemove', (e) => {
    if (!isDragging) return;
    setNeedle(getPct(e));
  });

  window.addEventListener('touchmove', (e) => {
    if (!isDragging) return;
    setNeedle(getPct(e));
    e.preventDefault();
  }, { passive: false });

  window.addEventListener('mouseup', () => { isDragging = false; });
  window.addEventListener('touchend', () => { isDragging = false; });
}

function pickCard() {
  const deck = THEMES[currentTheme];
  if (usedCards.length >= deck.length) usedCards = [];
  let idx;
  do {
    idx = Math.floor(Math.random() * deck.length);
  } while (usedCards.includes(idx));
  usedCards.push(idx);
  return deck[idx];
}

function setupThemeSelector() {
  document.querySelectorAll('.theme-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      currentTheme = btn.dataset.theme;
      usedCards = [];
      document.querySelectorAll('.theme-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      newRound();
    });
  });
}

function newRound() {
  revealed = false;
  targetPct = 5 + Math.random() * 90;

  const card = pickCard();
  document.getElementById('cardLeft').textContent = card[0];
  document.getElementById('cardRight').textContent = card[1];

  document.querySelectorAll('.target-zone').forEach(el => el.classList.remove('revealed'));
  document.getElementById('scoreBadge').classList.remove('visible');
  positionTarget();
  setNeedle(50);

  const btn = document.getElementById('revealBtn');
  btn.textContent = 'Show Target';
  btn.classList.remove('revealed');
}

function getScore() {
  const diff = Math.abs(needlePct - targetPct);
  if (diff <= BAND / 2) return 4;
  if (diff <= BAND * 1.5) return 3;
  if (diff <= BAND * 2.5) return 2;
  return 0;
}

function toggleReveal() {
  const btn = document.getElementById('revealBtn');
  const badge = document.getElementById('scoreBadge');
  if (revealed) {
    revealed = false;
    document.querySelectorAll('.target-zone').forEach(el => el.classList.remove('revealed'));
    badge.classList.remove('visible');
    btn.textContent = 'Show Target';
    btn.classList.remove('revealed');
  } else {
    revealed = true;
    document.querySelectorAll('.target-zone').forEach(el => el.classList.add('revealed'));
    const pts = getScore();
    badge.textContent = pts;
    badge.classList.add('visible');
    btn.textContent = 'Hide Target';
    btn.classList.add('revealed');
  }
}

(function() {
  var saved = localStorage.getItem('theme');
  if (saved === 'light') document.documentElement.dataset.theme = 'light';
  document.getElementById('themeToggle').addEventListener('click', function() {
    var isLight = document.documentElement.dataset.theme === 'light';
    if (isLight) {
      delete document.documentElement.dataset.theme;
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.dataset.theme = 'light';
      localStorage.setItem('theme', 'light');
    }
  });
})();

init();
